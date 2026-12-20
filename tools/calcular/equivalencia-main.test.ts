/**
 * D-140 e D-141: o resultado do exemplo de bancos sai idêntico ao da main.
 *
 * O arquivo `equivalencia/resultado-main-b459541.json` é o que o comando da main,
 * no commit b459541, gravou para `tools/calcular/exemplo-ddm-sintetico.json`, sem
 * edição. Para reproduzir, sem rede, a partir da raiz do repositório (CÓPIA é uma
 * pasta vazia fora do repositório):
 *
 *   git archive b459541 | tar -x -C CÓPIA
 *   cp -a node_modules CÓPIA/node_modules
 *   (cd CÓPIA && bun run calcular tools/calcular/exemplo-ddm-sintetico.json)
 *   cp CÓPIA/analises/<o arquivo gravado> tools/calcular/equivalencia/resultado-main-b459541.json
 *
 * O `cp -a` e não um link para o `node_modules` daqui: os pacotes do workspace são
 * links relativos, e com o link a cópia rodaria o `packages/dominio` deste checkout,
 * e não o da main. O arquivo foi conferido contra uma cópia isolada assim, e só
 * `calculado_em` mudou.
 *
 * sha256 do arquivo: a6a8760103848ab86b933970dc98fd621f4fffd7a94e411e0f2d455aa60dca1c
 *
 * Fora de git, a integridade da cópia sai não verificável, e por isso ela não entra
 * na comparação. "Idêntico" é o da D-141, item 7: igual campo a campo, menos
 * `calculado_em`, `data_do_calculo` e `integridade`, que mudam a cada execução. As
 * três versões mudam por causa do RF-505 e da versão do playbook, e não são
 * ignoradas: o teste afirma o valor da main e o desta versão em cada uma.
 */
import { createHash } from 'node:crypto'
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { executarComando } from './index'

const RAIZ = resolve(import.meta.dirname, '..', '..')
const DA_MAIN = join(import.meta.dirname, 'equivalencia', 'resultado-main-b459541.json')
const SHA256_DA_MAIN = 'a6a8760103848ab86b933970dc98fd621f4fffd7a94e411e0f2d455aa60dca1c'
const ENTRADA = 'tools/calcular/exemplo-ddm-sintetico.json'

/** Mudam a cada execução, e só elas ficam fora da comparação. */
const IGNORADOS = ['calculado_em', 'data_do_calculo', 'integridade']

/** Mudam por versão (RF-505 e versão do playbook): valor da main e desta versão. */
const VERSOES: [string, string, string][] = [
  // 0.3.0 pela D-142: a engine ganhou o papel opcional de capital disponível, que
  // bancos-b3 não usa; o arquivo da main não muda
  ['engine.versao', '0.1.0', '0.3.0'],
  ['resultado.versao_engine', '0.1.0', '0.3.0'],
  ['playbook.versao', '0.8.0', '0.9.0'],
]

const pastas: string[] = []
afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

/**
 * Raiz temporária com o que o comando lê, e a entrada no mesmo caminho relativo que
 * a main usou, para `entrada.arquivo` sair igual.
 */
function raizTemporaria(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'equivalencia-'))
  pastas.push(raiz)
  cpSync(join(RAIZ, 'conhecimento'), join(raiz, 'conhecimento'), { recursive: true })
  for (const arquivo of ['docs/premissas-de-interpretacao-ddm.md', ENTRADA]) {
    mkdirSync(dirname(join(raiz, arquivo)), { recursive: true })
    copyFileSync(join(RAIZ, arquivo), join(raiz, arquivo))
  }
  return raiz
}

/** Cada folha do JSON, pelo caminho, com o valor. Lista e objeto vazios contam como folha. */
function folhas(valor: unknown, caminho = ''): Map<string, unknown> {
  const saida = new Map<string, unknown>()
  const ehObjeto = typeof valor === 'object' && valor !== null
  const filhos = ehObjeto ? Object.entries(valor as Record<string, unknown>) : []
  if (!ehObjeto || filhos.length === 0) {
    saida.set(caminho, valor)
    return saida
  }
  for (const [chave, filho] of filhos) {
    for (const [c, v] of folhas(filho, caminho === '' ? chave : `${caminho}.${chave}`)) saida.set(c, v)
  }
  return saida
}

function daBranch(): Record<string, unknown> {
  const raiz = raizTemporaria()
  const saida = executarComando({
    raiz,
    arquivoDeEntrada: join(raiz, ENTRADA),
    agora: new Date('2026-12-20T13:55:31.428Z'),
  })
  if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
  // o que vale é o arquivo gravado, lido de volta
  return JSON.parse(readFileSync(join(raiz, saida.arquivo), 'utf8'))
}

describe('D-140, D-141: o resultado do exemplo de bancos é o da main', () => {
  it('o arquivo da main é o que foi gravado, pelo sha256', () => {
    expect(createHash('sha256').update(readFileSync(DA_MAIN)).digest('hex')).toBe(SHA256_DA_MAIN)
  })

  it('campo a campo, igual ao da main, menos os ignorados e as três versões', () => {
    const main = folhas(JSON.parse(readFileSync(DA_MAIN, 'utf8')))
    const branch = folhas(daBranch())
    const fora = (caminho: string) =>
      IGNORADOS.some((i) => caminho === i || caminho.startsWith(`${i}.`)) ||
      VERSOES.some(([v]) => caminho === v)

    const daMain = [...main.keys()].filter((c) => !fora(c))
    const desta = [...branch.keys()].filter((c) => !fora(c))
    // os mesmos caminhos, na mesma ordem: nenhum campo some, nenhum aparece, e as
    // chaves de cada ano saem na ordem da main
    expect(desta).toEqual(daMain)
    for (const caminho of daMain) expect(branch.get(caminho), caminho).toEqual(main.get(caminho))
    // a comparação passou por tudo, e não por uma lista vazia
    expect(daMain.length).toBeGreaterThan(150)
    expect(daMain).toContain('resultado.anos.0.basileia_alvo_aplicada')
    expect(daMain).toContain('resultado.anos.2.rwa_fim')
    expect(daMain).toContain('fatos.rwa_atual.valor')
    expect(daMain).toContain('premissas_do_usuario.valores.crescimento_rwa.2')
  })

  it('as três versões: o valor da main e o desta versão', () => {
    const main = folhas(JSON.parse(readFileSync(DA_MAIN, 'utf8')))
    const branch = folhas(daBranch())
    for (const [caminho, naMain, nesta] of VERSOES) {
      expect(main.get(caminho), `main ${caminho}`).toBe(naMain)
      expect(branch.get(caminho), `branch ${caminho}`).toBe(nesta)
    }
  })

  it('os ignorados existem nos dois lados, e só mudam de valor', () => {
    const main = JSON.parse(readFileSync(DA_MAIN, 'utf8')) as Record<string, unknown>
    const branch = daBranch()
    for (const campo of IGNORADOS) {
      expect(Object.hasOwn(main, campo), campo).toBe(true)
      expect(Object.hasOwn(branch, campo), campo).toBe(true)
    }
    expect(Object.keys(branch)).toEqual(Object.keys(main))
  })
})
