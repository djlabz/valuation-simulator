import { Money } from '@valuation/shared'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ResultadoDdmComCapitalDisponivel } from '../engines/ddm'
import { BRASILPREV_COM_INDICE_1, SEGURADORA_SINTETICA } from '../engines/ddm-seguradoras.fixtures'
import { ErroDeRegraDura } from '../erros'

/**
 * As guardas de saída de seguradoras só reprovam engine com defeito, e a engine de
 * verdade não tem (D-121, D-142). Sem este arquivo, tirar a chamada de uma guarda
 * de dentro do executarDdmSeguradoras deixava a suíte verde.
 *
 * Aqui a engine é trocada por uma que devolve o resultado verdadeiro adulterado, e
 * o teste exige que o ponto único pare na guarda certa. A troca vale só para este
 * arquivo: o mock do vitest é por módulo de teste.
 */
const adulterar = vi.hoisted(() => ({ fn: (r: unknown) => r }))

vi.mock('../engines/ddm', async (original) => {
  const real = await original<typeof import('../engines/ddm')>()
  return {
    ...real,
    calcularDdmComCapitalDisponivel: (e: unknown) => adulterar.fn(real.calcularDdmComCapitalDisponivel(e)),
  }
})

const { executarDdmSeguradoras } = await import('./executar-ddm-seguradoras')

const ENTRADA = { ...SEGURADORA_SINTETICA, cobertura_provisoes_tecnicas: 'suficiente' }

function erroDe(fn: () => unknown): ErroDeRegraDura | undefined {
  try {
    fn()
  } catch (erro) {
    if (erro instanceof ErroDeRegraDura) return erro
    throw erro
  }
  return undefined
}

describe('D-142, o executarDdmSeguradoras passa o resultado da engine pelas três guardas', () => {
  beforeEach(() => {
    adulterar.fn = (r) => r
  })

  it('sem adulteração, nenhuma guarda dispara', () => {
    expect(erroDe(() => executarDdmSeguradoras(ENTRADA))).toBeUndefined()
  })

  it('engine que paga dividendo que deixa o PLA abaixo do CMR para no R-303', () => {
    adulterar.fn = (r) => {
      const c = structuredClone(r) as ResultadoDdmComCapitalDisponivel
      // ano 1: com dividendo de 551 o PLA depois do dividendo é 549, e o CMR é 550
      c.anos[0]!.dividendo = '551'
      c.anos[0]!.capital_disponivel_fim = '549'
      return c
    }
    expect(erroDe(() => executarDdmSeguradoras(ENTRADA))?.regra).toBe('R-303')
  })

  // Revisão do PR 41: o limite de arredondamento da R-303 fica na 26ª casa neste caso, e
  // um centavo, que em R$ mil é 0.00001, passa dele em 21 casas
  describe('com índice 1, em que o PLA do fim já sai abaixo do CMR do fim na última casa', () => {
    const ENTRADA_COM_INDICE_1 = { ...BRASILPREV_COM_INDICE_1, cobertura_provisoes_tecnicas: 'suficiente' }
    const menosUmCentavo = (texto: string) =>
      Money.de(texto, 'BRL', 'teste').subtrai(Money.de('0.00001', 'BRL', 'teste')).paraArmazenamento()
    const maisUmCentavo = (texto: string) =>
      Money.de(texto, 'BRL', 'teste').soma(Money.de('0.00001', 'BRL', 'teste')).paraArmazenamento()

    it('sem adulteração, o ano 23 fica 5e-27 abaixo do CMR e nenhuma guarda dispara', () => {
      const saida = executarDdmSeguradoras(ENTRADA_COM_INDICE_1)
      expect(saida.resultado.anos[22]?.capital_disponivel_fim).toBe('8809424.998252845347176331025923766')
      expect(saida.resultado.anos[22]?.base_exigencia_fim).toBe('8809424.998252845347176331025923771')
    })

    it('engine que tira um centavo só do PLA do fim declarado para no R-303, pela conta refeita', () => {
      adulterar.fn = (r) => {
        const c = structuredClone(r) as ResultadoDdmComCapitalDisponivel
        c.anos[22]!.capital_disponivel_fim = menosUmCentavo(c.anos[22]!.capital_disponivel_fim)
        return c
      }
      const erro = erroDe(() => executarDdmSeguradoras(ENTRADA_COM_INDICE_1))
      expect(erro?.regra).toBe('R-303')
      expect(erro?.message).toContain(
        'ano 23, o patrimônio líquido ajustado do fim declarado é 8809424.998242845347176331025923766, ' +
          'e o do início mais o lucro menos o dividendo é 8809424.998252845347176331025923766',
      )
    })

    it('engine que paga um centavo a mais de dividendo e tira o centavo do PL e do PLA do fim para no R-303, pelo CMR', () => {
      adulterar.fn = (r) => {
        const c = structuredClone(r) as ResultadoDdmComCapitalDisponivel
        const ano = c.anos[22]!
        ano.dividendo = maisUmCentavo(ano.dividendo)
        ano.pl_fim = menosUmCentavo(ano.pl_fim)
        ano.capital_disponivel_fim = menosUmCentavo(ano.capital_disponivel_fim)
        return c
      }
      const erro = erroDe(() => executarDdmSeguradoras(ENTRADA_COM_INDICE_1))
      expect(erro?.regra).toBe('R-303')
      // a falta é o centavo, 0.00001 em R$ mil, mais os 5e-27 que o ano já tinha
      expect(erro?.message).toBe(
        'R-303: Patrimônio líquido ajustado depois do dividendo precisa ser de pelo menos o capital ' +
          'mínimo requerido em todo ano: ano 23, patrimônio líquido ajustado depois do dividendo ' +
          '8809424.998242845347176331025923766, capital mínimo requerido ' +
          '8809424.998252845347176331025923771, falta 0.000010000000000000000000005, e o ' +
          'arredondamento da conta do ano explica até 0.000000000000000000000000012',
      )
    })
  })

  it('engine que paga dividendo acima do lucro menos a retenção, sem furar o CMR, para no R-306', () => {
    adulterar.fn = (r) => {
      const c = structuredClone(r) as ResultadoDdmComCapitalDisponivel
      // ano 1: dividendo de 300 em vez de 275 deixa o PLA em 800, acima do CMR de
      // 550, então o R-303 passa; o limite do R-306 é 200 − (−75) = 275
      c.anos[0]!.dividendo = '300'
      c.anos[0]!.capital_disponivel_fim = '800'
      return c
    }
    const erro = erroDe(() => executarDdmSeguradoras(ENTRADA))
    expect(erro?.regra).toBe('R-306')
    expect(erro?.message).toBe(
      'R-306: Dividendo projetado não pode exceder o lucro menos a retenção exigida para sustentar ' +
        'o crescimento do capital mínimo requerido: ano 1, dividendo 300, lucro menos retenção 275',
    )
    expect(erro?.motivo).toContain('capital mínimo requerido exige')
    expect(erro?.motivo).not.toContain('RWA')
    expect(erro?.motivo).not.toContain('banco')
  })

  it('engine que troca a base no resultado para no R-305, com a mensagem do R-103', () => {
    adulterar.fn = (r) => ({ ...(r as ResultadoDdmComCapitalDisponivel), base_nominal_ou_real: 'real' })
    const erro = erroDe(() => executarDdmSeguradoras(ENTRADA))
    expect(erro?.regra).toBe('R-305')
    expect(erro?.message).toBe(
      'R-305: ROE e custo de capital próprio na mesma base, nominal ou real: a entrada é nominal e o ' +
        'resultado declara real',
    )
  })

  it('com as três adulterações juntas, a ordem é R-303, R-306, R-305', () => {
    adulterar.fn = (r) => {
      const c = structuredClone(r) as ResultadoDdmComCapitalDisponivel
      c.anos[0]!.dividendo = '551'
      c.anos[0]!.capital_disponivel_fim = '549'
      return { ...c, base_nominal_ou_real: 'real' as const }
    }
    expect(erroDe(() => executarDdmSeguradoras(ENTRADA))?.regra).toBe('R-303')
    adulterar.fn = (r) => {
      const c = structuredClone(r) as ResultadoDdmComCapitalDisponivel
      c.anos[0]!.dividendo = '300'
      c.anos[0]!.capital_disponivel_fim = '800'
      return { ...c, base_nominal_ou_real: 'real' as const }
    }
    expect(erroDe(() => executarDdmSeguradoras(ENTRADA))?.regra).toBe('R-306')
  })
})
