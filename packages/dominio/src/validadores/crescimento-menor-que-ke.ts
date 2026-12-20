import { Rate } from '@valuation/shared'
import type { EntradaDdm } from '../engines/ddm'
import { ErroDeRegraDura } from '../erros'

/**
 * R-104, validador de entrada (RF-506, RF-507, D-114, D-121).
 *
 * O crescimento da perpetuidade precisa ser estritamente menor que o custo de
 * capital próprio. Igual também bloqueia: com Ke − g igual a zero a fórmula da
 * perpetuidade divide por zero, e com Ke − g negativo o valor terminal troca de
 * sinal sem a conta avisar.
 */
export const R_104 = 'R-104'

/**
 * A mesma regra em seguradoras-b3 (D-142): a perpetuidade é a mesma conta nos dois
 * setores, então a função e a mensagem são as mesmas, e o id é o do playbook que a
 * declara (RF-506). O segundo argumento só diz com qual id o erro sai; não liga nem
 * desliga nada (RF-508).
 */
export const R_304 = 'R-304'

export const MENSAGEM_R_104 =
  'Crescimento da perpetuidade precisa ser menor que o custo de capital próprio'

export function validarCrescimentoMenorQueKe(
  entrada: Pick<EntradaDdm, 'custo_capital_proprio_ke' | 'crescimento_perpetuidade'>,
  regra: typeof R_104 | typeof R_304 = R_104,
): void {
  const ke = Rate.de(entrada.custo_capital_proprio_ke, 'custo_capital_proprio_ke')
  const g = Rate.de(entrada.crescimento_perpetuidade, 'crescimento_perpetuidade')
  if (g.menorQue(ke)) return
  throw new ErroDeRegraDura(
    regra,
    `${MENSAGEM_R_104}: crescimento ${g.paraArmazenamento()}, custo de capital próprio ` +
      `${ke.paraArmazenamento()}`,
    'o valor terminal é o dividendo do primeiro ano da perpetuidade dividido por Ke menos g; ' +
      'com g igual a Ke o denominador é zero, e com g maior o valor terminal troca de sinal',
  )
}
