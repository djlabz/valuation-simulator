import { Rate } from '@valuation/shared'
import { ErroDeRegraDura } from '../erros'

/**
 * R-105, validador de entrada de bancos-b3 (RF-506, RF-507, D-145 item 3).
 *
 * Confere duas coisas, nesta ordem:
 *
 * 1. a exigência informada é de pelo menos 4,5% do RWA, o mínimo de capital principal do
 *    art. 6º da Resolução CMN 4.958/2021;
 * 2. o índice de capital principal projetado, que na engine é o alvo de capital, é de pelo
 *    menos a exigência em todo ano do horizonte.
 *
 * A exigência é o mínimo da norma mais os adicionais do banco. Alguns bancos publicam só o
 * adicional, e a primeira conferência existe para recusar quem o informou no lugar do
 * total. Igual ao mínimo passa, e índice igual à exigência também.
 *
 * O que ela NÃO faz: distinguir o adicional do total quando o adicional sozinho chega a
 * 4,5% do RWA. Pelos limites da norma ele pode ir a 7%, e aí o valor passa como se fosse a
 * exigência inteira. Também não confere Nível I nem Patrimônio de Referência, que são
 * limite declarado do resultado.
 */
export const R_105 = 'R-105'

export const MENSAGEM_R_105 =
  'Índice de capital principal projetado precisa ser de pelo menos a exigência em todo ano, e a ' +
  'exigência precisa ser de pelo menos 4,5% do RWA'

/** O mínimo de capital principal do art. 6º da Resolução CMN 4.958/2021, em fração do RWA. */
const MINIMO_DA_NORMA = '0.045'

const MOTIVO_DA_EXIGENCIA =
  'o mínimo de capital principal é 4,5% do RWA (Resolução CMN 4.958/2021, art. 6º), e os ' +
  'adicionais do banco se somam a ele; exigência abaixo disso deixa o mínimo de fora, como ' +
  'acontece quando o valor informado é só o adicional, e cada ano seria conferido contra um piso ' +
  'menor que o da norma'

const MOTIVO_DO_INDICE =
  'o capital exigido de cada ano é o índice de capital principal projetado vezes o RWA do fim do ' +
  'ano; com índice abaixo da exigência, o adicional de capital principal não fica cumprido por ' +
  'inteiro depois do dividendo, e nessa condição a norma restringe o pagamento de dividendos e de ' +
  'juros sobre o capital próprio (Resolução CMN 4.958/2021, art. 9º)'

/**
 * Recebe a entrada da engine, de que só lê o alvo de capital, um valor por ano, e a
 * exigência, que não entra na engine. No executarDdm a regra roda depois da conversão dos
 * decimais, então índice que não é decimal já saiu com o nome do playbook; a exigência é
 * lida aqui pela primeira vez, e o rótulo dela é o nome do campo.
 */
export function validarExigenciaCapitalPrincipal(
  entrada: { readonly alvo_capital: readonly string[] },
  exigenciaInformada: string,
): void {
  const exigencia = Rate.de(exigenciaInformada, 'exigencia_capital_principal')
  const minimo = Rate.de(MINIMO_DA_NORMA, 'mínimo de capital principal')
  if (exigencia.menorQue(minimo)) {
    throw new ErroDeRegraDura(
      R_105,
      `${MENSAGEM_R_105}: exigência ${exigencia.paraArmazenamento()}, mínimo ` +
        `${minimo.paraArmazenamento()}`,
      MOTIVO_DA_EXIGENCIA,
    )
  }
  entrada.alvo_capital.forEach((texto, i) => {
    const indice = Rate.de(texto, `alvo_capital[${i}]`)
    if (!indice.menorQue(exigencia)) return
    throw new ErroDeRegraDura(
      R_105,
      `${MENSAGEM_R_105}: ano ${i + 1}, índice ${indice.paraArmazenamento()}, exigência ` +
        `${exigencia.paraArmazenamento()}`,
      MOTIVO_DO_INDICE,
    )
  })
}
