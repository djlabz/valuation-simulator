import { Money, Rate } from '@valuation/shared'
import { describe, expect, it } from 'vitest'
import { type ResultadoDdmComCapitalDisponivel, calcularDdmComCapitalDisponivel } from '../engines/ddm'
import { BANCO_COM_AJUSTE, BANCOS_30_09_2026, entradaDoBanco } from '../engines/ddm.fixtures'
import { ErroDeRegraDura } from '../erros'
import { limiteDeArredondamentoDoAno } from './capital-depois-do-dividendo'
import {
  MENSAGEM_R_106,
  R_106,
  validarCapitalPrincipalDepoisDoDividendo,
} from './capital-principal-depois-do-dividendo'

const brl = (texto: string) => Money.de(texto, 'BRL', 'teste')

/** A engine não recebe a exigência: ela sai antes, como no ponto único. */
function calcular(entrada: Record<string, unknown>): ResultadoDdmComCapitalDisponivel {
  const { exigencia_capital_principal: _, ...daEngine } = entrada
  return structuredClone(calcularDdmComCapitalDisponivel(daEngine))
}

const resultado = () => calcular({ ...BANCO_COM_AJUSTE })
const EXIGENCIA = BANCO_COM_AJUSTE.exigencia_capital_principal

function erroDe(r: ResultadoDdmComCapitalDisponivel, exigencia: string = EXIGENCIA): ErroDeRegraDura | undefined {
  try {
    validarCapitalPrincipalDepoisDoDividendo(r, exigencia)
  } catch (erro) {
    if (erro instanceof ErroDeRegraDura) return erro
    throw erro
  }
  return undefined
}

describe('R-106, guarda de saída: capital principal depois do dividendo de pelo menos a exigência vezes o RWA do fim', () => {
  it('aprova o resultado da engine, em que a regra vale por construção', () => {
    expect(erroDe(resultado())).toBeUndefined()
  })

  it('reprova dividendo que deixa o capital principal abaixo da exigência, com id, ano, os valores e o motivo', () => {
    const r = resultado()
    // ano 1 de verdade: PL do início 1000, ajuste 200, lucro 200, dividendo 120, capital
    // principal do fim 880, RWA do fim 5500, exigência 0,08 x 5500 = 440. Com dividendo de
    // 561 o capital principal do fim cai a 1000 + 200 - 561 - 200 = 439
    r.anos[0]!.dividendo = '561'
    r.anos[0]!.capital_disponivel_fim = '439'
    const erro = erroDe(r)
    expect(erro?.regra).toBe(R_106)
    expect(erro?.regra).toBe('R-106')
    // o limite do ano: PL do início - ajuste 800, dividendo 561, PL do fim 639 e capital
    // principal do fim 439 na casa das centenas, 5e-32 cada; PL do início + lucro 1200 e o
    // teto da retenção na casa dos milhares, 5e-31 cada. Soma 1,2e-30
    expect(erro?.message).toBe(
      `R-106: ${MENSAGEM_R_106}: ano 1, capital principal depois do dividendo 439, exigência vezes o ` +
        'RWA do fim 440, falta 1, e o arredondamento da conta do ano explica até ' +
        '0.0000000000000000000000000000012',
    )
    // o motivo é texto que o usuário lê junto da recusa (RF-507): afirmado inteiro
    expect(erro?.motivo).toBe(
      'com capital principal abaixo da exigência, inclusive quando é o próprio dividendo que causa a ' +
        'falta, a norma restringe o pagamento de dividendos e de juros sobre o capital próprio ' +
        '(Resolução CMN 4.958/2021, art. 9º); um ano que termina assim tem dividendo que o cálculo não ' +
        'pode dar como pago por inteiro',
    )
  })

  it('aprova na igualdade e reprova um centésimo abaixo', () => {
    const noLimite = resultado()
    noLimite.anos[0]!.dividendo = '560'
    noLimite.anos[0]!.capital_disponivel_fim = '440'
    expect(erroDe(noLimite)).toBeUndefined()
    const abaixo = resultado()
    abaixo.anos[0]!.dividendo = '560.01'
    abaixo.anos[0]!.capital_disponivel_fim = '439.99'
    expect(erroDe(abaixo)?.regra).toBe('R-106')
  })

  it('reprova só o dividendo adulterado, com o capital principal do fim intocado', () => {
    const r = resultado()
    r.anos[0]!.dividendo = '561'
    expect(erroDe(r)?.message).toBe(
      `R-106: ${MENSAGEM_R_106}: ano 1, o capital principal do fim declarado é 880, e o do início mais o ` +
        'lucro menos o dividendo é 439',
    )
  })

  it('reprova só o capital principal do fim adulterado, para cima e para baixo, mesmo com a exigência coberta', () => {
    for (const declarado of ['881', '879']) {
      const r = resultado()
      r.anos[0]!.capital_disponivel_fim = declarado
      expect(erroDe(r)?.message, declarado).toContain(
        `ano 1, o capital principal do fim declarado é ${declarado}, e o do início mais o lucro menos o dividendo é 880`,
      )
    }
  })

  it('reprova a falta no último ano: a conferência é em todo ano', () => {
    const r = resultado()
    // ano 3: PL do início 1190, ajuste 200, lucro 178,5, RWA do fim 6930, exigência 554,4.
    // Dividendo de 620 deixa o capital principal em 1190 + 178,5 - 620 - 200 = 548,5
    r.anos[2]!.dividendo = '620'
    r.anos[2]!.capital_disponivel_fim = '548.5'
    expect(erroDe(r)?.message).toContain(
      'ano 3, capital principal depois do dividendo 548.5, exigência vezes o RWA do fim 554.4, falta 5.9, ',
    )
  })

  it('o piso é a exigência recebida: a mesma conta passa com uma e reprova com outra', () => {
    // capital principal do fim sobre o RWA do fim: 0,16, 0,15 e 0,17
    expect(erroDe(resultado(), '0.15')).toBeUndefined()
    expect(erroDe(resultado(), '0.155')?.message).toContain(
      'ano 2, capital principal depois do dividendo 990, exigência vezes o RWA do fim 1023, falta 33, ',
    )
  })

  it('usa o ajuste do ano: trocar o ajuste no resultado desfaz a conta', () => {
    const r = resultado()
    r.anos[0]!.ajuste_capital_disponivel_aplicado = '0'
    expect(erroDe(r)?.message).toContain('declarado é 880, e o do início mais o lucro menos o dividendo é 1080')
  })

  it('exigência que não é decimal sai com o nome do campo', () => {
    expect(() => validarCapitalPrincipalDepoisDoDividendo(resultado(), 'x')).toThrow(
      /^campo "exigencia_capital_principal"/,
    )
  })

  it('não confere a perpetuidade, que é limite declarado: lá não há RWA projetado', () => {
    const r = resultado()
    r.perpetuidade.dividendo_primeiro_ano = '999999'
    expect(erroDe(r)).toBeUndefined()
  })
})

/**
 * A tolerância da R-303 basta (D-145 item 3). O capital exigido e o piso são dois produtos
 * arredondados sobre o mesmo RWA. Com índice igual à exigência os dois são o mesmo número, e
 * a falta que aparece é só a das seis operações que o limite soma. Fatos dos três bancos em
 * 30/09/2026; ROE, crescimento do RWA e exigência são valores de teste.
 */
describe('R-106, a tolerância de arredondamento com índice igual à exigência', () => {
  const casos = BANCOS_30_09_2026.flatMap((fatos) =>
    ['0.17', '0.21', '0.133'].flatMap((roe) =>
      ['0.05', '0.123456', '0.0777', '0.031', '0.2'].flatMap((crescimento) =>
        ['0.08', '0.0812345678901234567890123456789012'].map((exigencia) => ({
          nome: `${fatos.banco}, ROE ${roe}, RWA +${crescimento}, exigência ${exigencia}`,
          exigencia,
          entrada: entradaDoBanco(fatos, { anos: 30, roe, crescimento, indice: exigencia, exigencia }),
        })),
      ),
    ),
  )
  const calculados = casos.map((caso) => ({ ...caso, r: calcular(caso.entrada) }))
  const piso = (rwa: string, exigencia: string) => brl(rwa).multiplicaPor(Rate.de(exigencia, 'teste'))

  it('aprova os 90 casos, e em 52 dos 2700 anos o capital principal do fim está abaixo do piso', () => {
    let anos = 0
    let abaixo = 0
    for (const { nome, exigencia, r } of calculados) {
      expect(erroDe(r, exigencia), nome).toBeUndefined()
      for (const ano of r.anos) {
        anos += 1
        const falta = piso(ano.base_exigencia_fim, exigencia).subtrai(brl(ano.capital_disponivel_fim))
        if (!falta.ehPositivo()) continue
        abaixo += 1
        expect(falta.maiorQue(limiteDeArredondamentoDoAno(ano)), `${nome}, ano ${ano.ano}`).toBe(false)
      }
    }
    // a contagem fica afirmada para a grade continuar exercitando a tolerância: sem ano
    // abaixo do piso, o teste passaria também sem tolerância nenhuma. Os 52 foram contados
    // também fora da engine, com o módulo decimal do Python na mesma precisão
    expect([anos, abaixo]).toEqual([2700, 52])
  })

  it('o capital exigido é o próprio piso com índice igual, e nunca fica abaixo dele com índice maior', () => {
    for (const { nome, exigencia, r } of calculados) {
      for (const ano of r.anos) {
        expect(ano.capital_exigido, `${nome}, ano ${ano.ano}`).toBe(
          piso(ano.base_exigencia_fim, exigencia).paraArmazenamento(),
        )
      }
    }
    // índice maior por uma unidade na 34ª casa: o produto arredonda, e não passa para baixo
    const umFioAcima = '0.08123456789012345678901234567890121'
    for (const fatos of BANCOS_30_09_2026) {
      const r = calcular(entradaDoBanco(fatos, { anos: 30, roe: '0.17', crescimento: '0.123456', indice: umFioAcima }))
      for (const ano of r.anos) {
        const doPiso = piso(ano.base_exigencia_fim, '0.0812345678901234567890123456789012')
        expect(brl(ano.capital_exigido).menorQue(doPiso), `${fatos.banco}, ano ${ano.ano}`).toBe(false)
      }
    }
  })

  it('um centavo a mais de dividendo, com o capital principal do fim acompanhando, reprova', () => {
    // em R$ milhões, um centavo é 0.00000001, muitas casas acima do limite do ano
    const centavo = brl('0.00000001')
    for (const { nome, exigencia, r } of calculados.slice(0, 10)) {
      const adulterado = structuredClone(r)
      const ano = adulterado.anos[22]!
      ano.dividendo = brl(ano.dividendo).soma(centavo).paraArmazenamento()
      // o capital principal do fim é o da conta refeita com o dividendo adulterado
      const refeito = brl(ano.pl_inicio)
        .soma(brl(ano.lucro))
        .subtrai(brl(ano.dividendo))
        .subtrai(brl(ano.ajuste_capital_disponivel_aplicado))
      ano.capital_disponivel_fim = refeito.paraArmazenamento()
      expect(erroDe(adulterado, exigencia)?.message, nome).toContain('ano 23, capital principal depois do dividendo')
    }
  })
})
