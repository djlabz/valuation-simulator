import { z } from 'zod'

/**
 * As leituras que a cobertura por camada precisa além de `itensQueSeAplicam`
 * (RF-126, D-135, D-136, D-139): os itens de escopo geral sem playbook na frente,
 * as notas de um ativo e os eventos vigentes de um ativo numa data.
 *
 * Funções puras e sem efeito sobre o que recebem (RP-008). A data vem por
 * parâmetro: quem lê o relógio é quem chama. Esperam conhecimento já validado,
 * como `itensQueSeAplicam`: item sem a forma mínima fica de fora, e por isso quem
 * chama valida a pasta antes (D-139).
 *
 * Nada aqui copia texto livre da base. Saem `id`, nome de campo, de conceito, de
 * modelo e de playbook, e a data de validade.
 */

/** Identificador sem os espaços das pontas, como o schema o aceita. */
const identificador = () => z.string().trim().min(1)

const ItemGeralLido = z.object({
  id: identificador(),
  playbooks: z.array(z.string()).optional(),
  escopo: z.literal('geral').optional(),
  modelo: identificador().optional(),
  conceito_relacionado: identificador().optional(),
})

/** Mecanismo ou heurística de escopo geral, com o que o item declara. */
export interface ItemDeEscopoGeral {
  tipo: 'mecanismo' | 'heuristica'
  id: string
  /** Conceito que o item aponta, ou null quando vale sem se ligar a premissa. */
  conceito: string | null
  /** Modelo que o item declara, ou null quando vale em qualquer modelo. */
  modelo: string | null
}

/**
 * D-136, D-139: todos os itens de escopo geral da base, sem playbook na frente. É
 * o que o levantamento geral entrega para ativo sem playbook. Sem playbook não há
 * premissa a que ligar o item, então sai o conceito que ele declara, e não um
 * campo. A ordem é a de tipo e id, alfabética.
 */
export function itensDeEscopoGeral(
  mecanismos: { documento: unknown }[],
  heuristicas: { documento: unknown }[],
): ItemDeEscopoGeral[] {
  const itens: ItemDeEscopoGeral[] = []
  const grupos: [ItemDeEscopoGeral['tipo'], { documento: unknown }[]][] = [
    ['heuristica', heuristicas],
    ['mecanismo', mecanismos],
  ]
  for (const [tipo, documentos] of grupos) {
    for (const { documento } of documentos) {
      const lido = ItemGeralLido.safeParse(documento)
      if (!lido.success) continue
      // os dois ou nenhum: a forma já foi recusada pelo schema (D-135)
      if (lido.data.escopo !== 'geral' || lido.data.playbooks !== undefined) continue
      itens.push({
        tipo,
        id: lido.data.id,
        conceito: lido.data.conceito_relacionado ?? null,
        modelo: lido.data.modelo ?? null,
      })
    }
  }
  return itens.sort((a, b) =>
    a.tipo === b.tipo ? a.id.localeCompare(b.id) : a.tipo.localeCompare(b.tipo),
  )
}

const NotaLida = z.object({
  id: identificador(),
  ativo: identificador(),
  playbook: identificador().optional(),
  sobreescreve: z
    .object({ modelos_habilitados: z.array(identificador()).optional() })
    .optional(),
})

/** Nota de um ativo, com o que a cobertura e a restrição de modelo precisam. */
export interface NotaDoAtivo {
  id: string
  /** Playbook que a nota declara, ou null quando não declara. */
  playbook: string | null
  /** Lista a que a nota restringe os modelos (RF-109), ou null quando não restringe. */
  modelos_habilitados: string[] | null
}

/**
 * RF-109, D-139: as notas ligadas a um ativo, pelo campo `ativo`, em comparação
 * exata. Com `playbook` nas opções, ficam só as notas sem `playbook` declarado ou
 * com aquele playbook: nota escrita para outro playbook não vale no cálculo deste.
 * Sem a opção, saem todas as notas do ativo, cada uma com o playbook que declara.
 * A ordem é a de id, alfabética.
 */
export function notasDoAtivo(
  ativo: string,
  opcoes: { playbook?: string },
  notas: { documento: unknown }[],
): NotaDoAtivo[] {
  const tickerPedido = ativo.trim()
  const doAtivo: NotaDoAtivo[] = []
  for (const { documento } of notas) {
    const lida = NotaLida.safeParse(documento)
    if (!lida.success) continue
    if (lida.data.ativo !== tickerPedido) continue
    const playbook = lida.data.playbook ?? null
    if (opcoes.playbook !== undefined && playbook !== null && playbook !== opcoes.playbook.trim()) {
      continue
    }
    doAtivo.push({
      id: lida.data.id,
      playbook,
      modelos_habilitados: lida.data.sobreescreve?.modelos_habilitados ?? null,
    })
  }
  return doAtivo.sort((a, b) => a.id.localeCompare(b.id))
}

const ComAtivo = z.object({ id: identificador(), ativo: identificador() })

/** Só letras e dígitos, em maiúsculas: a forma em que dois tickers se comparam por cima. */
function semForma(ticker: string): string {
  return ticker.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

/** Nota ou evento cujo `ativo` é quase o ticker pedido, e não é ele. */
export interface AtivoQuaseIgual {
  id: string
  /** O `ativo` como o item o declara. */
  ativo: string
}

/**
 * D-139: a ligação entre o ativo pedido e a nota ou o evento é exata, e o schema
 * de nota e de evento não confere a forma do `ativo`. Um item escrito com `bbas3`
 * ou `BBAS-3` nunca seria achado por quem pede `BBAS3`, e a camada sairia dizendo
 * que a base não tem nada para o ticker, com a restrição de modelo da nota sem
 * efeito. Esta leitura acha esses itens, para quem chama parar em vez de afirmar
 * camada vazia. A ordem é a de id, alfabética.
 */
export function ativosQuaseIguais(ativo: string, itens: { documento: unknown }[]): AtivoQuaseIgual[] {
  const tickerPedido = ativo.trim()
  const quase: AtivoQuaseIgual[] = []
  for (const { documento } of itens) {
    const lido = ComAtivo.safeParse(documento)
    if (!lido.success) continue
    if (lido.data.ativo === tickerPedido) continue
    if (semForma(lido.data.ativo) !== semForma(tickerPedido)) continue
    quase.push({ id: lido.data.id, ativo: lido.data.ativo })
  }
  return quase.sort((a, b) => a.id.localeCompare(b.id))
}

const DATA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/

const EventoLido = z.object({
  id: identificador(),
  ativo: identificador(),
  campo_relacionado: identificador().optional(),
  validade_ate: z.string().regex(DATA),
})

/** Evento de um ativo, vigente na data de referência. */
export interface EventoVigente {
  id: string
  /** Premissa a que o evento se liga, como o evento declara, ou null. */
  campo: string | null
  validade_ate: string
}

/**
 * RF-110, RF-910, D-139: os eventos ligados a um ativo, pelo campo `ativo`, que
 * estão vigentes na data de referência. Vigente é o evento com `validade_ate`
 * igual ou posterior à data: o dia da validade ainda conta. Evento vencido não
 * aparece, e o arquivo dele não é tocado (RP-008).
 *
 * As duas datas são texto AAAA-MM-DD, e nesse formato a ordem do texto é a ordem
 * do calendário. Data de referência fora do formato é erro de quem chama, e lança,
 * em vez de devolver lista vazia que pareceria ativo sem evento. A ordem é a de id,
 * alfabética.
 */
export function eventosVigentesDoAtivo(
  ativo: string,
  dataDeReferencia: string,
  eventos: { documento: unknown }[],
): EventoVigente[] {
  if (!DATA.test(dataDeReferencia)) {
    throw new Error(
      `RF-110, D-139: a data de referência "${dataDeReferencia}" não está no formato AAAA-MM-DD`,
    )
  }
  const tickerPedido = ativo.trim()
  const vigentes: EventoVigente[] = []
  for (const { documento } of eventos) {
    const lido = EventoLido.safeParse(documento)
    if (!lido.success) continue
    if (lido.data.ativo !== tickerPedido) continue
    if (lido.data.validade_ate < dataDeReferencia) continue
    vigentes.push({
      id: lido.data.id,
      campo: lido.data.campo_relacionado ?? null,
      validade_ate: lido.data.validade_ate,
    })
  }
  return vigentes.sort((a, b) => a.id.localeCompare(b.id))
}
