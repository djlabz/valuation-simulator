/**
 * Fixtures da ddm com capital disponível (D-142), com os nomes pelo papel: em
 * seguradoras-b3 o capital disponível é o PLA e a base de exigência é o CMR.
 *
 * São três grupos, e a diferença entre eles importa:
 *
 * 1. SEGURADORA_SINTETICA e as variações dela. Nenhum número é de companhia nem de
 *    terceiro (D-113): são valores redondos, escolhidos para a conta caber num
 *    comentário e para nenhum par de valores do mesmo tipo ser igual (D-079), de
 *    modo que trocar dois papéis mude o resultado.
 *
 * 2. Os FATOS das duas investidas de teste do item 6 da D-140, na data-base de
 *    30/09/2026, padrão Susep, em R$ mil, uma companhia de cada. Cada número tem o
 *    documento e a página ao lado. Conferidos em 20/12/2026 nos dois documentos da
 *    BB Seguridade do 3T26, baixados naquele dia, com o sha256 igual ao registrado em
 *    docs/pesquisa/CONFERENCIA-seguradoras-capital-3T26.md:
 *    - AD: Análise do Desempenho 3T26, 70 páginas, sha256
 *      e4c167e0d2db679eedc00e2feca02c05924f5e07fd372b8ad0ce3c6882a9d59f. A página
 *      impressa é a do arquivo. A Apresentação (p. 2) diz que as análises do
 *      relatório, salvo indicação em contrário, estão no padrão contábil da Susep.
 *    - DF: Demonstrações Contábeis Intermediárias Individuais e Consolidadas, 3º
 *      Trimestre 2026, 69 páginas, sha256
 *      e3929c769e5c73a486573e94db6e80ff57420f544d1d3440f481beec97d0017b. A página
 *      impressa é a do arquivo menos 2.
 *
 * 3. PREMISSAS_DE_TESTE. NÃO são da companhia, não vêm de documento nenhum e não
 *    são leitura de ninguém sobre ela: ROE por ano, crescimento do CMR, índice de
 *    solvência projetado, Ke, crescimento e ROE da perpetuidade, base e quantidade de
 *    ações são valores de teste, os mesmos para as duas investidas, de propósito,
 *    para ficar visível que não foram pensados para nenhuma. A quantidade de ações é
 *    1 e a tesouraria é 0, e os testes afirmam só o valor do patrimônio.
 *
 * Os valores esperados dos testes foram calculados fora da engine, com o módulo
 * decimal do Python na mesma precisão (34 dígitos, HALF_EVEN), em 20/12/2026.
 */

/**
 * Conta da sintética, de cabeça. Ajuste = 1000 − 900 = 100. Ke de 0,25 para o fator
 * de desconto ser 0,8 e 0,64; Ke − g = 0,20, então o valor terminal é o dividendo × 5.
 *
 *   ano 1: CMR do fim 500 × 1,10 = 550; lucro 0,20 × 1000 = 200; capital exigido
 *          1,5 × 550 = 825; capital disponível do início 1000 − 100 = 900; retenção
 *          825 − 900 = −75; dividendo 200 + 75 = 275; PL do fim 1000 + 200 − 275 =
 *          925; PLA do fim 925 − 100 = 825; dividendo descontado 275 × 0,8 = 220
 *   ano 2: CMR do fim 550 × 1,20 = 660; lucro 0,25 × 925 = 231,25; capital exigido
 *          1,6 × 660 = 1056; capital disponível do início 825; retenção 231;
 *          dividendo 0,25; PL do fim 1156; PLA do fim 1056; descontado 0,16
 *   perpetuidade: lucro 0,20 × 1156 = 231,2; retenção 0,05 × 1156 = 57,8; dividendo
 *          173,4; valor terminal 867; descontado 867 × 0,64 = 554,88
 *   valor do patrimônio: 220 + 0,16 + 554,88 = 775,04
 */
export const SEGURADORA_SINTETICA = {
  patrimonio_liquido_inicial: '1000',
  capital_disponivel_inicial: '900',
  base_exigencia_inicial: '500',
  acoes_ex_tesouraria: { quantidade_total: '1', quantidade_tesouraria: '0', composicao_unit: null },
  base_nominal_ou_real: 'nominal',
  horizonte_anos: 2,
  roe_projetado_por_ano: ['0.20', '0.25'],
  crescimento_base_exigencia: ['0.10', '0.20'],
  alvo_capital: ['1.5', '1.6'],
  custo_capital_proprio_ke: '0.25',
  crescimento_perpetuidade: '0.05',
  roe_sustentavel_projetado: '0.20',
} as const

/** Cópia mutável, para cada teste mexer num campo só. */
export function seguradoraSintetica(): Record<string, unknown> {
  return structuredClone(SEGURADORA_SINTETICA) as unknown as Record<string, unknown>
}

/** Os fatos de uma investida de teste, em R$ mil, com onde cada um está. */
export interface FatosDaInvestida {
  readonly companhia: string
  readonly data_base: string
  readonly unidade: string
  readonly patrimonio_liquido: { readonly valor: string; readonly fonte: string }
  readonly pla: { readonly valor: string; readonly fonte: string }
  readonly cmr: { readonly valor: string; readonly fonte: string }
  /** Publicados na mesma tabela do PLA e do CMR; servem para conferir a transcrição. */
  readonly suficiencia_de_capital_publicada: string
  readonly indice_de_solvencia_publicado_em_percentual: string
}

export const BRASILPREV_30_09_2026: FatosDaInvestida = {
  companhia: 'Brasilprev Seguros e Previdência',
  data_base: '30/09/2026',
  unidade: 'R$ mil',
  patrimonio_liquido: {
    valor: '5899531',
    fonte: 'AD, p. 37, Tabela 33, Brasilprev, Balanço patrimonial, linha "Patrimônio líquido", coluna Set/26',
  },
  pla: {
    valor: '5420633',
    fonte: 'AD, p. 38, Tabela 34, Brasilprev, Solvência, linha "Patrimônio líquido ajustado (a)", coluna Set/26',
  },
  cmr: {
    valor: '2868096',
    fonte: 'AD, p. 38, Tabela 34, Brasilprev, Solvência, linha "Capital mínimo requerido (b)", coluna Set/26',
  },
  suficiencia_de_capital_publicada: '2552537',
  indice_de_solvencia_publicado_em_percentual: '189.0',
}

export const BRASILSEG_30_09_2026: FatosDaInvestida = {
  companhia: 'Brasilseg Companhia de Seguros',
  data_base: '30/09/2026',
  unidade: 'R$ mil',
  patrimonio_liquido: {
    valor: '2327449',
    fonte:
      'DF, nota c.1.2, p. 32 impressa (p. 34 do arquivo), quadro dos impactos do CPC 50, linha ' +
      '"Patrimônio Líquido - SUSEPGAAP", coluna 30.09.2026',
  },
  pla: {
    valor: '2074786',
    fonte:
      'AD, p. 26, Tabela 21, Brasilseg, Solvência, bloco "Brasilseg Companhia de Seguros", linha ' +
      '"Patrimônio líquido ajustado (a)", coluna Set/26',
  },
  cmr: {
    valor: '1697033',
    fonte:
      'AD, p. 26, Tabela 21, Brasilseg, Solvência, bloco "Brasilseg Companhia de Seguros", linha ' +
      '"Capital mínimo requerido (b)", coluna Set/26',
  },
  suficiencia_de_capital_publicada: '377753',
  indice_de_solvencia_publicado_em_percentual: '122.3',
}

/**
 * Cobertura das provisões técnicas na data-base. O único fato publicado é uma frase,
 * sem número e sem a companhia pelo nome: DF, nota b.1, último parágrafo, p. 22
 * impressa (p. 24 do arquivo), que diz que em 30 de setembro de 2026 todas as
 * empresas em que a BB Seguridade detém participação e que estão sujeitas à
 * exigência de capital regulatório apresentavam suficiência de capital, solvência e
 * cobertura de provisões técnicas. Vale para as duas investidas.
 */
export const COBERTURA_NA_DATA_BASE = {
  valor: 'suficiente',
  fonte: 'DF, nota b.1, último parágrafo, p. 22 impressa (p. 24 do arquivo)',
} as const

/** VALORES DE TESTE. Não são da companhia (ver o item 3 do cabeçalho). */
export const PREMISSAS_DE_TESTE = {
  acoes_ex_tesouraria: { quantidade_total: '1', quantidade_tesouraria: '0', composicao_unit: null },
  base_nominal_ou_real: 'nominal',
  horizonte_anos: 3,
  roe_projetado_por_ano: ['0.21', '0.19', '0.17'],
  crescimento_base_exigencia: ['0.03', '0.07', '0.05'],
  alvo_capital: ['1.4', '1.3', '1.5'],
  custo_capital_proprio_ke: '0.14',
  crescimento_perpetuidade: '0.04',
  roe_sustentavel_projetado: '0.16',
} as const

/** A entrada da engine: os três fatos da investida e as premissas de teste. */
export function entradaDaInvestida(fatos: FatosDaInvestida): Record<string, unknown> {
  return {
    patrimonio_liquido_inicial: fatos.patrimonio_liquido.valor,
    capital_disponivel_inicial: fatos.pla.valor,
    base_exigencia_inicial: fatos.cmr.valor,
    ...structuredClone(PREMISSAS_DE_TESTE),
  }
}

/**
 * VALORES DE TESTE. Dois casos em que a conta do ano arredonda na 34ª casa, achados
 * na revisão do PR 41. O PLA e o CMR são os da Brasilprev em 30/09/2026 (fonte em
 * BRASILPREV_30_09_2026), e o PL do segundo caso também; o PL do primeiro caso e
 * todo o resto são valores de teste, repetidos em todo ano. No primeiro, somar o
 * lucro antes ou depois de tirar o ajuste dá número diferente no ano 5; no segundo,
 * no ano 17.
 */
function casoDeArredondamento(
  pl: string,
  anos: number,
  roe: string,
  crescimento: string,
  indice: string,
): Record<string, unknown> {
  return {
    patrimonio_liquido_inicial: pl,
    capital_disponivel_inicial: BRASILPREV_30_09_2026.pla.valor,
    base_exigencia_inicial: BRASILPREV_30_09_2026.cmr.valor,
    acoes_ex_tesouraria: { quantidade_total: '1', quantidade_tesouraria: '0', composicao_unit: null },
    base_nominal_ou_real: 'nominal',
    horizonte_anos: anos,
    roe_projetado_por_ano: Array<string>(anos).fill(roe),
    crescimento_base_exigencia: Array<string>(anos).fill(crescimento),
    alvo_capital: Array<string>(anos).fill(indice),
    custo_capital_proprio_ke: '0.14',
    crescimento_perpetuidade: '0.04',
    roe_sustentavel_projetado: '0.16',
  }
}

export const ARREDONDAMENTO_NO_ANO_5 = casoDeArredondamento('8000000', 5, '0.17', '0.123456', '1.35')

export const ARREDONDAMENTO_NO_ANO_17 = casoDeArredondamento(
  BRASILPREV_30_09_2026.patrimonio_liquido.valor,
  17,
  '0.17',
  '0.05',
  '1.3',
)

/**
 * VALORES DE TESTE. Índice de solvência exatamente 1 em 30 anos, que a R-301 aceita.
 * O PLA e o CMR são os da Brasilprev em 30/09/2026; o PL, o ROE e o crescimento do
 * CMR variam numa grade de valores de teste. Com índice 1 o capital exigido é o
 * próprio CMR do fim, e o arredondamento das seis operações da conta deixa o PLA do
 * fim abaixo do CMR do fim, na última casa, em 37 dos 900 anos da grade (D-142,
 * revisão do PR 41).
 */
export function casosComIndice1(): { nome: string; entrada: Record<string, unknown> }[] {
  const casos: { nome: string; entrada: Record<string, unknown> }[] = []
  for (const pl of [BRASILPREV_30_09_2026.patrimonio_liquido.valor, '8000000']) {
    for (const roe of ['0.17', '0.21', '0.133']) {
      for (const crescimento of ['0.05', '0.123456', '0.0777', '0.031', '0.2']) {
        casos.push({
          nome: `PL ${pl}, ROE ${roe}, crescimento do CMR ${crescimento}`,
          entrada: casoDeArredondamento(pl, 30, roe, crescimento, '1'),
        })
      }
    }
  }
  return casos
}

/** O caso da grade que a D-142 usa para mostrar o tamanho do limite: o ano 23. */
export const BRASILPREV_COM_INDICE_1 = casoDeArredondamento(
  BRASILPREV_30_09_2026.patrimonio_liquido.valor,
  30,
  '0.17',
  '0.05',
  '1',
)
