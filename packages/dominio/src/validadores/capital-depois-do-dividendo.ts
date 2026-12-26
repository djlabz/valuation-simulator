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
 * O item 2 aceita o PLA refeito abaixo do CMR só até o limite de arredondamento do
 * ano (D-142, revisão do PR 41). Índice de solvência 1 é entrada válida pela R-301,
 * e com ele o capital exigido é o próprio CMR do fim. O PLA do fim sai do capital
 * exigido por seis somas ou subtrações, cada uma arredondada em 34 dígitos, e a soma
 * dos seis arredondamentos deixa o PLA do fim abaixo do CMR na última casa em parte
 * dos anos. O limite é a soma do erro máximo de cada operação, que é meia unidade
 * na 34ª casa do resultado dela: sai da precisão e do tamanho dos números do ano, e
 * nenhum número dele é escolhido. Acima do limite a guarda reprova, como antes.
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

/**
 * Os dígitos significativos em que a aritmética do projeto arredonda (D-046). A
 * configuração é do @valuation/shared, que não a exporta; o teste do limite confere,
 * com uma soma, que o número daqui é o de lá.
 */
const DIGITOS_DA_ARITMETICA = 34

/**
 * A posição da primeira casa significativa: 6 em 8809424.99, 0 em 7, −2 em 0.05.
 * Em zero não há, e devolve null. Lê o texto de armazenamento, que não tem notação
 * exponencial. É contagem de casas, e por isso `number` (CLAUDE.md, seção 3).
 */
function casaMaisAlta(valor: Money<'BRL'>): number | null {
  const texto = valor.paraArmazenamento().replace('-', '')
  const primeira = texto.search(/[1-9]/)
  if (primeira < 0) return null
  // de 1 para cima o texto começa pelo dígito mais alto: conta a parte inteira
  if (primeira === 0) return (texto.includes('.') ? texto.indexOf('.') : texto.length) - 1
  // abaixo de 1 o texto é 0.00ddd, e o primeiro dígito está duas posições adiante
  return 1 - primeira
}

/** Meia unidade na 34ª casa de um número cuja casa mais alta é a dada; zero sem casa. */
function meiaUnidadeDaCasa(casa: number | null): Money<'BRL'> {
  return brl(casa === null ? '0' : `5e${casa - DIGITOS_DA_ARITMETICA}`, 'meia unidade')
}

/**
 * O erro máximo do arredondamento de um resultado: meia unidade na 34ª casa dele,
 * 5 × 10^(e − 34) com a primeira casa significativa em 10^e, e zero para zero.
 */
export function meiaUnidadeNaUltimaCasa(valor: Money<'BRL'>): Money<'BRL'> {
  return meiaUnidadeDaCasa(casaMaisAlta(valor))
}

type AnoComCapitalDisponivel = ResultadoDdmComCapitalDisponivel['anos'][number]

/**
 * A conta do ano refeita na ordem da engine, e o limite de arredondamento dela.
 *
 * Entre o capital exigido e o PLA do fim a engine faz seis somas ou subtrações:
 * 1. PL do início − ajuste;
 * 2. a retenção, capital exigido − (1);
 * 3. o dividendo, lucro − retenção;
 * 4. PL do início + lucro;
 * 5. o PL do fim, (4) − dividendo;
 * 6. o PLA do fim, (5) − ajuste.
 * O limite é a soma da meia unidade de cada resultado. A 1, a 4, a 5 e a 6 são
 * refeitas aqui, e o dividendo é o do ano. A retenção não é refeita, porque sai do
 * capital exigido, que é o que está em conferência, e a declarada não serve: é
 * número de fora da conta, e engine com defeito aumentaria o limite por ela. Entra
 * o teto do tamanho dela: é o lucro menos o dividendo, a menos do arredondamento,
 * então a casa mais alta dela fica no máximo uma acima da maior entre as dos dois.
 */
function contaDoAno(ano: AnoComCapitalDisponivel): {
  onde: string
  refeito: Money<'BRL'>
  limite: Money<'BRL'>
} {
  const onde = `ano ${ano.ano}`
  const plInicio = brl(ano.pl_inicio, `${onde}, pl_inicio`)
  const lucro = brl(ano.lucro, `${onde}, lucro`)
  const dividendo = brl(ano.dividendo, `${onde}, dividendo`)
  const ajuste = brl(ano.ajuste_capital_disponivel_aplicado, `${onde}, ajuste`)
  const plMaisLucro = plInicio.soma(lucro)
  const plFim = plMaisLucro.subtrai(dividendo)
  const refeito = plFim.subtrai(ajuste)
  const casasDaRetencao = [casaMaisAlta(lucro), casaMaisAlta(dividendo)].filter((casa) => casa !== null)
  const tetoDaRetencao = casasDaRetencao.length === 0 ? null : Math.max(...casasDaRetencao) + 1
  const limite = meiaUnidadeNaUltimaCasa(plInicio.subtrai(ajuste))
    .soma(meiaUnidadeDaCasa(tetoDaRetencao))
    .soma(meiaUnidadeNaUltimaCasa(dividendo))
    .soma(meiaUnidadeNaUltimaCasa(plMaisLucro))
    .soma(meiaUnidadeNaUltimaCasa(plFim))
    .soma(meiaUnidadeNaUltimaCasa(refeito))
  return { onde, refeito, limite }
}

/** O limite de arredondamento do ano, para o teste conferir a conta dele à mão. */
export function limiteDeArredondamentoDoAno(ano: AnoComCapitalDisponivel): Money<'BRL'> {
  return contaDoAno(ano).limite
}

/** O que muda de uma regra para a outra: o id, a redação e o nome de cada grandeza. */
interface TextosDaRegra {
  readonly regra: string
  readonly mensagem: string
  readonly motivo: string
  /** O nome do capital disponível no setor, em minúsculas, para o meio da frase. */
  readonly capital: string
  /** O nome do piso no setor. */
  readonly piso: string
}

/**
 * A conferência de um ano, comum à R-303 de seguradoras e à R-106 de bancos (D-145 item 3).
 * As duas são a mesma conta com outro piso, e o limite de arredondamento é delicado: duas
 * cópias divergiriam. O piso sai da base de exigência do fim do ano por `pisoDoAno`, que em
 * seguradoras é o próprio CMR e em bancos é o RWA vezes a exigência.
 */
export function conferirCapitalDoAno(
  ano: AnoComCapitalDisponivel,
  pisoDoAno: (baseDoFim: Money<'BRL'>) => Money<'BRL'>,
  textos: TextosDaRegra,
): void {
  const { onde, refeito, limite } = contaDoAno(ano)
  const declarado = brl(ano.capital_disponivel_fim, `${onde}, capital_disponivel_fim`)
  if (!declarado.igual(refeito)) {
    throw new ErroDeRegraDura(
      textos.regra,
      `${textos.mensagem}: ${onde}, o ${textos.capital} do fim declarado é ` +
        `${ano.capital_disponivel_fim}, e o do início mais o lucro menos o dividendo é ` +
        `${refeito.paraArmazenamento()}`,
      textos.motivo,
    )
  }
  const piso = pisoDoAno(brl(ano.base_exigencia_fim, `${onde}, base_exigencia_fim`))
  // a falta é comparada com o limite, e não o capital mais o limite com o piso: somado a
  // um número de 34 dígitos, o limite sumiria no arredondamento. Perto do limite os
  // dois números têm o mesmo tamanho e a subtração deles é exata. Com o capital de pelo
  // menos o piso a falta é zero ou negativa, e o limite nunca é negativo
  const falta = piso.subtrai(refeito)
  if (!falta.maiorQue(limite)) return
  throw new ErroDeRegraDura(
    textos.regra,
    `${textos.mensagem}: ${onde}, ${textos.capital} depois do dividendo ` +
      `${refeito.paraArmazenamento()}, ${textos.piso} ${piso.paraArmazenamento()}, ` +
      `falta ${falta.paraArmazenamento()}, e o arredondamento da conta do ano explica até ` +
      `${limite.paraArmazenamento()}`,
    textos.motivo,
  )
}

export function validarCapitalDepoisDoDividendo(
  resultado: Pick<ResultadoDdmComCapitalDisponivel, 'anos'>,
): void {
  for (const ano of resultado.anos) {
    conferirCapitalDoAno(ano, (cmrDoFim) => cmrDoFim, {
      regra: R_303,
      mensagem: MENSAGEM_R_303,
      motivo: MOTIVO_R_303,
      capital: 'patrimônio líquido ajustado',
      piso: 'capital mínimo requerido',
    })
  }
}
