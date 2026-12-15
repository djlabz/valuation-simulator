import { isAbsolute, join, relative } from 'node:path'
import {
  ativosQuaseIguais,
  eventosVigentesDoAtivo,
  itensQueSeAplicam,
  notasDoAtivo,
  textoSemValorNemProbabilidade,
  validarPasta,
  type NotaDoAtivo,
} from '@valuation/conhecimento'
import { z } from 'zod'
import { ErroDeEntrada, type Playbook } from './entrada'

/**
 * A cobertura por camada do resultado (RF-126, D-135 item 7, D-139).
 *
 * Diz o que cada uma das quatro camadas da seção 1.4 trouxe para um cálculo: os
 * itens, pelo tipo, pelo `id` e pelo campo a que se ligam, e a situação da camada
 * por extenso. Camada sem item aparece, dizendo que veio vazia, e camada que o
 * comando não consultou aparece dizendo que não foi consultada: as duas coisas
 * são diferentes, e silêncio faria uma passar pela outra (D-123).
 *
 * Nenhum texto livre da base é copiado. Saem `id` e nome de campo, e os dois
 * passam pelos três filtros de texto antes de irem para o arquivo (RP-004, RP-006,
 * RP-007). As frases daqui são fixas, e há teste passando cada uma pelos filtros.
 */

export interface ProblemaDeConhecimento {
  arquivo: string
  campo: string
  mensagem: string
}

/**
 * A base de conhecimento não pode ser usada. `validacao`: ela reprovou em
 * `validarPasta`, e o `bun run validar-conhecimento` mostra o mesmo. `leitura`: ela
 * passa no validador e o comando parou ao ler um item, por identificador que os
 * filtros recusam ou por ticker quase igual ao pedido. A mensagem de cada caso é
 * outra, porque mandar rodar um validador que sai com zero não ajuda ninguém.
 */
export class ErroDeConhecimento extends Error {
  readonly problemas: ProblemaDeConhecimento[]
  readonly origem: 'validacao' | 'leitura'
  constructor(problemas: ProblemaDeConhecimento[], origem: 'validacao' | 'leitura') {
    super(problemas.map((p) => `${p.arquivo}, ${p.campo}: ${p.mensagem}`).join('\n'))
    this.problemas = problemas
    this.origem = origem
    this.name = 'ErroDeConhecimento'
  }
}

export const MENSAGENS_DE_CONHECIMENTO = {
  validacao:
    'RF-101, D-139: a base de conhecimento não passou na validação, e o comando não roda ' +
    'sobre base reprovada. Rode bun run validar-conhecimento',
  leitura:
    'RF-126, D-139: a base passa na validação, e o comando parou ao ler um item dela. O ' +
    'validador não acusa este caso: a correção é na base, e cada problema diz o que o comando ' +
    'recusou',
} as const

/** Um arquivo de `conhecimento/`, como a validação o leu. */
export interface DocumentoDaBase {
  caminho: string
  documento: unknown
}

/** O que o comando usa de `conhecimento/`, um documento por arquivo, por tipo. */
export interface Conhecimento {
  playbooks: DocumentoDaBase[]
  mecanismos: DocumentoDaBase[]
  heuristicas: DocumentoDaBase[]
  notas: DocumentoDaBase[]
  eventos: DocumentoDaBase[]
}

function paraExibir(raiz: string, arquivo: string): string {
  const rel = relative(raiz, arquivo)
  return rel.startsWith('..') || isAbsolute(rel) ? arquivo : rel
}

/**
 * RF-101, D-139: valida `conhecimento/` inteira e só então entrega os documentos.
 * Se qualquer arquivo reprova, lança, e o comando não calcula. Sem isto, um item
 * malformado ficaria de fora da cobertura em silêncio, porque as leituras do
 * pacote pulam o que não tem a forma mínima, e a camada sairia menor do que a
 * base diz, com aparência de completa.
 *
 * Os documentos entregues são os que a validação examinou, da mesma leitura. O
 * comando não relê `conhecimento/` depois de validar, nem para o playbook: com uma
 * segunda leitura, uma nota editada entre as duas entraria sem ter sido validada, e
 * a restrição de modelo dela podia sumir do cálculo (revisão da PR #35).
 *
 * Só lê. Não grava nem altera nada em `conhecimento/` (RP-008).
 */
export function carregarConhecimento(raiz: string): Conhecimento {
  const { documentos, problemas } = validarPasta(join(raiz, 'conhecimento'))
  if (problemas.length > 0) {
    throw new ErroDeConhecimento(
      problemas.map((p) => ({ ...p, arquivo: paraExibir(raiz, p.arquivo) })),
      'validacao',
    )
  }
  const conhecimento: Conhecimento = {
    playbooks: [],
    mecanismos: [],
    heuristicas: [],
    notas: [],
    eventos: [],
  }
  for (const { tipo, caminho, documento } of documentos) {
    conhecimento[tipo].push({ caminho, documento })
  }
  return conhecimento
}

/** O fuso da data do cálculo (D-139). */
export const FUSO_DO_CALCULO = 'America/Sao_Paulo'

/**
 * D-139: a data do cálculo, AAAA-MM-DD, no horário de Brasília. É contra ela que a
 * validade do evento é comparada (RF-110). Em UTC, um evento que vale até o dia 15
 * sumiria às 21h do dia 15 em Brasília, três horas antes do fim do dia de validade.
 */
export function dataDoCalculo(agora: Date): string {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_DO_CALCULO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(agora)
  const parte = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? ''
  return `${parte('year')}-${parte('month')}-${parte('day')}`
}

export const DataDoCalculo = z.strictObject({
  data: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/),
  fuso: z.literal(FUSO_DO_CALCULO),
})

/** As quatro camadas, na ordem da seção 1.4 dos requisitos, do geral ao específico. */
export const CAMADAS = ['geral', 'playbook', 'nota_de_ativo', 'evento'] as const
export type NomeDeCamada = (typeof CAMADAS)[number]

export const BASE_E_NAO_EMPRESA = 'A camada vazia descreve a base de conhecimento, e não a empresa.'

const SEM_ATIVO =
  'Não consultada: o arquivo de entrada não informou o ativo. Sem o ativo o comando não ' +
  'procura registro por ticker, e isso não diz se a base tem ou não tem registro.'

/**
 * A situação de cada camada, por extenso. Texto fixo, em vocabulário factual
 * (RP-004): fala da base e do que o comando leu, e não da empresa. A camada de
 * ativo é descrita pelo que o RF-109 diz que ela registra, característica
 * estrutural, porque a palavra solta que dá nome ao arquivo é gatilho de RP-001.
 */
export const SITUACOES = {
  geral: {
    com_itens:
      'Consultada. Os itens listados são os mecanismos de cálculo e as heurísticas de escopo ' +
      'geral que se aplicam ao playbook e ao modelo deste cálculo.',
    vazia:
      'Consultada, e veio vazia: nenhum mecanismo de cálculo nem heurística de escopo geral da ' +
      `base se aplica ao playbook e ao modelo deste cálculo. ${BASE_E_NAO_EMPRESA}`,
  },
  playbook: {
    com_itens:
      'Consultada. Os itens listados são os mecanismos de cálculo e as heurísticas que a base ' +
      'liga a este playbook pelo nome, e as heurísticas escritas dentro do playbook.',
    vazia:
      'Consultada, e veio vazia: a base não liga mecanismo de cálculo nem heurística a este ' +
      `playbook pelo nome, e o playbook não traz heurística própria. ${BASE_E_NAO_EMPRESA}`,
  },
  nota_de_ativo: {
    nao_consultada: SEM_ATIVO,
    com_itens:
      'Consultada pelo ticker informado. Os itens listados são os registros de característica ' +
      'estrutural (RF-109) que a base liga a esse ticker neste playbook.',
    vazia:
      'Consultada pelo ticker informado, e veio vazia: a base não tem registro de característica ' +
      `estrutural (RF-109) ligado a esse ticker neste playbook. ${BASE_E_NAO_EMPRESA}`,
  },
  evento: {
    nao_consultada: SEM_ATIVO,
    com_itens:
      'Consultada pelo ticker informado. Os itens listados são os eventos que a base liga a esse ' +
      'ticker e que estão vigentes na data do cálculo. Evento vencido não aparece (RF-110).',
    vazia:
      'Consultada pelo ticker informado, e veio vazia: a base não tem evento vigente ligado a ' +
      `esse ticker na data do cálculo. Evento vencido não aparece (RF-110). ${BASE_E_NAO_EMPRESA}`,
  },
} as const

/** As frases de uma camada. Sem `nao_consultada`, a camada é sempre consultada. */
export interface TextosDeCamada {
  com_itens: string
  vazia: string
  nao_consultada?: string
}

/**
 * A situação que corresponde ao que a camada tem. Uma só por combinação. Os textos
 * são os do cálculo, a menos que quem chama passe outros: o levantamento geral não
 * tem playbook nem cálculo, e as frases dele dizem isso (D-139).
 */
export function situacaoDe(
  camada: NomeDeCamada,
  consultada: boolean,
  itens: number,
  textos: TextosDeCamada = SITUACOES[camada],
): string {
  if (!consultada) return textos.nao_consultada ?? ''
  return itens > 0 ? textos.com_itens : textos.vazia
}

/**
 * Tipo do item. `heuristica_do_playbook` é a heurística escrita dentro do arquivo
 * do playbook, em `heuristicas_de_leitura`; `heuristica` é a de arquivo próprio.
 * Os nomes dizem onde o item mora, para quem lê achar o arquivo.
 */
export const TIPOS_DE_ITEM = [
  'mecanismo',
  'heuristica',
  'heuristica_do_playbook',
  'nota_de_ativo',
  'evento',
] as const

/**
 * D-139, item 6: o que é copiado da base passa pelos três filtros de texto,
 * valorativo, valor de premissa e probabilidade. `id` e nome de campo são texto
 * livre no schema do item, e sem o filtro aqui a cobertura seria o caminho por
 * onde texto de fora das frases fixas chega ao arquivo de resultado.
 */
export const copiadoDaBase = (campo: string) => textoSemValorNemProbabilidade(campo, 'RF-126, D-139')

export const ItemDeCobertura = z.strictObject({
  tipo: z.enum(TIPOS_DE_ITEM),
  id: copiadoDaBase('id copiado da base'),
  campo: copiadoDaBase('campo copiado da base').nullable(),
})

export type ItemDeCobertura = z.infer<typeof ItemDeCobertura>

/**
 * Uma camada. O refinamento confere que a situação é a que corresponde ao que a
 * camada tem: camada não consultada não traz item, e a frase de camada vazia não
 * acompanha lista com item, nem o contrário.
 */
export const esquemaDeCamada = <N extends NomeDeCamada>(nome: N, textos?: TextosDeCamada) =>
  z
    .strictObject({
      camada: z.literal(nome),
      consultada: z.boolean(),
      situacao: z.string(),
      itens: z.array(ItemDeCobertura),
    })
    .superRefine((lida, ctx) => {
      const esperada = situacaoDe(nome, lida.consultada, lida.itens.length, textos)
      if (!lida.consultada && lida.itens.length > 0) {
        ctx.addIssue({
          code: 'custom',
          message: `RF-126: a camada ${nome} não foi consultada e traz item`,
        })
      }
      if (esperada === '' || lida.situacao !== esperada) {
        ctx.addIssue({
          code: 'custom',
          path: ['situacao'],
          message: `RF-126: a situação da camada ${nome} não corresponde ao que a camada traz`,
        })
      }
    })

/** As quatro camadas, sempre as quatro e sempre na ordem da seção 1.4. */
export const CoberturaPorCamada = z.tuple([
  esquemaDeCamada('geral'),
  esquemaDeCamada('playbook'),
  esquemaDeCamada('nota_de_ativo'),
  esquemaDeCamada('evento'),
])

export type CoberturaPorCamada = z.infer<typeof CoberturaPorCamada>

function porTipoEId(a: ItemDeCobertura, b: ItemDeCobertura): number {
  return a.tipo === b.tipo ? a.id.localeCompare(b.id) : a.tipo.localeCompare(b.tipo)
}

/** Monta uma camada com a situação que corresponde ao que ela tem. */
export function montarCamada<N extends NomeDeCamada>(
  nome: N,
  consultada: boolean,
  itens: ItemDeCobertura[],
  textos?: TextosDeCamada,
): { camada: N; consultada: boolean; situacao: string; itens: ItemDeCobertura[] } {
  const ordenados = [...itens].sort(porTipoEId)
  return {
    camada: nome,
    consultada,
    situacao: situacaoDe(nome, consultada, ordenados.length, textos),
    itens: ordenados,
  }
}

/**
 * As camadas de nota de ativo e de evento. O cálculo e o levantamento geral leem
 * a base do mesmo jeito, e só as frases mudam: quem chama pode passar as suas.
 */
export function camadasDoAtivo(
  ativo: string | undefined,
  notas: NotaDoAtivo[],
  conhecimento: Conhecimento,
  data: string,
  textos?: { nota_de_ativo: TextosDeCamada; evento: TextosDeCamada },
) {
  const consultada = ativo !== undefined
  const eventos = consultada ? eventosVigentesDoAtivo(ativo, data, conhecimento.eventos) : []
  return [
    montarCamada(
      'nota_de_ativo',
      consultada,
      notas.map((n) => ({ tipo: 'nota_de_ativo' as const, id: n.id, campo: null })),
      textos?.nota_de_ativo,
    ),
    montarCamada(
      'evento',
      consultada,
      eventos.map((e) => ({ tipo: 'evento' as const, id: e.id, campo: e.campo })),
      textos?.evento,
    ),
  ] as const
}

/**
 * Passa o que foi montado pelo schema. O que não passa é identificador da base
 * que os filtros recusaram, e vira erro de conhecimento, e não de entrada: o
 * arquivo do usuário não tem o que corrigir.
 */
export function conferirCopiados<T>(esquema: z.ZodType<T>, montado: unknown): T {
  const lido = esquema.safeParse(montado)
  if (lido.success) return lido.data
  throw new ErroDeConhecimento(
    lido.error.issues.map((i) => ({
      arquivo: 'conhecimento/',
      campo: i.path.map(String).join('.') || '(cobertura)',
      mensagem: i.message,
    })),
    'leitura',
  )
}

/**
 * D-139: se a base tem nota ou evento com `ativo` quase igual ao ticker pedido, o
 * comando para. Sem isto a camada sairia dizendo que a base não tem nada para o
 * ticker, e a restrição de modelo de uma nota escrita em minúsculas não valeria.
 */
export function conferirTickersDaBase(ativo: string | undefined, conhecimento: Conhecimento): void {
  if (ativo === undefined) return
  const grupos = [
    ['conhecimento/notas/', conhecimento.notas],
    ['conhecimento/eventos/', conhecimento.eventos],
  ] as const
  const problemas = grupos.flatMap(([pasta, itens]) =>
    ativosQuaseIguais(ativo, itens).map((q) => ({
      arquivo: pasta,
      campo: 'ativo',
      mensagem:
        `RF-126, D-139: o item ${q.id} declara o ativo "${q.ativo}", que é quase o ticker ` +
        `pedido, ${ativo}, e não é ele. A ligação é exata, e o comando não afirma camada vazia ` +
        'com um item assim na base',
    })),
  )
  if (problemas.length > 0) throw new ErroDeConhecimento(problemas, 'leitura')
}

/**
 * Monta a cobertura de um cálculo. Espera conhecimento já validado, e o modelo já
 * conferido contra o playbook (RF-206): `itensQueSeAplicam` lança nos dois casos.
 *
 * Geral: item de escopo geral que se aplica ao playbook e ao modelo, com ou sem
 * conceito. Playbook: item que declara este playbook na lista, mais a heurística
 * escrita dentro dele. Nota de ativo: nota do ticker, sem `playbook` ou com o deste
 * cálculo. Evento: evento do ticker vigente na data.
 *
 * O playbook da cobertura é o do cálculo, o que `carregarPlaybook` escolheu pelo nome
 * do arquivo. A lista inteira não vai para `itensQueSeAplicam`, que acha o playbook
 * pelo `id` de dentro: com dois arquivos de mesmo `id`, a cobertura descreveria um e
 * o cálculo usaria o outro (revisão da PR #35).
 */
export function montarCobertura(parametros: {
  conhecimento: Conhecimento
  playbook: Playbook
  modelo: string
  ativo: string | undefined
  data: string
}): { cobertura: CoberturaPorCamada; notas: NotaDoAtivo[] } {
  const { conhecimento, playbook, modelo, ativo, data } = parametros
  conferirTickersDaBase(ativo, conhecimento)
  const aplicaveis = itensQueSeAplicam(
    playbook.id,
    { modelo },
    [{ documento: playbook }],
    conhecimento.mecanismos,
    conhecimento.heuristicas,
  )
  const item = (a: (typeof aplicaveis)[number]): ItemDeCobertura => ({
    tipo: a.tipo,
    id: a.id,
    campo: a.campo,
  })
  const embutidas: ItemDeCobertura[] = (playbook.heuristicas_de_leitura ?? []).map((h) => ({
    tipo: 'heuristica_do_playbook',
    id: h.id,
    campo: h.campo_relacionado ?? null,
  }))
  const notas =
    ativo === undefined ? [] : notasDoAtivo(ativo, { playbook: playbook.id }, conhecimento.notas)

  const cobertura = conferirCopiados(CoberturaPorCamada, [
    montarCamada('geral', true, aplicaveis.filter((a) => a.via !== 'lista').map(item)),
    montarCamada('playbook', true, [...aplicaveis.filter((a) => a.via === 'lista').map(item), ...embutidas]),
    ...camadasDoAtivo(ativo, notas, conhecimento, data),
  ])
  return { cobertura, notas }
}

/**
 * RF-109, RF-206, D-139: nota do ativo que restringe os modelos e não inclui o
 * modelo pedido faz o comando recusar o cálculo. A nota só restringe: a checagem
 * da pasta já garante que a lista dela está contida na do playbook.
 */
export function conferirRestricaoDeModelo(notas: NotaDoAtivo[], modelo: string, ativo: string): void {
  const problemas = notas
    .filter((n) => n.modelos_habilitados !== null && !n.modelos_habilitados.includes(modelo))
    .map((n) => ({
      caminho: 'modelo',
      mensagem:
        `RF-109, RF-206: o registro ${n.id} da base restringe os modelos habilitados para o ` +
        `ativo ${ativo} a ${(n.modelos_habilitados ?? []).join(', ')}, e o modelo "${modelo}" ` +
        'não está entre eles',
    }))
  if (problemas.length > 0) throw new ErroDeEntrada(problemas)
}
