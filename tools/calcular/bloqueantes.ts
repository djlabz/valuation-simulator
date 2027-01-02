/**
 * Leitura das premissas BLOQUEANTES em aberto no arquivo de premissas de
 * interpretação de uma engine (D-105, D-123).
 *
 * O arquivo é markdown escrito à mão, então a leitura é estreita e falha fechada:
 * seção ausente, seção repetida (D-153), seção sem item ou item sem estado lançam,
 * e o comando não grava resultado. Lista vazia por defeito de leitura diria que o resultado é
 * confiável, que é o erro que este módulo existe para não cometer.
 *
 * O formato lido é o que os dois arquivos de premissas já usam:
 *
 *   ## BLOQUEANTE
 *   ### A1. Título
 *   **Estado:** ABERTA.
 *
 * Aberta é toda premissa cujo estado não começa com CONFERIDA, com ou sem
 * negrito. O estado é copiado como está, o parágrafo inteiro que começa em
 * **Estado:**, com as quebras de linha trocadas por espaço, sem resumo.
 */

export interface PremissaBloqueante {
  id: string
  titulo: string
  estado: string
}

export class ErroDeLeituraDePremissas extends Error {
  constructor(arquivo: string, mensagem: string) {
    super(`${arquivo}: ${mensagem}. Sem a lista de BLOQUEANTES o resultado não sai (D-123)`)
    this.name = 'ErroDeLeituraDePremissas'
  }
}

const TITULO_DA_SECAO = '## BLOQUEANTE'
const ITEM = /^### ([A-Za-z]+\d+)\. (.+)$/
// Casa também o marcador sem nada depois: um segundo **Estado:** vazio precisa
// cair na checagem de duplicado, e um único vazio na de valor vazio (revisão da PR #20)
const ESTADO = /^\*\*Estado:\*\*(.*)$/
const CONFERIDA = /^\**CONFERIDA\b/

export function lerBloqueantes(texto: string, arquivo: string): PremissaBloqueante[] {
  const linhas = texto.split(/\r?\n/)
  const secoes = linhas.flatMap((linha, indice) => (linha.trim() === TITULO_DA_SECAO ? [indice] : []))
  const inicio = secoes[0]
  if (inicio === undefined) {
    throw new ErroDeLeituraDePremissas(arquivo, `seção "${TITULO_DA_SECAO}" não encontrada`)
  }
  // Seção repetida aborta (D-153): a segunda é título de nível dois e fechava a
  // primeira, e as premissas dela ficavam de fora da lista em silêncio. A repetição
  // se reconhece como a primeira, pela linha sem os espaços das pontas
  if (secoes.length > 1) {
    const numeros = secoes.map((indice) => String(indice + 1))
    const ultima = numeros.pop() as string
    throw new ErroDeLeituraDePremissas(
      arquivo,
      `seção "${TITULO_DA_SECAO}" aparece mais de uma vez, nas linhas ${numeros.join(', ')} e ${ultima}`,
    )
  }
  const fimRelativo = linhas.slice(inicio + 1).findIndex((linha) => /^## /.test(linha))
  const secao = fimRelativo === -1 ? linhas.slice(inicio + 1) : linhas.slice(inicio + 1, inicio + 1 + fimRelativo)

  const itens: PremissaBloqueante[] = []
  let atual: { id: string; titulo: string; estado: string | null } | null = null
  // o parágrafo do estado continua nas linhas seguintes até a primeira linha vazia
  let lendoEstado = false
  const fechar = () => {
    if (atual === null) return
    if (atual.estado === null) {
      throw new ErroDeLeituraDePremissas(arquivo, `premissa ${atual.id} sem linha **Estado:**`)
    }
    itens.push({ id: atual.id, titulo: atual.titulo, estado: atual.estado })
  }
  for (const linha of secao) {
    const item = ITEM.exec(linha)
    if (item !== null) {
      fechar()
      lendoEstado = false
      atual = { id: item[1] as string, titulo: (item[2] as string).trim(), estado: null }
      continue
    }
    // Título indentado, de qualquer nível, e título de nível 3 ou mais fora do
    // formato abortam: o markdown aceita os dois como título, e pular a linha
    // deixaria a premissa dela de fora da lista em silêncio (revisão da PR #19)
    if (/^\s+#{1,6}(\s|$)/.test(linha) || /^#{3,6}(\s|$)/.test(linha)) {
      throw new ErroDeLeituraDePremissas(arquivo, `título de premissa fora do formato: "${linha}"`)
    }
    const estado = ESTADO.exec(linha)
    // Segundo **Estado:** no mesmo item aborta, inclusive colado no parágrafo do
    // primeiro: a linha pode ser o estado de uma premissa cujo título não foi lido
    if (estado !== null && atual !== null && atual.estado !== null) {
      throw new ErroDeLeituraDePremissas(arquivo, `premissa ${atual.id} com mais de uma linha **Estado:**`)
    }
    // **Estado:** antes do primeiro título aborta: é o estado de uma premissa
    // cujo título não foi lido, e pular a linha deixaria a premissa de fora da
    // lista em silêncio (classificação do Stryker em tools/calcular/, D-139)
    if (estado !== null && atual === null) {
      throw new ErroDeLeituraDePremissas(arquivo, `linha **Estado:** antes de qualquer título de premissa: "${linha}"`)
    }
    if (lendoEstado && atual !== null && atual.estado !== null) {
      if (linha.trim() === '') {
        lendoEstado = false
      } else {
        atual.estado = `${atual.estado} ${linha.trim()}`
      }
      continue
    }
    if (estado !== null && atual !== null) {
      const valor = (estado[1] as string).trim()
      if (valor === '') {
        throw new ErroDeLeituraDePremissas(arquivo, `premissa ${atual.id} com **Estado:** vazio`)
      }
      atual.estado = valor
      lendoEstado = true
    }
  }
  fechar()
  if (itens.length === 0) {
    throw new ErroDeLeituraDePremissas(arquivo, `seção "${TITULO_DA_SECAO}" sem nenhuma premissa`)
  }
  return itens
}

/** As BLOQUEANTES cujo estado não começa com CONFERIDA. */
export function bloqueantesAbertas(texto: string, arquivo: string): PremissaBloqueante[] {
  return lerBloqueantes(texto, arquivo).filter((p) => !CONFERIDA.test(p.estado))
}
