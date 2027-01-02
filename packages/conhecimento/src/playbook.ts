import { z } from 'zod'
import {
  Confianca,
  FaixaReferencia,
  texto,
  textoSemProbabilidade,
  textoSemValorDePremissa,
  textoSemValorNemProbabilidade,
} from './comum'
import { Heuristica } from './heuristica'

/** Severidade de múltiplo bloqueado (RF-104). */
export const SeveridadeMultiplo = z.enum(['bloqueio_total', 'alerta'], {
  error: 'RF-104: severidade de múltiplo bloqueado é bloqueio_total ou alerta',
})

/** RF-104: múltiplo bloqueado declara severidade e motivo exibível. */
export const MultiploBloqueado = z.strictObject({
  metrica: texto('metrica', 'RF-104'),
  severidade: SeveridadeMultiplo,
  // RF-104: o motivo aparece na tela no lugar do múltiplo bloqueado
  motivo: texto('motivo', 'RF-104'),
})

/**
 * RF-103: todo input obrigatório declara onde_encontrar, e pode declarar ajuda.
 *
 * A ajuda diz o que o campo é, e o onde_encontrar diz onde achar o dado: juntar os
 * dois num texto só misturaria as duas coisas (D-131). Ela tem as restrições da
 * ajuda de premissa, porque também é exibida ao lado de um campo: sem valor de
 * premissa e sem probabilidade de desfecho (RF-112, RP-007, D-125).
 */
export const InputObrigatorio = z.strictObject({
  campo: texto('campo', 'RF-103'),
  tipo: texto('tipo', 'RF-103').optional(),
  descricao: texto('descricao', 'RF-103').optional(),
  subcampos: z.array(texto('subcampos', 'RF-103')).optional(),
  // RF-302: o texto acompanha a pendência exibida quando o dado não é localizado
  onde_encontrar: texto('onde_encontrar', 'RF-103, RF-302'),
  fallback_manual: z.boolean().optional(),
  uso: texto('uso', 'RF-103').optional(),
  // D-131: exibida ao lado do campo, não carrega valor nem qualifica desfecho
  ajuda: textoSemValorNemProbabilidade('ajuda', 'RF-103, RF-112').optional(),
})

/**
 * Premissa do usuário (RF-112, RF-421, D-006, D-040).
 *
 * Duas proteções moram aqui e são as mais delicadas do schema.
 *
 * RF-112 e RP-006, nenhum valor de premissa. O critério é dois: a lista de chaves
 * é fechada por strictObject, então não existe onde enfiar um valor com nome
 * novo; e `default` só aceita null, ou seja, a única coisa que o playbook pode
 * dizer é "não tem default". Texto de ajuda passa por varredura de percentual,
 * decimal e valor em reais, que é rede e não prova.
 *
 * RF-421 e D-040, nenhuma flag booleana. `tipo: booleano` é recusado por nome, e
 * nenhuma chave desta lista aceita boolean a não ser `obrigatorio`, que é
 * metadado sobre a premissa e não a premissa. A inclusão de um efeito continua
 * derivando da presença do valor informado pelo usuário.
 */
/**
 * Os valores de `tipo` que uma premissa pode declarar (D-114, D-116).
 *
 * Até a sonda da `ddm` o campo aceitava qualquer texto, e nenhuma premissa dos três
 * playbooks o usava. Agora ele carrega vocabulário com efeito, então a lista é
 * fechada: texto livre aqui seria um lugar onde "taxa_de_12" entraria como tipo.
 *
 * - `lista_por_ano`: um valor por ano de `horizonte_anos`, que o playbook precisa
 *   declarar como premissa (D-116);
 * - `escolha`: o usuário escolhe um entre os nomes de `subcampos`, sem default
 *   (D-114, base nominal ou real). Os nomes passam pelo filtro de valor de
 *   premissa, senão `subcampos: ["0.5", "0.7"]` seria preset com outro nome.
 *
 * A lista fechada de chaves do RF-112 não muda: nenhuma chave nova entrou.
 */
export const TIPOS_DE_PREMISSA = ['lista_por_ano', 'escolha'] as const

const tipoDePremissa = z.string({ error: 'RF-112: tipo de premissa é texto' }).superRefine(
  (valor, ctx) => {
    if (valor === 'booleano' || valor === 'boolean') {
      ctx.addIssue({
        code: 'custom',
        message:
          'RF-421, D-040: flag booleana de premissa é proibida. ' +
          'A inclusão ou exclusão do efeito deriva da presença do valor informado',
      })
      return
    }
    if (!(TIPOS_DE_PREMISSA as readonly string[]).includes(valor)) {
      ctx.addIssue({
        code: 'custom',
        message:
          `RF-112, D-114: tipo de premissa "${valor}" não existe. ` +
          `Os tipos são ${TIPOS_DE_PREMISSA.join(' e ')}, e sem tipo a premissa é um valor só`,
      })
    }
  },
)

export const PremissaDoUsuario = z.strictObject(
  {
    campo: texto('campo', 'RF-112'),
    obrigatorio: z.boolean({ error: 'RF-112: obrigatorio é true ou false' }),
    default: z
      .null({
        error:
          'RF-112, RP-003, D-006: premissa não tem valor default. ' +
          'O campo aceita apenas null, que declara a ausência',
      })
      .optional(),
    tipo: tipoDePremissa.optional(),
    composicao_disponivel: z.enum(['capm'], {
      error: 'RF-112: composicao_disponivel só aceita capm nesta versão',
    }).optional(),
    // D-059: null explícito declara ausência deliberada, distinta de omissão
    faixa_referencia: FaixaReferencia.nullish(),
    // nomes, nunca valores: em premissa, subcampo é chave de mapa (D-084) ou opção
    // de escolha (D-114), e nenhum dos dois carrega número
    subcampos: z.array(textoSemValorDePremissa('subcampos', 'RF-112')).optional(),
    // exibida ao lado do campo: não carrega valor nem qualifica desfecho (D-125)
    ajuda: textoSemValorNemProbabilidade('ajuda', 'RF-112').optional(),
    // D-135, D-138: o conceito que a premissa representa, para o item de escopo
    // geral achar o campo sem depender do nome. É nome, nunca valor. Tem os três
    // filtros, e não só o de `subcampos`, porque o nome pode ir para a tela junto
    // do campo: com o filtro do vizinho, "cenario mais provavel" passava (inspeção da
    // PR 2a). Filtro a mais, e não exceção a filtro (D-062)
    conceito: textoSemValorNemProbabilidade('conceito', 'RF-102, RF-112').optional(),
  },
  {
    error:
      'RF-112, RP-006, D-006: a lista de chaves de uma premissa é fechada. ' +
      'Chave a mais é onde um valor de premissa entraria com nome novo, tipo ' +
      'valor_sugerido ou exemplo, e por isso nenhuma é aceita',
  },
).superRefine((premissa, ctx) => {
  // opções distintas: [nominal, nominal] tem duas entradas e uma opção só (revisão da PR #18)
  if (premissa.tipo === 'escolha' && new Set(premissa.subcampos ?? []).size < 2) {
    ctx.addIssue({
      code: 'custom',
      message:
        `RF-112, D-114: premissa ${premissa.campo} é escolha e precisa de pelo menos duas ` +
        'opções distintas em subcampos, senão não há o que escolher e a única opção vira default',
    })
  }
})

/**
 * RF-105: modo de granularidade reduzida exige aviso obrigatório, e o aviso não
 * qualifica probabilidade de desfecho (RP-007, D-153).
 */
export const ModoGranularidade = z
  .strictObject({
    id: texto('id', 'RF-105'),
    label: texto('label', 'RF-105'),
    precisao: z.enum(['alta', 'reduzida'], {
      error: 'RF-105: precisao é alta ou reduzida',
    }),
    aviso_obrigatorio: textoSemProbabilidade('aviso_obrigatorio', 'RF-105').optional(),
    inputs: z.array(texto('inputs', 'RF-105')).optional(),
  })
  .superRefine((modo, ctx) => {
    if (modo.precisao === 'reduzida' && modo.aviso_obrigatorio === undefined) {
      ctx.addIssue({
        code: 'custom',
        message:
          `RF-105: modo ${modo.id} tem precisao reduzida e precisa de aviso_obrigatorio, ` +
          'exibido antes da seleção',
      })
    }
  })

export const RegraDura = z.strictObject({
  id: texto('id', 'RF-102'),
  validador: texto('validador', 'RF-102'),
  // RF-507: a mensagem da regra dura vai no erro estruturado que aborta o cálculo
  mensagem: texto('mensagem', 'RF-507'),
})

export const HorizonteProjecao = z.strictObject({
  tipo: z.enum(['derivado_de_fato', 'convencao_setorial'], {
    error: 'RF-102: horizonte é derivado_de_fato ou convencao_setorial',
  }),
  origem: texto('origem', 'RF-102').optional(),
  anos: z.number().int().positive().optional(),
  ajustavel_pelo_usuario: z.boolean({
    error: 'RF-102: horizonte declara se é ajustável pelo usuário',
  }),
  // RF-419: a justificativa do horizonte é exibida quando o usuário ajusta
  justificativa: texto('justificativa', 'RF-419').optional(),
})

/**
 * Valor de sinal de detecção, em qualquer profundidade.
 *
 * O bloco de detecção tem forma livre por natureza: chave e valor variam por
 * setor, e há um nível de aninhamento em subtipos. Antes ele era `z.unknown()`,
 * ou seja, texto que ninguém olhava. Pela D-062 isso não se sustenta: o sinal
 * alimenta a classificação, e a proposta de modelo é confirmada em tela
 * (RF-902), então o texto pode chegar ao usuário. Recursivo para nenhuma string
 * escapar por estar fundo demais.
 */
const ValorDeSinal: z.ZodType = z.lazy(() =>
  z.union([
    texto('deteccao', 'RF-102'),
    z.boolean(),
    z.number(),
    z.array(ValorDeSinal),
    z.record(z.string(), ValorDeSinal),
  ]),
)

export const Deteccao = z.strictObject({
  sinais_fortes: z.array(ValorDeSinal).min(1, {
    error: 'RF-102: detecção precisa de pelo menos um sinal forte',
  }),
  sinais_fracos: z.array(ValorDeSinal).optional(),
  exemplos: z.array(texto('exemplos', 'RF-102')).optional(),
  subtipos: z.array(ValorDeSinal).optional(),
  nao_confundir_com: z
    .array(
      z.strictObject({
        id: texto('nao_confundir_com.id', 'RF-102'),
        criterio: texto('nao_confundir_com.criterio', 'RF-102'),
      }),
    )
    .optional(),
})

/**
 * D-135, D-138: dentro de um playbook, um conceito aparece em no máximo uma
 * premissa. O item de escopo geral se liga ao campo pelo conceito, e com dois
 * campos para o mesmo conceito ele não teria um campo só onde aparecer.
 *
 * Mora no schema, e não na checagem da pasta, porque é regra de um arquivo só:
 * assim vale também no modo arquivo do CLI. A leitura é defensiva, porque roda
 * mesmo quando outro campo do playbook está quebrado.
 */
function checarConceitoUnico(playbook: { premissas_do_usuario?: unknown }, ctx: z.RefinementCtx): void {
  const premissas = playbook.premissas_do_usuario
  if (!Array.isArray(premissas)) return
  const camposPorConceito = new Map<string, string[]>()
  for (const premissa of premissas) {
    if (typeof premissa !== 'object' || premissa === null) continue
    const { campo, conceito } = premissa as { campo?: unknown; conceito?: unknown }
    if (typeof conceito !== 'string' || conceito.trim() === '') continue
    const chave = conceito.trim()
    const nome = typeof campo === 'string' ? campo.trim() : '?'
    camposPorConceito.set(chave, [...(camposPorConceito.get(chave) ?? []), nome])
  }
  for (const [conceito, campos] of camposPorConceito) {
    if (campos.length < 2) continue
    ctx.addIssue({
      code: 'custom',
      path: ['premissas_do_usuario'],
      message:
        `RF-102, D-135: o conceito ${conceito} aparece em mais de uma premissa do playbook ` +
        `(${campos.join(', ')}). Um conceito aparece em no máximo uma premissa, senão o item ` +
        'de escopo geral que aponta o conceito não tem um campo só onde aparecer',
    })
  }
}

/**
 * D-140, D-141: os papéis que cada engine nomeia pelo papel, e não pelo nome do
 * campo do playbook. A lista é fechada e mora aqui porque este pacote não depende
 * do dominio; um teste do comando de cálculo afirma que ela é igual às chaves da
 * engine. Modelo fora daqui não tem mapa.
 *
 * Congelada nos três níveis (revisão do PR 41): `as const` só vale no TypeScript, e é
 * por esta lista que o schema sabe, a cada playbook, qual modelo tem mapa.
 */
export const PAPEIS_DA_ENGINE = Object.freeze({
  ddm: Object.freeze({
    entrada: Object.freeze(['base_exigencia_inicial', 'crescimento_base_exigencia', 'alvo_capital'] as const),
    resultado: Object.freeze([
      'base_exigencia_fim',
      'crescimento_base_exigencia_aplicado',
      'alvo_capital_aplicado',
    ] as const),
  }),
})

/**
 * D-142: o grupo opcional de cada engine. Entra inteiro ou não entra: quem dá nome a
 * um papel do grupo dá nome a todos. Na ddm é o capital disponível, que em
 * seguradoras-b3 é o PLA e em bancos-b3 é o capital principal (D-145). O mesmo teste do
 * comando de cálculo afirma que a lista é a da engine.
 *
 * Congelada nos três níveis (revisão do PR 41): `as const` só vale no TypeScript, e a
 * checagem do grupo lê a lista a cada playbook.
 */
export const PAPEIS_OPCIONAIS_DA_ENGINE = Object.freeze({
  ddm: Object.freeze({
    entrada: Object.freeze(['capital_disponivel_inicial'] as const),
    resultado: Object.freeze(['ajuste_capital_disponivel_aplicado', 'capital_disponivel_fim'] as const),
  }),
})

const NOME_DE_CAMPO = /^[a-z][a-z0-9_]*$/

/**
 * Um nome do mapa. Em `entrada` é o campo do playbook que faz o papel; em
 * `resultado`, o nome com que o papel sai no arquivo de resultado, que é impresso e
 * por isso passa pelos três filtros de texto, como o campo copiado na cobertura
 * (RF-126). Papel sem nome reprova com a regra do mapa completo.
 */
const nomeDoMapa = (onde: string) =>
  z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? `RF-102, D-141: falta ${onde}. O mapa de um modelo diz qual campo faz cada papel ` +
            'da engine, todos eles, ou não existe'
          : `RF-102, D-141: ${onde} precisa ser texto`,
    })
    .regex(NOME_DE_CAMPO, {
      error: `RF-102, D-141: ${onde} é nome de campo, com letras minúsculas, dígitos e sublinhado`,
    })
    .pipe(textoSemValorNemProbabilidade(onde, 'RF-102, D-141'))

function parteDoMapa(papeis: readonly string[], opcionais: readonly string[], onde: string) {
  return z.strictObject(
    {
      ...Object.fromEntries(papeis.map((papel) => [papel, nomeDoMapa(`${onde}.${papel}`)])),
      // D-142: papel do grupo opcional pode faltar; se vem, passa pelas mesmas regras
      ...Object.fromEntries(opcionais.map((papel) => [papel, nomeDoMapa(`${onde}.${papel}`).optional()])),
    },
    {
      error:
        `RF-102, D-141: ${onde} tem um nome para cada papel da engine, e só eles: ` +
        `${papeis.join(', ')}; o grupo opcional da D-142 acrescenta ${opcionais.join(', ')}`,
    },
  )
}

const MapaDaDdm = z.strictObject(
  {
    entrada: parteDoMapa(
      PAPEIS_DA_ENGINE.ddm.entrada,
      PAPEIS_OPCIONAIS_DA_ENGINE.ddm.entrada,
      'campos_da_engine.ddm.entrada',
    ),
    resultado: parteDoMapa(
      PAPEIS_DA_ENGINE.ddm.resultado,
      PAPEIS_OPCIONAIS_DA_ENGINE.ddm.resultado,
      'campos_da_engine.ddm.resultado',
    ),
  },
  {
    error:
      'RF-102, D-141: o mapa de um modelo tem duas partes, entrada e resultado, as duas ' +
      'obrigatórias',
  },
)

/**
 * D-140, D-141: o playbook diz, por modelo, qual campo seu faz cada papel da
 * engine, e com que nome cada papel da saída aparece no resultado.
 */
export const CamposDaEngine = z.strictObject(
  { ddm: MapaDaDdm.optional() },
  {
    error:
      'RF-102, D-141: campos_da_engine aceita só modelo cuja engine nomeia campos pelo ' +
      `papel: ${Object.keys(PAPEIS_DA_ENGINE).join(', ')}`,
  },
)

/**
 * D-141: o que o mapa diz tem que fechar com o resto do playbook. Regra de um
 * arquivo só, por isso mora no schema e vale no modo arquivo. Leitura defensiva,
 * porque roda mesmo com outro campo do playbook quebrado.
 */
function checarMapaDaEngine(
  playbook: {
    campos_da_engine?: unknown
    modelos_habilitados?: unknown
    inputs_obrigatorios?: unknown
    premissas_do_usuario?: unknown
  },
  ctx: z.RefinementCtx,
): void {
  const mapa = playbook.campos_da_engine
  if (typeof mapa !== 'object' || mapa === null) return
  const lista = (valor: unknown): unknown[] => (Array.isArray(valor) ? valor : [])
  const habilitados = lista(playbook.modelos_habilitados)
  const campos = new Set(
    [...lista(playbook.inputs_obrigatorios), ...lista(playbook.premissas_do_usuario)]
      .map((item) => (typeof item === 'object' && item !== null ? (item as { campo?: unknown }).campo : undefined))
      // o campo já chega aparado pelo texto() do schema
      .filter((campo): campo is string => typeof campo === 'string'),
  )
  for (const [modelo, doModelo] of Object.entries(mapa)) {
    if (!Object.hasOwn(PAPEIS_DA_ENGINE, modelo)) continue
    if (!habilitados.includes(modelo)) {
      ctx.addIssue({
        code: 'custom',
        path: ['campos_da_engine', modelo],
        message:
          `RF-102, D-141: campos_da_engine tem mapa para ${modelo}, que não está em ` +
          'modelos_habilitados. Mapa de modelo que o playbook não habilita não é usado por ninguém',
      })
    }
    if (typeof doModelo !== 'object' || doModelo === null) continue
    // D-142: o grupo opcional entra inteiro ou não entra. Papel conta como presente
    // quando a chave está no mapa, com qualquer valor: valor quebrado é erro do campo
    const opcionais = PAPEIS_OPCIONAIS_DA_ENGINE[modelo as keyof typeof PAPEIS_OPCIONAIS_DA_ENGINE]
    const doGrupo: string[] = []
    const presentes: string[] = []
    for (const parte of ['entrada', 'resultado'] as const) {
      const nomes = (doModelo as Record<string, unknown>)[parte]
      for (const papel of opcionais[parte]) {
        doGrupo.push(`${parte}.${papel}`)
        if (typeof nomes !== 'object' || nomes === null) continue
        if ((nomes as Record<string, unknown>)[papel] !== undefined) presentes.push(`${parte}.${papel}`)
      }
    }
    if (presentes.length > 0 && presentes.length < doGrupo.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['campos_da_engine', modelo],
        message:
          `RF-102, D-142: o grupo opcional da engine ${modelo} entra inteiro ou não entra no mapa. ` +
          `São ${doGrupo.join(', ')}, e o mapa traz só ${presentes.join(', ')}`,
      })
    }
    for (const parte of ['entrada', 'resultado'] as const) {
      const nomes = (doModelo as Record<string, unknown>)[parte]
      if (typeof nomes !== 'object' || nomes === null) continue
      const papelPorNome = new Map<string, string[]>()
      for (const [papel, nome] of Object.entries(nomes)) {
        if (typeof nome !== 'string') continue
        const chave = nome
        papelPorNome.set(chave, [...(papelPorNome.get(chave) ?? []), papel])
        if (parte === 'entrada' && !campos.has(chave)) {
          ctx.addIssue({
            code: 'custom',
            path: ['campos_da_engine', modelo, parte, papel],
            message:
              `RF-102, D-141: campos_da_engine.${modelo}.entrada.${papel} aponta ${chave}, que não é ` +
              'campo de inputs_obrigatorios nem de premissas_do_usuario deste playbook',
          })
        }
      }
      for (const [nome, papeis] of papelPorNome) {
        if (papeis.length < 2) continue
        ctx.addIssue({
          code: 'custom',
          path: ['campos_da_engine', modelo, parte],
          message:
            parte === 'entrada'
              ? `RF-102, D-141: o campo ${nome} faz mais de um papel da engine ${modelo} ` +
                `(${papeis.join(', ')}). Cada campo do playbook alimenta um papel só`
              : `RF-102, D-141: o nome ${nome} sai no resultado para mais de um papel da engine ` +
                `${modelo} (${papeis.join(', ')}). Cada papel sai com um nome só`,
        })
      }
    }
  }
}

/** RF-102: os campos que um playbook setorial precisa declarar. */
export const Playbook = z.strictObject({
  id: texto('id', 'RF-102'),
  versao: texto('versao', 'RF-102'),
  mercado: texto('mercado', 'RF-102'),
  nome_exibicao: texto('nome_exibicao', 'RF-102'),
  deteccao: Deteccao,
  // D-142: null explícito declara que o conteúdo ainda não existe, como em modos
  // (D-071). Múltiplo bloqueado e motivo são conhecimento analítico e não são
  // escritos por agente para satisfazer o mínimo (RNF-013). A chave continua
  // obrigatória, porque omitir seria indistinguível de esquecer (D-059), e lista
  // vazia continua recusada
  multiplos_bloqueados: z
    .array(MultiploBloqueado)
    .min(1, { error: 'RF-102, RF-104: playbook declara os múltiplos bloqueados do setor' })
    .nullable(),
  modelos_habilitados: z.array(texto('modelos_habilitados', 'RF-102')).min(1, {
    error: 'RF-102: playbook declara pelo menos um modelo habilitado',
  }),
  // D-071: opcional porque bancos não deriva horizonte de fato, e nesse caso o
  // horizonte é premissa do usuário (RF-416, RF-419). null explícito declara a
  // ausência, omitir a chave seria indistinguível de esquecer (D-059)
  horizonte_projecao: HorizonteProjecao.nullish(),
  regras_duras: z.array(RegraDura).min(1, {
    error: 'RF-102: playbook declara as regras duras do setor',
  }),
  // D-071: opcional. A proteção de RF-105 é condicional à presença de um modo com
  // precisao reduzida, não à existência do campo, então ela continua de pé com modos
  // ausente. O conteúdo saiu por D-067 e volta na Etapa do Conhecimento
  modos: z
    .array(ModoGranularidade)
    .min(1, { error: 'RF-105: a lista de modos, quando existe, não pode ser vazia' })
    .nullish(),
  inputs_obrigatorios: z.array(InputObrigatorio).min(1, {
    error: 'RF-102, RF-103: playbook declara os inputs obrigatórios do setor',
  }),
  premissas_do_usuario: z.array(PremissaDoUsuario).min(1, {
    error: 'RF-102: playbook declara as premissas que o usuário informa',
  }),
  // D-071: opcional. Heurística é conhecimento analítico e não é escrita por agente
  // (RNF-013), então o campo espera a Etapa do Conhecimento em vez de ser preenchido
  heuristicas_de_leitura: z
    .array(Heuristica)
    .min(1, { error: 'RF-106: a lista de heurísticas, quando existe, não pode ser vazia' })
    .nullish(),
  // D-140, D-141: qual campo do playbook faz cada papel da engine. Opcional: só
  // modelo cuja engine nomeia campos pelo papel tem mapa, e o comando de cálculo
  // recusa a ddm sem ele
  campos_da_engine: CamposDaEngine.optional(),
  fonte: texto('fonte', 'RF-102'),
  confianca: Confianca.optional(),
}).superRefine(checarConceitoUnico, {
  // roda mesmo com outro campo quebrado, porque lê só os pares campo e conceito
  // e não depende do resto do playbook (o limite da D-073 não vale aqui)
  when: (payload) => typeof payload.value === 'object' && payload.value !== null,
}).superRefine(checarMapaDaEngine, {
  // roda mesmo com outro campo quebrado, pelo mesmo motivo: lê só o mapa, os
  // modelos e os nomes dos campos
  when: (payload) => typeof payload.value === 'object' && payload.value !== null,
}).superRefine((playbook, ctx) => {
  // D-116: lista por ano tem o tamanho do horizonte, e o horizonte é premissa do
  // playbook. Sem ela, a lista não tem tamanho definido
  // o horizonte é escalar (RF-422): um horizonte declarado como lista ou escolha não
  // dá tamanho a lista nenhuma (revisão da PR #18)
  const temHorizonte = playbook.premissas_do_usuario.some(
    (p) => p.campo === 'horizonte_anos' && p.tipo === undefined,
  )
  if (temHorizonte) return
  for (const premissa of playbook.premissas_do_usuario) {
    if (premissa.tipo !== 'lista_por_ano') continue
    ctx.addIssue({
      code: 'custom',
      path: ['premissas_do_usuario'],
      message:
        `RF-112, D-116: premissa ${premissa.campo} é lista_por_ano e o playbook não declara ` +
        'a premissa horizonte_anos como valor único, que dá o tamanho da lista',
    })
  }
})

export type Playbook = z.infer<typeof Playbook>
export type PremissaDoUsuario = z.infer<typeof PremissaDoUsuario>
