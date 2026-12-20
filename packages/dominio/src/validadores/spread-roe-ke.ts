import type { EntradaDdm, ResultadoDdm } from '../engines/ddm'
import { ErroDeRegraDura } from '../erros'

/**
 * R-103, guarda de saída (RF-506, RF-507, D-114, D-121).
 *
 * Com a base única da D-114, ROE e Ke não têm como entrar em bases diferentes:
 * há um campo só, `base_nominal_ou_real`. A guarda confere que o resultado declara
 * a mesma base que a entrada, e pega engine que a troque ou a perca.
 */
export const R_103 = 'R-103'

/**
 * A mesma regra em seguradoras-b3 (D-142): mesma função e mesma mensagem, com o id
 * do playbook que a declara (RF-506). O terceiro argumento só diz com qual id o erro
 * sai (RF-508).
 */
export const R_305 = 'R-305'

export const MENSAGEM_R_103 = 'ROE e custo de capital próprio na mesma base, nominal ou real'

export function validarSpreadROEKe(
  entrada: Pick<EntradaDdm, 'base_nominal_ou_real'>,
  resultado: Pick<ResultadoDdm, 'base_nominal_ou_real'>,
  regra: typeof R_103 | typeof R_305 = R_103,
): void {
  if (resultado.base_nominal_ou_real === entrada.base_nominal_ou_real) return
  throw new ErroDeRegraDura(
    regra,
    `${MENSAGEM_R_103}: a entrada é ${entrada.base_nominal_ou_real} e o resultado declara ` +
      `${resultado.base_nominal_ou_real}`,
    'ROE e custo de capital próprio comparados em bases diferentes misturam inflação com ' +
      'retorno real, e a diferença entre os dois deixa de medir o que a fórmula supõe',
  )
}
