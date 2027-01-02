import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { describe, expect, it } from 'vitest'

/**
 * O documento de requisitos e conhecimento/playbooks/ precisam continuar iguais
 * (D-064, D-065).
 *
 * A divergência anterior nasceu de os dois lados serem iguais num dia e ninguém
 * garantir o dia seguinte. Levou dois passos para alguém notar. Este teste é a
 * garantia do dia seguinte.
 *
 * Como os blocos são localizados: por conteúdo, não por posição nem por título.
 * Cada bloco ```yaml do documento é parseado, e vale como playbook o que tiver
 * `id` e `modelos_habilitados` no topo. O casamento com o arquivo é pelo `id`.
 *
 * Sobrevive a renumerar seção, reordenar, renomear título, inserir seção antes da
 * 9 e acrescentar outros blocos YAML, como os exemplos de nota e de evento da 9.5.
 * Não sobrevive a trocar a cerca ```yaml por outra coisa, a tirar o bloco, nem a
 * mudar o `id` dentro dele, e nenhum dos três deveria sobreviver.
 */
const RAIZ = resolve(import.meta.dirname, '../../..')
const PASTA_PLAYBOOKS = join(RAIZ, 'conhecimento', 'playbooks')

/**
 * Nome fixo, sem versão (D-119). A versão mora só no cabeçalho, e nem patch nem
 * minor renomeiam o arquivo.
 */
const NOME_DO_DOCUMENTO = 'REQUISITOS-valuation-simulator.md'

/**
 * Toda outra entrada de docs/ cujo nome contém o do documento, em qualquer caixa.
 * É a compensação da D-119: com nome fixo, uma cópia antiga ao lado seria a
 * desatualizada, e o teste da seção 9 leria só a de nome fixo sem ninguém notar a
 * outra. Contém, e não começa com, porque "Cópia de ..." também é cópia (revisão
 * da PR #17).
 */
function copiasDoDocumento(nomes: string[]): string[] {
  const radical = 'requisitos-valuation-simulator'
  return nomes.filter(
    (nome) => nome !== NOME_DO_DOCUMENTO && nome.toLowerCase().includes(radical),
  )
}

function caminhoDoDocumento(): string {
  return join(RAIZ, 'docs', NOME_DO_DOCUMENTO)
}

describe('D-119, o documento de requisitos tem nome fixo', () => {
  it('existe em docs/ com o nome fixo', () => {
    expect(readdirSync(join(RAIZ, 'docs'))).toContain(NOME_DO_DOCUMENTO)
  })

  it('não coexiste com outra cópia, de nome versionado ou não', () => {
    expect(copiasDoDocumento(readdirSync(join(RAIZ, 'docs')))).toEqual([])
  })

  it('reconhece como cópia qualquer variação do nome, com prefixo, sufixo ou caixa diferente', () => {
    const nomes = [
      NOME_DO_DOCUMENTO,
      'REQUISITOS-valuation-simulator-v2.5.md',
      'REQUISITOS-valuation-simulator-2.6.md',
      'REQUISITOS-valuation-simulator (1).md',
      'Cópia de REQUISITOS-valuation-simulator.md',
      'requisitos-valuation-simulator.md',
      'premissas-de-interpretacao-fcff-por-concessao.md',
    ]
    expect(copiasDoDocumento(nomes)).toEqual(nomes.slice(1, 6))
  })
})

interface BlocoDeDocumento {
  id: string
  texto: string
  linha: number
}

interface BlocoYaml {
  objeto: Record<string, unknown>
  texto: string
  linha: number
}

/**
 * Todo bloco ```yaml de um texto que o YAML lê como objeto. O texto do bloco sai
 * sem as quebras de linha do fim, que é como a comparação com o arquivo o usa.
 */
function blocosYaml(documento: string): BlocoYaml[] {
  const linhas = documento.split('\n')
  const blocos: BlocoYaml[] = []
  for (let i = 0; i < linhas.length; i += 1) {
    if (linhas[i]?.trim() !== '```yaml') continue
    let fim = i + 1
    while (fim < linhas.length && linhas[fim]?.trim() !== '```') fim += 1
    const texto = linhas.slice(i + 1, fim).join('\n').replace(/\n+$/, '')
    let analisado: unknown
    try {
      analisado = parseYaml(texto)
    } catch {
      continue
    }
    if (analisado !== null && typeof analisado === 'object' && !Array.isArray(analisado)) {
      blocos.push({ objeto: analisado as Record<string, unknown>, texto, linha: i + 1 })
    }
    i = fim
  }
  return blocos
}

function playbooksDoTexto(documento: string): BlocoDeDocumento[] {
  return blocosYaml(documento)
    .filter(
      ({ objeto }) =>
        typeof objeto['id'] === 'string' && Array.isArray(objeto['modelos_habilitados']),
    )
    .map(({ objeto, texto, linha }) => ({ id: objeto['id'] as string, texto, linha }))
}

function playbooksDoDocumento(): BlocoDeDocumento[] {
  return playbooksDoTexto(readFileSync(caminhoDoDocumento(), 'utf8'))
}

interface ExemploDoDocumento {
  id: unknown
  linha: number
}

/**
 * Os exemplos de nota de ativo e de evento de um texto, reconhecidos pelo conteúdo
 * do bloco, e não por título, posição nem `id` escrito aqui (D-153, com o acréscimo
 * da abertura): o de nota tem `ativo` e `justificativa` no primeiro nível, e o de
 * evento, `ativo` e `validade_ate`.
 */
function exemplosDoTexto(documento: string): {
  notas: ExemploDoDocumento[]
  eventos: ExemploDoDocumento[]
} {
  const blocos = blocosYaml(documento)
  const comChaves = (...chaves: string[]) =>
    blocos
      .filter(({ objeto }) => chaves.every((chave) => chave in objeto))
      .map(({ objeto, linha }) => ({ id: objeto['id'], linha }))
  return { notas: comChaves('ativo', 'justificativa'), eventos: comChaves('ativo', 'validade_ate') }
}

/**
 * Reprova quando o texto não tem exemplo de nota ou de evento, quando um exemplo
 * não tem `id`, e quando o `id` de um exemplo aparece entre os playbooks (D-153).
 * Até a D-153 o teste trazia `NA-007` e `EV-023` escritos, os exemplos do documento
 * tinham passado a `NA-000` e `EV-000`, e o teste passava com qualquer conteúdo.
 */
function conferirQueExemploNaoViraPlaybook(documento: string): void {
  const { notas, eventos } = exemplosDoTexto(documento)
  expect(notas.length, 'o documento não tem exemplo de nota de ativo').toBeGreaterThan(0)
  expect(eventos.length, 'o documento não tem exemplo de evento').toBeGreaterThan(0)
  const idsDePlaybook = playbooksDoTexto(documento).map((b) => b.id)
  for (const exemplo of [...notas, ...eventos]) {
    expect(typeof exemplo.id, `exemplo da linha ${exemplo.linha} sem id`).toBe('string')
    expect(idsDePlaybook, `exemplo da linha ${exemplo.linha} lido como playbook`).not.toContain(
      exemplo.id,
    )
  }
}

function playbooksDoRepositorio(): Map<string, string> {
  const arquivos = readdirSync(PASTA_PLAYBOOKS).filter((n) => n.endsWith('.yaml'))
  const porId = new Map<string, string>()
  for (const arquivo of arquivos) {
    const texto = readFileSync(join(PASTA_PLAYBOOKS, arquivo), 'utf8').replace(/\n+$/, '')
    const objeto = parseYaml(texto) as Record<string, unknown>
    porId.set(objeto['id'] as string, texto)
  }
  return porId
}

describe('a seção 9 do documento e conhecimento/playbooks/ não podem divergir', () => {
  it('encontra os quatro playbooks dos dois lados', () => {
    const doDocumento = playbooksDoDocumento()
    const doRepositorio = playbooksDoRepositorio()
    expect(doRepositorio.size).toBe(4)
    expect(doDocumento.length).toBe(4)
  })

  it('os dois lados têm exatamente os mesmos ids', () => {
    const idsDoDocumento = playbooksDoDocumento()
      .map((b) => b.id)
      .sort()
    const idsDoRepositorio = [...playbooksDoRepositorio().keys()].sort()
    expect(idsDoDocumento).toEqual(idsDoRepositorio)
  })

  it('cada playbook é idêntico byte a byte nos dois lados, sem contar as quebras de linha do fim', () => {
    const doRepositorio = playbooksDoRepositorio()
    for (const bloco of playbooksDoDocumento()) {
      const doArquivo = doRepositorio.get(bloco.id)
      expect(doArquivo, `playbook ${bloco.id} não existe em conhecimento/playbooks/`).toBeDefined()
      expect(bloco.texto, `divergência em ${bloco.id}, bloco na linha ${bloco.linha}`).toBe(
        doArquivo,
      )
    }
  })

  it('não confunde os exemplos de nota e evento da seção 9.5 com playbook', () => {
    // a nota de exemplo tem modelos_habilitados aninhado em sobreescreve, e cair
    // nessa seria classificar nota como playbook. Os id dos exemplos são lidos do
    // documento (D-153)
    conferirQueExemploNaoViraPlaybook(readFileSync(caminhoDoDocumento(), 'utf8'))
  })
})

describe('D-153, os exemplos de nota e de evento são lidos do documento, e a falta deles reprova', () => {
  const bloco = (...linhas: string[]) => ['```yaml', ...linhas, '```'].join('\n')
  const NOTA = bloco(
    'id: NA-990',
    'ativo: TICKER',
    'sobreescreve:',
    '  modelos_habilitados: [ddm]',
    'justificativa: texto sintetico',
  )
  const EVENTO = bloco('id: EV-990', 'ativo: TICKER', 'validade_ate: 2027-06-30')
  const PLAYBOOK = bloco('id: setor-de-fixture', 'modelos_habilitados: [ddm]')
  const juntar = (...blocos: string[]) => blocos.join('\n\ntexto entre os blocos\n\n')

  it('acha no documento real um exemplo de nota e um de evento, com id, e nenhum é playbook', () => {
    const documento = readFileSync(caminhoDoDocumento(), 'utf8')
    const { notas, eventos } = exemplosDoTexto(documento)
    expect(notas.length).toBeGreaterThan(0)
    expect(eventos.length).toBeGreaterThan(0)
    const idsDePlaybook = playbooksDoTexto(documento).map((b) => b.id)
    expect(idsDePlaybook).toHaveLength(4)
    for (const exemplo of [...notas, ...eventos]) {
      expect(typeof exemplo.id).toBe('string')
      expect(idsDePlaybook).not.toContain(exemplo.id)
    }
  })

  it('reconhece os exemplos pelo conteúdo do bloco, e não pelo id', () => {
    expect(exemplosDoTexto(juntar(PLAYBOOK, NOTA, EVENTO))).toEqual({
      notas: [{ id: 'NA-990', linha: 8 }],
      eventos: [{ id: 'EV-990', linha: 18 }],
    })
    expect(() => conferirQueExemploNaoViraPlaybook(juntar(PLAYBOOK, NOTA, EVENTO))).not.toThrow()
  })

  it('reprova quando não acha exemplo de nota', () => {
    expect(exemplosDoTexto(juntar(PLAYBOOK, EVENTO)).notas).toEqual([])
    expect(() => conferirQueExemploNaoViraPlaybook(juntar(PLAYBOOK, EVENTO))).toThrow(
      /o documento não tem exemplo de nota de ativo/,
    )
  })

  it('reprova quando não acha exemplo de evento', () => {
    expect(exemplosDoTexto(juntar(PLAYBOOK, NOTA)).eventos).toEqual([])
    expect(() => conferirQueExemploNaoViraPlaybook(juntar(PLAYBOOK, NOTA))).toThrow(
      /o documento não tem exemplo de evento/,
    )
  })

  it('reprova quando o exemplo não tem id', () => {
    const semId = bloco('ativo: TICKER', 'justificativa: texto sintetico')
    expect(() => conferirQueExemploNaoViraPlaybook(juntar(semId, EVENTO))).toThrow(
      /exemplo da linha 1 sem id/,
    )
  })

  it('reprova quando o exemplo de nota seria lido como playbook', () => {
    // modelos_habilitados no primeiro nível, que é o que faz um bloco valer como playbook
    const notaComoPlaybook = bloco(
      'id: NA-990',
      'ativo: TICKER',
      'modelos_habilitados: [ddm]',
      'justificativa: texto sintetico',
    )
    expect(() => conferirQueExemploNaoViraPlaybook(juntar(notaComoPlaybook, EVENTO))).toThrow(
      /exemplo da linha 1 lido como playbook/,
    )
  })
})
