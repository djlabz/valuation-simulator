import { Rate } from '@valuation/shared'
import { ErroDeRegraDura } from '../erros'

/**
 * R-301, validador de entrada de seguradoras-b3 (RF-506, RF-507, D-133, D-140
 * item 5, D-142).
 *
 * É a primeira das três condições do art. 75 da Resolução CNSP 432/2021 que a
 * conta confere: o índice de solvência projetado, que na engine é o alvo de
 * capital, tem que ser de pelo menos 1 em todo ano do horizonte. O capital exigido
 * do ano é o índice vezes o CMR do fim do ano, então índice abaixo de 1 é projetar
 * PLA abaixo do CMR.
 *
 * Igual a 1 passa: é PLA igual ao CMR, que o art. 75 aceita.
 */
export const R_301 = 'R-301'

export const MENSAGEM_R_301 = 'Índice de solvência projetado precisa ser de pelo menos 1 em todo ano'

const MOTIVO_R_301 =
  'o capital exigido de cada ano é o índice de solvência vezes o capital mínimo requerido do ' +
  'fim do ano; com índice abaixo de 1, o patrimônio líquido ajustado projetado depois do ' +
  'dividendo fica abaixo do capital mínimo requerido, e nessa condição a supervisionada não ' +
  'pode remunerar o capital próprio (Resolução CNSP 432/2021, art. 75)'

/** Recebe a entrada da engine, de que só lê o alvo de capital, um valor por ano. */
/**
 * `nomeDoCampo` é o nome que o playbook dá ao índice (D-141), e só muda o rótulo do
 * erro de valor que não é decimal: a regra roda antes da conversão dos decimais, então
 * é ela que lê o índice primeiro. Não liga nem desliga nada (RF-508).
 */
export function validarSolvenciaMinima(
  entrada: { readonly alvo_capital: readonly string[] },
  nomeDoCampo = 'alvo_capital',
): void {
  const um = Rate.de('1', 'um')
  entrada.alvo_capital.forEach((texto, i) => {
    const indice = Rate.de(texto, `${nomeDoCampo}[${i}]`)
    if (!indice.menorQue(um)) return
    throw new ErroDeRegraDura(
      R_301,
      `${MENSAGEM_R_301}: ano ${i + 1}, índice ${indice.paraArmazenamento()}`,
      MOTIVO_R_301,
    )
  })
}
