import { describe, expect, it } from 'vitest'
import { calcularDdmComCapitalDisponivel } from '../engines/ddm'
import {
  BRASILPREV_30_09_2026,
  BRASILSEG_30_09_2026,
  SEGURADORA_SINTETICA,
  entradaDaInvestida,
  seguradoraSintetica,
} from '../engines/ddm-seguradoras.fixtures'
import { ErroDeRegraDura } from '../erros'
import { MENSAGEM_R_303, R_303, validarCapitalDepoisDoDividendo } from './capital-depois-do-dividendo'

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
      expect(e.message).toBe(
        `R-303: ${MENSAGEM_R_303}: ano 1, patrimônio líquido ajustado depois do dividendo 549, ` +
          'capital mínimo requerido 550',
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

  it('aprova na igualdade e reprova uma unidade abaixo, sem tolerância', () => {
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
      /ano 2, patrimônio líquido ajustado depois do dividendo 656.25, capital mínimo requerido 660/,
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
})
