/**
 * Fixtures sintéticas da ddm. Nenhum número é de companhia nem de terceiro (D-113):
 * são valores redondos escolhidos para cada ano exercitar um caso diferente.
 *
 * Por que estes valores, pela D-079 (valor não pode ser invariante sob a ambiguidade
 * que exercita):
 * - a razão de capital atual (100 / 800 = 12,5%) é diferente do alvo de capital de cada
 *   ano, então a retenção do ano 1 não é zero e o salto até o alvo aparece;
 * - o ROE muda a cada ano, então trocar PL do início por PL do fim, ou por PL médio,
 *   muda o lucro;
 * - o crescimento dos RWA muda a cada ano, então trocar RWA do fim por RWA médio
 *   muda o capital exigido;
 * - ano 1 com retenção negativa (dividendo maior que o lucro), ano 2 com dividendo
 *   negativo (aporte implícito), ano 3 com payout comum;
 * - composição da unit com quantidades diferentes de ON e PN.
 *
 * Os valores esperados dos testes foram calculados fora da engine, com o módulo
 * decimal do Python na mesma precisão (34 dígitos, HALF_EVEN), em 26/11/2026.
 */
export const BANCO_TRES_ANOS = {
  patrimonio_liquido_inicial: '100',
  base_exigencia_inicial: '800',
  acoes_ex_tesouraria: {
    quantidade_total: '1000',
    quantidade_tesouraria: '40',
    composicao_unit: { acoes_on: 1, acoes_pn: 2 },
  },
  base_nominal_ou_real: 'nominal',
  horizonte_anos: 3,
  roe_projetado_por_ano: ['0.15', '0.17', '0.12'],
  crescimento_base_exigencia: ['0.05', '0.08', '0.06'],
  alvo_capital: ['0.11', '0.12', '0.12'],
  custo_capital_proprio_ke: '0.13',
  crescimento_perpetuidade: '0.04',
  roe_sustentavel_projetado: '0.14',
} as const

/** Cópia mutável, para cada teste mexer num campo só. */
export function bancoTresAnos(): Record<string, unknown> {
  return structuredClone(BANCO_TRES_ANOS) as unknown as Record<string, unknown>
}

/**
 * A mesma entrada com os dois campos que o ponto único de bancos pede a mais (D-145): o
 * capital principal, igual ao PL, e a exigência. Com o ajuste em zero a conta é a de
 * BANCO_TRES_ANOS, e é por isso que o exemplo do comando usa estes valores: o resultado
 * dele se compara com o da main em b459541. O caso em que o ajuste não é zero é o
 * BANCO_COM_AJUSTE.
 */
export const BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL = {
  ...BANCO_TRES_ANOS,
  capital_disponivel_inicial: '100',
  exigencia_capital_principal: '0.08',
} as const

/** Cópia mutável, para cada teste mexer num campo só. */
export function bancoTresAnosComCapitalPrincipal(): Record<string, unknown> {
  return structuredClone(BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL) as unknown as Record<string, unknown>
}

/**
 * Banco sintético com o capital principal abaixo do PL, pelos nomes de papel. Valores
 * redondos, que não são de companhia nenhuma (D-113), e nenhum par do mesmo tipo é igual
 * (D-079). O ajuste é 1000 - 800 = 200, constante. A conta inteira, com a perpetuidade, está
 * no comentário de tools/calcular/bancos.test.ts, que usa os mesmos valores pelos nomes do
 * playbook. Aqui, o que as regras usam de cada ano:
 *
 *   ano 1: PL do início 1000, lucro 200, dividendo 120, PL do fim 1080, capital principal
 *          do fim 880, RWA do fim 5500, exigência 0,08 x 5500 = 440
 *   ano 2: PL do início 1080, lucro 270, dividendo 160, PL do fim 1190, capital principal
 *          do fim 990, RWA do fim 6600, exigência 528
 *   ano 3: PL do início 1190, lucro 178,5, dividendo -9,6, PL do fim 1378,1, capital
 *          principal do fim 1178,1, RWA do fim 6930, exigência 554,4
 */
export const BANCO_COM_AJUSTE = {
  patrimonio_liquido_inicial: '1000',
  capital_disponivel_inicial: '800',
  base_exigencia_inicial: '5000',
  exigencia_capital_principal: '0.08',
  acoes_ex_tesouraria: { quantidade_total: '1', quantidade_tesouraria: '0', composicao_unit: null },
  base_nominal_ou_real: 'nominal',
  horizonte_anos: 3,
  roe_projetado_por_ano: ['0.20', '0.25', '0.15'],
  crescimento_base_exigencia: ['0.10', '0.20', '0.05'],
  alvo_capital: ['0.16', '0.15', '0.17'],
  custo_capital_proprio_ke: '0.25',
  crescimento_perpetuidade: '0.05',
  roe_sustentavel_projetado: '0.20',
} as const

/** Cópia mutável, para cada teste mexer num campo só. */
export function bancoComAjuste(): Record<string, unknown> {
  return structuredClone(BANCO_COM_AJUSTE) as unknown as Record<string, unknown>
}

/** Os fatos de um banco conferido, em R$ milhões, com onde cada um está registrado. */
export interface FatosDoBanco {
  readonly banco: string
  readonly patrimonio_liquido: { readonly valor: string; readonly fonte: string }
  readonly rwa: { readonly valor: string; readonly fonte: string }
  readonly capital_principal: { readonly valor: string; readonly fonte: string }
  /** Em fração do RWA, com a soma escrita quando o banco publica só o adicional. */
  readonly exigencia: { readonly valor: string; readonly fonte: string }
  /**
   * Capital principal dividido pelo RWA, com 34 dígitos. Conta feita fora do projeto, com o
   * módulo decimal do Python na mesma precisão (HALF_EVEN), em 26/12/2026.
   */
  readonly capital_principal_sobre_rwa: string
}

/**
 * Banco do Brasil, Bradesco e Itaú em 30/09/2026, em R$ milhões, dos dois registros de
 * conferência em docs/pesquisa/: BB-BD é CONFERENCIA-bancos-bb-bradesco-3T26.md, e IT é
 * CONFERENCIA-itau-3T26.md. O PL é o dos controladores pelas normas do Banco Central.
 */
export const BANCOS_30_09_2026: readonly FatosDoBanco[] = [
  {
    banco: 'Banco do Brasil',
    patrimonio_liquido: { valor: '184519', fonte: 'BB-BD, seções 1 e 4, PL dos controladores no balanço consolidado' },
    rwa: { valor: '1373970', fonte: 'BB-BD, seção 1, Análise do Desempenho, Tabela 38, coluna Set/26' },
    capital_principal: { valor: '148450', fonte: 'BB-BD, seção 4, linha Capital Principal' },
    exigencia: { valor: '0.08', fonte: 'BB-BD, seção 6, regulatório 8,00%, com os adicionais' },
    capital_principal_sobre_rwa: '0.1080445715699760547901337001535696',
  },
  {
    banco: 'Bradesco',
    patrimonio_liquido: { valor: '188475', fonte: 'BB-BD, seções 1 e 4, PL atribuído aos acionistas controladores' },
    rwa: { valor: '1216972', fonte: 'BB-BD, seção 1, quadro Basileia III, coluna Set26' },
    capital_principal: { valor: '147656', fonte: 'BB-BD, seção 4, linha Capital Principal' },
    exigencia: { valor: '0.08', fonte: 'BB-BD, seção 6, ACP total 3,5%, mais o mínimo de 4,5% do art. 6º' },
    capital_principal_sobre_rwa: '0.1213306468842339840193529514236975',
  },
  {
    banco: 'Itaú',
    patrimonio_liquido: { valor: '219894', fonte: 'IT, seção 1, PL dos acionistas controladores, BRGAAP' },
    rwa: { valor: '1626445', fonte: 'IT, seção 1, quadro Índices de Capital, coluna 3T26' },
    capital_principal: { valor: '206009', fonte: 'IT, seção 3, tabela CC1, linha 29' },
    exigencia: { valor: '0.081', fonte: 'IT, seção 5, adicional 3,6%, mais o mínimo de 4,5% do art. 6º' },
    capital_principal_sobre_rwa: '0.1266621373609313564245947449806172',
  },
]

/**
 * A entrada do ponto único com os fatos do banco. TODO O RESTO SÃO VALORES DE TESTE, os
 * mesmos para os três bancos, de propósito: não vêm de documento nenhum e não são leitura
 * de ninguém sobre eles. Os testes não afirmam valor do patrimônio nem por ação.
 */
export function entradaDoBanco(
  fatos: FatosDoBanco,
  teste: { anos: number; roe: string; crescimento: string; indice: string; exigencia?: string },
): Record<string, unknown> {
  return {
    patrimonio_liquido_inicial: fatos.patrimonio_liquido.valor,
    capital_disponivel_inicial: fatos.capital_principal.valor,
    base_exigencia_inicial: fatos.rwa.valor,
    exigencia_capital_principal: teste.exigencia ?? fatos.exigencia.valor,
    acoes_ex_tesouraria: { quantidade_total: '1', quantidade_tesouraria: '0', composicao_unit: null },
    base_nominal_ou_real: 'nominal',
    horizonte_anos: teste.anos,
    roe_projetado_por_ano: Array<string>(teste.anos).fill(teste.roe),
    crescimento_base_exigencia: Array<string>(teste.anos).fill(teste.crescimento),
    alvo_capital: Array<string>(teste.anos).fill(teste.indice),
    custo_capital_proprio_ke: '0.15',
    crescimento_perpetuidade: '0.04',
    roe_sustentavel_projetado: '0.16',
  }
}
