import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ResultadoDdmComCapitalDisponivel } from '../engines/ddm'
import { BANCO_COM_AJUSTE } from '../engines/ddm.fixtures'
import { ErroDeRegraDura } from '../erros'

/**
 * As guardas de saída só reprovam engine com defeito (D-121), e a engine de verdade
 * não tem. Sem este arquivo, tirar a chamada de uma guarda de dentro do executarDdm
 * deixava a suíte verde: medido no exercício manual de 27/11/2026, com o R-102 e o
 * R-103 desligados um de cada vez.
 *
 * Aqui a engine é trocada por uma que devolve o resultado verdadeiro adulterado, e
 * o teste exige que o executarDdm pare na guarda certa. A troca vale só para este
 * arquivo: o mock do vitest é por módulo de teste. Desde a D-145 a engine que o ponto
 * único de bancos chama é a da porta com capital disponível.
 */
const adulterar = vi.hoisted(() => ({ fn: (r: unknown) => r }))

vi.mock('../engines/ddm', async (original) => {
  const real = await original<typeof import('../engines/ddm')>()
  return {
    ...real,
    calcularDdmComCapitalDisponivel: (e: unknown) => adulterar.fn(real.calcularDdmComCapitalDisponivel(e)),
  }
})

const { executarDdm } = await import('./executar-ddm')

function erroDe(fn: () => unknown): ErroDeRegraDura | undefined {
  try {
    fn()
  } catch (erro) {
    if (erro instanceof ErroDeRegraDura) return erro
    throw erro
  }
  return undefined
}

/** Adultera uma cópia do resultado verdadeiro. */
function adulterando(mudar: (r: ResultadoDdmComCapitalDisponivel) => void): void {
  adulterar.fn = (r) => {
    const copia = structuredClone(r) as ResultadoDdmComCapitalDisponivel
    mudar(copia)
    return copia
  }
}

const recusa = () => erroDe(() => executarDdm(BANCO_COM_AJUSTE))

// ano 1 da fixture: PL do início 1000, ajuste 200, lucro 200, retenção 80, dividendo 120,
// PL do fim 1080, capital principal do fim 880, RWA do fim 5500, exigência 440
describe('D-121, D-145, o executarDdm passa o resultado da engine pelas três guardas', () => {
  beforeEach(() => {
    adulterar.fn = (r) => r
  })

  it('sem adulteração, nenhuma guarda dispara', () => {
    expect(recusa()).toBeUndefined()
  })

  it('engine que paga dividendo acima do lucro menos a retenção para no R-102, com a mensagem de antes', () => {
    adulterando((r) => {
      r.anos[0]!.dividendo = '1000'
    })
    expect(recusa()?.message).toBe(
      'R-102: Dividendo projetado não pode exceder o lucro menos a retenção exigida para sustentar o ' +
        'crescimento dos RWA: ano 1, dividendo 1000, lucro menos retenção 120',
    )
  })

  it('engine que troca a base no resultado para no R-103', () => {
    adulterando((r) => {
      r.base_nominal_ou_real = 'real'
    })
    expect(recusa()?.regra).toBe('R-103')
  })

  it('engine que declara outro capital principal do fim para no R-106', () => {
    adulterando((r) => {
      r.anos[0]!.capital_disponivel_fim = '900'
    })
    expect(recusa()?.regra).toBe('R-106')
    expect(recusa()?.message).toContain('ano 1, o capital principal do fim declarado é 900')
  })

  it('engine que paga dividendo menor e não corrige o capital principal do fim para no R-106: a R-102 aceita', () => {
    adulterando((r) => {
      r.anos[0]!.dividendo = '100'
    })
    expect(recusa()?.regra).toBe('R-106')
  })

  it('engine que calcula retenção menor que a exigida para no R-106, pela exigência que o ponto único passa', () => {
    // retenção de -361 no lugar de 80: dividendo 561, capital principal do fim 439. A
    // R-102 passa, porque o dividendo é o lucro menos a retenção declarada
    adulterando((r) => {
      Object.assign(r.anos[0]!, { retencao: '-361', dividendo: '561', pl_fim: '639', capital_disponivel_fim: '439' })
    })
    expect(recusa()?.regra).toBe('R-106')
    expect(recusa()?.message).toContain(
      'ano 1, capital principal depois do dividendo 439, exigência vezes o RWA do fim 440, falta 1, ',
    )
  })

  it('com as três adulterações juntas, a ordem é R-102, R-103, R-106', () => {
    adulterando((r) => {
      r.anos[0]!.dividendo = '1000'
      r.base_nominal_ou_real = 'real'
    })
    expect(recusa()?.regra).toBe('R-102')
    adulterando((r) => {
      r.anos[0]!.dividendo = '100'
      r.base_nominal_ou_real = 'real'
    })
    expect(recusa()?.regra).toBe('R-103')
  })
})
