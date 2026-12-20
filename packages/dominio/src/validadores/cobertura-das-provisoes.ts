import { z } from 'zod'
import { ErroDeRegraDura } from '../erros'

/**
 * R-302, validador de entrada de seguradoras-b3 (RF-506, RF-507, D-133, D-140
 * item 5, D-142).
 *
 * A cobertura das provisões técnicas na data-base é fato com procedência, e não
 * premissa. O que a companhia publica hoje é uma frase, sem número, e por isso o
 * campo tem dois valores fechados. Insuficiente reprova: nessa condição a
 * supervisionada não pode remunerar o capital próprio (art. 75 da Resolução CNSP
 * 432/2021), e o dividendo que a conta derivaria não poderia ser pago.
 *
 * Ausente não chega aqui: o schema do ponto único recusa antes, e nenhum valor é
 * assumido (RP-003). O que este validador NÃO faz: conferir a cobertura depois do
 * dividendo, nos anos do horizonte. Isso é limite declarado do resultado.
 */
export const R_302 = 'R-302'

export const CoberturaDasProvisoesTecnicas = z.enum(['suficiente', 'insuficiente'], {
  error:
    'cobertura_provisoes_tecnicas é suficiente ou insuficiente, como o documento da companhia ' +
    'declara na data-base, sem default (D-142)',
})

export type CoberturaDasProvisoesTecnicas = z.infer<typeof CoberturaDasProvisoesTecnicas>

export const MENSAGEM_R_302 = 'Cobertura das provisões técnicas na data-base precisa ser suficiente'

const MOTIVO_R_302 =
  'com cobertura insuficiente das provisões técnicas a supervisionada não pode remunerar o ' +
  'capital próprio (Resolução CNSP 432/2021, art. 75), e o dividendo que a conta derivaria não ' +
  'poderia ser pago'

export function validarCoberturaDasProvisoes(cobertura: CoberturaDasProvisoesTecnicas): void {
  if (cobertura === 'suficiente') return
  throw new ErroDeRegraDura(
    R_302,
    `${MENSAGEM_R_302}: o valor informado é ${cobertura}`,
    MOTIVO_R_302,
  )
}
