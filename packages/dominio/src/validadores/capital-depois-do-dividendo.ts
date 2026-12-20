import { Money } from '@valuation/shared'
import type { ResultadoDdmComCapitalDisponivel } from '../engines/ddm'
import { ErroDeRegraDura } from '../erros'

/**
 * R-303, guarda de saída de seguradoras-b3 (RF-506, RF-507, D-133, D-140 item 5,
 * D-142).
 *
 * Em todo ano do horizonte, o PLA depois do dividendo tem que ser de pelo menos o
 * CMR do fim do ano, inclusive quando é o próprio dividendo que causaria a falta
 * (art. 75 da Resolução CNSP 432/2021). Na engine o PLA é o capital disponível e o
 * CMR é a base de exigência.
 *
 * Com o dividendo derivado e o R-301 na entrada, isso vale por construção: o PLA do
 * fim é o índice vezes o CMR do fim. A guarda existe para engine com defeito, e por
 * isso não confia no PLA do fim que a engine declara: refaz a conta com as partes
 * do ano e confere duas coisas, nesta ordem:
 *
 * 1. o PLA do fim declarado é o da conta refeita;
 * 2. o PLA da conta refeita é de pelo menos o CMR do fim.
 *
 * A conta é refeita na ordem em que a engine fecha o ano: (PL do início + lucro −
 * dividendo) − ajuste. A ordem importa, porque cada soma arredonda em 34 dígitos:
 * tirar o ajuste antes de somar o lucro dá outro número na última casa, e a
 * comparação do item 1, que é exata, recusava resultado certo da engine (revisão do
 * PR 41).
 *
 * O que ela NÃO confere: a perpetuidade, em que não há CMR projetado, e a cobertura
 * das provisões técnicas depois do dividendo. Os dois são limites declarados.
 */
export const R_303 = 'R-303'

export const MENSAGEM_R_303 =
  'Patrimônio líquido ajustado depois do dividendo precisa ser de pelo menos o capital mínimo ' +
  'requerido em todo ano'

const MOTIVO_R_303 =
  'a supervisionada com patrimônio líquido ajustado abaixo do capital mínimo requerido, ' +
  'inclusive quando é o próprio dividendo que causa a falta, não pode remunerar o capital ' +
  'próprio (Resolução CNSP 432/2021, art. 75); um ano que termina assim tem dividendo que não ' +
  'poderia ser pago'

function brl(texto: string, campo: string): Money<'BRL'> {
  return Money.de(texto, 'BRL', campo)
}

export function validarCapitalDepoisDoDividendo(
  resultado: Pick<ResultadoDdmComCapitalDisponivel, 'anos'>,
): void {
  for (const ano of resultado.anos) {
    const onde = `ano ${ano.ano}`
    const refeito = brl(ano.pl_inicio, `${onde}, pl_inicio`)
      .soma(brl(ano.lucro, `${onde}, lucro`))
      .subtrai(brl(ano.dividendo, `${onde}, dividendo`))
      .subtrai(brl(ano.ajuste_capital_disponivel_aplicado, `${onde}, ajuste`))
    const declarado = brl(ano.capital_disponivel_fim, `${onde}, capital_disponivel_fim`)
    if (!declarado.igual(refeito)) {
      throw new ErroDeRegraDura(
        R_303,
        `${MENSAGEM_R_303}: ${onde}, o patrimônio líquido ajustado do fim declarado é ` +
          `${ano.capital_disponivel_fim}, e o do início mais o lucro menos o dividendo é ` +
          `${refeito.paraArmazenamento()}`,
        MOTIVO_R_303,
      )
    }
    const cmr = brl(ano.base_exigencia_fim, `${onde}, base_exigencia_fim`)
    if (refeito.menorQue(cmr)) {
      throw new ErroDeRegraDura(
        R_303,
        `${MENSAGEM_R_303}: ${onde}, patrimônio líquido ajustado depois do dividendo ` +
          `${refeito.paraArmazenamento()}, capital mínimo requerido ${ano.base_exigencia_fim}`,
        MOTIVO_R_303,
      )
    }
  }
}
