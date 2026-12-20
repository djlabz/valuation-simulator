import { describe, expect, it } from 'vitest'
import { SEGURADORA_SINTETICA, seguradoraSintetica } from '../engines/ddm-seguradoras.fixtures'
import { ErroDeRegraDura } from '../erros'
import { MENSAGEM_R_301, R_301, validarSolvenciaMinima } from './solvencia-minima'

describe('R-301, validador de entrada: índice de solvência projetado de pelo menos 1 em todo ano', () => {
  it('aprova índice acima de 1 em todo ano', () => {
    expect(() => validarSolvenciaMinima(SEGURADORA_SINTETICA)).not.toThrow()
  })

  it('aprova índice igual a 1, escrito de qualquer jeito: é PLA igual ao CMR', () => {
    for (const um of ['1', '1.0', '1.000']) {
      expect(() => validarSolvenciaMinima({ alvo_capital: [um, '1.6'] }), um).not.toThrow()
    }
  })

  it('reprova índice abaixo de 1 no primeiro ano, com id, mensagem, ano, valor e motivo', () => {
    try {
      validarSolvenciaMinima({ alvo_capital: ['0.99', '1.6'] })
      expect.unreachable('devia ter reprovado')
    } catch (erro) {
      const e = erro as ErroDeRegraDura
      expect(e).toBeInstanceOf(ErroDeRegraDura)
      expect(e.regra).toBe(R_301)
      expect(e.regra).toBe('R-301')
      expect(e.message).toBe(`R-301: ${MENSAGEM_R_301}: ano 1, índice 0.99`)
      // o motivo é texto que o usuário lê junto da recusa (RF-507): afirmado inteiro
      expect(e.motivo).toBe(
        'o capital exigido de cada ano é o índice de solvência vezes o capital mínimo requerido do ' +
          'fim do ano; com índice abaixo de 1, o patrimônio líquido ajustado projetado depois do ' +
          'dividendo fica abaixo do capital mínimo requerido, e nessa condição a supervisionada não ' +
          'pode remunerar o capital próprio (Resolução CNSP 432/2021, art. 75)',
      )
    }
  })

  it('reprova quando só o último ano está abaixo de 1: a regra é em todo ano', () => {
    expect(() => validarSolvenciaMinima({ alvo_capital: ['1.5', '1.6', '0.5'] })).toThrow(/ano 3, índice 0.5/)
  })

  it('reprova o primeiro ano que falha, e não o último', () => {
    expect(() => validarSolvenciaMinima({ alvo_capital: ['1.5', '0.8', '0.5'] })).toThrow(/ano 2, índice 0.8/)
  })

  it('reprova por um milésimo, sem tolerância, e reprova zero e negativo', () => {
    for (const indice of ['0.999', '0', '-1.5']) {
      expect(() => validarSolvenciaMinima({ alvo_capital: [indice] }), indice).toThrow(ErroDeRegraDura)
    }
  })

  it('lê a entrada inteira da engine, e não só o campo', () => {
    const entrada = seguradoraSintetica()
    entrada['alvo_capital'] = ['1.5', '0.7']
    expect(() => validarSolvenciaMinima(entrada as { alvo_capital: string[] })).toThrow(/ano 2/)
  })

  // Revisão do PR 41: a regra roda antes da conversão dos decimais, então é ela que lê
  // primeiro um índice que não é decimal, e o rótulo do erro é o nome que o playbook dá
  // ao campo, com a posição do ano
  it('índice que não é decimal sai com o nome do campo que quem chama informa, e a posição', () => {
    expect(() => validarSolvenciaMinima({ alvo_capital: ['1.5', 'x'] }, 'indice_solvencia_projetado')).toThrow(
      new TypeError(
        'campo "indice_solvencia_projetado[1]": esperava texto decimal no formato [sinal]digitos[.digitos], ' +
          'recebeu texto "x"',
      ),
    )
    expect(() => validarSolvenciaMinima({ alvo_capital: [''] }, 'indice_solvencia_projetado')).toThrow(
      /^campo "indice_solvencia_projetado\[0\]"/,
    )
  })

  it('sem nome informado, o rótulo é o nome do papel', () => {
    expect(() => validarSolvenciaMinima({ alvo_capital: ['x'] })).toThrow(/^campo "alvo_capital\[0\]"/)
  })

  it('o nome informado só muda o rótulo: a recusa da regra é a mesma', () => {
    expect(() => validarSolvenciaMinima({ alvo_capital: ['0.99'] }, 'indice_solvencia_projetado')).toThrow(
      `R-301: ${MENSAGEM_R_301}: ano 1, índice 0.99`,
    )
    expect(() => validarSolvenciaMinima({ alvo_capital: ['1'] }, 'indice_solvencia_projetado')).not.toThrow()
  })
})
