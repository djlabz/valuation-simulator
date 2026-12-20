import { Money, Rate, exigirPositivo } from '@valuation/shared'
import { z } from 'zod'

/**
 * Engine ddm, com o modelo de retenção da D-114 e os nomes pelo papel da D-140 e
 * da D-141. Em bancos-b3 a base de exigência são os RWA e o alvo de capital é a
 * Basileia alvo; o playbook diz isso no bloco campos_da_engine, e o comando de
 * cálculo traduz pelo campo.
 *
 * Função pura (RF-501): sem I/O, sem rede, sem relógio, sem aleatoriedade. Não há
 * data na entrada: o desconto é por índice de ano, com o dividendo no fim de cada
 * ano e o ano 1 descontado inteiro (premissas C5 e A2 do arquivo de premissas).
 *
 * O payout não é entrada. A cada ano a engine deriva:
 *
 *   lucro           = ROE do ano × PL do início do ano
 *   capital exigido = alvo de capital do ano × base de exigência do fim do ano
 *   retenção        = capital exigido − PL do início do ano
 *   dividendo       = lucro − retenção
 *   payout          = dividendo / lucro, só como saída
 *
 * Na perpetuidade, o lucro do primeiro ano depois do horizonte é o ROE da
 * perpetuidade × PL do fim do horizonte, a retenção é o crescimento da
 * perpetuidade × esse PL, e o dividendo cresce à taxa da perpetuidade.
 *
 * Nenhum valor é escolhido aqui. Dividendo negativo é mantido e marcado como
 * aporte implícito (D-121); payout sem lucro positivo sai nulo com o motivo.
 *
 * Toda grandeza financeira entra e sai como texto decimal (RF-503, RNF-001, D-045).
 * `number` só em contagem: ano, horizonte e quantidade de ações por unit.
 *
 * PREMISSAS DE INTERPRETAÇÃO: `docs/premissas-de-interpretacao-ddm.md`, entregável
 * tão importante quanto este arquivo, como na fcff (D-075, D-105).
 */

// 0.2.0: nomes pelo papel na entrada e na saída (D-141, RF-505)
export const VERSAO_ENGINE_DDM = '0.2.0'
const MOEDA = 'BRL' as const

const textoDecimal = (campo: string) =>
  z.string({ error: `${campo}: esperava texto decimal entre aspas, nunca number (D-045)` })

/**
 * Quantidade de ações em texto inteiro. Não é dinheiro, mas divide dinheiro, e
 * quantidade de ações de banco grande passa de dez bilhões; texto fecha qualquer
 * dúvida de precisão sem depender do limite do `number`.
 */
const inteiroEmTexto = (campo: string) =>
  z
    .string({ error: `${campo}: esperava inteiro em texto, entre aspas` })
    .regex(/^\d+$/, { error: `${campo}: esperava inteiro não negativo em texto, sem separador` })

/** Quantas ações de cada classe compõem uma unit. Contagem pequena, `number`. */
export const ComposicaoDaUnit = z
  .strictObject({
    acoes_on: z.number().int().nonnegative(),
    acoes_pn: z.number().int().nonnegative(),
  })
  .refine((c) => c.acoes_on + c.acoes_pn > 0, {
    error: 'acoes_ex_tesouraria.composicao_unit: a unit precisa de pelo menos uma ação',
  })

export const AcoesExTesouraria = z
  .strictObject({
    quantidade_total: inteiroEmTexto('acoes_ex_tesouraria.quantidade_total'),
    quantidade_tesouraria: inteiroEmTexto('acoes_ex_tesouraria.quantidade_tesouraria'),
    // null declara que o papel não tem unit (D-059)
    composicao_unit: ComposicaoDaUnit.nullish(),
  })
  .refine(
    // o refine do objeto roda mesmo com campo quebrado; texto que não é inteiro já
    // foi recusado pelo campo, e BigInt dele lançaria em vez de reprovar
    (a) =>
      !/^\d+$/.test(a.quantidade_total) ||
      !/^\d+$/.test(a.quantidade_tesouraria) ||
      BigInt(a.quantidade_tesouraria) < BigInt(a.quantidade_total),
    {
    error:
      'acoes_ex_tesouraria: a tesouraria precisa ser menor que o total, senão não sobra ' +
      'ação em circulação para dividir o valor',
  })

export const BaseNominalOuReal = z.enum(['nominal', 'real'], {
  error: 'base_nominal_ou_real é nominal ou real, sem default (D-114)',
})

/**
 * Os campos que a engine nomeia pelo papel (D-140, D-141). Os outros campos têm o
 * mesmo nome no playbook e na engine. A lista fechada que o schema de playbook
 * aceita no mapa tem que ser esta, e um teste do comando de cálculo afirma isso.
 */
export const PAPEIS_DE_ENTRADA_DDM = [
  'base_exigencia_inicial',
  'crescimento_base_exigencia',
  'alvo_capital',
] as const
export const PAPEIS_DE_RESULTADO_DDM = [
  'base_exigencia_fim',
  'crescimento_base_exigencia_aplicado',
  'alvo_capital_aplicado',
] as const

export type PapelDeEntradaDdm = (typeof PAPEIS_DE_ENTRADA_DDM)[number]
export type PapelDeResultadoDdm = (typeof PAPEIS_DE_RESULTADO_DDM)[number]

/** O nome com que cada papel aparece para quem informa o valor. Papel ausente fica com o nome dele. */
export type NomesDaEntradaDdm = Readonly<Partial<Record<PapelDeEntradaDdm, string>>>
export type NomesDoResultadoDdm = Readonly<Partial<Record<PapelDeResultadoDdm, string>>>

/**
 * O nome de um campo, dado o mapa. Só papel muda de nome: campo que não é papel sai
 * como é, mesmo que o mapa traga uma chave com o nome dele.
 */
function nomeador<P extends string>(papeis: readonly P[], nomes: Readonly<Partial<Record<P, string>>>) {
  return (campo: string): string =>
    (papeis as readonly string[]).includes(campo) ? (nomes[campo as P] ?? campo) : campo
}

/**
 * Erro de montagem do schema com outros nomes: dois campos da engine com o mesmo
 * nome. Não é erro do usuário, é mapa que não serve para esta engine (D-141).
 */
export class ErroDeNomesDaDdm extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroDeNomesDaDdm'
  }
}

/**
 * A forma da entrada, com cada mensagem gerada pelo nome do campo. É a mesma forma
 * para a engine e para o comando: o comando a monta com os nomes do playbook, e as
 * mensagens saem com eles porque foram escritas com eles, não traduzidas depois
 * (D-141, item 5).
 */
function formaDaEntrada(nome: (campo: string) => string) {
  return {
    patrimonio_liquido_inicial: textoDecimal(nome('patrimonio_liquido_inicial')),
    base_exigencia_inicial: textoDecimal(nome('base_exigencia_inicial')),
    acoes_ex_tesouraria: AcoesExTesouraria,
    base_nominal_ou_real: BaseNominalOuReal,
    horizonte_anos: z
      .number({ error: 'horizonte_anos: contagem de anos, inteiro' })
      .int({ error: 'horizonte_anos precisa ser inteiro' })
      .positive({ error: 'horizonte_anos precisa ser maior que zero' }),
    roe_projetado_por_ano: z.array(textoDecimal(nome('roe_projetado_por_ano'))),
    crescimento_base_exigencia: z.array(textoDecimal(nome('crescimento_base_exigencia'))),
    alvo_capital: z.array(textoDecimal(nome('alvo_capital'))),
    custo_capital_proprio_ke: textoDecimal(nome('custo_capital_proprio_ke')),
    crescimento_perpetuidade: textoDecimal(nome('crescimento_perpetuidade')),
    // é o ROE da perpetuidade (D-114); o nome do playbook fica
    roe_sustentavel_projetado: textoDecimal(nome('roe_sustentavel_projetado')),
  }
}

/** As conferências que dependem de mais de um campo, lidas e reportadas pelo nome de cada um. */
function conferirEntrada(nome: (campo: string) => string) {
  return (entrada: Record<string, unknown>, ctx: z.RefinementCtx): void => {
    // PL e base de exigência de partida são fatos da companhia e dividem o modelo
    // inteiro: sem eles positivos, lucro sobre PL e capital sobre a base não querem
    // dizer nada
    for (const campo of ['patrimonio_liquido_inicial', 'base_exigencia_inicial'] as const) {
      const chave = nome(campo)
      const valor = entrada[chave] as string
      let positivo = false
      try {
        positivo = Rate.de(valor, chave).ehPositivo()
      } catch {
        // texto que não é decimal é recusado depois, na leitura dos valores, com a mensagem dela
        positivo = true
      }
      if (!positivo) {
        ctx.addIssue({
          code: 'custom',
          path: [chave],
          message: `${chave}: esperava valor maior que zero, recebi "${valor}"`,
        })
      }
    }
    // D-114: lista com tamanho diferente do horizonte é erro de estrutura de
    // entrada, e não regra dura. A engine recusa, e não completa nem corta: completar
    // repetindo o último valor seria a engine escolher premissa (RP-003)
    const horizonte = entrada[nome('horizonte_anos')] as number
    for (const campo of ['roe_projetado_por_ano', 'crescimento_base_exigencia', 'alvo_capital'] as const) {
      const chave = nome(campo)
      const lista = entrada[chave] as readonly string[]
      if (lista.length !== horizonte) {
        ctx.addIssue({
          code: 'custom',
          path: [chave],
          message:
            `D-114, D-116: ${chave} tem ${lista.length} valores e o horizonte tem ` +
            `${horizonte} anos. É um valor por ano, e a engine não completa nem ` +
            'corta a lista',
        })
      }
    }
  }
}

const semNomes = nomeador(PAPEIS_DE_ENTRADA_DDM, {})

/** RF-502, schema de entrada, com os nomes pelo papel. */
export const EntradaDdm = z.strictObject(formaDaEntrada(semNomes)).superRefine(conferirEntrada(semNomes))

/**
 * O mesmo schema de entrada com os papéis chamados por outros nomes (D-141): chave,
 * caminho do erro e mensagem saem com o nome recebido. Recusa nomes que dariam a
 * dois campos da engine a mesma chave.
 */
export function esquemaDeEntradaDdm(nomes: NomesDaEntradaDdm) {
  const nome = nomeador(PAPEIS_DE_ENTRADA_DDM, nomes)
  const forma: Record<string, z.ZodType> = {}
  for (const [campo, esquema] of Object.entries(formaDaEntrada(nome))) {
    const chave = nome(campo)
    if (Object.hasOwn(forma, chave)) {
      throw new ErroDeNomesDaDdm(
        `D-141: o nome ${chave} seria dado a dois campos da engine ddm, e cada campo do ` +
          'playbook alimenta um campo só da engine',
      )
    }
    forma[chave] = esquema
  }
  return z.strictObject(forma).superRefine(conferirEntrada(nome))
}

export type EntradaDdm = z.infer<typeof EntradaDdm>

export const MotivoPayoutIndefinido = z.enum(['lucro_zero', 'lucro_negativo'])

const FORMA_DO_ANO = {
  ano: z.number().int().positive(),
  roe_aplicado: z.string(),
  crescimento_base_exigencia_aplicado: z.string(),
  alvo_capital_aplicado: z.string(),
  pl_inicio: z.string(),
  base_exigencia_fim: z.string(),
  lucro: z.string(),
  capital_exigido: z.string(),
  retencao: z.string(),
  dividendo: z.string(),
  // D-121: dividendo negativo é mantido, e o ano sai marcado
  aporte_implicito: z.boolean(),
  // dividendo / lucro, nulo quando o lucro não é positivo, com o motivo ao lado
  payout: z.string().nullable(),
  payout_indefinido_porque: MotivoPayoutIndefinido.nullable(),
  pl_fim: z.string(),
  fator_desconto: z.string(),
  dividendo_descontado: z.string(),
}

export const AnoDoResultado = z.strictObject(FORMA_DO_ANO)

export const PerpetuidadeDoResultado = z.strictObject({
  roe_aplicado: z.string(),
  crescimento_aplicado: z.string(),
  pl_base: z.string(),
  lucro_primeiro_ano: z.string(),
  retencao_primeiro_ano: z.string(),
  dividendo_primeiro_ano: z.string(),
  aporte_implicito: z.boolean(),
  payout: z.string().nullable(),
  payout_indefinido_porque: MotivoPayoutIndefinido.nullable(),
  valor_terminal_no_horizonte: z.string(),
  fator_desconto: z.string(),
  valor_terminal_descontado: z.string(),
})

function formaDoResultado<A extends z.ZodType>(ano: A) {
  return {
  engine: z.literal('ddm'),
  versao_engine: z.string(),
  base_nominal_ou_real: BaseNominalOuReal,
  custo_capital_proprio_ke: z.string(),
  horizonte_anos: z.number().int().positive(),
  anos: z.array(ano),
  perpetuidade: PerpetuidadeDoResultado,
  valor_presente_dividendos: z.string(),
  valor_do_patrimonio: z.string(),
  acoes_em_circulacao: z.string(),
  valor_por_acao: z.string(),
  acoes_por_unit: z.number().int().positive().nullable(),
  valor_por_unit: z.string().nullable(),
  }
}

/** RF-502, schema de saída, com os nomes pelo papel. */
export const ResultadoDdm = z.strictObject(formaDoResultado(AnoDoResultado))

export type ResultadoDdm = z.infer<typeof ResultadoDdm>

/**
 * As chaves de cada ano com os papéis chamados por outros nomes, na ordem da engine
 * (D-141). Recusa nome que dê a duas chaves do ano o mesmo nome.
 */
export function chavesDoAnoDdm(nomes: NomesDoResultadoDdm): [string, string][] {
  const nome = nomeador(PAPEIS_DE_RESULTADO_DDM, nomes)
  const vistas = new Set<string>()
  return Object.keys(FORMA_DO_ANO).map((campo) => {
    const chave = nome(campo)
    if (vistas.has(chave)) {
      throw new ErroDeNomesDaDdm(
        `D-141: o nome ${chave} seria dado a duas chaves de cada ano do resultado da engine ddm`,
      )
    }
    vistas.add(chave)
    return [campo, chave]
  })
}

/** O schema de saída com os papéis de cada ano chamados por outros nomes (D-141). */
export function esquemaDeResultadoDdm(nomes: NomesDoResultadoDdm) {
  const forma = FORMA_DO_ANO as Record<string, z.ZodType>
  const ano = z.strictObject(
    Object.fromEntries(chavesDoAnoDdm(nomes).map(([campo, chave]) => [chave, forma[campo] as z.ZodType])),
  )
  return z.strictObject(formaDoResultado(ano))
}

function brl(texto: string, campo: string): Money<'BRL'> {
  return Money.de(texto, MOEDA, campo)
}

/** Payout só existe com lucro positivo; fora disso, nulo e o porquê (premissa C2). */
function payoutDe(dividendo: Money<'BRL'>, lucro: Money<'BRL'>, campo: string) {
  if (lucro.ehZero()) return { payout: null, payout_indefinido_porque: 'lucro_zero' as const }
  if (lucro.ehNegativo()) {
    return { payout: null, payout_indefinido_porque: 'lucro_negativo' as const }
  }
  return {
    payout: dividendo.divididoPor(lucro, campo).paraArmazenamento(),
    payout_indefinido_porque: null,
  }
}

/** O rótulo de um valor nas mensagens de conversão: o nome do campo, e o índice quando é lista. */
export type RotuloDdm = (campo: string, indice?: number) => string

function rotuladorPelos(nomes: NomesDaEntradaDdm): RotuloDdm {
  const nome = nomeador(PAPEIS_DE_ENTRADA_DDM, nomes)
  return (campo, indice) => (indice === undefined ? nome(campo) : `${nome(campo)}[${indice}]`)
}

/**
 * Converte os textos decimais da entrada, na ordem em que a engine os usa, com o
 * rótulo de cada um. Texto que não é decimal lança aqui, com o rótulo, pelos tipos
 * de dinheiro (RNF-001).
 */
function lerValores(entrada: EntradaDdm, rotulo: RotuloDdm) {
  const um = Rate.de('1', 'um')
  const ke = Rate.de(entrada.custo_capital_proprio_ke, rotulo('custo_capital_proprio_ke'))
  const umMaisKe = exigirPositivo(um.soma(ke), `um mais ${rotulo('custo_capital_proprio_ke')}`)
  const g = Rate.de(entrada.crescimento_perpetuidade, rotulo('crescimento_perpetuidade'))
  const roePerpetuidade = Rate.de(entrada.roe_sustentavel_projetado, rotulo('roe_sustentavel_projetado'))
  const pl = brl(entrada.patrimonio_liquido_inicial, rotulo('patrimonio_liquido_inicial'))
  const base = brl(entrada.base_exigencia_inicial, rotulo('base_exigencia_inicial'))
  const porAno: { roe: Rate; crescimentoBase: Rate; alvo: Rate }[] = []
  for (let i = 0; i < entrada.horizonte_anos; i += 1) {
    porAno.push({
      roe: Rate.de(entrada.roe_projetado_por_ano[i] as string, rotulo('roe_projetado_por_ano', i)),
      crescimentoBase: Rate.de(
        entrada.crescimento_base_exigencia[i] as string,
        rotulo('crescimento_base_exigencia', i),
      ),
      alvo: Rate.de(entrada.alvo_capital[i] as string, rotulo('alvo_capital', i)),
    })
  }
  return { um, ke, umMaisKe, g, roePerpetuidade, pl, base, porAno }
}

/**
 * Confere a entrada com os papéis chamados por outros nomes, como a engine a
 * conferiria, e com as mensagens geradas por esses nomes (D-141, item 5): o schema
 * de entrada e a conversão dos decimais. Não calcula. A entrada vem com os nomes
 * pelo papel. Quem chama é o executarDdm, depois do R-104, para a regra dura vir
 * antes da conversão, como na versão 0.1.0.
 */
export function conferirConversaoDaEntradaDdm(entradaPeloPapel: unknown, nomes: NomesDaEntradaDdm): void {
  lerValores(EntradaDdm.parse(entradaPeloPapel), rotuladorPelos(nomes))
}

export function calcularDdm(entradaBruta: unknown): ResultadoDdm {
  const entrada = EntradaDdm.parse(entradaBruta)
  const { um, ke, umMaisKe, g, roePerpetuidade, pl: plInicial, base: baseInicial, porAno } = lerValores(
    entrada,
    rotuladorPelos({}),
  )

  let pl = plInicial
  let base = baseInicial
  let fatorDesconto = um
  let valorPresenteDividendos = brl('0', 'valor presente dos dividendos')
  const anos: ResultadoDdm['anos'] = []

  for (let i = 0; i < entrada.horizonte_anos; i += 1) {
    const ano = i + 1
    const { roe, crescimentoBase, alvo } = porAno[i] as (typeof porAno)[number]

    const plInicio = pl
    const baseFim = base.multiplicaPor(um.soma(crescimentoBase))
    const lucro = plInicio.multiplicaPor(roe)
    const capitalExigido = baseFim.multiplicaPor(alvo)
    const retencao = capitalExigido.subtrai(plInicio)
    const dividendo = lucro.subtrai(retencao)
    // PL do fim = PL do início + lucro − dividendo, que é o capital exigido. Escrito
    // pela soma, e não copiado do capital exigido, para a identidade ser conferível
    // pela guarda e pelo teste, e não verdadeira por atribuição
    const plFim = plInicio.soma(lucro).subtrai(dividendo)
    fatorDesconto = fatorDesconto.divididoPor(umMaisKe, 'fator de desconto')
    const dividendoDescontado = dividendo.multiplicaPor(fatorDesconto)
    valorPresenteDividendos = valorPresenteDividendos.soma(dividendoDescontado)

    anos.push({
      ano,
      roe_aplicado: roe.paraArmazenamento(),
      crescimento_base_exigencia_aplicado: crescimentoBase.paraArmazenamento(),
      alvo_capital_aplicado: alvo.paraArmazenamento(),
      pl_inicio: plInicio.paraArmazenamento(),
      base_exigencia_fim: baseFim.paraArmazenamento(),
      lucro: lucro.paraArmazenamento(),
      capital_exigido: capitalExigido.paraArmazenamento(),
      retencao: retencao.paraArmazenamento(),
      dividendo: dividendo.paraArmazenamento(),
      aporte_implicito: dividendo.ehNegativo(),
      ...payoutDe(dividendo, lucro, `payout do ano ${ano}`),
      pl_fim: plFim.paraArmazenamento(),
      fator_desconto: fatorDesconto.paraArmazenamento(),
      dividendo_descontado: dividendoDescontado.paraArmazenamento(),
    })
    pl = plFim
    base = baseFim
  }

  // Perpetuidade (D-114). O denominador é Ke − g. Quem bloqueia g >= Ke com
  // mensagem de regra dura é o R-104, validador de entrada que roda antes; esta
  // guarda é aritmética, para a engine chamada sozinha não dividir por zero nem
  // devolver valor terminal com sinal trocado
  const keMenosG = exigirPositivo(ke.subtrai(g), 'custo_capital_proprio_ke menos crescimento_perpetuidade')
  const lucroPerpetuidade = pl.multiplicaPor(roePerpetuidade)
  const retencaoPerpetuidade = pl.multiplicaPor(g)
  const dividendoPerpetuidade = lucroPerpetuidade.subtrai(retencaoPerpetuidade)
  const valorTerminal = dividendoPerpetuidade.multiplicaPor(
    um.divididoPor(keMenosG, 'custo_capital_proprio_ke menos crescimento_perpetuidade'),
  )
  const valorTerminalDescontado = valorTerminal.multiplicaPor(fatorDesconto)
  const valorDoPatrimonio = valorPresenteDividendos.soma(valorTerminalDescontado)

  const acoes = entrada.acoes_ex_tesouraria
  const emCirculacao = (
    BigInt(acoes.quantidade_total) - BigInt(acoes.quantidade_tesouraria)
  ).toString()
  const valorPorAcao = valorDoPatrimonio.multiplicaPor(
    um.divididoPor(Rate.de(emCirculacao, 'acoes em circulacao'), 'acoes em circulacao'),
  )
  const composicao = acoes.composicao_unit ?? null
  const acoesPorUnit = composicao === null ? null : composicao.acoes_on + composicao.acoes_pn
  // premissa C6: a unit vale a soma das ações dela, com o mesmo valor por ação
  // em ON e PN, porque a engine não tem dado para distinguir as classes
  const valorPorUnit =
    acoesPorUnit === null
      ? null
      : valorPorAcao.multiplicaPor(Rate.de(String(acoesPorUnit), 'acoes por unit')).paraArmazenamento()

  return {
    engine: 'ddm',
    versao_engine: VERSAO_ENGINE_DDM,
    base_nominal_ou_real: entrada.base_nominal_ou_real,
    custo_capital_proprio_ke: ke.paraArmazenamento(),
    horizonte_anos: entrada.horizonte_anos,
    anos,
    perpetuidade: {
      roe_aplicado: roePerpetuidade.paraArmazenamento(),
      crescimento_aplicado: g.paraArmazenamento(),
      pl_base: pl.paraArmazenamento(),
      lucro_primeiro_ano: lucroPerpetuidade.paraArmazenamento(),
      retencao_primeiro_ano: retencaoPerpetuidade.paraArmazenamento(),
      dividendo_primeiro_ano: dividendoPerpetuidade.paraArmazenamento(),
      aporte_implicito: dividendoPerpetuidade.ehNegativo(),
      ...payoutDe(dividendoPerpetuidade, lucroPerpetuidade, 'payout da perpetuidade'),
      valor_terminal_no_horizonte: valorTerminal.paraArmazenamento(),
      fator_desconto: fatorDesconto.paraArmazenamento(),
      valor_terminal_descontado: valorTerminalDescontado.paraArmazenamento(),
    },
    valor_presente_dividendos: valorPresenteDividendos.paraArmazenamento(),
    valor_do_patrimonio: valorDoPatrimonio.paraArmazenamento(),
    acoes_em_circulacao: emCirculacao,
    valor_por_acao: valorPorAcao.paraArmazenamento(),
    acoes_por_unit: acoesPorUnit,
    valor_por_unit: valorPorUnit,
  }
}
