import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import * as porta from '../index'
import { MENSAGEM_R_303 } from './capital-depois-do-dividendo'
import { MENSAGEM_R_106 } from './capital-principal-depois-do-dividendo'
import { MENSAGEM_R_302 } from './cobertura-das-provisoes'
import { MENSAGEM_R_104 } from './crescimento-menor-que-ke'
import { MENSAGEM_R_105 } from './exigencia-capital-principal'
import { MENSAGEM_R_102, MENSAGEM_R_306 } from './retencao-regulatoria'
import { MENSAGEM_R_301 } from './solvencia-minima'
import { MENSAGEM_R_103 } from './spread-roe-ke'

/**
 * A mensagem que o validador lança é a mensagem da regra dura no playbook. Sem este
 * teste, as duas podiam divergir, e esvaziar a constante do validador deixava a
 * suíte verde (sobrevivente do mutation de 27/11/2026). A mensagem de regra dura é
 * redação de validador e muda junto com a regra (CLAUDE.md, seção 3).
 *
 * Leitura por texto de propósito, como no teste da engine: o dominio não depende
 * do parser de YAML. O R-102 usa bloco dobrado (>), e as linhas são juntadas com
 * espaço, que é o que o YAML faz.
 */
const ler = (id: string) =>
  readFileSync(join(resolve(import.meta.dirname, '../../../..'), 'conhecimento', 'playbooks', `${id}.yaml`), 'utf8')
const BANCOS = ler('bancos-b3')
const SEGURADORAS = ler('seguradoras-b3')

/** Os ids das regras duras do playbook, na ordem do arquivo. */
function regrasDoPlaybook(playbook: string): string[] {
  return [...playbook.matchAll(/^ {2}- id: (R-\d+)$/gm)].map((m) => m[1] as string)
}

/** O nome do validador que o playbook declara para a regra. */
function validadorDoPlaybook(playbook: string, regra: string): string {
  const linhas = playbook.split('\n')
  const inicio = linhas.findIndex((l) => l.trim() === `- id: ${regra}`)
  return (linhas[inicio + 1] as string).trim().slice('validador:'.length).trim()
}

function mensagemDoPlaybook(playbook: string, regra: string): string {
  const linhas = playbook.split('\n')
  const inicio = linhas.findIndex((l) => l.trim() === `- id: ${regra}`)
  expect(inicio, `${regra} no playbook`).toBeGreaterThan(-1)
  // a posição é contada a partir da regra: com duas mensagens em bloco dobrado no
  // mesmo playbook, procurar a linha pelo texto acharia a da primeira
  const posicao = linhas.findIndex((l, i) => i > inicio && l.trim().startsWith('mensagem:'))
  const linha = linhas[posicao] as string
  const valor = linha.trim().slice('mensagem:'.length).trim()
  if (valor.startsWith('"')) return valor.slice(1, -1)
  expect(valor).toBe('>')
  const corpo: string[] = []
  for (const l of linhas.slice(posicao + 1)) {
    if (!l.startsWith('      ')) break
    corpo.push(l.trim())
  }
  return corpo.join(' ')
}

describe('a mensagem de cada validador é a da regra dura no playbook bancos-b3', () => {
  const ESPERADO: [string, string, string][] = [
    ['R-102', 'validarRetencaoRegulatoria', MENSAGEM_R_102],
    ['R-103', 'validarSpreadROEKe', MENSAGEM_R_103],
    ['R-104', 'validarCrescimentoMenorQueKe', MENSAGEM_R_104],
    ['R-105', 'validarExigenciaCapitalPrincipal', MENSAGEM_R_105],
    ['R-106', 'validarCapitalPrincipalDepoisDoDividendo', MENSAGEM_R_106],
  ]

  it('o playbook declara estas regras e a R-101, que ainda não tem validador (AGENTS.md, seção 5)', () => {
    expect(regrasDoPlaybook(BANCOS)).toEqual(['R-101', ...ESPERADO.map(([id]) => id)])
  })

  for (const [id, validador, mensagem] of ESPERADO) {
    it(`${id}: a mensagem é a do validador, e o validador é função da porta do dominio`, () => {
      expect(mensagem).toBe(mensagemDoPlaybook(BANCOS, id))
      expect(validadorDoPlaybook(BANCOS, id)).toBe(validador)
      expect(typeof (porta as Record<string, unknown>)[validador]).toBe('function')
    })
  }
})

/**
 * O mesmo para seguradoras-b3 (D-142, item 5). R-304 e R-305 usam a mensagem das
 * R-104 e R-103, porque são a mesma regra com outro id; a R-306 tem texto próprio,
 * que fala em capital mínimo requerido no lugar de RWA.
 */
describe('a mensagem de cada validador é a da regra dura no playbook seguradoras-b3', () => {
  const ESPERADO: [string, string, string][] = [
    ['R-301', 'validarSolvenciaMinima', MENSAGEM_R_301],
    ['R-302', 'validarCoberturaDasProvisoes', MENSAGEM_R_302],
    ['R-303', 'validarCapitalDepoisDoDividendo', MENSAGEM_R_303],
    ['R-304', 'validarCrescimentoMenorQueKe', MENSAGEM_R_104],
    ['R-305', 'validarSpreadROEKe', MENSAGEM_R_103],
    ['R-306', 'validarRetencaoRegulatoria', MENSAGEM_R_306],
  ]

  it('o playbook declara as seis regras, e só elas', () => {
    expect(regrasDoPlaybook(SEGURADORAS)).toEqual(ESPERADO.map(([id]) => id))
  })

  for (const [id, validador, mensagem] of ESPERADO) {
    it(`${id}: a mensagem é a do validador, e o validador é função da porta do dominio`, () => {
      expect(mensagem).toBe(mensagemDoPlaybook(SEGURADORAS, id))
      expect(validadorDoPlaybook(SEGURADORAS, id)).toBe(validador)
      expect(typeof (porta as Record<string, unknown>)[validador]).toBe('function')
    })
  }

  it('a R-306 não fala em RWA, e a R-102 de bancos-b3 continua falando', () => {
    expect(MENSAGEM_R_306).not.toContain('RWA')
    expect(MENSAGEM_R_306).toContain('capital mínimo requerido')
    expect(MENSAGEM_R_102).toContain('RWA')
  })

  it('nenhuma regra de bancos-b3 aparece em seguradoras-b3, nem o contrário', () => {
    for (const id of regrasDoPlaybook(BANCOS)) expect(regrasDoPlaybook(SEGURADORAS)).not.toContain(id)
  })
})
