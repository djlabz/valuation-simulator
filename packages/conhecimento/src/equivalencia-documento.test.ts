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

function playbooksDoDocumento(): BlocoDeDocumento[] {
  const linhas = readFileSync(caminhoDoDocumento(), 'utf8').split('\n')
  const blocos: BlocoDeDocumento[] = []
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
    const objeto = analisado as Record<string, unknown> | null
    const ehPlaybook =
      objeto !== null &&
      typeof objeto === 'object' &&
      typeof objeto['id'] === 'string' &&
      Array.isArray(objeto['modelos_habilitados'])
    if (ehPlaybook) {
      blocos.push({ id: objeto['id'] as string, texto, linha: i + 1 })
    }
    i = fim
  }
  return blocos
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

  it('cada playbook é idêntico byte a byte nos dois lados', () => {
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
    // nessa seria classificar nota como playbook
    const ids = playbooksDoDocumento().map((b) => b.id)
    expect(ids).not.toContain('NA-007')
    expect(ids).not.toContain('EV-023')
  })
})
