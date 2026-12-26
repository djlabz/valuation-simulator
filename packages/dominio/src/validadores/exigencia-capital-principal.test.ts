import { describe, expect, it } from 'vitest'
import { BANCO_COM_AJUSTE, BANCOS_30_09_2026 } from '../engines/ddm.fixtures'
import { ErroDeRegraDura } from '../erros'
import { MENSAGEM_R_105, R_105, validarExigenciaCapitalPrincipal } from './exigencia-capital-principal'

/** O erro de regra dura lançado, ou undefined quando nada é lançado. */
function erroDe(fn: () => unknown): ErroDeRegraDura | undefined {
  try {
    fn()
  } catch (erro) {
    if (erro instanceof ErroDeRegraDura) return erro
    throw erro
  }
  return undefined
}

const conferir = (indices: string[], exigencia: string) =>
  erroDe(() => validarExigenciaCapitalPrincipal({ alvo_capital: indices }, exigencia))

describe('R-105, validador de entrada: índice de capital principal de pelo menos a exigência em todo ano', () => {
  it('aprova índice acima da exigência em todo ano, e lê a entrada inteira da engine', () => {
    expect(() =>
      validarExigenciaCapitalPrincipal(BANCO_COM_AJUSTE, BANCO_COM_AJUSTE.exigencia_capital_principal),
    ).not.toThrow()
  })

  it('aprova os três bancos conferidos, com o índice da data-base e a exigência de cada um', () => {
    for (const fatos of BANCOS_30_09_2026) {
      const { capital_principal_sobre_rwa: indice, exigencia } = fatos
      expect(conferir([indice, indice], exigencia.valor), fatos.banco).toBeUndefined()
    }
  })

  it('aprova índice igual à exigência, escrito de qualquer jeito', () => {
    for (const indice of ['0.08', '0.080', '8e-2']) {
      expect(conferir([indice, '0.08'], '0.08'), indice).toBeUndefined()
      expect(conferir(['0.08'], indice), indice).toBeUndefined()
    }
  })

  it('reprova quando um ano só fica abaixo, e a mensagem diz o ano, o índice e a exigência', () => {
    const erro = conferir(['0.11', '0.079', '0.12'], '0.08')
    expect(erro?.regra).toBe(R_105)
    expect(erro?.regra).toBe('R-105')
    expect(erro?.message).toBe(`R-105: ${MENSAGEM_R_105}: ano 2, índice 0.079, exigência 0.08`)
    // o motivo é texto que o usuário lê junto da recusa (RF-507): afirmado inteiro
    expect(erro?.motivo).toBe(
      'o capital exigido de cada ano é o índice de capital principal projetado vezes o RWA do fim do ' +
        'ano; com índice abaixo da exigência, o adicional de capital principal não fica cumprido por ' +
        'inteiro depois do dividendo, e nessa condição a norma restringe o pagamento de dividendos e de ' +
        'juros sobre o capital próprio (Resolução CMN 4.958/2021, art. 9º)',
    )
  })

  it('reprova no primeiro e no último ano, e aponta o primeiro que falha', () => {
    expect(conferir(['0.07', '0.12', '0.12'], '0.08')?.message).toContain('ano 1, índice 0.07, exigência 0.08')
    expect(conferir(['0.12', '0.12', '0.07'], '0.08')?.message).toContain('ano 3, índice 0.07, exigência 0.08')
    expect(conferir(['0.12', '0.07', '0.05'], '0.08')?.message).toContain('ano 2, índice 0.07, exigência 0.08')
  })

  it('reprova pela menor diferença que o texto traz, sem tolerância, e reprova zero e negativo', () => {
    for (const indice of ['0.07999999999999999999999999999999999', '0', '-0.12']) {
      expect(conferir([indice], '0.08')?.regra, indice).toBe('R-105')
    }
  })
})

describe('R-105, a própria exigência é de pelo menos 4,5% do RWA (Resolução CMN 4.958/2021, art. 6º)', () => {
  it('exigência de 0.045 passa, e o índice igual a ela também', () => {
    expect(conferir(['0.12'], '0.045')).toBeUndefined()
    expect(conferir(['0.045'], '0.0450')).toBeUndefined()
  })

  it('exigência de 0.035, que é só o adicional do Bradesco, reprova com o próprio motivo', () => {
    const erro = conferir(['0.12', '0.12'], '0.035')
    expect(erro?.regra).toBe('R-105')
    expect(erro?.message).toBe(`R-105: ${MENSAGEM_R_105}: exigência 0.035, mínimo 0.045`)
    expect(erro?.motivo).toBe(
      'o mínimo de capital principal é 4,5% do RWA (Resolução CMN 4.958/2021, art. 6º), e os ' +
        'adicionais do banco se somam a ele; exigência abaixo disso deixa o mínimo de fora, como ' +
        'acontece quando o valor informado é só o adicional, e cada ano seria conferido contra um piso ' +
        'menor que o da norma',
    )
  })

  it('a exigência é conferida antes dos anos: com as duas falhas, a recusa é a da exigência', () => {
    expect(conferir(['0.01'], '0.035')?.message).toContain('exigência 0.035, mínimo 0.045')
  })

  it('reprova logo abaixo do mínimo, zero e negativo', () => {
    for (const exigencia of ['0.0449999999999999999999999999999999', '0', '-0.08']) {
      expect(conferir(['0.12'], exigencia)?.regra, exigencia).toBe('R-105')
    }
  })

  it('limite declarado da regra: adicional sozinho de 4,5% a 7% do RWA passa como se fosse o total', () => {
    // questão aberta no AGENTS.md: a norma deixa o adicional chegar a 7%, e nada na
    // entrada diz se o valor é o adicional ou o total
    for (const soOAdicional of ['0.045', '0.06', '0.07']) {
      expect(conferir(['0.12'], soOAdicional), soOAdicional).toBeUndefined()
    }
  })

  it('exigência em outra escala, como 8 no lugar de 0.08, reprova pelo primeiro ano', () => {
    expect(conferir(['0.12'], '8')?.message).toContain('ano 1, índice 0.12, exigência 8')
  })
})

describe('R-105, valor que não é decimal', () => {
  it('a exigência sai com o nome do campo, antes de qualquer regra', () => {
    expect(() => validarExigenciaCapitalPrincipal({ alvo_capital: ['0.01'] }, 'oito')).toThrow(
      new TypeError(
        'campo "exigencia_capital_principal": esperava texto decimal no formato [sinal]digitos[.digitos], ' +
          'recebeu texto "oito"',
      ),
    )
  })

  it('o índice, numa chamada direta, sai com o nome do papel e a posição', () => {
    expect(() => validarExigenciaCapitalPrincipal({ alvo_capital: ['0.12', 'x'] }, '0.08')).toThrow(
      /^campo "alvo_capital\[1\]"/,
    )
  })
})
