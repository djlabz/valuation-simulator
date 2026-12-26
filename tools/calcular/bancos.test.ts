import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { ErroDeRegraDura, executarDdm } from '@valuation/dominio'
import { Money } from '@valuation/shared'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { calcularDdm } from '../../packages/dominio/src/engines/ddm'
import { BANCOS_30_09_2026, type FatosDoBanco, entradaDoBanco } from '../../packages/dominio/src/engines/ddm.fixtures'
import { carregarConhecimento } from './cobertura'
import { ErroDeEntrada, type Playbook, carregarPlaybook } from './entrada'
import { traducaoDeBancos } from './mapa'

/**
 * bancos-b3 com a retenção medida pelo capital principal (D-145), por uma conta feita à mão,
 * e a conta dos três bancos conferidos com o RWA parado.
 *
 * O teste de equivalência com a main usa capital principal igual ao PL, e com o ajuste em
 * zero ele não vê o que a D-145 mudou. O caso daqui tem capital principal menor que o PL.
 * Ele também é o teste de conta à mão que todo playbook com mapa precisa ter: o schema não
 * tem como saber se um nome está no papel certo, e trocar dois papéis no YAML reprova o
 * primeiro teste. O segundo grupo prova isso para cada par, trocando o mapa em memória.
 *
 * A ENTRADA, inteira. Valores sintéticos, redondos de propósito, que não são de companhia
 * nenhuma:
 *
 *   PL inicial 1000                          Ke 25%
 *   capital principal 800                    crescimento da perpetuidade 5%
 *   RWA 5000                                 ROE da perpetuidade 20%
 *   exigência de capital principal 8%        ações: 1, sem tesouraria e sem unit
 *   ROE por ano 20%, 25% e 15%               base nominal, horizonte de 3 anos
 *   crescimento do RWA 10%, 20% e 5%
 *   índice de capital principal projetado 16%, 15% e 17%
 *
 * A CONTA. O ajuste é 1000 − 800 = 200, e fica constante. Em cada ano:
 *   RWA do fim = RWA do início × (1 + crescimento)
 *   capital exigido = RWA do fim × índice
 *   capital principal do início = PL do início − 200
 *   retenção = capital exigido − capital principal do início
 *   lucro = PL do início × ROE;  dividendo = lucro − retenção
 *   PL do fim = PL do início + lucro − dividendo;  capital principal do fim = PL do fim − 200
 *
 * Ano 1: RWA 5000 × 1,10 = 5500. Exigido 5500 × 0,16 = 880. Capital principal do início
 *   1000 − 200 = 800. Retenção 880 − 800 = 80. Lucro 1000 × 0,20 = 200. Dividendo
 *   200 − 80 = 120. PL do fim 1000 + 200 − 120 = 1080. Capital principal do fim 880.
 *   R-105: 0,16 ≥ 0,08. R-106: 880 ≥ 0,08 × 5500 = 440.
 * Ano 2: RWA 5500 × 1,20 = 6600. Exigido 6600 × 0,15 = 990. Capital principal do início
 *   1080 − 200 = 880. Retenção 990 − 880 = 110. Lucro 1080 × 0,25 = 270. Dividendo
 *   270 − 110 = 160. PL do fim 1080 + 270 − 160 = 1190. Capital principal do fim 990.
 *   R-105: 0,15 ≥ 0,08. R-106: 990 ≥ 0,08 × 6600 = 528.
 * Ano 3: RWA 6600 × 1,05 = 6930. Exigido 6930 × 0,17 = 1178,1. Capital principal do início
 *   1190 − 200 = 990. Retenção 1178,1 − 990 = 188,1. Lucro 1190 × 0,15 = 178,5. Dividendo
 *   178,5 − 188,1 = −9,6, que é aporte implícito. PL do fim 1190 + 178,5 + 9,6 = 1378,1.
 *   Capital principal do fim 1178,1. R-105: 0,17 ≥ 0,08. R-106: 1178,1 ≥ 0,08 × 6930 = 554,4.
 *
 * Desconto: 1 / 1,25 = 0,8; 0,8² = 0,64; 0,8³ = 0,512.
 *   120 × 0,8 = 96;  160 × 0,64 = 102,4;  −9,6 × 0,512 = −4,9152;  soma 193,4848.
 * Perpetuidade, sobre o PL inteiro do fim do horizonte: lucro 1378,1 × 0,20 = 275,62.
 *   Retenção 1378,1 × 0,05 = 68,905. Dividendo 206,715. Valor terminal
 *   206,715 / (0,25 − 0,05) = 1033,575. Descontado 1033,575 × 0,512 = 529,1904.
 * Valor do patrimônio: 193,4848 + 529,1904 = 722,6752. Com uma ação, é o valor por ação.
 */
const RAIZ = resolve(import.meta.dirname, '..', '..')
const bancos = (): Playbook => carregarPlaybook(carregarConhecimento(RAIZ).playbooks, 'bancos-b3')

/** A entrada pelos nomes de bancos-b3, como o usuário a escreveria. */
const ENTRADA = {
  patrimonio_liquido_inicial: '1000',
  capital_principal_atual: '800',
  rwa_atual: '5000',
  exigencia_capital_principal: '0.08',
  acoes_ex_tesouraria: { quantidade_total: '1', quantidade_tesouraria: '0' },
  base_nominal_ou_real: 'nominal',
  horizonte_anos: 3,
  roe_projetado_por_ano: ['0.20', '0.25', '0.15'],
  crescimento_rwa: ['0.10', '0.20', '0.05'],
  indice_capital_principal_projetado: ['0.16', '0.15', '0.17'],
  custo_capital_proprio_ke: '0.25',
  crescimento_perpetuidade: '0.05',
  roe_sustentavel_projetado: '0.20',
} as const

/** A conta do comentário, ano a ano, pelos nomes do playbook. */
const ANOS_A_MAO = [
  {
    ano: 1,
    rwa_fim: '5500',
    crescimento_rwa_aplicado: '0.1',
    indice_capital_principal_aplicado: '0.16',
    ajuste_capital_principal_aplicado: '200',
    capital_principal_fim: '880',
    pl_inicio: '1000',
    capital_exigido: '880',
    lucro: '200',
    retencao: '80',
    dividendo: '120',
    aporte_implicito: false,
    pl_fim: '1080',
    fator_desconto: '0.8',
    dividendo_descontado: '96',
  },
  {
    ano: 2,
    rwa_fim: '6600',
    crescimento_rwa_aplicado: '0.2',
    indice_capital_principal_aplicado: '0.15',
    ajuste_capital_principal_aplicado: '200',
    capital_principal_fim: '990',
    pl_inicio: '1080',
    capital_exigido: '990',
    lucro: '270',
    retencao: '110',
    dividendo: '160',
    aporte_implicito: false,
    pl_fim: '1190',
    fator_desconto: '0.64',
    dividendo_descontado: '102.4',
  },
  {
    ano: 3,
    rwa_fim: '6930',
    crescimento_rwa_aplicado: '0.05',
    indice_capital_principal_aplicado: '0.17',
    ajuste_capital_principal_aplicado: '200',
    capital_principal_fim: '1178.1',
    pl_inicio: '1190',
    capital_exigido: '1178.1',
    lucro: '178.5',
    retencao: '188.1',
    dividendo: '-9.6',
    aporte_implicito: true,
    pl_fim: '1378.1',
    fator_desconto: '0.512',
    dividendo_descontado: '-4.9152',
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

type Traduzido = {
  anos: Record<string, unknown>[]
  perpetuidade: Record<string, unknown>
  valor_presente_dividendos: string
  valor_do_patrimonio: string
  valor_por_acao: string
}

/** A entrada pelos nomes do playbook, pelo mapa dele, até o resultado pelos nomes do playbook. */
function calcular(pb: Playbook, entrada: Record<string, unknown> = ENTRADA): Traduzido {
  const t = traducaoDeBancos(pb)
  const { resultado } = executarDdm(t.paraAEngine({ ...entrada }), t.nomesDaEntrada)
  return t.paraOResultado(resultado) as unknown as Traduzido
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
  const pb = structuredClone(bancos())
  const mapa = mapaDe(pb)[parte]
  const deA = mapa[a] as string
  mapa[a] = mapa[b] as string
  mapa[b] = deA
  return pb
}

const pares = <T extends string>(lista: readonly T[]): [T, T][] =>
  lista.flatMap((a, i) => lista.slice(i + 1).map((b): [T, T] => [a, b]))

describe('D-145, a conta feita à mão com o capital principal menor que o PL, pelo mapa real de bancos-b3', () => {
  it('cada ano é o da conta à mão', () => {
    const r = calcular(bancos())
    expect(recorte(r.anos)).toEqual(ANOS_A_MAO)
    expect(r.anos).toHaveLength(3)
  })

  it('a perpetuidade parte do PL inteiro, e o valor do patrimônio é o da conta à mão', () => {
    const r = calcular(bancos())
    expect(r.perpetuidade).toMatchObject({
      pl_base: '1378.1',
      lucro_primeiro_ano: '275.62',
      retencao_primeiro_ano: '68.905',
      dividendo_primeiro_ano: '206.715',
      valor_terminal_no_horizonte: '1033.575',
      valor_terminal_descontado: '529.1904',
    })
    expect(r.valor_presente_dividendos).toBe('193.4848')
    expect(r.valor_do_patrimonio).toBe('722.6752')
    expect(r.valor_por_acao).toBe('722.6752')
  })

  it('a conta de antes, contra o PL, dava outra retenção no ano 1: a diferença é o ajuste', () => {
    const { exigencia_capital_principal: _e, capital_disponivel_inicial: _c, ...semCapital } = traducaoDeBancos(
      bancos(),
    ).paraAEngine({ ...ENTRADA })
    // 880 − 1000 = −120, e não 80
    expect(calcularDdm(semCapital).anos[0]?.retencao).toBe('-120')
  })

  it('os papéis da conta à mão são os do mapa do playbook, sem faltar nem sobrar', () => {
    expect(Object.keys(mapaDe(bancos()).entrada).sort()).toEqual([...PAPEIS_DE_ENTRADA].sort())
    expect(Object.keys(mapaDe(bancos()).resultado).sort()).toEqual([...PAPEIS_DE_RESULTADO].sort())
  })

  it('a entrada chega ao ponto único com cada valor no papel dele, e a exigência ao lado', () => {
    const pelosPapeis = traducaoDeBancos(bancos()).paraAEngine({ ...ENTRADA })
    expect(pelosPapeis['base_exigencia_inicial']).toBe('5000')
    expect(pelosPapeis['capital_disponivel_inicial']).toBe('800')
    expect(pelosPapeis['crescimento_base_exigencia']).toEqual(['0.10', '0.20', '0.05'])
    expect(pelosPapeis['alvo_capital']).toEqual(['0.16', '0.15', '0.17'])
    expect(pelosPapeis['patrimonio_liquido_inicial']).toBe('1000')
    expect(pelosPapeis['exigencia_capital_principal']).toBe('0.08')
  })

  it('os valores são diferentes em todo par de papéis, senão a troca não apareceria', () => {
    expect(new Set([ENTRADA.capital_principal_atual, ENTRADA.rwa_atual, ENTRADA.patrimonio_liquido_inicial]).size).toBe(3)
    expect(ENTRADA.crescimento_rwa).not.toEqual(ENTRADA.indice_capital_principal_projetado)
    for (const ano of ANOS_A_MAO) {
      const valores = [
        ano.rwa_fim,
        ano.crescimento_rwa_aplicado,
        ano.indice_capital_principal_aplicado,
        ano.ajuste_capital_principal_aplicado,
        ano.capital_principal_fim,
      ]
      expect(new Set(valores).size, `ano ${ano.ano}`).toBe(valores.length)
    }
  })
})

describe('D-145, cada troca de dois papéis do mapa de bancos-b3 reprova', () => {
  const CERTO = JSON.stringify(ANOS_A_MAO)

  it('sem troca nenhuma, o desfecho é a conta à mão', () => {
    expect(desfecho(() => calcular(bancos()))).toBe(CERTO)
  })

  // o que cada troca de entrada dá, escrito à mão
  const TROCAS_DE_ENTRADA: Record<string, string> = {
    // RWA 800 e capital principal 5000: o ajuste vira 1000 − 5000 = −4000, o exigido do ano 1
    // vira 880 × 0,16 = 140,8, e o PL do fim, 140,8 − 4000
    'base_exigencia_inicial, capital_disponivel_inicial':
      'RangeError: ano 1: o PL do fim do ano ficou em -3859.2 e precisa ser maior que zero, porque o ' +
      'lucro do ano seguinte sai dele; capital exigido 140.8, ajuste entre o PL e o capital disponível -4000',
    // o crescimento 0,05 do ano 3 vai para o índice, que precisa ser de pelo menos 0,08
    'crescimento_base_exigencia, alvo_capital': 'regra dura R-105',
    // texto num papel de lista, e lista num papel de texto
    'base_exigencia_inicial, crescimento_base_exigencia': 'entrada recusada em crescimento_rwa, rwa_atual',
    'base_exigencia_inicial, alvo_capital': 'entrada recusada em indice_capital_principal_projetado, rwa_atual',
    'crescimento_base_exigencia, capital_disponivel_inicial':
      'entrada recusada em capital_principal_atual, crescimento_rwa',
    'alvo_capital, capital_disponivel_inicial':
      'entrada recusada em capital_principal_atual, indice_capital_principal_projetado',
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

  for (const [a, b] of pares(PAPEIS_DE_RESULTADO)) {
    it(`resultado, ${a} com ${b}`, () => {
      const nomeDeA = mapaDe(bancos()).resultado[a] as string
      const nomeDeB = mapaDe(bancos()).resultado[b] as string
      const r = calcular(comTroca('resultado', a, b))
      expect(JSON.stringify(recorte(r.anos))).not.toBe(CERTO)
      // a troca é exatamente essa: o valor de um sai com o nome do outro, nos três anos
      r.anos.forEach((ano, i) => {
        const certo = ANOS_A_MAO[i] as unknown as Record<string, unknown>
        expect(ano[nomeDeA]).toBe(certo[nomeDeB])
        expect(ano[nomeDeB]).toBe(certo[nomeDeA])
        expect(ano[nomeDeA]).not.toBe(certo[nomeDeA])
      })
    })
  }

  it('são seis trocas de entrada e dez de resultado', () => {
    expect([pares(PAPEIS_DE_ENTRADA).length, pares(PAPEIS_DE_RESULTADO).length]).toEqual([6, 10])
  })
})

/**
 * Os três bancos em R$ milhões, 30/09/2026, com o RWA parado e o índice igual ao capital
 * principal sobre o RWA: não há o que reter, e a retenção certa é zero (D-145, Motivo). A
 * fonte de cada fato está em BANCOS_30_09_2026, dos dois registros de docs/pesquisa/. ROE, Ke,
 * perpetuidade e ações são valores de teste, e nenhum teste afirma valor de patrimônio.
 */
describe('D-145, Banco do Brasil, Bradesco e Itaú com o RWA parado e o índice mantido', () => {
  const brl = (texto: string) => Money.de(texto, 'BRL', 'teste')
  /** Em R$ milhões inteiros. O arredondamento de um resto negativo sai "-0", e a leitura de volta o desfaz. */
  const emMilhoes = (texto: string) => brl(brl(texto).paraTexto(0, 'meio-par')).paraArmazenamento().replace(/^-0$/, '0')
  const entrada = (fatos: FatosDoBanco) =>
    entradaDoBanco(fatos, { anos: 3, roe: '0.15', crescimento: '0', indice: fatos.capital_principal_sobre_rwa })

  // capital principal menos PL, em R$ milhões, de cabeça: 148450 − 184519, 147656 − 188475 e
  // 206009 − 219894. É a retenção que a conta de antes dava no ano 1
  const CONTRA_O_PL: Record<string, string> = {
    'Banco do Brasil': '-36069',
    Bradesco: '-40819',
    Itaú: '-13885',
  }

  it('são os três bancos, com os fatos do pedido', () => {
    expect(
      BANCOS_30_09_2026.map((b) => [b.banco, b.patrimonio_liquido.valor, b.rwa.valor, b.capital_principal.valor]),
    ).toEqual([
      ['Banco do Brasil', '184519', '1373970', '148450'],
      ['Bradesco', '188475', '1216972', '147656'],
      ['Itaú', '219894', '1626445', '206009'],
    ])
  })

  it('os fatos estão nos dois registros de docs/pesquisa/, com o ponto de milhar', () => {
    const registro = (arquivo: string) => readFileSync(join(RAIZ, 'docs', 'pesquisa', arquivo), 'utf8')
    const comPonto = (valor: string) => valor.replace(/\B(?=(\d{3})+$)/g, '.')
    const bbEBradesco = registro('CONFERENCIA-bancos-bb-bradesco-3T26.md')
    const itau = registro('CONFERENCIA-itau-3T26.md')
    for (const fatos of BANCOS_30_09_2026) {
      const texto = fatos.banco === 'Itaú' ? itau : bbEBradesco
      for (const valor of [fatos.patrimonio_liquido.valor, fatos.rwa.valor, fatos.capital_principal.valor]) {
        expect(texto, `${fatos.banco}, ${valor}`).toContain(comPonto(valor))
      }
    }
  })

  for (const fatos of BANCOS_30_09_2026) {
    it(`${fatos.banco}: a retenção do ano 1 é zero, em R$ milhões inteiros, e o dividendo é o lucro`, () => {
      const { anos } = executarDdm(entrada(fatos)).resultado
      expect(emMilhoes(anos[0]!.retencao)).toBe('0')
      expect(emMilhoes(anos[0]!.dividendo)).toBe(emMilhoes(anos[0]!.lucro))
      // e o capital principal do fim continua o da data-base, nos três anos
      for (const ano of anos) expect(emMilhoes(ano.capital_disponivel_fim), `ano ${ano.ano}`).toBe(fatos.capital_principal.valor)
    })

    it(`${fatos.banco}: a conta de antes, contra o PL, dava ${CONTRA_O_PL[fatos.banco]} no ano 1`, () => {
      const { exigencia_capital_principal: _e, capital_disponivel_inicial: _c, ...semCapital } = entrada(fatos)
      expect(emMilhoes(calcularDdm(semCapital).anos[0]!.retencao)).toBe(CONTRA_O_PL[fatos.banco])
    })
  }
})
