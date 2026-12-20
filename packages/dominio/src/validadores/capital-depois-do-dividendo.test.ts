import { Money } from '@valuation/shared'
import { describe, expect, it } from 'vitest'
import { calcularDdmComCapitalDisponivel } from '../engines/ddm'
import {
  ARREDONDAMENTO_NO_ANO_5,
  ARREDONDAMENTO_NO_ANO_17,
  BRASILPREV_30_09_2026,
  BRASILPREV_COM_INDICE_1,
  BRASILSEG_30_09_2026,
  SEGURADORA_SINTETICA,
  casosComIndice1,
  entradaDaInvestida,
  seguradoraSintetica,
} from '../engines/ddm-seguradoras.fixtures'
import { ErroDeRegraDura } from '../erros'
import {
  MENSAGEM_R_303,
  R_303,
  limiteDeArredondamentoDoAno,
  meiaUnidadeNaUltimaCasa,
  validarCapitalDepoisDoDividendo,
} from './capital-depois-do-dividendo'

const resultado = () => structuredClone(calcularDdmComCapitalDisponivel(SEGURADORA_SINTETICA))

describe('R-303, guarda de saída: PLA depois do dividendo de pelo menos o CMR em todo ano', () => {
  it('aprova o resultado da engine, em que a regra vale por construção', () => {
    expect(() => validarCapitalDepoisDoDividendo(resultado())).not.toThrow()
  })

  it('aprova as duas investidas de teste', () => {
    for (const fatos of [BRASILPREV_30_09_2026, BRASILSEG_30_09_2026]) {
      const r = calcularDdmComCapitalDisponivel(entradaDaInvestida(fatos))
      expect(() => validarCapitalDepoisDoDividendo(r), fatos.companhia).not.toThrow()
    }
  })

  it('aprova PLA do fim igual ao CMR do fim, com índice 1', () => {
    const entrada = seguradoraSintetica()
    entrada['alvo_capital'] = ['1', '1']
    const r = calcularDdmComCapitalDisponivel(entrada)
    expect(r.anos[0]?.capital_disponivel_fim).toBe(r.anos[0]?.base_exigencia_fim)
    expect(() => validarCapitalDepoisDoDividendo(r)).not.toThrow()
  })

  it('reprova quando o dividendo maior deixa o PLA abaixo do CMR, com id, ano, os dois valores e motivo', () => {
    const r = resultado()
    // ano 1 de verdade: PL do início 1000, ajuste 100, lucro 200, dividendo 275,
    // PLA do fim 825, CMR do fim 550. Com dividendo de 551 o PLA cai a 549
    r.anos[0]!.dividendo = '551'
    r.anos[0]!.capital_disponivel_fim = '549'
    try {
      validarCapitalDepoisDoDividendo(r)
      expect.unreachable('devia ter reprovado')
    } catch (erro) {
      const e = erro as ErroDeRegraDura
      expect(e).toBeInstanceOf(ErroDeRegraDura)
      expect(e.regra).toBe(R_303)
      expect(e.regra).toBe('R-303')
      // o limite do ano: PL do início − ajuste 900, dividendo 551, PL do fim 649 e PLA
      // do fim 549 na casa das centenas, 5e-32 cada; PL do início + lucro 1200 e o teto
      // da retenção na casa dos milhares, 5e-31 cada. Soma 1,2e-30
      expect(e.message).toBe(
        `R-303: ${MENSAGEM_R_303}: ano 1, patrimônio líquido ajustado depois do dividendo 549, ` +
          'capital mínimo requerido 550, falta 1, e o arredondamento da conta do ano explica até ' +
          '0.0000000000000000000000000000012',
      )
      // o motivo é texto que o usuário lê junto da recusa (RF-507): afirmado inteiro
      expect(e.motivo).toBe(
        'a supervisionada com patrimônio líquido ajustado abaixo do capital mínimo requerido, ' +
          'inclusive quando é o próprio dividendo que causa a falta, não pode remunerar o capital ' +
          'próprio (Resolução CNSP 432/2021, art. 75); um ano que termina assim tem dividendo que não ' +
          'poderia ser pago',
      )
    }
  })

  it('aprova na igualdade e reprova um centésimo abaixo', () => {
    const noLimite = resultado()
    noLimite.anos[0]!.dividendo = '550'
    noLimite.anos[0]!.capital_disponivel_fim = '550'
    expect(() => validarCapitalDepoisDoDividendo(noLimite)).not.toThrow()
    const abaixo = resultado()
    abaixo.anos[0]!.dividendo = '550.01'
    abaixo.anos[0]!.capital_disponivel_fim = '549.99'
    expect(() => validarCapitalDepoisDoDividendo(abaixo)).toThrow(ErroDeRegraDura)
  })

  it('reprova a falta no último ano: a conferência é em todo ano', () => {
    const r = resultado()
    // ano 2: PL do início 925, ajuste 100, lucro 231,25, CMR do fim 660. Dividendo de
    // 400 deixa o PLA em 656,25
    r.anos[1]!.dividendo = '400'
    r.anos[1]!.capital_disponivel_fim = '656.25'
    expect(() => validarCapitalDepoisDoDividendo(r)).toThrow(
      /ano 2, patrimônio líquido ajustado depois do dividendo 656.25, capital mínimo requerido 660, falta 3.75, /,
    )
  })

  it('não confia no PLA do fim declarado: dividendo maior com o PLA do fim intocado também reprova', () => {
    const r = resultado()
    r.anos[0]!.dividendo = '551'
    expect(() => validarCapitalDepoisDoDividendo(r)).toThrow(
      /ano 1, o patrimônio líquido ajustado do fim declarado é 825, e o do início mais o lucro menos o dividendo é 549/,
    )
  })

  it('reprova PLA do fim declarado acima do que a conta dá, mesmo com o CMR coberto', () => {
    const r = resultado()
    r.anos[0]!.capital_disponivel_fim = '826'
    try {
      validarCapitalDepoisDoDividendo(r)
      expect.unreachable('devia ter reprovado')
    } catch (erro) {
      expect((erro as ErroDeRegraDura).regra).toBe('R-303')
      expect((erro as ErroDeRegraDura).message).toContain('declarado é 826')
      expect((erro as ErroDeRegraDura).message).toContain('menos o dividendo é 825')
    }
  })

  it('usa o ajuste do ano: com ajuste negativo o PLA refeito é o PL mais o módulo dele', () => {
    const entrada = seguradoraSintetica()
    entrada['capital_disponivel_inicial'] = '1100'
    const r = structuredClone(calcularDdmComCapitalDisponivel(entrada))
    expect(() => validarCapitalDepoisDoDividendo(r)).not.toThrow()
    // trocar o sinal do ajuste no resultado desfaz a conta: 1000 − 100 + 200 − 475 = 625
    r.anos[0]!.ajuste_capital_disponivel_aplicado = '100'
    expect(() => validarCapitalDepoisDoDividendo(r)).toThrow(/menos o dividendo é 625/)
  })

  // Revisão do PR 41: a engine fecha o ano por (PL do início + lucro − dividendo) −
  // ajuste. Refeita em outra ordem, a conta arredonda diferente na 34ª casa, e a
  // comparação exata recusava resultado certo. Os dois números de cada caso são o
  // que a engine declara e o que a ordem antiga dava
  it.each([
    {
      caso: 'ano 5',
      entrada: ARREDONDAMENTO_NO_ANO_5,
      ano: 5,
      declarado: '6929594.03146834854005240896458546',
      naOrdemAntiga: '6929594.031468348540052408964585462',
    },
    {
      caso: 'ano 17',
      entrada: ARREDONDAMENTO_NO_ANO_17,
      ano: 17,
      declarado: '8545847.13997543077510839905371094',
      naOrdemAntiga: '8545847.139975430775108399053710938',
    },
  ])('refaz a conta na ordem da engine: aprova o resultado que arredonda no $caso', (c) => {
    const r = calcularDdmComCapitalDisponivel(c.entrada)
    const ano = r.anos[c.ano - 1]!
    expect(ano.capital_disponivel_fim).toBe(c.declarado)
    // a ordem antiga, escrita aqui para o caso continuar sendo um em que as duas diferem
    const brl = (texto: string) => Money.de(texto, 'BRL', 'teste')
    const naOrdemAntiga = brl(ano.pl_inicio)
      .subtrai(brl(ano.ajuste_capital_disponivel_aplicado))
      .soma(brl(ano.lucro))
      .subtrai(brl(ano.dividendo))
    expect(naOrdemAntiga.paraArmazenamento()).toBe(c.naOrdemAntiga)
    expect(() => validarCapitalDepoisDoDividendo(r)).not.toThrow()
  })

  it('na ordem da engine a comparação continua exata: uma unidade na última casa reprova', () => {
    const r = structuredClone(calcularDdmComCapitalDisponivel(ARREDONDAMENTO_NO_ANO_5))
    // o declarado do ano 5 termina em ...458546; trocar o 6 por 5 é a menor mudança que o texto permite
    r.anos[4]!.capital_disponivel_fim = '6929594.03146834854005240896458545'
    expect(() => validarCapitalDepoisDoDividendo(r)).toThrow(
      /ano 5, o patrimônio líquido ajustado do fim declarado é 6929594.03146834854005240896458545, e o do início mais o lucro menos o dividendo é 6929594.03146834854005240896458546$/,
    )
  })
})

/**
 * D-142, revisão do PR 41. Com índice 1 o capital exigido é o próprio CMR do fim, e as
 * seis somas e subtrações que levam dele ao PLA do fim arredondam em 34 dígitos. A
 * guarda aceita o PLA refeito abaixo do CMR só até a soma do erro máximo de cada uma.
 */
describe('R-303, o limite de arredondamento da comparação com o CMR', () => {
  const brl = (texto: string) => Money.de(texto, 'BRL', 'teste')

  it('a precisão que o limite supõe é a da aritmética do projeto: 34 dígitos', () => {
    // 1 + 1e-33 cabe em 34 dígitos e fica; 1 + 1e-34 não cabe e arredonda para 1
    expect(brl('1').soma(brl('1e-33')).paraArmazenamento()).toBe('1.000000000000000000000000000000001')
    expect(brl('1').soma(brl('1e-34')).paraArmazenamento()).toBe('1')
    // meia unidade na 34ª casa de 1 é 5e-34: somada a 1, é o empate, que vai para o par
    expect(meiaUnidadeNaUltimaCasa(brl('1')).paraArmazenamento()).toBe('0.0000000000000000000000000000000005')
  })

  it.each([
    ['1', '5e-34'],
    ['9.99', '5e-34'],
    ['10', '5e-33'],
    ['99.5', '5e-33'],
    ['100', '5e-32'],
    ['8809424.998252845347176331025923766', '5e-28'],
    ['10376527.08662459910113934028602934', '5e-27'],
    ['0.5', '5e-35'],
    ['0.05', '5e-36'],
    ['0.0123', '5e-36'],
    ['-123.4', '5e-32'],
    ['-0.007', '5e-37'],
    ['0', '0'],
    ['0.000', '0'],
  ])('meia unidade na 34ª casa de %s é %s', (valor, meia) => {
    expect(meiaUnidadeNaUltimaCasa(brl(valor)).igual(brl(meia))).toBe(true)
  })

  it('o limite do ano é a soma das seis meias unidades, conferida à mão no ano 23 da Brasilprev com índice 1', () => {
    const ano = calcularDdmComCapitalDisponivel(BRASILPREV_COM_INDICE_1).anos[22]!
    // os números do ano, como a engine devolve, em R$ mil
    expect(ano.pl_inicio).toBe('8868826.569764614616358410500879782')
    expect(ano.ajuste_capital_disponivel_aplicado).toBe('478898')
    expect(ano.lucro).toBe('1507700.516859984484780929785149563')
    expect(ano.dividendo).toBe('1088204.088371753753963009260105574')
    expect(ano.capital_disponivel_fim).toBe('8809424.998252845347176331025923766')
    expect(ano.base_exigencia_fim).toBe('8809424.998252845347176331025923771')
    // 1. PL do início − ajuste       8389928,56...   milhões            5e-28
    // 2. retenção, teto: lucro e dividendo em milhões, uma casa acima   5e-27
    // 3. dividendo                    1088204,08...   milhões            5e-28
    // 4. PL do início + lucro        10376527,08...   dezenas de milhões 5e-27
    // 5. PL do fim                    9288322,99...   milhões            5e-28
    // 6. PLA do fim                   8809424,99...   milhões            5e-28
    // soma: 4 × 5e-28 + 2 × 5e-27 = 1,2e-26
    const limite = limiteDeArredondamentoDoAno(ano)
    expect(limite.paraArmazenamento()).toBe('0.000000000000000000000000012')
    // a falta do ano, 5e-27, cabe no limite
    const falta = brl(ano.base_exigencia_fim).subtrai(brl(ano.capital_disponivel_fim))
    expect(falta.paraArmazenamento()).toBe('0.000000000000000000000000005')
    expect(falta.maiorQue(limite)).toBe(false)
  })

  it('o limite não chega perto de valor material: no caso real é 21 casas menor que um centavo', () => {
    // em R$ mil, um centavo é 0.00001. O limite do ano 23 vezes 10^21 ainda é só 1,2 centavo
    const umCentavo = brl('0.00001')
    for (const caso of casosComIndice1()) {
      for (const ano of calcularDdmComCapitalDisponivel(caso.entrada).anos) {
        const limite = limiteDeArredondamentoDoAno(ano)
        // o maior número da grade fica abaixo de 10^10 em R$ mil; com dois resultados uma
        // casa acima, o limite fica abaixo de 6 × 5e-24 = 3e-23
        expect(limite.menorQue(brl('3e-23')), `${caso.nome}, ano ${ano.ano}`).toBe(true)
        expect(limite.menorQue(umCentavo), `${caso.nome}, ano ${ano.ano}`).toBe(true)
        expect(limite.ehPositivo(), `${caso.nome}, ano ${ano.ano}`).toBe(true)
      }
    }
  })

  it('aprova os 30 casos com índice 1, e em 37 dos 900 anos o PLA do fim está abaixo do CMR do fim', () => {
    let anos = 0
    let abaixo = 0
    for (const caso of casosComIndice1()) {
      const r = calcularDdmComCapitalDisponivel(caso.entrada)
      expect(() => validarCapitalDepoisDoDividendo(r), caso.nome).not.toThrow()
      for (const ano of r.anos) {
        anos += 1
        if (brl(ano.capital_disponivel_fim).menorQue(brl(ano.base_exigencia_fim))) abaixo += 1
      }
    }
    // a contagem fica afirmada para a grade continuar exercitando o limite: sem ano
    // abaixo do CMR o teste passaria também sem limite nenhum
    expect([anos, abaixo]).toEqual([900, 37])
  })

  it('aprova a falta igual ao limite e reprova uma unidade na última casa acima dele', () => {
    // ano 1 da sintética: PL do início 1000, ajuste 100, lucro 200, CMR do fim 550. Com
    // dividendo de 550 mais um fio, o limite é o mesmo 1,2e-30 do teste da mensagem:
    // quatro resultados em centenas, 5e-32 cada, e dois em milhares, 5e-31 cada
    const noLimite = resultado()
    noLimite.anos[0]!.dividendo = '550.0000000000000000000000000000012'
    noLimite.anos[0]!.capital_disponivel_fim = '549.9999999999999999999999999999988'
    expect(limiteDeArredondamentoDoAno(noLimite.anos[0]!).paraArmazenamento()).toBe(
      '0.0000000000000000000000000000012',
    )
    expect(() => validarCapitalDepoisDoDividendo(noLimite)).not.toThrow()
    const acima = resultado()
    acima.anos[0]!.dividendo = '550.0000000000000000000000000000013'
    acima.anos[0]!.capital_disponivel_fim = '549.9999999999999999999999999999987'
    expect(() => validarCapitalDepoisDoDividendo(acima)).toThrow(
      /ano 1, patrimônio líquido ajustado depois do dividendo 549.9999999999999999999999999999987, capital mínimo requerido 550, falta 0.0000000000000000000000000000013, e o arredondamento da conta do ano explica até 0.0000000000000000000000000000012$/,
    )
  })

  it('o teto da retenção sai do lucro e do dividendo do ano, e não da retenção declarada', () => {
    const r = resultado()
    const antes = limiteDeArredondamentoDoAno(r.anos[0]!).paraArmazenamento()
    // ano 1: PL do início 1000, ajuste 100, lucro 200, dividendo 275. 900, 275, 925 e
    // 825 em centenas, 5e-32 cada; 1200 e o teto da retenção em milhares, 5e-31 cada
    expect(antes).toBe('0.0000000000000000000000000000012')
    r.anos[0]!.retencao = '-1e30'
    expect(limiteDeArredondamentoDoAno(r.anos[0]!).paraArmazenamento()).toBe(antes)
  })

  it('o teto da retenção fica uma casa acima do maior entre o lucro e o dividendo, e é zero com os dois em zero', () => {
    const ano = (lucro: string, dividendo: string) => ({
      ...resultado().anos[0]!,
      pl_inicio: '0',
      ajuste_capital_disponivel_aplicado: '0',
      lucro,
      dividendo,
    })
    // com PL do início e ajuste zero: 1 é 0; 3 é o dividendo; 4 é o lucro; 5 e 6 são
    // o lucro menos o dividendo
    // lucro 0 e dividendo 0: tudo zero
    expect(limiteDeArredondamentoDoAno(ano('0', '0')).paraArmazenamento()).toBe('0')
    // lucro 7 e dividendo 0: teto da retenção em dezenas, 5e-33; 4, 5 e 6 valem 7, 5e-34 cada
    expect(limiteDeArredondamentoDoAno(ano('7', '0')).igual(brl('6.5e-33'))).toBe(true)
    // lucro 0 e dividendo -300: teto em milhares, 5e-31; 3, 5 e 6 em centenas, 5e-32 cada
    expect(limiteDeArredondamentoDoAno(ano('0', '-300')).igual(brl('6.5e-31'))).toBe(true)
    // lucro 20 e dividendo 3000: o maior é o dividendo, teto em dezenas de milhares, 5e-30;
    // 3 em milhares, 5e-31; 4 em dezenas, 5e-33; 5 e 6 valem -2980, 5e-31 cada
    expect(limiteDeArredondamentoDoAno(ano('20', '3000')).igual(brl('6.505e-30'))).toBe(true)
    // lucro 3000 e dividendo 20: o maior é o lucro, teto 5e-30; 3 em dezenas, 5e-33; 4, 5 e
    // 6 em milhares, 5e-31 cada
    expect(limiteDeArredondamentoDoAno(ano('3000', '20')).igual(brl('6.505e-30'))).toBe(true)
  })
})
