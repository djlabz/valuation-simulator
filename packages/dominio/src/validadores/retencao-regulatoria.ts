import { Money } from '@valuation/shared'
import type { ResultadoDdm } from '../engines/ddm'
import { ErroDeRegraDura } from '../erros'

/**
 * R-102, guarda de saída (RF-506, RF-507, D-114, D-121).
 *
 * Com o dividendo derivado, dividendo = lucro − retenção vale por construção, e
 * por isso não há o que validar na entrada. A guarda confere, no resultado
 * desagregado, em cada ano e no primeiro ano da perpetuidade, que o dividendo não
 * passa do lucro menos a retenção, e pega defeito da engine que quebre isso.
 *
 * O que ela NÃO faz: aplicar as faixas de restrição do art. 9º da Res. CMN 4.958, que não
 * são modeladas (D-145 item 3). Quem confere o capital principal contra a exigência são a
 * R-105 e a R-106. A norma define piso e trava, não teto de payout (N12 da fcff).
 */
export const R_102 = 'R-102'

export const MENSAGEM_R_102 =
  'Dividendo projetado não pode exceder o lucro menos a retenção exigida para sustentar o ' +
  'crescimento dos RWA'

const MOTIVO_R_102 =
  'o dividendo é derivado do capital que o crescimento dos RWA exige; se ele passa do lucro ' +
  'menos essa retenção, o capital do fim do ano fica abaixo do exigido e a conta do ano ' +
  'seguinte parte de um PL que o banco não teria'

/**
 * R-306, a mesma conferência em seguradoras-b3 (D-142). A conta é a mesma; o que é
 * de banco na R-102 é o texto, que fala em RWA. Aqui a mensagem e o motivo falam do
 * capital mínimo requerido, e o id é o do playbook que declara a regra (RF-506).
 */
export const R_306 = 'R-306'

export const MENSAGEM_R_306 =
  'Dividendo projetado não pode exceder o lucro menos a retenção exigida para sustentar o ' +
  'crescimento do capital mínimo requerido'

const MOTIVO_R_306 =
  'o dividendo é derivado do capital que o crescimento do capital mínimo requerido exige; se ' +
  'ele passa do lucro menos essa retenção, o capital do fim do ano fica abaixo do exigido e a ' +
  'conta do ano seguinte parte de um PL que a companhia não teria'

/** O texto de cada id. A conferência é uma só; o id só escolhe a redação (RF-508). */
const TEXTO = {
  [R_102]: { mensagem: MENSAGEM_R_102, motivo: MOTIVO_R_102 },
  [R_306]: { mensagem: MENSAGEM_R_306, motivo: MOTIVO_R_306 },
} as const

type RegraDaRetencao = keyof typeof TEXTO

function brl(texto: string, campo: string): Money<'BRL'> {
  return Money.de(texto, 'BRL', campo)
}

function conferir(
  regra: RegraDaRetencao,
  dividendo: string,
  lucro: string,
  retencao: string,
  onde: string,
): void {
  const limite = brl(lucro, `${onde}, lucro`).subtrai(brl(retencao, `${onde}, retencao`))
  if (!brl(dividendo, `${onde}, dividendo`).maiorQue(limite)) return
  throw new ErroDeRegraDura(
    regra,
    `${TEXTO[regra].mensagem}: ${onde}, dividendo ${dividendo}, lucro menos retenção ` +
      `${limite.paraArmazenamento()}`,
    TEXTO[regra].motivo,
  )
}

export function validarRetencaoRegulatoria(
  resultado: Pick<ResultadoDdm, 'anos' | 'perpetuidade'>,
  regra: RegraDaRetencao = R_102,
): void {
  for (const ano of resultado.anos) {
    conferir(regra, ano.dividendo, ano.lucro, ano.retencao, `ano ${ano.ano}`)
  }
  const p = resultado.perpetuidade
  conferir(regra, p.dividendo_primeiro_ano, p.lucro_primeiro_ano, p.retencao_primeiro_ano, 'perpetuidade')
}
