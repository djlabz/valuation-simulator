import { describe, expect, it } from 'vitest'
import { calcularDdm } from '../engines/ddm'
import { BANCO_TRES_ANOS } from '../engines/ddm.fixtures'
import { ErroDeRegraDura } from '../erros'
import {
  MENSAGEM_R_102,
  MENSAGEM_R_306,
  R_102,
  R_306,
  validarRetencaoRegulatoria,
} from './retencao-regulatoria'

describe('R-102, guarda de saída: dividendo não passa do lucro menos a retenção', () => {
  it('aprova o resultado da engine, em que a regra vale por construção', () => {
    expect(() => validarRetencaoRegulatoria(calcularDdm(BANCO_TRES_ANOS))).not.toThrow()
  })

  it('aprova dividendo menor que o limite, que a regra permite', () => {
    const r = structuredClone(calcularDdm(BANCO_TRES_ANOS))
    r.anos[2]!.dividendo = '0'
    expect(() => validarRetencaoRegulatoria(r)).not.toThrow()
  })

  it('reprova resultado adulterado num ano, nomeando o ano, com motivo', () => {
    const r = structuredClone(calcularDdm(BANCO_TRES_ANOS))
    r.anos[1]!.dividendo = '0'
    try {
      validarRetencaoRegulatoria(r)
      expect.unreachable('devia ter reprovado')
    } catch (erro) {
      const e = erro as ErroDeRegraDura
      expect(e).toBeInstanceOf(ErroDeRegraDura)
      expect(e.regra).toBe(R_102)
      expect(e.regra).toBe('R-102')
      expect(e.message).toContain(MENSAGEM_R_102)
      expect(e.message).toContain('ano 2, dividendo 0, lucro menos retenção -0.756')
      expect(e.motivo).toContain('crescimento dos RWA exige')
    }
  })

  it('reprova resultado adulterado na perpetuidade', () => {
    const r = structuredClone(calcularDdm(BANCO_TRES_ANOS))
    r.perpetuidade.dividendo_primeiro_ano = '12'
    expect(() => validarRetencaoRegulatoria(r)).toThrow(/perpetuidade, dividendo 12/)
  })

  it('reprova por um centavo, sem tolerância', () => {
    const r = structuredClone(calcularDdm(BANCO_TRES_ANOS))
    r.anos[0]!.dividendo = '22.61'
    expect(() => validarRetencaoRegulatoria(r)).toThrow(ErroDeRegraDura)
  })
})

describe('R-306, a mesma conferência com o id e o texto de seguradoras-b3 (D-142)', () => {
  it('aprova o que o R-102 aprova', () => {
    expect(() => validarRetencaoRegulatoria(calcularDdm(BANCO_TRES_ANOS), R_306)).not.toThrow()
  })

  it('reprova o que o R-102 reprova, com o id R-306 e sem falar de RWA nem de banco', () => {
    const r = structuredClone(calcularDdm(BANCO_TRES_ANOS))
    r.anos[1]!.dividendo = '0'
    try {
      validarRetencaoRegulatoria(r, R_306)
      expect.unreachable('devia ter reprovado')
    } catch (erro) {
      const e = erro as ErroDeRegraDura
      expect(e.regra).toBe('R-306')
      expect(e.message).toBe(`R-306: ${MENSAGEM_R_306}: ano 2, dividendo 0, lucro menos retenção -0.756`)
      expect(MENSAGEM_R_306).toContain('capital mínimo requerido')
      expect(`${e.message} ${e.motivo}`).not.toMatch(/RWA|banco/)
      // o motivo é texto que o usuário lê junto da recusa (RF-507): afirmado inteiro
      expect(e.motivo).toBe(
        'o dividendo é derivado do capital que o crescimento do capital mínimo requerido exige; se ' +
          'ele passa do lucro menos essa retenção, o capital do fim do ano fica abaixo do exigido e a ' +
          'conta do ano seguinte parte de um PL que a companhia não teria',
      )
    }
  })

  it('reprova na perpetuidade com o id R-306', () => {
    const r = structuredClone(calcularDdm(BANCO_TRES_ANOS))
    r.perpetuidade.dividendo_primeiro_ano = '12'
    expect(() => validarRetencaoRegulatoria(r, R_306)).toThrow(/^R-306: .*perpetuidade, dividendo 12/)
  })

  it('sem o segundo argumento a regra é a R-102, com o texto de bancos', () => {
    const r = structuredClone(calcularDdm(BANCO_TRES_ANOS))
    r.anos[1]!.dividendo = '0'
    expect(() => validarRetencaoRegulatoria(r)).toThrow(new RegExp(`^R-102: ${MENSAGEM_R_102}`))
  })
})
