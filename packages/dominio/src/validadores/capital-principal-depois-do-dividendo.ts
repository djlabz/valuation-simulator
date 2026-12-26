import { Rate } from '@valuation/shared'
import type { ResultadoDdmComCapitalDisponivel } from '../engines/ddm'
import { conferirCapitalDoAno } from './capital-depois-do-dividendo'

/**
 * R-106, guarda de saída de bancos-b3 (RF-506, RF-507, D-145 item 3).
 *
 * Em todo ano do horizonte, o capital principal depois do dividendo tem que ser de pelo
 * menos a exigência vezes o RWA do fim do ano. Na engine o capital principal é o capital
 * disponível e o RWA é a base de exigência.
 *
 * Com o dividendo derivado e a R-105 na entrada, isso vale por construção. A guarda existe
 * para engine com defeito, e a conferência é a da R-303 de seguradoras, com outro piso: o
 * capital do fim declarado é o da conta refeita, e o da conta refeita cobre o piso.
 *
 * Por que a tolerância da R-303 basta, com um produto a mais. O capital exigido é o índice
 * vezes o RWA do fim, e o piso é a exigência vezes o mesmo RWA, os dois arredondados do
 * mesmo jeito na 34ª casa. Com RWA positivo e índice de pelo menos a exigência, o produto
 * exato do índice é maior ou igual ao da exigência, e arredondar não inverte a ordem: o
 * capital exigido nunca fica abaixo do piso. O que pode faltar vem só das seis operações
 * entre o capital exigido e o capital do fim, que são as que o limite da R-303 soma.
 *
 * O que ela NÃO confere: a perpetuidade, em que não há RWA projetado, o Nível I e o
 * Patrimônio de Referência. São limites declarados do resultado.
 */
export const R_106 = 'R-106'

export const MENSAGEM_R_106 =
  'Capital principal depois do dividendo precisa ser de pelo menos a exigência vezes o RWA do fim ' +
  'em todo ano'

const MOTIVO_R_106 =
  'com capital principal abaixo da exigência, inclusive quando é o próprio dividendo que causa a ' +
  'falta, a norma restringe o pagamento de dividendos e de juros sobre o capital próprio ' +
  '(Resolução CMN 4.958/2021, art. 9º); um ano que termina assim tem dividendo que o cálculo não ' +
  'pode dar como pago por inteiro'

export function validarCapitalPrincipalDepoisDoDividendo(
  resultado: Pick<ResultadoDdmComCapitalDisponivel, 'anos'>,
  exigenciaInformada: string,
): void {
  const exigencia = Rate.de(exigenciaInformada, 'exigencia_capital_principal')
  for (const ano of resultado.anos) {
    conferirCapitalDoAno(ano, (rwaDoFim) => rwaDoFim.multiplicaPor(exigencia), {
      regra: R_106,
      mensagem: MENSAGEM_R_106,
      motivo: MOTIVO_R_106,
      capital: 'capital principal',
      piso: 'exigência vezes o RWA do fim',
    })
  }
}
