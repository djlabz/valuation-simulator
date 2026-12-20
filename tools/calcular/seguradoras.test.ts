import { cpSync, mkdirSync, mkdtempSync, copyFileSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { ErroDeRegraDura, LIMITES_DECLARADOS_DE_SEGURADORAS, executarDdmSeguradoras } from '@valuation/dominio'
import { afterEach, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { calcularDdmComCapitalDisponivel } from '../../packages/dominio/src/engines/ddm'
import { bloqueantesAbertas, lerBloqueantes } from './bloqueantes'
import { carregarConhecimento } from './cobertura'
import { ErroDeEntrada, type Playbook, carregarPlaybook } from './entrada'
import { executarComando } from './index'
import { traducaoDaDdm } from './mapa'

/**
 * O mapa `campos_da_engine` de seguradoras-b3, conferido por uma conta feita à mão
 * (D-142; questão aberta do PR A, com prazo neste PR).
 *
 * O schema do playbook garante que o mapa tem um nome para cada papel, e não tem
 * como saber se os nomes estão nos papéis certos: `pla_atual` no lugar de
 * `cmr_atual` é um mapa válido. Quem pega a troca é este arquivo. A entrada abaixo
 * está escrita com os nomes do playbook, e o resultado esperado também, com a conta
 * feita de cabeça no comentário. Os valores são diferentes em todo par de papéis do
 * mesmo tipo, então trocar dois papéis no YAML muda o resultado e reprova o primeiro
 * teste. O segundo grupo prova isso para cada par, trocando o mapa em memória.
 *
 * Valores sintéticos, redondos de propósito. Não são de companhia nenhuma.
 */
const RAIZ = resolve(import.meta.dirname, '..', '..')
const seguradoras = (): Playbook => carregarPlaybook(carregarConhecimento(RAIZ).playbooks, 'seguradoras-b3')

/** A entrada pelos nomes de seguradoras-b3, como o usuário a escreveria. */
const ENTRADA = {
  patrimonio_liquido_inicial: '1000',
  pla_atual: '900',
  cmr_atual: '500',
  acoes_ex_tesouraria: { quantidade_total: '1', quantidade_tesouraria: '0' },
  base_nominal_ou_real: 'nominal',
  horizonte_anos: 2,
  roe_projetado_por_ano: ['0.20', '0.25'],
  crescimento_cmr: ['0.10', '0.20'],
  indice_solvencia_projetado: ['1.5', '1.6'],
  custo_capital_proprio_ke: '0.25',
  crescimento_perpetuidade: '0.05',
  roe_sustentavel_projetado: '0.20',
} as const

/**
 * A conta, à mão. O ajuste entre o PL e o PLA é 1000 − 900 = 100, e fica constante.
 *
 * Ano 1: lucro 1000 × 0,20 = 200. CMR do fim 500 × 1,10 = 550. PLA exigido
 * 550 × 1,5 = 825. PLA do início 900, retenção 825 − 900 = −75. Dividendo
 * 200 − (−75) = 275. PL do fim 1000 + 200 − 275 = 925, PLA do fim 925 − 100 = 825.
 *
 * Ano 2: lucro 925 × 0,25 = 231,25. CMR do fim 550 × 1,20 = 660. PLA exigido
 * 660 × 1,6 = 1056. Retenção 1056 − 825 = 231. Dividendo 231,25 − 231 = 0,25. PL do
 * fim 925 + 231,25 − 0,25 = 1156, PLA do fim 1156 − 100 = 1056.
 */
const ANOS_A_MAO = [
  {
    ano: 1,
    cmr_fim: '550',
    crescimento_cmr_aplicado: '0.1',
    indice_solvencia_aplicado: '1.5',
    ajuste_pla_aplicado: '100',
    pla_fim: '825',
    pl_inicio: '1000',
    lucro: '200',
    retencao: '-75',
    dividendo: '275',
    pl_fim: '925',
  },
  {
    ano: 2,
    cmr_fim: '660',
    crescimento_cmr_aplicado: '0.2',
    indice_solvencia_aplicado: '1.6',
    ajuste_pla_aplicado: '100',
    pla_fim: '1056',
    pl_inicio: '925',
    lucro: '231.25',
    retencao: '231',
    dividendo: '0.25',
    pl_fim: '1156',
  },
] as const

const PAPEIS_DE_ENTRADA = [
  'base_exigencia_inicial',
  'crescimento_base_exigencia',
  'alvo_capital',
  'capital_disponivel_inicial',
] as const
const PAPEIS_DE_RESULTADO = [
  'base_exigencia_fim',
  'crescimento_base_exigencia_aplicado',
  'alvo_capital_aplicado',
  'ajuste_capital_disponivel_aplicado',
  'capital_disponivel_fim',
] as const

type Mapa = { entrada: Record<string, string>; resultado: Record<string, string> }
const mapaDe = (pb: Playbook) => pb.campos_da_engine?.ddm as unknown as Mapa

/** A entrada pelos nomes do playbook, pelo mapa dele, até o resultado pelos nomes do playbook. */
function calcular(pb: Playbook, entrada: Record<string, unknown> = ENTRADA) {
  const t = traducaoDaDdm(pb)
  const { resultado } = executarDdmSeguradoras(
    { ...t.paraAEngine({ ...entrada }), cobertura_provisoes_tecnicas: 'suficiente' },
    t.nomesDaEntrada,
  )
  return t.paraOResultado(resultado) as { anos: Record<string, unknown>[]; valor_patrimonio: string }
}

/** Só as chaves que a conta à mão afirma, para comparar ano a ano. */
function recorte(anos: Record<string, unknown>[]) {
  return anos.map((ano, i) =>
    Object.fromEntries(Object.keys(ANOS_A_MAO[i] as object).map((chave) => [chave, ano[chave]])),
  )
}

/** O que aconteceu, em texto: o recorte do resultado, ou o erro com o tipo e a regra. */
function desfecho(fn: () => { anos: Record<string, unknown>[] }): string {
  try {
    return JSON.stringify(recorte(fn().anos))
  } catch (erro) {
    if (erro instanceof ErroDeRegraDura) return `regra dura ${erro.regra}`
    if (erro instanceof z.ZodError) {
      // em ordem alfabética, para o texto não depender da ordem das chaves do schema
      return `entrada recusada em ${erro.issues.map((i) => i.path.join('.')).sort().join(', ')}`
    }
    if (erro instanceof ErroDeEntrada) return `playbook recusado: ${erro.problemas[0]?.mensagem}`
    if (erro instanceof TypeError || erro instanceof RangeError) return `${erro.name}: ${erro.message}`
    throw erro
  }
}

function comTroca(parte: 'entrada' | 'resultado', a: string, b: string): Playbook {
  const pb = structuredClone(seguradoras())
  const mapa = mapaDe(pb)[parte]
  const deA = mapa[a] as string
  mapa[a] = mapa[b] as string
  mapa[b] = deA
  return pb
}

const pares = <T extends string>(lista: readonly T[]): [T, T][] =>
  lista.flatMap((a, i) => lista.slice(i + 1).map((b): [T, T] => [a, b]))

describe('D-142, a conta feita à mão pelo mapa real de seguradoras-b3', () => {
  it('o mapa do YAML leva cada campo ao papel certo: o resultado é o da conta à mão', () => {
    const r = calcular(seguradoras())
    expect(recorte(r.anos)).toEqual(ANOS_A_MAO)
    expect(r.anos).toHaveLength(2)
  })

  it('os papéis da conta à mão são os do mapa do playbook, sem faltar nem sobrar', () => {
    expect(Object.keys(mapaDe(seguradoras()).entrada).sort()).toEqual([...PAPEIS_DE_ENTRADA].sort())
    expect(Object.keys(mapaDe(seguradoras()).resultado).sort()).toEqual([...PAPEIS_DE_RESULTADO].sort())
  })

  it('a entrada chega à engine com cada valor no papel dele', () => {
    const pelosPapeis = traducaoDaDdm(seguradoras()).paraAEngine({ ...ENTRADA })
    expect(pelosPapeis['base_exigencia_inicial']).toBe('500')
    expect(pelosPapeis['capital_disponivel_inicial']).toBe('900')
    expect(pelosPapeis['crescimento_base_exigencia']).toEqual(['0.10', '0.20'])
    expect(pelosPapeis['alvo_capital']).toEqual(['1.5', '1.6'])
    expect(pelosPapeis['patrimonio_liquido_inicial']).toBe('1000')
  })

  it('os valores da entrada e de cada ano são diferentes em todo par de papéis, senão a troca não apareceria', () => {
    expect(new Set([ENTRADA.pla_atual, ENTRADA.cmr_atual, ENTRADA.patrimonio_liquido_inicial]).size).toBe(3)
    expect(ENTRADA.crescimento_cmr).not.toEqual(ENTRADA.indice_solvencia_projetado)
    for (const ano of ANOS_A_MAO) {
      const valores = [
        ano.cmr_fim,
        ano.crescimento_cmr_aplicado,
        ano.indice_solvencia_aplicado,
        ano.ajuste_pla_aplicado,
        ano.pla_fim,
      ]
      expect(new Set(valores).size, `ano ${ano.ano}`).toBe(valores.length)
    }
  })
})

describe('D-142, cada troca de dois papéis do mapa dá resultado diferente do da conta à mão', () => {
  const CERTO = JSON.stringify(ANOS_A_MAO)

  it('sem troca nenhuma, o desfecho é a conta à mão', () => {
    expect(desfecho(() => calcular(seguradoras()))).toBe(CERTO)
  })

  // o que cada troca de entrada dá, escrito à mão: número diferente, ou recusa
  const TROCAS_DE_ENTRADA: Record<string, string> = {
    // CMR 900 e PLA 500: o ajuste vira 500, e a retenção do ano 1 sobe de −75 para 985
    'base_exigencia_inicial, capital_disponivel_inicial': JSON.stringify([
      {
        ano: 1,
        cmr_fim: '990',
        crescimento_cmr_aplicado: '0.1',
        indice_solvencia_aplicado: '1.5',
        ajuste_pla_aplicado: '500',
        pla_fim: '1485',
        pl_inicio: '1000',
        lucro: '200',
        retencao: '985',
        dividendo: '-785',
        pl_fim: '1985',
      },
      {
        ano: 2,
        cmr_fim: '1188',
        crescimento_cmr_aplicado: '0.2',
        indice_solvencia_aplicado: '1.6',
        ajuste_pla_aplicado: '500',
        pla_fim: '1900.8',
        pl_inicio: '1985',
        lucro: '496.25',
        retencao: '415.8',
        dividendo: '80.45',
        pl_fim: '2400.8',
      },
    ]),
    // o crescimento 0,10 vai para o índice de solvência, que precisa ser de pelo menos 1
    'crescimento_base_exigencia, alvo_capital': 'regra dura R-301',
    // texto num papel de lista, e lista num papel de texto
    'base_exigencia_inicial, crescimento_base_exigencia': 'entrada recusada em cmr_atual, crescimento_cmr',
    'base_exigencia_inicial, alvo_capital': 'entrada recusada em cmr_atual, indice_solvencia_projetado',
    'crescimento_base_exigencia, capital_disponivel_inicial': 'entrada recusada em crescimento_cmr, pla_atual',
    'alvo_capital, capital_disponivel_inicial': 'entrada recusada em indice_solvencia_projetado, pla_atual',
  }

  it('as seis trocas de entrada estão na tabela', () => {
    expect(pares(PAPEIS_DE_ENTRADA).map(([a, b]) => `${a}, ${b}`).sort()).toEqual(Object.keys(TROCAS_DE_ENTRADA).sort())
  })

  for (const [a, b] of pares(PAPEIS_DE_ENTRADA)) {
    it(`entrada, ${a} com ${b}`, () => {
      const obtido = desfecho(() => calcular(comTroca('entrada', a, b)))
      expect(obtido).not.toBe(CERTO)
      expect(obtido).toBe(TROCAS_DE_ENTRADA[`${a}, ${b}`])
    })
  }

  it('crescimento com índice de solvência: sem o R-301 na frente, a engine daria outro número', () => {
    // o R-301 para a troca antes da conta. Pela engine crua, sem validador, o número
    // também muda: CMR do fim 500 × 2,5 = 1250, e não 550
    const pelosPapeis = traducaoDaDdm(comTroca('entrada', 'crescimento_base_exigencia', 'alvo_capital')).paraAEngine({
      ...ENTRADA,
    })
    const r = calcularDdmComCapitalDisponivel(pelosPapeis as never)
    expect(r.anos[0]?.base_exigencia_fim).toBe('1250')
    expect(r.anos[0]?.base_exigencia_fim).not.toBe(ANOS_A_MAO[0].cmr_fim)
  })

  for (const [a, b] of pares(PAPEIS_DE_RESULTADO)) {
    it(`resultado, ${a} com ${b}`, () => {
      const pb = comTroca('resultado', a, b)
      const nomeDeA = mapaDe(seguradoras()).resultado[a] as string
      const nomeDeB = mapaDe(seguradoras()).resultado[b] as string
      const r = calcular(pb)
      expect(JSON.stringify(recorte(r.anos))).not.toBe(CERTO)
      // a troca é exatamente essa: o valor de um sai com o nome do outro, nos dois anos
      r.anos.forEach((ano, i) => {
        const certo = ANOS_A_MAO[i] as unknown as Record<string, unknown>
        expect(ano[nomeDeA]).toBe(certo[nomeDeB])
        expect(ano[nomeDeB]).toBe(certo[nomeDeA])
        expect(ano[nomeDeA]).not.toBe(certo[nomeDeA])
      })
    })
  }

  it('são dez trocas de resultado, e nenhuma muda os números que não têm papel', () => {
    expect(pares(PAPEIS_DE_RESULTADO)).toHaveLength(10)
    const certo = calcular(seguradoras())
    for (const [a, b] of pares(PAPEIS_DE_RESULTADO)) {
      const r = calcular(comTroca('resultado', a, b))
      expect(r.valor_patrimonio).toBe(certo.valor_patrimonio)
      expect(r.anos.map((ano) => ano['dividendo'])).toEqual(certo.anos.map((ano) => ano['dividendo']))
    }
  })

  it('o PL não é papel do mapa: apontar o capital disponível para ele é recusado, e não calculado', () => {
    const pb = structuredClone(seguradoras())
    mapaDe(pb).entrada['capital_disponivel_inicial'] = 'patrimonio_liquido_inicial'
    expect(desfecho(() => calcular(pb))).toBe(
      'playbook recusado: playbook seguradoras-b3: D-141: o nome patrimonio_liquido_inicial seria dado a ' +
        'dois campos da engine ddm, e cada campo do playbook alimenta um campo só da engine',
    )
  })
})

describe('D-123, D-140 item 7, o comando ainda não calcula seguradoras-b3', () => {
  const pastas: string[] = []
  afterEach(() => {
    for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
  })

  it('recusa antes de calcular, e não grava nada', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'seguradoras-'))
    pastas.push(raiz)
    cpSync(join(RAIZ, 'conhecimento'), join(raiz, 'conhecimento'), { recursive: true })
    const premissas = 'docs/premissas-de-interpretacao-ddm.md'
    mkdirSync(dirname(join(raiz, premissas)), { recursive: true })
    copyFileSync(join(RAIZ, premissas), join(raiz, premissas))
    const exemplo = JSON.parse(readFileSync(join(import.meta.dirname, 'exemplo-ddm-sintetico.json'), 'utf8'))
    exemplo.playbook = 'seguradoras-b3'
    const arquivo = join(raiz, 'entrada.json')
    writeFileSync(arquivo, JSON.stringify(exemplo))

    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: new Date('2026-12-20T12:00:00Z') })
    expect(saida).toEqual({
      ok: false,
      erro: {
        erro: 'entrada',
        problemas: [
          {
            caminho: 'modelo',
            mensagem:
              'D-123: o comando ainda não calcula "ddm" para o playbook seguradoras-b3. Hoje ele roda só a ddm de bancos-b3',
          },
        ],
      },
    })
    expect(readdirSync(raiz)).not.toContain('analises')
  })
})

/**
 * O arquivo de premissas de seguradoras (D-140 item 4, D-142 itens 7 e 10). O comando
 * ainda não o lê; estes testes garantem que ele já está no formato que o leitor das
 * BLOQUEANTES aceita, e que os limites declarados do arquivo e os do código são os
 * mesmos, para os dois não divergirem.
 */
describe('D-142, o arquivo de premissas de interpretação de seguradoras', () => {
  const ARQUIVO = 'docs/premissas-de-interpretacao-ddm-seguradoras.md'
  const texto = readFileSync(join(RAIZ, ARQUIVO), 'utf8')

  it('a seção BLOQUEANTE tem S1, S2 e S3, as três em CONVENÇÃO, e o leitor do comando lê as três', () => {
    const lidas = lerBloqueantes(texto, ARQUIVO)
    expect(lidas.map((p) => p.id)).toEqual(['S1', 'S2', 'S3'])
    for (const premissa of lidas) expect(premissa.estado, premissa.id).toMatch(/^CONVENÇÃO, declarada na D-140, item 4/)
  })

  it('as abertas batem com a linha de resumo do próprio arquivo', () => {
    const resumo = /^BLOQUEANTES abertas: (.+)\.$/m.exec(texto)
    expect(resumo).not.toBeNull()
    expect(bloqueantesAbertas(texto, ARQUIVO).map((p) => p.id)).toEqual((resumo?.[1] as string).split(/, | e /))
  })

  it('lista os três limites declarados do código, com o mesmo id e o mesmo texto, e nenhum a mais', () => {
    const doArquivo = [...texto.matchAll(/^### `(\w+)`\n\n(.+)$/gm)].map((m) => ({ id: m[1], texto: m[2] }))
    expect(doArquivo).toEqual([...LIMITES_DECLARADOS_DE_SEGURADORAS])
  })

  it('aponta o arquivo da ddm para as premissas herdadas, e cada uma existe lá', () => {
    const daDdm = readFileSync(join(RAIZ, 'docs/premissas-de-interpretacao-ddm.md'), 'utf8')
    const herdadas = [...texto.matchAll(/^\| ([ACR]\d) \|/gm)].map((m) => m[1] as string)
    expect(herdadas).toEqual(['A2', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'R1', 'R3'])
    for (const id of herdadas) expect(daDdm, id).toMatch(new RegExp(`^### ${id}\\. `, 'm'))
  })
})
