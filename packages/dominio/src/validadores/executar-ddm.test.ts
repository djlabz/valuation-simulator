import { Money } from '@valuation/shared'
import { describe, expect, it } from 'vitest'
import { calcularDdm, calcularDdmComCapitalDisponivel } from '../engines/ddm'
import {
  BANCO_COM_AJUSTE,
  BANCO_TRES_ANOS,
  BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL,
  bancoComAjuste,
  bancoTresAnosComCapitalPrincipal,
} from '../engines/ddm.fixtures'
import { ErroDeRegraDura } from '../erros'
import { EntradaDdmBancos, LIMITES_DECLARADOS_DE_BANCOS, ResultadoDdmBancos, executarDdm } from './executar-ddm'

/** O id da regra, ou o tipo e a mensagem do outro erro, ou undefined quando nada é lançado. */
function desfecho(fn: () => unknown): string | undefined {
  try {
    fn()
  } catch (erro) {
    return erro instanceof ErroDeRegraDura ? erro.regra : `${(erro as Error).name}: ${(erro as Error).message}`
  }
  return undefined
}

describe('D-121, D-145, executarDdm roda validadores de entrada, engine e guardas', () => {
  it('com tudo válido devolve o resultado da engine com capital disponível, sem a exigência', () => {
    const { exigencia_capital_principal: _, ...daEngine } = BANCO_COM_AJUSTE
    expect(executarDdm(BANCO_COM_AJUSTE).resultado).toEqual(calcularDdmComCapitalDisponivel(daEngine))
  })

  it('com o capital principal igual ao PL, os números são os da conta sem ele, com as duas chaves a mais', () => {
    const com = executarDdm(BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL).resultado
    const sem = calcularDdm(BANCO_TRES_ANOS)
    expect(
      com.anos.map(({ ajuste_capital_disponivel_aplicado: _a, capital_disponivel_fim: _c, ...resto }) => resto),
    ).toEqual(sem.anos)
    expect({ ...com, anos: [] }).toEqual({ ...sem, anos: [] })
    for (const ano of com.anos) {
      expect(ano.ajuste_capital_disponivel_aplicado).toBe('0')
      expect(ano.capital_disponivel_fim).toBe(ano.pl_fim)
    }
  })

  it('R-102 vale por construção: em cada ano e na perpetuidade, dividendo = lucro − retenção', () => {
    const r = executarDdm(BANCO_COM_AJUSTE).resultado
    const brl = (t: string) => Money.de(t, 'BRL', 'teste')
    for (const a of r.anos) {
      expect(brl(a.dividendo).igual(brl(a.lucro).subtrai(brl(a.retencao))), `ano ${a.ano}`).toBe(true)
    }
    const p = r.perpetuidade
    expect(
      brl(p.dividendo_primeiro_ano).igual(brl(p.lucro_primeiro_ano).subtrai(brl(p.retencao_primeiro_ano))),
    ).toBe(true)
  })

  it('a mesma entrada devolve o mesmo resultado, e a entrada não é alterada (RNF-003)', () => {
    const entrada = bancoComAjuste()
    const copia = structuredClone(entrada)
    expect(executarDdm(entrada)).toEqual(executarDdm(entrada))
    expect(entrada).toEqual(copia)
  })
})

describe('D-145, a entrada do ponto único de bancos', () => {
  it('sem o capital principal ou sem a exigência é recusada, e nenhum valor é assumido (RP-003)', () => {
    for (const campo of ['capital_disponivel_inicial', 'exigencia_capital_principal']) {
      const entrada = bancoComAjuste()
      delete entrada[campo]
      const lida = EntradaDdmBancos.safeParse(entrada)
      expect(lida.error?.issues.map((i) => i.path.join('.')), campo).toEqual([campo])
      expect(desfecho(() => executarDdm(entrada)), campo).toMatch(/^ZodError/)
    }
  })

  it('a entrada que a versão anterior aceitava, sem os dois campos, não passa mais', () => {
    expect(EntradaDdmBancos.safeParse(BANCO_TRES_ANOS).error?.issues.map((i) => i.path.join('.'))).toEqual([
      'capital_disponivel_inicial',
      'exigencia_capital_principal',
    ])
  })

  it('a exigência é texto decimal: number é erro de estrutura, e texto que não é decimal sai com o nome do campo', () => {
    const emNumero = { ...bancoComAjuste(), exigencia_capital_principal: 0.08 }
    expect(EntradaDdmBancos.safeParse(emNumero).error?.issues.map((i) => i.message)).toEqual([
      'exigencia_capital_principal: esperava texto decimal entre aspas, nunca number (D-045)',
    ])
    expect(desfecho(() => executarDdm({ ...bancoComAjuste(), exigencia_capital_principal: 'x' }))).toBe(
      'TypeError: campo "exigencia_capital_principal": esperava texto decimal no formato ' +
        '[sinal]digitos[.digitos], recebeu texto "x"',
    )
  })

  it('chave que o ponto único não conhece é recusada: o objeto é estrito, e não há como pular regra (RF-508)', () => {
    expect(desfecho(() => executarDdm({ ...bancoComAjuste(), pular_regras: true }))).toMatch(/^ZodError/)
    expect(desfecho(() => executarDdm({ ...bancoComAjuste(), cobertura_provisoes_tecnicas: 'suficiente' }))).toMatch(
      /^ZodError/,
    )
  })
})

/**
 * A ordem aprovada na abertura da D-145: schema, R-104, conversão, R-105, engine, R-102,
 * R-103, R-106. As guardas estão em executar-ddm.guardas.test.ts. O que se afirma aqui é que
 * erro que já existia não troca de mensagem por causa dos campos novos.
 */
describe('D-145, a ordem das regras de entrada', () => {
  const INDICE_BAIXO = { alvo_capital: ['0.07', '0.15', '0.17'] }

  it('estrutura quebrada falha como estrutura, antes de qualquer regra dura', () => {
    const entrada = { ...bancoComAjuste(), alvo_capital: ['0.01'], crescimento_perpetuidade: '0.3' }
    expect(desfecho(() => executarDdm(entrada))).toMatch(/^ZodError/)
  })

  it('g igual ou maior que Ke para no R-104, antes da engine, e não na aritmética dela', () => {
    for (const g of ['0.25', '0.3']) {
      expect(desfecho(() => executarDdm({ ...bancoComAjuste(), crescimento_perpetuidade: g }))).toBe('R-104')
    }
  })

  it('Ke "-1" sai pela R-104, e não pelo erro da conversão, que exige um mais Ke positivo', () => {
    expect(desfecho(() => executarDdm({ ...bancoComAjuste(), custo_capital_proprio_ke: '-1' }))).toBe('R-104')
  })

  it('a R-105 recusa índice abaixo da exigência, e exigência abaixo do mínimo da norma', () => {
    expect(desfecho(() => executarDdm({ ...bancoComAjuste(), ...INDICE_BAIXO }))).toBe('R-105')
    expect(desfecho(() => executarDdm({ ...bancoComAjuste(), exigencia_capital_principal: '0.035' }))).toBe('R-105')
  })

  it.each([
    ['índice abaixo da exigência', INDICE_BAIXO],
    ['exigência abaixo do mínimo', { exigencia_capital_principal: '0.035' }],
    ['exigência que não é decimal', { exigencia_capital_principal: 'x' }],
  ])('com %s junto, os erros que já existiam saem na frente', (_nome, novo) => {
    expect(desfecho(() => executarDdm({ ...bancoComAjuste(), ...novo, crescimento_perpetuidade: '0.3' }))).toBe('R-104')
    expect(
      desfecho(() => executarDdm({ ...bancoComAjuste(), ...novo, base_exigencia_inicial: 'abc' }, { base_exigencia_inicial: 'rwa_atual' })),
    ).toContain('campo "rwa_atual (Money<\'BRL\'>)"')
    expect(
      desfecho(() => executarDdm({ ...bancoComAjuste(), ...novo, roe_projetado_por_ano: ['0.2', 'abc', '0.1'] })),
    ).toContain('campo "roe_projetado_por_ano[1]"')
  })

  it('índice que não é decimal sai pela conversão, com o nome do playbook e a posição, e não pela R-105', () => {
    const entrada = { ...bancoComAjuste(), alvo_capital: ['0.16', 'x', '0.17'] }
    expect(desfecho(() => executarDdm(entrada, { alvo_capital: 'indice_capital_principal_projetado' }))).toContain(
      'campo "indice_capital_principal_projetado[1]"',
    )
  })

  it('a R-105 roda antes da engine: com as duas falhas, quem recusa é a regra', () => {
    // capital principal muito acima do PL: a engine recusaria pelo PL do fim negativo
    const soAEngine = { ...bancoComAjuste(), capital_disponivel_inicial: '9000' }
    expect(desfecho(() => executarDdm(soAEngine))).toMatch(/^RangeError: ano 1: o PL do fim do ano ficou em /)
    expect(desfecho(() => executarDdm({ ...soAEngine, ...INDICE_BAIXO }))).toBe('R-105')
  })
})

describe('D-142 item 2, D-145: o que a porta com capital disponível passa a recusar em bancos', () => {
  it('RWA que cai 100% num ano, com o capital principal igual ao PL: o PL do fim fica zero', () => {
    const queda = { crescimento_base_exigencia: ['-1', '0.08', '0.06'] }
    // a porta sem capital disponível, que bancos usava até a D-145, calcula
    expect(desfecho(() => calcularDdm({ ...BANCO_TRES_ANOS, ...queda }))).toBeUndefined()
    expect(desfecho(() => executarDdm({ ...bancoTresAnosComCapitalPrincipal(), ...queda }))).toMatch(
      /^RangeError: ano 1: o PL do fim do ano ficou em 0 e precisa ser maior que zero/,
    )
  })
})

describe('RF-509, D-145 item 6, os três limites declarados', () => {
  it('saem com todo resultado, com o id e o texto aprovados pelo curador', () => {
    const { limites_declarados } = executarDdm(BANCO_COM_AJUSTE)
    expect(limites_declarados).toEqual([
      {
        id: 'nivel_1_e_basileia_total',
        texto:
          'A conta confere só o capital principal. As exigências de Nível I e de Patrimônio de Referência não foram conferidas. Capital principal usado para cumpri-las não conta para o adicional, e a restrição a dividendos pode começar antes do que esta conferência mostra (Resolução CMN 4.958/2021, art. 9º).',
      },
      {
        id: 'exigencia_constante',
        texto:
          'A exigência de capital principal da data-base foi mantida em todos os anos do horizonte. Os adicionais podem mudar, e o cálculo não projeta a mudança.',
      },
      {
        id: 'perpetuidade_sem_rwa',
        texto:
          'Depois do horizonte não há RWA projetado. A exigência de capital principal foi conferida em cada ano do horizonte e não foi conferida na perpetuidade.',
      },
    ])
  })

  it('não dependem da entrada', () => {
    expect(executarDdm(BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL).limites_declarados).toEqual(
      executarDdm(BANCO_COM_AJUSTE).limites_declarados,
    )
  })

  it('a lista e cada registro são congelados, e o resultado leva cópias, que são de quem chamou', () => {
    expect(Object.isFrozen(LIMITES_DECLARADOS_DE_BANCOS)).toBe(true)
    const saida = executarDdm(BANCO_COM_AJUSTE)
    expect(Object.isFrozen(saida.limites_declarados)).toBe(false)
    expect(saida.limites_declarados).toHaveLength(LIMITES_DECLARADOS_DE_BANCOS.length)
    saida.limites_declarados.forEach((limite, i) => {
      expect(Object.isFrozen(LIMITES_DECLARADOS_DE_BANCOS[i])).toBe(true)
      expect(limite).not.toBe(LIMITES_DECLARADOS_DE_BANCOS[i])
      expect(limite).toEqual(LIMITES_DECLARADOS_DE_BANCOS[i])
    })
  })

  it('a saída passa pelo próprio schema, e o schema recusa chave a mais e limite sem texto (RF-502)', () => {
    const saida = executarDdm(BANCO_COM_AJUSTE)
    expect(ResultadoDdmBancos.safeParse(saida).success).toBe(true)
    expect(ResultadoDdmBancos.safeParse({ ...saida, extra: 1 }).success).toBe(false)
    expect(ResultadoDdmBancos.safeParse({ ...saida, limites_declarados: [{ id: 'x' }] }).success).toBe(false)
  })
})
