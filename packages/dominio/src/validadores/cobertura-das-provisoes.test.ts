import { describe, expect, it } from 'vitest'
import { COBERTURA_NA_DATA_BASE } from '../engines/ddm-seguradoras.fixtures'
import { ErroDeRegraDura } from '../erros'
import {
  CoberturaDasProvisoesTecnicas,
  MENSAGEM_R_302,
  R_302,
  validarCoberturaDasProvisoes,
} from './cobertura-das-provisoes'

describe('R-302, validador de entrada: cobertura das provisões técnicas na data-base', () => {
  it('aprova suficiente, que é o que a nota b.1 das demonstrações do 3T26 declara', () => {
    expect(COBERTURA_NA_DATA_BASE.valor).toBe('suficiente')
    expect(() => validarCoberturaDasProvisoes(COBERTURA_NA_DATA_BASE.valor)).not.toThrow()
  })

  it('reprova insuficiente, com id, mensagem e motivo', () => {
    try {
      validarCoberturaDasProvisoes('insuficiente')
      expect.unreachable('devia ter reprovado')
    } catch (erro) {
      const e = erro as ErroDeRegraDura
      expect(e).toBeInstanceOf(ErroDeRegraDura)
      expect(e.regra).toBe(R_302)
      expect(e.regra).toBe('R-302')
      expect(e.message).toBe(`R-302: ${MENSAGEM_R_302}: o valor informado é insuficiente`)
      expect(e.motivo).toContain('não pode remunerar o capital próprio')
      expect(e.motivo).toContain('Resolução CNSP 432/2021, art. 75')
    }
  })

  it('o campo tem dois valores e nenhum default: vazio, nulo, booleano e outro texto são recusados', () => {
    expect(CoberturaDasProvisoesTecnicas.options).toEqual(['suficiente', 'insuficiente'])
    for (const valor of [undefined, null, '', true, false, 'Suficiente', 'sim', 1]) {
      const r = CoberturaDasProvisoesTecnicas.safeParse(valor)
      expect(r.success, String(valor)).toBe(false)
      expect(r.error?.issues[0]?.message, String(valor)).toBe(
        'cobertura_provisoes_tecnicas é suficiente ou insuficiente, como o documento da companhia ' +
          'declara na data-base, sem default (D-142)',
      )
    }
  })
})
