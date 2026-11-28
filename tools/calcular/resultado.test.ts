import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { textoSemValorDePremissa } from '../../packages/conhecimento/src/comum'
import { AVISO_BLOQUEANTES, ErroDeGravacao, NATUREZA, carimbo, gravarResultado, nomeDoArquivo } from './resultado'

const pastas: string[] = []
afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

/** Os gatilhos de RP-001 da seção 2 do CLAUDE.md, com e sem acento. */
const GATILHOS_RP_001 = [
  /recomenda/i,
  /sugest/i,
  /oportunidade/i,
  /compra/i,
  /vend[ae]/i,
  /alvo/i,
  /target/i,
  /score/i,
  /\bnota\b/i,
  /rating/i,
  /sem[áa]foro/i,
  /favorito/i,
  /justo/i,
  /teto/i,
]

describe('RP-001, RP-004, os textos fixos do resultado', () => {
  for (const [nome, texto] of [
    ['natureza', NATUREZA],
    ['aviso das BLOQUEANTES', AVISO_BLOQUEANTES],
  ] as const) {
    it(`${nome} passa pelo filtro valorativo e pelo de valor de premissa`, () => {
      expect(textoSemValorDePremissa(nome, 'RP-004').safeParse(texto).success).toBe(true)
    })

    it(`${nome} não carrega gatilho de RP-001, nem em negação`, () => {
      for (const gatilho of GATILHOS_RP_001) expect(texto, String(gatilho)).not.toMatch(gatilho)
    })
  }
})

describe('RF-804, o nome do arquivo e a gravação', () => {
  it('o carimbo é UTC, para não depender do fuso', () => {
    expect(carimbo(new Date('2026-11-28T23:59:07Z'))).toBe('20261128-235907')
  })

  it('o nome junta carimbo, playbook, modelo e o começo do hash da entrada', () => {
    expect(nomeDoArquivo(new Date('2026-11-28T01:02:03Z'), 'bancos-b3', 'ddm', 'abcdef0123456789'.padEnd(64, '0'))).toBe(
      '20261128-010203-bancos-b3-ddm-abcdef01.resultado.json',
    )
  })

  it('gravar no mesmo nome falha e não sobrescreve', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    const primeiro = { marca: 'primeiro' } as never
    const caminho = gravarResultado(raiz, 'x.resultado.json', primeiro)
    expect(caminho).toBe(join('analises', 'x.resultado.json'))
    expect(() => gravarResultado(raiz, 'x.resultado.json', { marca: 'segundo' } as never)).toThrow(ErroDeGravacao)
    expect(JSON.parse(readFileSync(join(raiz, caminho), 'utf8'))).toEqual({ marca: 'primeiro' })
    expect(readdirSync(join(raiz, 'analises'))).toEqual(['x.resultado.json'])
  })
})
