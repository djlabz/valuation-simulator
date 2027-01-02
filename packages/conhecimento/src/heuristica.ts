import { z, type RefinementCtx } from 'zod'
import {
  Confianca,
  escopoGeral,
  primeiroValor,
  refinarEscopo,
  texto,
  textoSemProbabilidade,
  textoSemValorNemProbabilidade,
} from './comum'

/** Severidade de heurística (RF-106). Não confundir com a de múltiplo bloqueado. */
export const SeveridadeHeuristica = z.enum(['informativo', 'bloqueia_ate_ciente'], {
  error: 'RF-106: severidade de heurística é informativo ou bloqueia_ate_ciente',
})

/**
 * `onde_olhar` diz onde ler no documento. Número decimal fica, porque "Nota 24.1
 * do ITR" é o que o campo existe para carregar; percentual e valor em reais saem
 * sempre, com ou sem fonte (D-111). Regra do campo, e não do objeto, então roda
 * mesmo quando outro campo da heurística está quebrado.
 */
const ondeOlhar = texto('onde_olhar', 'RF-106, RF-116').superRefine((valor, ctx) => {
  const achado = primeiroValor(valor, ['percentual', 'valor em reais'])
  if (achado === null) return
  ctx.addIssue({
    code: 'custom',
    message:
      `RF-112, RP-006, D-111: onde_olhar da heurística contém ${achado.nome} ` +
      `("${achado.trecho}"). Esse campo diz onde ler no documento e não carrega ` +
      'percentual nem valor em reais, com ou sem fonte',
  })
})

/** Campos em que número só entra com `fonte` preenchida (D-111). */
const CAMPOS_COM_NUMERO_SO_COM_FONTE = ['o_que_verificar', 'por_que_importa'] as const

/**
 * Os campos da heurística de leitura (RF-106, RF-107, RF-108, RF-112, D-111),
 * comuns à embutida no playbook e à de arquivo próprio.
 *
 * Ela diz onde olhar e do que desconfiar. Nunca carrega valor, e por isso não
 * tem campo numérico nenhum: o que ela produz é alerta, não premissa (RF-112).
 */
const camposDeHeuristica = {
  id: texto('id', 'RF-106'),
  aplica_em: z
    .array(texto('aplica_em', 'RF-106'), {
      error: 'RF-106: aplica_em é lista de documentos onde a heurística vale',
    })
    .min(1, { error: 'RF-106: aplica_em precisa de pelo menos um documento' }),
  onde_olhar: ondeOlhar,
  // blocos do alerta (RF-116): além do filtro valorativo, não qualificam
  // probabilidade de desfecho (RP-007, D-125). onde_olhar aponta documento,
  // acao_do_agente não compõe o alerta e visoes.posicao é posição atribuída a
  // fonte nomeada (RF-108), e por isso esses ficam só com o filtro valorativo
  o_que_verificar: textoSemProbabilidade('o_que_verificar', 'RF-106, RF-116'),
  por_que_importa: textoSemProbabilidade('por_que_importa', 'RF-106, RF-116'),
  acao_do_agente: texto('acao_do_agente', 'RF-106').optional(),
  severidade: SeveridadeHeuristica,
  confianca: Confianca,
  // D-108, D-152: opcional. Preenchida quando o o_que_verificar ou o
  // por_que_importa afirma fato de uma companhia determinada ou disposição de
  // norma; texto que diz em termos gerais o que um tipo de documento publica
  // fica sem ela. Presente, continua não vazia e passa pelo filtro de RP-004
  // (D-061, D-062), porque vira tela pelo bloco 1 do alerta (RF-116)
  fonte: texto('fonte', 'RF-106, RF-116').optional(),
  // RF-107: vincula a heurística a uma premissa, e o alerta aparece junto ao campo
  campo_relacionado: texto('campo_relacionado', 'RF-107').optional(),
  // RF-108: divergência exige as visões conflitantes lado a lado
  divergencia: z.boolean().optional(),
  visoes: z
    .array(
      z.strictObject({
        fonte: texto('visoes.fonte', 'RF-108'),
        posicao: texto('visoes.posicao', 'RF-108'),
      }),
    )
    .optional(),
}

type CamposDeHeuristica = z.infer<z.ZodObject<typeof camposDeHeuristica>>

function refinarHeuristica(heuristica: CamposDeHeuristica, ctx: RefinementCtx): void {
  // D-111: número com origem em documento da companhia ou em norma é fato, e a
  // origem é a fonte. Sem fonte, o número é valor solto e chegaria à tela como
  // orientação do app (RF-112). Este refine é do objeto e não roda quando outro
  // campo está quebrado (D-073), por isso os testes provam com o resto válido.
  if (heuristica.fonte === undefined) {
    for (const campo of CAMPOS_COM_NUMERO_SO_COM_FONTE) {
      const achado = primeiroValor(heuristica[campo])
      if (achado === null) continue
      ctx.addIssue({
        code: 'custom',
        path: [campo],
        message:
          `RF-112, RP-006, D-111: ${campo} da heurística contém ${achado.nome} ` +
          `("${achado.trecho}") e a heurística não tem fonte. Número em texto de ` +
          'heurística só entra com fonte que diga de onde ele veio',
      })
    }
  }
  if (heuristica.divergencia === true && (heuristica.visoes?.length ?? 0) < 2) {
    ctx.addIssue({
      code: 'custom',
      message:
        'RF-108: heurística com divergencia: true precisa de pelo menos duas visões em ' +
        'visoes, para as posições aparecerem lado a lado sem o sistema escolher uma',
    })
  }
  if (heuristica.divergencia !== true && heuristica.visoes !== undefined) {
    ctx.addIssue({
      code: 'custom',
      message: 'RF-108: visoes só faz sentido com divergencia: true',
    })
  }
}

/**
 * Heurística embutida no playbook, em `heuristicas_de_leitura`. Pertence ao
 * playbook que a contém, e por isso não declara `playbooks` (D-131).
 */
export const Heuristica = z.strictObject(camposDeHeuristica).superRefine(refinarHeuristica)

export type Heuristica = z.infer<typeof Heuristica>

/**
 * Heurística em arquivo próprio, em `conhecimento/heuristicas/<id>.yaml` (D-131).
 *
 * Declara a lista de playbooks a que se aplica, como o mecanismo (D-120), ou o
 * escopo geral (D-135), um dos dois. Sem a lista, o `campo_relacionado` só podia
 * ser conferido contra a união das premissas de todos os playbooks, e um campo
 * que existe em bancos passava numa heurística escrita para transmissão. Com o
 * escopo geral, a heurística aponta a premissa pelo conceito, em
 * `conceito_relacionado`, e não pelo nome. A forma mora em `refinarEscopo`.
 *
 * `conceito_relacionado` tem os três filtros de texto, valorativo, valor de premissa
 * e probabilidade (D-062, D-125). Heurística não tem `modelo`, e o escopo geral não
 * lhe dá um.
 *
 * O que o schema não faz sozinho, porque exige ler os playbooks, mora em
 * `validarHeuristicasContraPlaybooks`: com a lista, cada playbook existe, e
 * `campo_relacionado`, quando declarado, é premissa do usuário em todos; com o
 * escopo geral, o conceito existe em pelo menos um playbook.
 */
const [refinamentoDeEscopo, opcoesDeEscopo] = refinarEscopo('RF-106, RF-107')

export const HeuristicaEmArquivo = z
  .strictObject({
    ...camposDeHeuristica,
    playbooks: z
      .array(texto('playbooks', 'RF-106, D-131'), {
        error:
          'RF-106, D-131: heurística em arquivo próprio declara playbooks, lista de ids de playbook',
      })
      .min(1, {
        error:
          'RF-106, D-131: playbooks da heurística em arquivo próprio precisa de pelo menos um id',
      })
      .optional(),
    escopo: escopoGeral('RF-106, RF-107').optional(),
    // os três filtros, e não só o do vizinho campo_relacionado: com o filtro do
    // vizinho, "taxa de 12%" passava no schema e só a checagem da pasta barrava
    // (inspeção da PR 2a). Filtro a mais, e não exceção a filtro (D-062)
    conceito_relacionado: textoSemValorNemProbabilidade(
      'conceito_relacionado',
      'RF-107, D-135',
    ).optional(),
  })
  .superRefine(refinarHeuristica)
  .superRefine(refinamentoDeEscopo, opcoesDeEscopo)

export type HeuristicaEmArquivo = z.infer<typeof HeuristicaEmArquivo>
