import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * O GUIA-DE-USO.md e os atalhos do package.json precisam continuar iguais (D-128, RNF-007).
 *
 * Lista de atalhos escrita à mão diverge do package.json no primeiro atalho novo, que é
 * o caminho da D-064 entre requisitos e playbook. Este teste é a garantia do dia
 * seguinte, nos dois sentidos: atalho sem citação no guia, e citação no guia de atalho
 * que não existe.
 *
 * Regra de escrita que o teste impõe: no guia, `bun run` vem sempre seguido do nome de
 * um atalho. Citação genérica, de caminho ou de placeholder depois de `bun run`
 * reprova, porque não dá para conferir.
 *
 * Limite, declarado (D-128): o teste confere nomes, e não o que o guia diz de cada
 * atalho. Um atalho que muda de comando e mantém o nome continua verde, e a descrição
 * dele no guia passa a depender de leitura humana.
 */
const RAIZ = resolve(import.meta.dirname, '..')

function atalhosDoPackageJson(): string[] {
  const pacote = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8')) as {
    scripts?: Record<string, string>
  }
  return Object.keys(pacote.scripts ?? {}).sort()
}

/** Marca de `bun run` sem nome depois dele, que nunca é nome de atalho e por isso reprova. */
const SEM_NOME = '(bun run sem nome de atalho)'

/**
 * Cada token que vem depois de `bun run` no guia, sem repetição. Toda ocorrência de
 * `bun run` conta, inclusive a que não tem nome depois, como `` `bun run` `` dentro de
 * uma frase: essa vira SEM_NOME e reprova no teste dos inexistentes (revisão da PR #22).
 */
function citadosNoGuia(): string[] {
  const texto = readFileSync(join(RAIZ, 'GUIA-DE-USO.md'), 'utf8')
  const citados = new Set<string>()
  for (const m of texto.matchAll(/\bbun\s+run(?![\w:-])(?:\s+([^\s`|)]+))?/g)) citados.add(m[1] ?? SEM_NOME)
  return [...citados].sort()
}

describe('D-128, o guia de uso e os atalhos do package.json', () => {
  it('nenhum dos dois lados está vazio, para o teste não ficar verde sem substrato (D-052)', () => {
    expect(atalhosDoPackageJson().length).toBeGreaterThan(0)
    expect(citadosNoGuia().length).toBeGreaterThan(0)
  })

  it('todo atalho do package.json aparece no guia como bun run <nome>', () => {
    const citados = new Set(citadosNoGuia())
    const semCitacao = atalhosDoPackageJson().filter((nome) => !citados.has(nome))
    expect(semCitacao).toEqual([])
  })

  it('todo bun run citado no guia é seguido do nome de um atalho que existe', () => {
    const atalhos = new Set(atalhosDoPackageJson())
    const inexistentes = citadosNoGuia().filter((nome) => !atalhos.has(nome))
    expect(inexistentes).toEqual([])
  })
})
