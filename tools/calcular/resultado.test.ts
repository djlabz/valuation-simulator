import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

// writeSync, closeSync e unlinkSync com falha ligável, para exercitar a escrita
// e o fechamento que quebram depois da abertura exclusiva, e a limpeza que também
// quebra; desligadas, chamam o original
const falhaNaEscrita = vi.hoisted(() => ({ ligada: false }))
const falhaNoFechamento = vi.hoisted(() => ({ ligada: false }))
const falhaAoApagar = vi.hoisted(() => ({ ligada: false }))
vi.mock('node:fs', async (importOriginal) => {
  const original = await importOriginal<typeof import('node:fs')>()
  return {
    ...original,
    writeSync: (...args: Parameters<typeof original.writeSync>) => {
      if (falhaNaEscrita.ligada) {
        throw Object.assign(new Error('disco cheio'), { code: 'ENOSPC' })
      }
      return original.writeSync(...args)
    },
    closeSync: (...args: Parameters<typeof original.closeSync>) => {
      if (falhaNoFechamento.ligada) {
        // fecha de verdade, para o teste não vazar descritor, e falha como o EIO do fechamento
        original.closeSync(...args)
        throw Object.assign(new Error('erro de E/S'), { code: 'EIO' })
      }
      return original.closeSync(...args)
    },
    unlinkSync: (...args: Parameters<typeof original.unlinkSync>) => {
      if (falhaAoApagar.ligada) {
        throw Object.assign(new Error('sem permissão'), { code: 'EACCES' })
      }
      return original.unlinkSync(...args)
    },
  }
})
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

  it('escrita que falha depois da abertura apaga o arquivo criado e não toca nos outros (revisão da PR #19)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    gravarResultado(raiz, 'anterior.resultado.json', { marca: 'anterior' } as never)
    falhaNaEscrita.ligada = true
    try {
      expect(() => gravarResultado(raiz, 'novo.resultado.json', { marca: 'novo' } as never)).toThrow(
        /a escrita de analises\/novo.resultado.json falhou, e o arquivo foi apagado \(ENOSPC\)/,
      )
    } finally {
      falhaNaEscrita.ligada = false
    }
    expect(readdirSync(join(raiz, 'analises'))).toEqual(['anterior.resultado.json'])
    // o nome ficou livre: a próxima tentativa grava
    expect(gravarResultado(raiz, 'novo.resultado.json', { marca: 'novo' } as never)).toBe(
      join('analises', 'novo.resultado.json'),
    )
  })

  it('escrita que falha e limpeza que também falha ainda é ErroDeGravacao, e diz que o arquivo ficou (revisão da PR #20)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    falhaNaEscrita.ligada = true
    falhaAoApagar.ligada = true
    let lancado: unknown
    try {
      gravarResultado(raiz, 'x.resultado.json', {} as never)
    } catch (erro) {
      lancado = erro
    } finally {
      falhaNaEscrita.ligada = false
      falhaAoApagar.ligada = false
    }
    expect(lancado).toBeInstanceOf(ErroDeGravacao)
    expect((lancado as Error).message).toMatch(
      /a escrita de analises\/x.resultado.json falhou, e o arquivo ficou incompleto em analises\/x.resultado.json, sem ser apagado \(ENOSPC; ao apagar, EACCES\)/,
    )
    expect(readdirSync(join(raiz, 'analises'))).toEqual(['x.resultado.json'])
  })

  it('fechamento que falha no caminho feliz vira ErroDeGravacao e apaga o arquivo (revisão da PR #20)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    falhaNoFechamento.ligada = true
    try {
      expect(() => gravarResultado(raiz, 'x.resultado.json', {} as never)).toThrow(
        /o fechamento de analises\/x.resultado.json falhou, e o arquivo foi apagado \(EIO\)/,
      )
    } finally {
      falhaNoFechamento.ligada = false
    }
    expect(readdirSync(join(raiz, 'analises'))).toEqual([])
  })

  it('fechamento que falha e limpeza que também falha diz que o arquivo ficou incompleto (revisão da PR #20)', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    falhaNoFechamento.ligada = true
    falhaAoApagar.ligada = true
    try {
      expect(() => gravarResultado(raiz, 'x.resultado.json', {} as never)).toThrow(
        /o fechamento de analises\/x.resultado.json falhou, e o arquivo ficou incompleto em analises\/x.resultado.json, sem ser apagado \(EIO; ao apagar, EACCES\)/,
      )
    } finally {
      falhaNoFechamento.ligada = false
      falhaAoApagar.ligada = false
    }
    expect(readdirSync(join(raiz, 'analises'))).toEqual(['x.resultado.json'])
  })

  it('analises/ que não pode ser pasta vira ErroDeGravacao, e não exceção crua', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'resultado-'))
    pastas.push(raiz)
    writeFileSync(join(raiz, 'analises'), 'sou um arquivo')
    expect(() => gravarResultado(raiz, 'x.resultado.json', {} as never)).toThrow(ErroDeGravacao)
  })
})
