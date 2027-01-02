import { Rate } from '@valuation/shared'
import { z, type RefinementCtx } from 'zod'

/**
 * Peças compartilhadas pelos cinco tipos de item de conhecimento.
 *
 * Toda mensagem de recusa cita o requisito que a sustenta, porque relatório de
 * validação sem ID de requisito obriga quem lê a adivinhar qual regra pegou.
 */

export const Confianca = z.enum(['alta', 'media', 'baixa'], {
  error: 'RF-106: confianca precisa ser alta, media ou baixa',
})

const textoBase = (campo: string, requisito: string) =>
  z
    .string({ error: `${requisito}: ${campo} precisa ser texto` })
    .trim()
    .min(1, { error: `${requisito}: ${campo} não pode ser vazio` })

/**
 * Grandeza adimensional em texto decimal (D-058).
 *
 * YAML sem aspas entrega 0.09 como number, que é float e a D-045 proíbe para
 * taxa. Aqui a recusa é explícita em vez de aceitar e converter, porque
 * converter esconderia o float que já passou pelo parser.
 */
export const taxaEmTexto = (campo: string, requisito: string) =>
  z
    .string({
      error:
        `${requisito}, D-045, D-058: ${campo} precisa vir como texto decimal entre aspas. ` +
        'Sem aspas o YAML entrega number, que é float e não serve para taxa',
    })
    .refine(
      (valor) => {
        try {
          Rate.de(valor, campo)
          return true
        } catch {
          return false
        }
      },
      { error: `D-046: ${campo} não é texto decimal válido para o construtor do projeto` },
    )

/** Data no formato AAAA-MM, que é o que as faixas de referência usam. */
export const anoMes = (campo: string, requisito: string) =>
  z
    .string({ error: `${requisito}: ${campo} precisa ser texto no formato AAAA-MM` })
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, {
      error: `${requisito}: ${campo} precisa estar no formato AAAA-MM`,
    })

/** Data no formato AAAA-MM-DD, que é o que prazo de evento usa. */
export const dataCompleta = (campo: string, requisito: string) =>
  z
    .string({ error: `${requisito}: ${campo} precisa ser texto no formato AAAA-MM-DD` })
    .regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, {
      error: `${requisito}: ${campo} precisa estar no formato AAAA-MM-DD`,
    })

// ---------------------------------------------------------------------------
// Os três filtros de texto. Ficam como função de checagem para poderem ser
// compostos: descrição de evento é texto de interface E não pode qualificar
// probabilidade, e ajuda de premissa e mecanismo de cálculo são texto de
// interface E não carregam valor E não qualificam probabilidade (D-125).
// Duplicar a lista de padrões para cada combinação daria cópias que divergem.
// ---------------------------------------------------------------------------

/**
 * Números escritos em texto livre que se comportam como valor de premissa
 * (RF-112, RP-006).
 *
 * Pega percentual, decimal e valor em reais. Não pega inteiro sem unidade nem
 * número por extenso. É rede, não prova.
 */
const PADROES_DE_VALOR = [
  { padrao: /\d+(?:[.,]\d+)?\s*%/, nome: 'percentual' },
  { padrao: /\d+[.,]\d+/, nome: 'número decimal' },
  { padrao: /R\$\s*\d/, nome: 'valor em reais' },
] as const

export type TipoDeValor = (typeof PADROES_DE_VALOR)[number]['nome']

/**
 * Primeiro número com cara de valor de premissa no texto, olhando só os tipos
 * pedidos e na ordem de PADROES_DE_VALOR. Exportado para a heurística (D-111),
 * que aceita parte desses números conforme o campo e a presença de `fonte`, sem
 * duplicar a lista de padrões.
 */
export function primeiroValor(
  valor: string,
  tipos: readonly TipoDeValor[] = PADROES_DE_VALOR.map((p) => p.nome),
): { nome: TipoDeValor; trecho: string } | null {
  for (const { padrao, nome } of PADROES_DE_VALOR) {
    if (!tipos.includes(nome)) continue
    const achado = padrao.exec(valor)
    if (achado !== null) return { nome, trecho: achado[0] }
  }
  return null
}

function checarValorDePremissa(
  valor: string,
  ctx: RefinementCtx,
  campo: string,
  requisito: string,
): void {
  const achado = primeiroValor(valor)
  if (achado !== null) {
    ctx.addIssue({
      code: 'custom',
      message:
        `${requisito}, RP-006: ${campo} contém ${achado.nome} ("${achado.trecho}"). ` +
        'Texto de conhecimento não carrega valor de premissa, nem como exemplo',
    })
  }
}

/**
 * Qualificação de probabilidade na voz do sistema (RP-007, D-125).
 *
 * Vale para descrição e mecanismo de evento (RF-111), para todo campo de texto de
 * mecanismo de cálculo (RF-125), para `o_que_verificar` e `por_que_importa` da
 * heurística (RF-106, RF-116) e para a ajuda de premissa do playbook (RF-112).
 *
 * Os padrões são estreitos de propósito. Evento pode citar classificação da
 * companhia, tipo "a companhia classifica o risco como possível", que é fato com
 * procedência e não juízo do software. O que se recusa é o sistema afirmando
 * desfecho por conta própria.
 *
 * O primeiro padrão não usa `\b` antes do "é": em expressão regular de JS, `\b`
 * só conhece [A-Za-z0-9_], e "é" depois de espaço não formava fronteira nenhuma,
 * então o padrão nunca casou desde que nasceu (D-125). A fronteira aqui é "nada
 * de letra, dígito ou sublinhado antes", com a flag u para \p{L} valer.
 *
 * Exportada para o teste, que exercita cada padrão separadamente e falha se um
 * padrão novo entrar sem caso próprio (D-074).
 */
export const PADROES_DE_PROBABILIDADE: readonly RegExp[] = [
  /(?<![\p{L}\p{N}_])é\s+(?:pouco\s+)?prov[áa]vel\b/iu,
  /\b(?:mais|menos)\s+prov[áa]vel\b/i,
  /\bimprov[áa]vel\b/i,
  /\bprobabilidade\s+de\b/i,
  /\bchance[s]?\s+de\b/i,
  /\btende\s+a\b/i,
  /\bdeve\s+(?:reverter|ser\s+revertid)/i,
]

function checarProbabilidade(
  valor: string,
  ctx: RefinementCtx,
  campo: string,
  requisito: string,
): void {
  for (const padrao of PADROES_DE_PROBABILIDADE) {
    const achado = padrao.exec(valor)
    if (achado !== null) {
      ctx.addIssue({
        code: 'custom',
        message:
          `${requisito}, RP-007: ${campo} qualifica probabilidade ("${achado[0]}"). ` +
          'Texto de conhecimento descreve fato e mecanismo, e quem pondera desfecho é o usuário',
      })
      return
    }
  }
}

/**
 * Vocabulário valorativo em texto que vira tela (RP-004, RF-117, D-061).
 *
 * Os gatilhos vêm da seção 2 do CLAUDE.md. Dois têm uso metodológico legítimo e
 * carregam exceção, senão a proteção morre na primeira vez que alguém escrever
 * metodologia correta e o CLI reprovar: `descontado`, de fluxo de caixa
 * descontado, e `oportunidade`, de custo de oportunidade do capital.
 *
 * `armadilha` não está na lista literal da seção 2. Entrou porque foi encontrado
 * em conteúdo real, em commodities-b3, e é juízo sobre o ativo com outra roupa.
 *
 * Rede, não prova. Paráfrase passa limpo, e a D-061 registra esse limite.
 */
interface GatilhoValorativo {
  padrao: RegExp
  antecedentesPermitidos?: string[]
}

const GATILHOS_VALORATIVOS: GatilhoValorativo[] = [
  { padrao: /\bbarat[oa]s?\b/i },
  { padrao: /\bcar[oa]s?\b/i },
  { padrao: /\bsaud[áa]ve(?:l|is)\b/i },
  { padrao: /\batrativ[oa]s?\b|\batratividade\b/i },
  { padrao: /\bfavor[áa]ve(?:l|is)\b/i },
  { padrao: /\binjust[oa]s?\b/i },
  { padrao: /\brisco elevado\b/i },
  { padrao: /\bmargem de seguran[çc]a\b/i },
  { padrao: /\barmadilhas?\b/i },
  { padrao: /\bsub(?:avalia|precifica|valoriza)(?:d[oa]s?|ção|cao|ções|coes)\b/i },
  { padrao: /\bsobre(?:avalia|precifica|valoriza)(?:d[oa]s?|ção|cao|ções|coes)\b/i },
  {
    padrao: /\bdescontad[oa]s?\b/i,
    antecedentesPermitidos: ['fluxo', 'caixa', 'valor', 'dividendo', 'proventos'],
  },
  {
    padrao: /\boportunidades?\b/i,
    antecedentesPermitidos: ['custo de', 'custos de'],
  },
]

function antecedenteLibera(texto: string, indice: number, permitidos: string[]): boolean {
  const antes = texto.slice(Math.max(0, indice - 30), indice).toLowerCase()
  return permitidos.some((termo) => antes.includes(termo))
}

/**
 * A mesma expressão com a flag g, para percorrer toda ocorrência. Acrescenta o g
 * só quando falta: repetir a flag faz o construtor de RegExp lançar, e um gatilho
 * futuro escrito já com /g quebraria a validação inteira. Devolve sempre uma
 * expressão nova, para o lastIndex de um gatilho /g compartilhado não fazer a
 * busca começar no meio do texto. Exportada para o teste.
 */
export function paraBuscaGlobal(padrao: RegExp): RegExp {
  const flags = padrao.flags.includes('g') ? padrao.flags : `${padrao.flags}g`
  return new RegExp(padrao.source, flags)
}

function checarValorativo(
  valor: string,
  ctx: RefinementCtx,
  campo: string,
  requisito: string,
): void {
  for (const gatilho of GATILHOS_VALORATIVOS) {
    // Toda ocorrência, e não só a primeira: com exec, "fluxo descontado ... ativo
    // descontado" parava na primeira, liberada pelo antecedente, e a segunda
    // passava sem ser olhada (revisão da PR #17)
    const achado = [...valor.matchAll(paraBuscaGlobal(gatilho.padrao))].find(
      (ocorrencia) =>
        gatilho.antecedentesPermitidos === undefined ||
        !antecedenteLibera(valor, ocorrencia.index, gatilho.antecedentesPermitidos),
    )
    if (achado === undefined) continue
    ctx.addIssue({
      code: 'custom',
      message:
        `${requisito}, RP-004, D-061: ${campo} usa vocabulário valorativo ("${achado[0]}"). ` +
        'Este texto é exibido ao usuário. Troque o adjetivo por um número ou por uma ' +
        'origem: se a frase sobrevive, o adjetivo era juízo',
    })
    return
  }
}

/**
 * Texto de conhecimento, o helper padrão (D-062).
 *
 * Filtra vocabulário valorativo. É o padrão de propósito: a marcação anterior
 * listava quem era filtrado, e o modo de falha era esquecer de marcar, que é erro
 * invisível para a revisão. Agora o esquecimento cai do lado seguro, e quem quer
 * ficar de fora precisa dizer isso no diff, com `textoInterno`.
 */
export const texto = (campo: string, requisito: string) =>
  textoBase(campo, requisito).superRefine((valor, ctx) =>
    checarValorativo(valor, ctx, campo, requisito),
  )

/**
 * Exceção declarada: campo que não vira tela em nenhum caminho previsto pelos
 * requisitos, e por isso fica fora do filtro (D-062).
 *
 * O parâmetro `motivo` não é usado em runtime e existe para forçar quem escreve a
 * escrever a justificativa ali, onde o revisor do diff vai ler.
 */
export const textoInterno = (campo: string, requisito: string, motivo: string) => {
  void motivo
  return textoBase(campo, requisito)
}

/** Texto que também não pode carregar valor de premissa (RF-112). */
export const textoSemValorDePremissa = (campo: string, requisito: string) =>
  textoBase(campo, requisito).superRefine((valor, ctx) => {
    checarValorativo(valor, ctx, campo, requisito)
    checarValorDePremissa(valor, ctx, campo, requisito)
  })

/**
 * Texto que também não pode qualificar probabilidade de desfecho (RP-007). Usado
 * no evento (RF-111) e nos blocos de alerta da heurística (RF-106, RF-116), e, desde
 * a D-153, na `justificativa` da nota de ativo (RF-109), no `aviso` da faixa de
 * referência (RF-113) e no `aviso_obrigatorio` do modo de granularidade (RF-105).
 */
export const textoSemProbabilidade = (campo: string, requisito: string) =>
  textoBase(campo, requisito).superRefine((valor, ctx) => {
    checarValorativo(valor, ctx, campo, requisito)
    checarProbabilidade(valor, ctx, campo, requisito)
  })

/**
 * Os três filtros juntos: valorativo, valor de premissa e probabilidade (D-125).
 * Usado no mecanismo de cálculo (RF-125) e na ajuda de premissa (RF-112), que são
 * texto exibido ao lado de uma premissa e não carregam valor nem desfecho.
 */
export const textoSemValorNemProbabilidade = (campo: string, requisito: string) =>
  textoBase(campo, requisito).superRefine((valor, ctx) => {
    checarValorativo(valor, ctx, campo, requisito)
    checarValorDePremissa(valor, ctx, campo, requisito)
    checarProbabilidade(valor, ctx, campo, requisito)
  })

/**
 * `escopo` de mecanismo e de heurística em arquivo próprio (D-135, D-138). O único
 * valor é `geral`: o item vale em todo playbook, ou em todo playbook que tem a
 * premissa com o conceito que ele aponta. Item de grupo não declara `escopo`, e
 * sim a lista de playbooks.
 */
export const escopoGeral = (requisito: string) =>
  z.literal('geral', {
    error:
      `${requisito}, D-135: escopo só aceita geral. Item que vale para playbooks ` +
      'nomeados declara a lista em playbooks, e não escopo',
  })

/**
 * As regras de forma do escopo (D-135, D-138), comuns ao mecanismo e à heurística
 * em arquivo próprio:
 *
 * - declara `playbooks` ou `escopo: geral`, um dos dois, nunca os dois, nunca
 *   nenhum;
 * - com `escopo: geral`, aponta premissa por `conceito_relacionado`, e não por
 *   `campo_relacionado`, porque o nome do campo muda de playbook para playbook;
 * - com `playbooks`, aponta pelo nome, e `conceito_relacionado` não é aceito.
 *
 * Por que refine com `when` e não união de dois objetos estritos. A união recusava
 * a forma, mas, quando as duas formas falham, o zod devolve uma mensagem só, da
 * união, e engole os erros de campo de dentro: um mecanismo com as duas chaves e
 * texto valorativo saía sem a mensagem de RP-004. O refine comum tem o problema
 * oposto, o da D-073: não roda quando outro campo está quebrado. Com `when`, ele
 * roda sempre que o valor é objeto, então a regra de forma e os erros de campo
 * aparecem juntos. Ele lê só a presença das chaves, e não depende de o resto estar
 * válido.
 */
export function refinarEscopo(requisito: string) {
  const refinamento = (item: Record<string, unknown>, ctx: RefinementCtx): void => {
    const temPlaybooks = item['playbooks'] !== undefined
    const temEscopo = item['escopo'] !== undefined
    const forma =
      'Declara um dos dois: playbooks, quando vale para os playbooks da lista, ou ' +
      'escopo: geral, quando vale para todo playbook que tem o conceito que aponta'
    if (temPlaybooks && temEscopo) {
      ctx.addIssue({
        code: 'custom',
        message: `${requisito}, D-135: o item declara playbooks e escopo. ${forma}`,
      })
      return
    }
    if (!temPlaybooks && !temEscopo) {
      ctx.addIssue({
        code: 'custom',
        message: `${requisito}, D-135: o item não declara playbooks nem escopo. ${forma}`,
      })
      return
    }
    if (temEscopo && item['campo_relacionado'] !== undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['campo_relacionado'],
        message:
          `${requisito}, D-135: item de escopo geral não aponta campo pelo nome, porque o ` +
          'nome muda de playbook para playbook. Aponta o conceito, em conceito_relacionado',
      })
    }
    if (temPlaybooks && item['conceito_relacionado'] !== undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['conceito_relacionado'],
        message:
          `${requisito}, D-135: item com lista de playbooks aponta o campo pelo nome, em ` +
          'campo_relacionado. conceito_relacionado é de item de escopo geral',
      })
    }
  }
  const opcoes = {
    when: (payload: { value: unknown }) =>
      typeof payload.value === 'object' && payload.value !== null && !Array.isArray(payload.value),
  }
  return [refinamento, opcoes] as const
}

/**
 * Faixa de referência (RF-113).
 *
 * strictObject de propósito: chave desconhecida é recusada, e é isso que barra
 * uma faixa carregar `ativo` e virar faixa por papel, que é o que a RF-113 e a
 * D-024 proíbem. A faixa também só existe dentro de playbook, que é setorial por
 * construção, e nenhum schema de nota ou de evento aceita o campo.
 */
export const FaixaReferencia = z.strictObject(
  {
    minimo: taxaEmTexto('faixa_referencia.minimo', 'RF-113'),
    maximo: taxaEmTexto('faixa_referencia.maximo', 'RF-113'),
    n_observacoes: z
      .number({ error: 'RF-113: n_observacoes é contagem de observações' })
      .int({ error: 'RF-113: n_observacoes precisa ser inteiro' })
      .positive({ error: 'RF-113: n_observacoes precisa ser maior que zero' }),
    base: texto('faixa_referencia.base', 'RF-113'),
    confianca: Confianca,
    atualizado_em: anoMes('faixa_referencia.atualizado_em', 'RF-113'),
    // exibido como contexto de escala, bloco 3 de RF-116, e não qualifica
    // probabilidade de desfecho (RP-007, D-153)
    aviso: textoSemProbabilidade('faixa_referencia.aviso', 'RF-113, RF-116').optional(),
  },
  {
    error:
      'RF-113, D-024: faixa de referência é sempre setorial e agregada. ' +
      'Ela declara minimo, maximo, n_observacoes, base, confianca e atualizado_em, e nada ' +
      'mais. Chave a mais, tipo ativo ou ticker, é faixa por papel, que é indistinguível ' +
      'de recomendação de premissa',
  },
)
