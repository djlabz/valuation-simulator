import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Rate } from '@valuation/shared'
import { describe, expect, it } from 'vitest'
import { ErroDeRegraDura } from '../erros'
import {
  EntradaDdm,
  EntradaDdmComCapitalDisponivel,
  ErroDeNomesDaDdm,
  PAPEIS_DE_ENTRADA_DDM,
  PAPEIS_DE_RESULTADO_DDM,
  PAPEIS_OPCIONAIS_DE_ENTRADA_DDM,
  PAPEIS_OPCIONAIS_DE_RESULTADO_DDM,
  ResultadoDdm,
  ResultadoDdmComCapitalDisponivel,
  VERSAO_ENGINE_DDM,
  calcularDdm,
  calcularDdmComCapitalDisponivel,
  chavesDoAnoDdm,
  conferirConversaoDaEntradaDdmComCapitalDisponivel,
  esquemaDeEntradaDdm,
  esquemaDeResultadoDdm,
} from './ddm'
import { BANCO_TRES_ANOS, bancoTresAnos } from './ddm.fixtures'
import {
  BRASILPREV_30_09_2026,
  BRASILSEG_30_09_2026,
  type FatosDaInvestida,
  PREMISSAS_DE_TESTE,
  SEGURADORA_SINTETICA,
  entradaDaInvestida,
  seguradoraSintetica,
} from './ddm-seguradoras.fixtures'

/** Igualdade numérica: o decimal.js não guarda zero à direita, o Python guarda. */
function igual(obtido: string | null | undefined, esperado: string): void {
  expect(obtido, `esperava ${esperado}`).not.toBeNull()
  expect(
    Rate.de(obtido as string, 'obtido').igual(Rate.de(esperado, 'esperado')),
    `obtido ${obtido}, esperado ${esperado}`,
  ).toBe(true)
}

function ano(r: ResultadoDdm, n: number) {
  const achado = r.anos.find((a) => a.ano === n)
  if (achado === undefined) throw new Error(`ano ${n} não está no resultado`)
  return achado
}

describe('RF-504 e D-114, cada ano sai desagregado e cada etapa confere', () => {
  const r = calcularDdm(BANCO_TRES_ANOS)

  it('ano 1: retenção negativa, dividendo maior que o lucro, nenhum aporte', () => {
    const a = ano(r, 1)
    igual(a.pl_inicio, '100')
    igual(a.base_exigencia_fim, '840')
    igual(a.lucro, '15')
    igual(a.capital_exigido, '92.4')
    igual(a.retencao, '-7.6')
    igual(a.dividendo, '22.6')
    igual(a.payout, '1.506666666666666666666666666666667')
    expect(a.aporte_implicito).toBe(false)
    igual(a.pl_fim, '92.4')
    igual(a.fator_desconto, '0.8849557522123893805309734513274336')
    igual(a.dividendo_descontado, '20')
  })

  it('ano 2: a retenção passa do lucro, e o dividendo negativo é mantido como aporte (D-121)', () => {
    const a = ano(r, 2)
    igual(a.pl_inicio, '92.4')
    igual(a.base_exigencia_fim, '907.2')
    igual(a.lucro, '15.708')
    igual(a.capital_exigido, '108.864')
    igual(a.retencao, '16.464')
    igual(a.dividendo, '-0.756')
    expect(a.aporte_implicito).toBe(true)
    // lucro positivo, então o payout existe, e sai negativo
    igual(a.payout, '-0.04812834224598930481283422459893048')
    igual(a.dividendo_descontado, '-0.5920588926305897094525804683217167')
  })

  it('ano 3: payout comum', () => {
    const a = ano(r, 3)
    igual(a.pl_inicio, '108.864')
    igual(a.base_exigencia_fim, '961.632')
    igual(a.lucro, '13.06368')
    igual(a.capital_exigido, '115.39584')
    igual(a.dividendo, '6.53184')
    igual(a.payout, '0.5')
    igual(a.fator_desconto, '0.6930501622776954973224006980401235')
  })

  it('o PL do fim de cada ano é o capital exigido daquele ano, e vira o PL do início do seguinte', () => {
    for (const a of r.anos) igual(a.pl_fim, a.capital_exigido)
    igual(ano(r, 2).pl_inicio, ano(r, 1).pl_fim)
    igual(ano(r, 3).pl_inicio, ano(r, 2).pl_fim)
  })

  it('cada ano devolve as premissas que aplicou, para a conta ser refeita sem o código', () => {
    expect(r.anos.map((a) => a.roe_aplicado)).toEqual(['0.15', '0.17', '0.12'])
    expect(r.anos.map((a) => a.crescimento_base_exigencia_aplicado)).toEqual(['0.05', '0.08', '0.06'])
    expect(r.anos.map((a) => a.alvo_capital_aplicado)).toEqual(['0.11', '0.12', '0.12'])
  })

  it('perpetuidade: lucro sobre o PL do fim, retenção g vezes esse PL, valor terminal', () => {
    const p = r.perpetuidade
    igual(p.pl_base, '115.39584')
    igual(p.lucro_primeiro_ano, '16.1554176')
    igual(p.retencao_primeiro_ano, '4.6158336')
    igual(p.dividendo_primeiro_ano, '11.539584')
    igual(p.valor_terminal_no_horizonte, '128.2176')
    igual(p.valor_terminal_descontado, '88.86122848685665019748464374102934')
    igual(p.fator_desconto, ano(r, 3).fator_desconto)
  })

  it('totais, por ação e por unit', () => {
    igual(r.valor_presente_dividendos, '23.93483387934135284777776930716468')
    igual(r.valor_do_patrimonio, '112.7960623661980030452624130481940')
    expect(r.acoes_em_circulacao).toBe('960')
    igual(r.valor_por_acao, '0.1174958982981229198388150135918688')
    expect(r.acoes_por_unit).toBe(3)
    igual(r.valor_por_unit, '0.3524876948943687595164450407756064')
  })
})

describe('D-114, o payout da perpetuidade é 1 menos g sobre o ROE da perpetuidade', () => {
  it('sai como consequência, sem ser entrada', () => {
    const r = calcularDdm(BANCO_TRES_ANOS)
    const um = Rate.de('1', 'um')
    const esperado = um.subtrai(Rate.de('0.04', 'g').divididoPor(Rate.de('0.14', 'roe'), 'roe'))
    igual(r.perpetuidade.payout, esperado.paraArmazenamento())
    igual(r.perpetuidade.payout, '0.7142857142857142857142857142857143')
  })

  it('vale com outro par de g e ROE, para não ser coincidência da fixture', () => {
    const entrada = bancoTresAnos()
    entrada['crescimento_perpetuidade'] = '0.05'
    entrada['roe_sustentavel_projetado'] = '0.2'
    igual(calcularDdm(entrada).perpetuidade.payout, '0.75')
  })
})

describe('premissa C2, payout sem lucro positivo sai nulo com o motivo', () => {
  it('lucro zero: payout nulo, dividendo e retenção calculados', () => {
    const entrada = bancoTresAnos()
    entrada['roe_projetado_por_ano'] = ['0', '0.17', '0.12']
    const a = ano(calcularDdm(entrada), 1)
    igual(a.lucro, '0')
    expect(a.payout).toBeNull()
    expect(a.payout_indefinido_porque).toBe('lucro_zero')
    igual(a.dividendo, '7.6')
  })

  it('lucro negativo: payout nulo, e não um número com sinal sem sentido', () => {
    const entrada = bancoTresAnos()
    entrada['roe_projetado_por_ano'] = ['-0.05', '0.17', '0.12']
    const a = ano(calcularDdm(entrada), 1)
    igual(a.lucro, '-5')
    expect(a.payout).toBeNull()
    expect(a.payout_indefinido_porque).toBe('lucro_negativo')
    igual(a.dividendo, '2.6')
  })

  it('com lucro positivo o motivo é nulo', () => {
    for (const a of calcularDdm(BANCO_TRES_ANOS).anos) expect(a.payout_indefinido_porque).toBeNull()
  })

  it('a perpetuidade segue a mesma regra', () => {
    const entrada = bancoTresAnos()
    entrada['roe_sustentavel_projetado'] = '0'
    entrada['crescimento_perpetuidade'] = '-0.01'
    const p = calcularDdm(entrada).perpetuidade
    expect(p.payout).toBeNull()
    expect(p.payout_indefinido_porque).toBe('lucro_zero')
    entrada['roe_sustentavel_projetado'] = '-0.02'
    expect(calcularDdm(entrada).perpetuidade.payout_indefinido_porque).toBe('lucro_negativo')
  })

  it('dividendo negativo na perpetuidade também sai marcado', () => {
    const entrada = bancoTresAnos()
    entrada['roe_sustentavel_projetado'] = '0.03'
    const p = calcularDdm(entrada).perpetuidade
    expect(p.aporte_implicito).toBe(true)
    expect(calcularDdm(BANCO_TRES_ANOS).perpetuidade.aporte_implicito).toBe(false)
  })
})

describe('D-114 e D-116, lista por ano com tamanho do horizonte é estrutura de entrada', () => {
  for (const campo of ['roe_projetado_por_ano', 'crescimento_base_exigencia', 'alvo_capital']) {
    it(`${campo} curta é recusada, e não completada com o último valor`, () => {
      const entrada = bancoTresAnos()
      entrada[campo] = (entrada[campo] as string[]).slice(0, 2)
      const r = EntradaDdm.safeParse(entrada)
      expect(r.success).toBe(false)
      expect(r.error?.issues[0]?.message).toContain(`D-114, D-116: ${campo} tem 2 valores`)
      expect(r.error?.issues[0]?.path).toEqual([campo])
      expect(() => calcularDdm(entrada)).toThrow()
    })

    it(`${campo} longa é recusada, e não cortada`, () => {
      const entrada = bancoTresAnos()
      entrada[campo] = [...(entrada[campo] as string[]), '0.1']
      expect(EntradaDdm.safeParse(entrada).error?.issues[0]?.message).toContain('tem 4 valores')
    })
  }

  it('não é regra dura: o erro é de estrutura, não ErroDeRegraDura', () => {
    const entrada = bancoTresAnos()
    entrada['alvo_capital'] = ['0.11']
    expect(() => calcularDdm(entrada)).not.toThrow(ErroDeRegraDura)
  })
})

describe('entrada: campos que a engine não aceita e valores que não fecham', () => {
  it('inputs só de diagnóstico do playbook são recusados, e não aceitos e ignorados (D-084)', () => {
    for (const campo of ['roe_historico_3a', 'indice_basileia_atual', 'npl_90_e_cobertura']) {
      const entrada = { ...bancoTresAnos(), [campo]: '0.1' }
      expect(EntradaDdm.safeParse(entrada).success, campo).toBe(false)
    }
  })

  it('number em campo financeiro é recusado (D-045)', () => {
    const entrada = { ...bancoTresAnos(), custo_capital_proprio_ke: 0.13 }
    expect(EntradaDdm.safeParse(entrada).error?.issues[0]?.message).toContain('D-045')
  })

  it('base fora de nominal e real é recusada, e não há default', () => {
    expect(EntradaDdm.safeParse({ ...bancoTresAnos(), base_nominal_ou_real: 'real_ipca' }).success).toBe(false)
    const { base_nominal_ou_real: _, ...semBase } = bancoTresAnos()
    expect(EntradaDdm.safeParse(semBase).success).toBe(false)
  })

  it('PL e base de exigência de partida precisam ser positivos, e o erro aponta o campo', () => {
    for (const campo of ['patrimonio_liquido_inicial', 'base_exigencia_inicial']) {
      for (const valor of ['0', '-1']) {
        const r = EntradaDdm.safeParse({ ...bancoTresAnos(), [campo]: valor })
        expect(r.error?.issues[0]?.message, `${campo} ${valor}`).toContain(`${campo}: esperava valor maior que zero`)
        expect(r.error?.issues[0]?.path).toEqual([campo])
      }
    }
  })

  it('PL que não é texto decimal não vira erro de valor positivo, e a engine recusa', () => {
    const entrada = { ...bancoTresAnos(), patrimonio_liquido_inicial: 'cem' }
    const r = EntradaDdm.safeParse(entrada)
    expect(r.success).toBe(true)
    expect(() => calcularDdm(entrada)).toThrow(/patrimonio_liquido_inicial/)
    expect(() => calcularDdm(entrada)).not.toThrow(/esperava valor maior que zero/)
  })

  it('tesouraria igual ou maior que o total é recusada', () => {
    for (const tesouraria of ['1000', '1001']) {
      const entrada = bancoTresAnos()
      entrada['acoes_ex_tesouraria'] = { quantidade_total: '1000', quantidade_tesouraria: tesouraria, composicao_unit: null }
      expect(EntradaDdm.safeParse(entrada).error?.issues[0]?.message).toContain('tesouraria precisa ser menor')
    }
  })

  it('quantidade de ações é inteiro em texto, sem decimal nem separador, nos dois campos', () => {
    for (const total of ['1000.5', '1.000', 1000]) {
      const entrada = bancoTresAnos()
      entrada['acoes_ex_tesouraria'] = { quantidade_total: total, quantidade_tesouraria: '0' }
      expect(EntradaDdm.safeParse(entrada).success, String(total)).toBe(false)
    }
    // reprova sem lançar: o refine do objeto roda com o campo quebrado e não pode
    // passar texto não inteiro para BigInt
    for (const tesouraria of ['1.000', 'a10', '10a']) {
      const entrada = bancoTresAnos()
      entrada['acoes_ex_tesouraria'] = { quantidade_total: '2000', quantidade_tesouraria: tesouraria }
      expect(() => EntradaDdm.safeParse(entrada), tesouraria).not.toThrow()
      expect(EntradaDdm.safeParse(entrada).success, tesouraria).toBe(false)
    }
  })

  it('unit vazia é recusada, e sem composição não há valor por unit', () => {
    const vazia = bancoTresAnos()
    vazia['acoes_ex_tesouraria'] = { quantidade_total: '1000', quantidade_tesouraria: '0', composicao_unit: { acoes_on: 0, acoes_pn: 0 } }
    expect(EntradaDdm.safeParse(vazia).success).toBe(false)
    for (const composicao of [null, undefined]) {
      const sem = bancoTresAnos()
      sem['acoes_ex_tesouraria'] = { quantidade_total: '1000', quantidade_tesouraria: '0', composicao_unit: composicao }
      const r = calcularDdm(sem)
      expect(r.acoes_por_unit).toBeNull()
      expect(r.valor_por_unit).toBeNull()
      igual(r.valor_por_acao, Rate.de(r.valor_do_patrimonio, 'v').divididoPor(Rate.de('1000', 'n'), 'n').paraArmazenamento())
    }
  })

  it('horizonte precisa ser inteiro positivo', () => {
    for (const h of [0, -1, 2.5]) {
      expect(EntradaDdm.safeParse({ ...bancoTresAnos(), horizonte_anos: h }).success, String(h)).toBe(false)
    }
  })

  it('a engine sozinha recusa g maior ou igual a Ke por aritmética, sem regra dura', () => {
    // quem bloqueia com regra dura é o R-104, antes da engine (D-121); aqui a guarda
    // é a do denominador, e o tipo do erro é outro, de propósito
    for (const g of ['0.13', '0.2']) {
      const entrada = { ...bancoTresAnos(), crescimento_perpetuidade: g }
      expect(() => calcularDdm(entrada)).toThrow(RangeError)
      expect(() => calcularDdm(entrada)).not.toThrow(ErroDeRegraDura)
    }
  })

  it('Ke que zera ou inverte o fator de desconto é recusado', () => {
    const entrada = { ...bancoTresAnos(), custo_capital_proprio_ke: '-1', crescimento_perpetuidade: '-2' }
    expect(() => calcularDdm(entrada)).toThrow(/um mais custo_capital_proprio_ke/)
  })
})

describe('RF-502 e D-075, a saída sobrevive a virar snapshot', () => {
  const r = calcularDdm(BANCO_TRES_ANOS)

  it('o resultado passa pelo schema de saída e declara engine, versão, base e Ke', () => {
    expect(ResultadoDdm.safeParse(r).success).toBe(true)
    expect(r.engine).toBe('ddm')
    expect(r.versao_engine).toBe(VERSAO_ENGINE_DDM)
    // literal, e não só a constante contra ela mesma: RF-505 pede versão declarada
    expect(r.versao_engine).toBe('0.3.0')
    expect(r.base_nominal_ou_real).toBe('nominal')
    expect(r.custo_capital_proprio_ke).toBe('0.13')
    expect(r.horizonte_anos).toBe(3)
  })

  it('o schema de saída aceita os dois motivos de payout indefinido', () => {
    for (const roe of ['0', '-0.05']) {
      const entrada = bancoTresAnos()
      entrada['roe_projetado_por_ano'] = [roe, '0.17', '0.12']
      expect(ResultadoDdm.safeParse(calcularDdm(entrada)).success, roe).toBe(true)
    }
  })

  it('a base da entrada chega ao resultado nas duas opções', () => {
    expect(calcularDdm({ ...bancoTresAnos(), base_nominal_ou_real: 'real' }).base_nominal_ou_real).toBe('real')
  })

  it('round trip por JSON devolve estrutura idêntica', () => {
    expect(JSON.parse(JSON.stringify(r))).toEqual(r)
  })

  it('nenhum number fora das contagens declaradas', () => {
    const permitidos = new Set(['ano', 'horizonte_anos', 'acoes_por_unit'])
    const achados: string[] = []
    function varrer(no: unknown, caminho: string): void {
      if (typeof no === 'number') {
        const chave = caminho.split('.').pop() ?? ''
        if (!permitidos.has(chave)) achados.push(caminho)
        return
      }
      if (Array.isArray(no)) no.forEach((item, i) => varrer(item, `${caminho}.${i}`))
      else if (typeof no === 'object' && no !== null) {
        for (const [chave, valor] of Object.entries(no)) varrer(valor, `${caminho}.${chave}`)
      }
    }
    varrer(r, 'r')
    expect(achados).toEqual([])
  })

  it('cada ano se acha pelo número, sem depender da posição', () => {
    expect(r.anos.map((a) => a.ano)).toEqual([1, 2, 3])
    const embaralhado = [...r.anos].reverse()
    expect(embaralhado.find((a) => a.ano === 2)?.lucro).toBe(ano(r, 2).lucro)
  })
})

describe('RNF-003, determinismo', () => {
  it('a mesma entrada devolve o mesmo resultado, e a entrada não é alterada', () => {
    const entrada = bancoTresAnos()
    const copia = structuredClone(entrada)
    expect(calcularDdm(entrada)).toEqual(calcularDdm(entrada))
    expect(entrada).toEqual(copia)
  })
})

describe('D-084, a entrada da engine e o playbook bancos-b3 falam dos mesmos campos', () => {
  // leitura por linha de propósito: o dominio não depende do parser de YAML, e o
  // que importa aqui são os nomes de campo, um por linha "- campo: x"
  const texto = readFileSync(
    join(resolve(import.meta.dirname, '../../../..'), 'conhecimento', 'playbooks', 'bancos-b3.yaml'),
    'utf8',
  )
  const campos = [...texto.matchAll(/^ {2}- campo: (\w+)$/gm)].map((m) => m[1] as string)
  const diagnostico = ['roe_historico_3a', 'indice_basileia_atual', 'npl_90_e_cobertura']
  // D-145: quem consome a exigência são a R-105 e a R-106, no ponto único, e não a engine
  const doPontoUnico = ['exigencia_capital_principal']
  // D-141: o mapa da entrada da ddm no playbook, uma linha "papel: campo" por papel,
  // logo abaixo de "entrada:" em campos_da_engine.ddm
  const linhas = texto.split('\n')
  const inicioDoMapa = linhas.indexOf('campos_da_engine:')
  const inicioDaEntrada = linhas.indexOf('    entrada:', inicioDoMapa)
  const mapa: Record<string, string> = {}
  for (const linha of linhas.slice(inicioDaEntrada + 1)) {
    const par = /^ {6}(\w+): (\w+)$/.exec(linha)
    if (par === null) break
    mapa[par[1] as string] = par[2] as string
  }
  // a porta que bancos usa é a do capital disponível, que é o capital principal (D-145)
  const chavesPeloPlaybook = Object.keys(EntradaDdmComCapitalDisponivel.shape).map((chave) => mapa[chave] ?? chave)

  it('o playbook declara o mapa da entrada, com um campo para cada papel e só eles', () => {
    expect(inicioDoMapa).toBeGreaterThan(-1)
    expect(inicioDaEntrada).toBeGreaterThan(inicioDoMapa)
    expect(Object.keys(mapa).sort()).toEqual(
      [...PAPEIS_DE_ENTRADA_DDM, ...PAPEIS_OPCIONAIS_DE_ENTRADA_DDM].sort(),
    )
    expect(mapa['capital_disponivel_inicial']).toBe('capital_principal_atual')
    expect(mapa['alvo_capital']).toBe('indice_capital_principal_projetado')
  })

  it('toda chave da entrada, pelo mapa, é campo do playbook', () => {
    for (const chave of chavesPeloPlaybook) expect(campos, chave).toContain(chave)
  })

  it('todo campo do playbook é chave da entrada pelo mapa, menos os três de diagnóstico e o do ponto único', () => {
    for (const campo of doPontoUnico) {
      expect(campos, campo).toContain(campo)
      expect(chavesPeloPlaybook, campo).not.toContain(campo)
    }
    const doCalculo = campos.filter((c) => !diagnostico.includes(c) && !doPontoUnico.includes(c))
    expect(doCalculo.sort()).toEqual([...chavesPeloPlaybook].sort())
  })
})

/** O ano na porta com capital disponível, achado pelo número. */
function anoCom(r: ResultadoDdmComCapitalDisponivel, n: number) {
  const achado = r.anos.find((a) => a.ano === n)
  if (achado === undefined) throw new Error(`ano ${n} não está no resultado`)
  return achado
}

/** A mensagem do erro lançado, ou undefined quando nada é lançado. */
function mensagemDe(fn: () => unknown): string | undefined {
  try {
    fn()
  } catch (erro) {
    return `${(erro as Error).name}: ${(erro as Error).message}`
  }
  return undefined
}

describe('D-142, a conta com capital disponível, com a conta da fixture feita de cabeça', () => {
  const r = calcularDdmComCapitalDisponivel(SEGURADORA_SINTETICA)

  it('ano 1: a retenção é medida contra o capital disponível, e não contra o PL', () => {
    const a = anoCom(r, 1)
    igual(a.ajuste_capital_disponivel_aplicado, '100')
    igual(a.pl_inicio, '1000')
    igual(a.base_exigencia_fim, '550')
    igual(a.lucro, '200')
    igual(a.capital_exigido, '825')
    // contra o PL seria 825 − 1000 = −175
    igual(a.retencao, '-75')
    igual(a.dividendo, '275')
    igual(a.payout, '1.375')
    expect(a.aporte_implicito).toBe(false)
    igual(a.pl_fim, '925')
    igual(a.capital_disponivel_fim, '825')
    igual(a.fator_desconto, '0.8')
    igual(a.dividendo_descontado, '220')
  })

  it('ano 2: o capital disponível do início é o do fim do ano 1, e o PL do início é o PL do fim', () => {
    const a = anoCom(r, 2)
    igual(a.ajuste_capital_disponivel_aplicado, '100')
    igual(a.pl_inicio, '925')
    igual(a.base_exigencia_fim, '660')
    igual(a.lucro, '231.25')
    igual(a.capital_exigido, '1056')
    // 1056 − 825; contra o PL seria 1056 − 925 = 131
    igual(a.retencao, '231')
    igual(a.dividendo, '0.25')
    igual(a.pl_fim, '1156')
    igual(a.capital_disponivel_fim, '1056')
    igual(a.dividendo_descontado, '0.16')
  })

  it('em todo ano o capital disponível do fim é o capital exigido, e o PL do fim é ele mais o ajuste', () => {
    const um = Rate.de('1', 'um')
    for (const a of r.anos) {
      igual(a.capital_disponivel_fim, a.capital_exigido)
      igual(
        a.pl_fim,
        Rate.de(a.capital_exigido, 'exigido')
          .multiplicaPor(um)
          .soma(Rate.de(a.ajuste_capital_disponivel_aplicado, 'ajuste'))
          .paraArmazenamento(),
      )
    }
  })

  it('a perpetuidade parte do PL do fim do horizonte, e não do capital disponível', () => {
    const p = r.perpetuidade
    igual(p.pl_base, '1156')
    igual(p.lucro_primeiro_ano, '231.2')
    igual(p.retencao_primeiro_ano, '57.8')
    igual(p.dividendo_primeiro_ano, '173.4')
    igual(p.valor_terminal_no_horizonte, '867')
    igual(p.valor_terminal_descontado, '554.88')
  })

  it('totais', () => {
    igual(r.valor_presente_dividendos, '220.16')
    igual(r.valor_do_patrimonio, '775.04')
    expect(r.acoes_em_circulacao).toBe('1')
    igual(r.valor_por_acao, '775.04')
    expect(r.valor_por_unit).toBeNull()
  })

  it('as duas chaves a mais entram na ordem de leitura, e o resto do ano fica na ordem de sempre', () => {
    const doBanco = Object.keys(ano(calcularDdm(BANCO_TRES_ANOS), 1))
    const esperado = doBanco.flatMap((chave) => {
      if (chave === 'alvo_capital_aplicado') return [chave, 'ajuste_capital_disponivel_aplicado']
      if (chave === 'pl_fim') return [chave, 'capital_disponivel_fim']
      return [chave]
    })
    expect(Object.keys(anoCom(r, 1))).toEqual(esperado)
    expect(esperado).toHaveLength(doBanco.length + 2)
  })

  it('o resultado passa pelo schema de saída da porta, declara a versão e sobrevive a JSON', () => {
    expect(ResultadoDdmComCapitalDisponivel.safeParse(r).success).toBe(true)
    expect(r.versao_engine).toBe('0.3.0')
    expect(JSON.parse(JSON.stringify(r))).toEqual(r)
  })
})

describe('D-142, item 2: o que a engine faz com cada sinal do ajuste', () => {
  it('ajuste negativo, com PLA maior que o PL: mesma fórmula, ajuste negativo no resultado', () => {
    const entrada = seguradoraSintetica()
    entrada['capital_disponivel_inicial'] = '1100'
    const r = calcularDdmComCapitalDisponivel(entrada)
    const a1 = anoCom(r, 1)
    igual(a1.ajuste_capital_disponivel_aplicado, '-100')
    // 825 − 1100
    igual(a1.retencao, '-275')
    igual(a1.dividendo, '475')
    // o PL do fim fica abaixo do capital exigido, pelo tamanho do ajuste
    igual(a1.pl_fim, '725')
    igual(a1.capital_exigido, '825')
    igual(a1.capital_disponivel_fim, '825')
    const a2 = anoCom(r, 2)
    igual(a2.ajuste_capital_disponivel_aplicado, '-100')
    igual(a2.lucro, '181.25')
    igual(a2.retencao, '231')
    igual(a2.dividendo, '-49.75')
    expect(a2.aporte_implicito).toBe(true)
    igual(a2.pl_fim, '956')
    igual(a2.capital_disponivel_fim, '1056')
    igual(r.valor_do_patrimonio, '807.04')
    expect(ResultadoDdmComCapitalDisponivel.safeParse(r).success).toBe(true)
  })

  it('ajuste zero: o resultado é o da conta sem o papel, com as duas chaves a mais', () => {
    const entrada = seguradoraSintetica()
    entrada['capital_disponivel_inicial'] = '1000'
    const com = calcularDdmComCapitalDisponivel(entrada)
    const { capital_disponivel_inicial: _fora, ...semOPapel } = entrada
    const sem = calcularDdm(semOPapel)
    expect(
      com.anos.map(({ ajuste_capital_disponivel_aplicado: _a, capital_disponivel_fim: _c, ...resto }) => resto),
    ).toEqual(sem.anos)
    expect({ ...com, anos: [] }).toEqual({ ...sem, anos: [] })
    for (const a of com.anos) {
      igual(a.ajuste_capital_disponivel_aplicado, '0')
      igual(a.capital_disponivel_fim, a.pl_fim)
    }
    igual(com.valor_do_patrimonio, '791.04')
  })

  it('capital disponível abaixo da exigência do ano 1: não recusa, e o ano 1 sai como aporte (D-121)', () => {
    const entrada = seguradoraSintetica()
    entrada['capital_disponivel_inicial'] = '400'
    const r = calcularDdmComCapitalDisponivel(entrada)
    const a1 = anoCom(r, 1)
    igual(a1.ajuste_capital_disponivel_aplicado, '600')
    igual(a1.retencao, '425')
    igual(a1.dividendo, '-225')
    expect(a1.aporte_implicito).toBe(true)
    igual(a1.capital_disponivel_fim, '825')
    igual(a1.pl_fim, '1425')
    igual(r.valor_do_patrimonio, '695.04')
  })

  it('capital disponível zero ou negativo também não é recusado', () => {
    for (const [capital, retencao] of [
      ['0', '825'],
      ['-50', '875'],
    ] as const) {
      const entrada = seguradoraSintetica()
      entrada['capital_disponivel_inicial'] = capital
      igual(anoCom(calcularDdmComCapitalDisponivel(entrada), 1).retencao, retencao)
    }
  })

  it('PL do fim negativo: recusa, e o erro diz o ano, o PL, o capital exigido e o ajuste', () => {
    const entrada = seguradoraSintetica()
    // ajuste −900; capital exigido do ano 1 é 825; PL do fim seria 825 − 900 = −75
    entrada['capital_disponivel_inicial'] = '1900'
    expect(mensagemDe(() => calcularDdmComCapitalDisponivel(entrada))).toBe(
      'RangeError: ano 1: o PL do fim do ano ficou em -75 e precisa ser maior que zero, porque o ' +
        'lucro do ano seguinte sai dele; capital exigido 825, ajuste entre o PL e o capital ' +
        'disponível -900',
    )
  })

  it('PL do fim igual a zero também é recusado', () => {
    const entrada = seguradoraSintetica()
    entrada['capital_disponivel_inicial'] = '1825'
    expect(mensagemDe(() => calcularDdmComCapitalDisponivel(entrada))).toContain(
      'ano 1: o PL do fim do ano ficou em 0 e precisa ser maior que zero',
    )
  })

  it('a recusa vale para qualquer ano, e não só para o primeiro', () => {
    const entrada = seguradoraSintetica()
    // ajuste −900. Ano 1 com índice 2: exigido 1100, PL do fim 200. Ano 2 com
    // índice 1: exigido 660, PL do fim 660 − 900 = −240
    entrada['capital_disponivel_inicial'] = '1900'
    entrada['alvo_capital'] = ['2', '1']
    expect(mensagemDe(() => calcularDdmComCapitalDisponivel(entrada))).toContain(
      'ano 2: o PL do fim do ano ficou em -240',
    )
  })

  it('a porta sem capital disponível não ganha a recusa: bancos calcula como antes', () => {
    // alvo zero dá PL do fim zero, e a conta de bancos segue, como na 0.2.0
    const entrada = bancoTresAnos()
    entrada['alvo_capital'] = ['0', '0.12', '0.12']
    igual(ano(calcularDdm(entrada), 1).pl_fim, '0')
  })
})

describe('D-142, as duas portas: cada entrada só passa na sua', () => {
  it('a porta de bancos recusa entrada com capital disponível, pela chave', () => {
    const erro = EntradaDdm.safeParse(SEGURADORA_SINTETICA)
    expect(erro.success).toBe(false)
    expect(JSON.stringify(erro.error?.issues)).toContain('capital_disponivel_inicial')
    expect(() => calcularDdm(SEGURADORA_SINTETICA)).toThrow(/capital_disponivel_inicial/)
  })

  it('a porta com capital disponível recusa entrada sem ele, e nenhum valor é assumido (RP-003)', () => {
    const { capital_disponivel_inicial: _fora, ...sem } = seguradoraSintetica()
    const erro = EntradaDdmComCapitalDisponivel.safeParse(sem)
    expect(erro.success).toBe(false)
    expect(erro.error?.issues.map((i) => i.path.join('.'))).toEqual(['capital_disponivel_inicial'])
    expect(() => calcularDdmComCapitalDisponivel(sem)).toThrow(/capital_disponivel_inicial/)
    expect(() => calcularDdmComCapitalDisponivel(BANCO_TRES_ANOS)).toThrow(/capital_disponivel_inicial/)
  })

  it('capital disponível é texto decimal: number e texto que não é decimal são recusados', () => {
    expect(mensagemDe(() => calcularDdmComCapitalDisponivel({ ...seguradoraSintetica(), capital_disponivel_inicial: 900 }))).toContain(
      'capital_disponivel_inicial: esperava texto decimal entre aspas, nunca number (D-045)',
    )
    expect(() =>
      calcularDdmComCapitalDisponivel({ ...seguradoraSintetica(), capital_disponivel_inicial: 'novecentos' }),
    ).toThrow(/capital_disponivel_inicial/)
  })

  it('as conferências da entrada de bancos valem na outra porta: PL, base e tamanho das listas', () => {
    for (const campo of ['patrimonio_liquido_inicial', 'base_exigencia_inicial']) {
      const r = EntradaDdmComCapitalDisponivel.safeParse({ ...seguradoraSintetica(), [campo]: '0' })
      expect(r.error?.issues.map((i) => i.message), campo).toEqual([
        `${campo}: esperava valor maior que zero, recebi "0"`,
      ])
    }
    const curta = EntradaDdmComCapitalDisponivel.safeParse({ ...seguradoraSintetica(), alvo_capital: ['1.5'] })
    expect(curta.error?.issues.map((i) => i.path.join('.'))).toEqual(['alvo_capital'])
  })

  it('o schema de saída de cada porta recusa o resultado da outra', () => {
    const com = calcularDdmComCapitalDisponivel(SEGURADORA_SINTETICA)
    const sem = calcularDdm(BANCO_TRES_ANOS)
    expect(ResultadoDdm.safeParse(com).success).toBe(false)
    expect(ResultadoDdmComCapitalDisponivel.safeParse(sem).success).toBe(false)
    expect(Object.keys(ano(sem, 1))).not.toContain('capital_disponivel_fim')
    expect(Object.keys(ano(sem, 1))).not.toContain('ajuste_capital_disponivel_aplicado')
  })

  it('a mesma entrada devolve o mesmo resultado, e a entrada não é alterada (RNF-003)', () => {
    const entrada = seguradoraSintetica()
    const copia = structuredClone(entrada)
    expect(calcularDdmComCapitalDisponivel(entrada)).toEqual(calcularDdmComCapitalDisponivel(entrada))
    expect(entrada).toEqual(copia)
  })
})

describe('D-142, item 3: os esquemas com os nomes do playbook e o grupo opcional', () => {
  const NOMES_DE_ENTRADA = {
    base_exigencia_inicial: 'cmr_atual',
    crescimento_base_exigencia: 'crescimento_cmr',
    alvo_capital: 'indice_solvencia_projetado',
    capital_disponivel_inicial: 'pla_atual',
  }
  const NOMES_DE_RESULTADO = {
    base_exigencia_fim: 'cmr_fim',
    crescimento_base_exigencia_aplicado: 'crescimento_cmr_aplicado',
    alvo_capital_aplicado: 'indice_solvencia_aplicado',
    ajuste_capital_disponivel_aplicado: 'ajuste_pla_aplicado',
    capital_disponivel_fim: 'pla_fim',
  }
  const { capital_disponivel_inicial: _pla, ...SEM_O_OPCIONAL } = NOMES_DE_ENTRADA

  it('as listas do grupo opcional são estas, e não se misturam com as obrigatórias', () => {
    expect([...PAPEIS_OPCIONAIS_DE_ENTRADA_DDM]).toEqual(['capital_disponivel_inicial'])
    expect([...PAPEIS_OPCIONAIS_DE_RESULTADO_DDM]).toEqual([
      'ajuste_capital_disponivel_aplicado',
      'capital_disponivel_fim',
    ])
    expect(PAPEIS_DE_ENTRADA_DDM).not.toContain('capital_disponivel_inicial')
  })

  it('com o nome do papel opcional, a entrada exige o campo com o nome do playbook', () => {
    const esquema = esquemaDeEntradaDdm(NOMES_DE_ENTRADA)
    const entrada = {
      patrimonio_liquido_inicial: '1000',
      pla_atual: '900',
      cmr_atual: '500',
      acoes_ex_tesouraria: { quantidade_total: '1', quantidade_tesouraria: '0', composicao_unit: null },
      base_nominal_ou_real: 'nominal',
      horizonte_anos: 2,
      roe_projetado_por_ano: ['0.20', '0.25'],
      crescimento_cmr: ['0.10', '0.20'],
      indice_solvencia_projetado: ['1.5', '1.6'],
      custo_capital_proprio_ke: '0.25',
      crescimento_perpetuidade: '0.05',
      roe_sustentavel_projetado: '0.20',
    }
    expect(esquema.safeParse(entrada).success).toBe(true)
    const { pla_atual: _fora, ...semPla } = entrada
    expect(esquema.safeParse(semPla).error?.issues.map((i) => i.path.join('.'))).toEqual(['pla_atual'])
    expect(esquema.safeParse({ ...entrada, pla_atual: 900 }).error?.issues.map((i) => i.message)).toEqual([
      'pla_atual: esperava texto decimal entre aspas, nunca number (D-045)',
    ])
    // a chave com o nome do papel não é aceita no lugar da do playbook
    expect(esquema.safeParse({ ...semPla, capital_disponivel_inicial: '900' }).success).toBe(false)
    expect(Object.keys(esquema.shape).slice(0, 3)).toEqual(['patrimonio_liquido_inicial', 'pla_atual', 'cmr_atual'])
  })

  it('sem o nome do papel opcional, a entrada é a de bancos e recusa o campo', () => {
    const esquema = esquemaDeEntradaDdm(SEM_O_OPCIONAL)
    expect(Object.keys(esquema.shape)).not.toContain('pla_atual')
    expect(Object.keys(esquema.shape)).not.toContain('capital_disponivel_inicial')
    expect(Object.keys(esquemaDeEntradaDdm({}).shape)).toEqual(Object.keys(EntradaDdm.shape))
  })

  it('nome do papel opcional igual ao de outro campo é recusado (D-141)', () => {
    expect(() =>
      esquemaDeEntradaDdm({ ...NOMES_DE_ENTRADA, capital_disponivel_inicial: 'cmr_atual' }),
    ).toThrow(ErroDeNomesDaDdm)
    expect(() =>
      esquemaDeEntradaDdm({ ...NOMES_DE_ENTRADA, capital_disponivel_inicial: 'patrimonio_liquido_inicial' }),
    ).toThrow(/patrimonio_liquido_inicial seria dado a dois campos/)
  })

  it('as chaves do ano saem com os cinco nomes do playbook, na ordem da engine', () => {
    const chaves = chavesDoAnoDdm(NOMES_DE_RESULTADO)
    expect(chaves.map(([campo]) => campo)).toEqual(
      Object.keys(anoCom(calcularDdmComCapitalDisponivel(SEGURADORA_SINTETICA), 1)),
    )
    expect(Object.fromEntries(chaves.filter(([campo, chave]) => campo !== chave))).toEqual(NOMES_DE_RESULTADO)
  })

  it('o schema de saída com os nomes do playbook aceita o resultado renomeado, e só ele', () => {
    const r = calcularDdmComCapitalDisponivel(SEGURADORA_SINTETICA)
    const chaves = chavesDoAnoDdm(NOMES_DE_RESULTADO)
    const renomeado = {
      ...r,
      anos: r.anos.map((a) =>
        Object.fromEntries(chaves.map(([campo, chave]) => [chave, (a as Record<string, unknown>)[campo]])),
      ),
    }
    const esquema = esquemaDeResultadoDdm(NOMES_DE_RESULTADO)
    expect(esquema.safeParse(renomeado).success).toBe(true)
    expect(esquema.safeParse(r).success).toBe(false)
    expect(renomeado.anos[0]).toMatchObject({ pla_fim: '825', ajuste_pla_aplicado: '100', cmr_fim: '550' })
  })

  it('sem os dois nomes opcionais de resultado, o ano é o de bancos', () => {
    const { ajuste_capital_disponivel_aplicado: _a, capital_disponivel_fim: _c, ...semOsDois } = NOMES_DE_RESULTADO
    expect(chavesDoAnoDdm(semOsDois).map(([campo]) => campo)).toEqual(
      Object.keys(ano(calcularDdm(BANCO_TRES_ANOS), 1)),
    )
    expect(esquemaDeResultadoDdm(semOsDois).safeParse(calcularDdmComCapitalDisponivel(SEGURADORA_SINTETICA)).success).toBe(
      false,
    )
  })

  it('um só dos dois nomes opcionais de resultado é recusado: o grupo entra inteiro', () => {
    for (const papel of PAPEIS_OPCIONAIS_DE_RESULTADO_DDM) {
      const { [papel]: _fora, ...pelaMetade } = NOMES_DE_RESULTADO
      const outro = PAPEIS_OPCIONAIS_DE_RESULTADO_DDM.find((p) => p !== papel)
      const esperado =
        'ErroDeNomesDaDdm: D-142: o grupo do capital disponível entra inteiro ou não entra, e o ' +
        `resultado veio só com ${outro}`
      expect(mensagemDe(() => chavesDoAnoDdm(pelaMetade)), papel).toBe(esperado)
      expect(mensagemDe(() => esquemaDeResultadoDdm(pelaMetade)), papel).toBe(esperado)
    }
  })

  it('nome de resultado opcional igual a outra chave do ano é recusado (D-141)', () => {
    expect(() => chavesDoAnoDdm({ ...NOMES_DE_RESULTADO, capital_disponivel_fim: 'pl_fim' })).toThrow(
      /pl_fim seria dado a duas chaves/,
    )
  })

  it('a conversão dos decimais sai com o rótulo do playbook, inclusive no capital disponível', () => {
    expect(() =>
      conferirConversaoDaEntradaDdmComCapitalDisponivel(
        { ...seguradoraSintetica(), capital_disponivel_inicial: 'novecentos' },
        NOMES_DE_ENTRADA,
      ),
    ).toThrow(/pla_atual/)
    expect(() =>
      conferirConversaoDaEntradaDdmComCapitalDisponivel(
        { ...seguradoraSintetica(), alvo_capital: ['1.5', 'x'] },
        NOMES_DE_ENTRADA,
      ),
    ).toThrow(/indice_solvencia_projetado\[1\]/)
    expect(() => conferirConversaoDaEntradaDdmComCapitalDisponivel(BANCO_TRES_ANOS, NOMES_DE_ENTRADA)).toThrow(
      /capital_disponivel_inicial/,
    )
    expect(
      mensagemDe(() => conferirConversaoDaEntradaDdmComCapitalDisponivel(SEGURADORA_SINTETICA, NOMES_DE_ENTRADA)),
    ).toBeUndefined()
  })
})

describe('D-140, item 6: as duas investidas de teste, com os fatos do documento e premissas de teste', () => {
  /**
   * Conferência da transcrição contra a própria tabela da companhia: a suficiência
   * de capital e o índice de solvência estão publicados ao lado do PLA e do CMR. Um
   * dígito trocado em PLA ou em CMR quebra um dos dois.
   */
  function confereATabela(f: FatosDaInvestida): void {
    const pla = Rate.de(f.pla.valor, 'pla')
    const cmr = Rate.de(f.cmr.valor, 'cmr')
    igual(pla.subtrai(cmr).paraArmazenamento(), f.suficiencia_de_capital_publicada)
    const emPercentual = pla.divididoPor(cmr, 'cmr').multiplicaPor(Rate.de('100', 'cem'))
    expect(emPercentual.paraTexto(1, 'meio-para-cima'), f.companhia).toBe(f.indice_de_solvencia_publicado_em_percentual)
  }

  it('Brasilprev: PLA menos CMR e PLA sobre CMR batem com a Tabela 34', () => {
    confereATabela(BRASILPREV_30_09_2026)
  })

  it('Brasilseg Companhia de Seguros: PLA menos CMR e PLA sobre CMR batem com a Tabela 21', () => {
    confereATabela(BRASILSEG_30_09_2026)
  })

  it('as premissas são as mesmas para as duas, porque são de teste e não da companhia', () => {
    const a = entradaDaInvestida(BRASILPREV_30_09_2026)
    const b = entradaDaInvestida(BRASILSEG_30_09_2026)
    for (const campo of Object.keys(PREMISSAS_DE_TESTE)) expect(a[campo], campo).toEqual(b[campo])
    expect(a['acoes_ex_tesouraria']).toEqual({ quantidade_total: '1', quantidade_tesouraria: '0', composicao_unit: null })
  })

  it('Brasilprev, previdência: ajuste de 478.898, ano a ano e valor do patrimônio', () => {
    const r = calcularDdmComCapitalDisponivel(entradaDaInvestida(BRASILPREV_30_09_2026))
    for (const a of r.anos) igual(a.ajuste_capital_disponivel_aplicado, '478898')
    const a1 = anoCom(r, 1)
    igual(a1.pl_inicio, '5899531')
    igual(a1.base_exigencia_fim, '2954138.88')
    igual(a1.lucro, '1238901.51')
    igual(a1.capital_exigido, '4135794.432')
    // o capital disponível da data-base está acima do exigido com o índice de teste
    igual(a1.retencao, '-1284838.568')
    igual(a1.dividendo, '2523740.078')
    igual(a1.pl_fim, '4614692.432')
    igual(a1.capital_disponivel_fim, '4135794.432')
    const a2 = anoCom(r, 2)
    igual(a2.base_exigencia_fim, '3160928.6016')
    igual(a2.lucro, '876791.56208')
    igual(a2.capital_exigido, '4109207.18208')
    igual(a2.retencao, '-26587.24992')
    igual(a2.dividendo, '903378.812')
    igual(a2.capital_disponivel_fim, '4109207.18208')
    const a3 = anoCom(r, 3)
    igual(a3.base_exigencia_fim, '3318975.03168')
    igual(a3.lucro, '779977.8809536')
    igual(a3.capital_exigido, '4978462.54752')
    igual(a3.retencao, '869255.36544')
    igual(a3.dividendo, '-89277.4844864')
    expect(a3.aporte_implicito).toBe(true)
    igual(a3.pl_fim, '5457360.54752')
    igual(a3.capital_disponivel_fim, '4978462.54752')
    igual(r.perpetuidade.pl_base, '5457360.54752')
    igual(r.perpetuidade.dividendo_primeiro_ano, '654883.2657024')
    igual(r.perpetuidade.valor_terminal_no_horizonte, '6548832.657024')
    igual(r.valor_presente_dividendos, '2848667.988640499370926546899720831')
    igual(r.valor_do_patrimonio, '7268943.496505267477712440535009422')
  })

  it('Brasilseg Companhia de Seguros, seguro: ajuste de 252.663, ano a ano e valor do patrimônio', () => {
    const r = calcularDdmComCapitalDisponivel(entradaDaInvestida(BRASILSEG_30_09_2026))
    for (const a of r.anos) igual(a.ajuste_capital_disponivel_aplicado, '252663')
    const a1 = anoCom(r, 1)
    igual(a1.pl_inicio, '2327449')
    igual(a1.base_exigencia_fim, '1747943.99')
    igual(a1.lucro, '488764.29')
    igual(a1.capital_exigido, '2447121.586')
    // o capital disponível da data-base está abaixo do exigido com o índice de teste
    igual(a1.retencao, '372335.586')
    igual(a1.dividendo, '116428.704')
    igual(a1.payout, '0.2382103324283367755856304477563203')
    igual(a1.pl_fim, '2699784.586')
    igual(a1.capital_disponivel_fim, '2447121.586')
    const a2 = anoCom(r, 2)
    igual(a2.lucro, '512959.07134')
    igual(a2.capital_exigido, '2431390.09009')
    igual(a2.retencao, '-15731.49591')
    igual(a2.dividendo, '528690.56725')
    const a3 = anoCom(r, 3)
    igual(a3.capital_exigido, '2945722.6091475')
    igual(a3.retencao, '514332.5190575')
    igual(a3.dividendo, '-58043.4937422')
    igual(a3.pl_fim, '3198385.6091475')
    igual(a3.capital_disponivel_fim, '2945722.6091475')
    igual(r.perpetuidade.dividendo_primeiro_ano, '383806.2730977')
    igual(r.valor_presente_dividendos, '469762.9612358458473052437187150703')
    igual(r.valor_do_patrimonio, '3060345.982041842834232395392914419')
  })
})

/**
 * Revisão do PR 41. As listas de papéis são `as const`, que só vale no TypeScript.
 * Em runtime quem importava uma lista conseguia editá-la, e o schema e a tradução do
 * comando decidem a forma do ano pelo que está nela: com a lista opcional de
 * resultado vazia, o mapa de seguradoras passava a sair com o ano de bancos, sem as
 * duas chaves do capital disponível. As duas listas de papéis obrigatórios, que são
 * da D-141 e já estavam na main, tinham o mesmo defeito: a tradução do comando monta
 * por elas a troca de nome do playbook para papel da engine.
 */
describe('as listas de papéis da ddm não são editáveis em runtime', () => {
  const EDICOES: [string, (lista: string[]) => void][] = [
    ['acrescentar um papel', (lista) => void lista.push('x')],
    ['tirar um papel', (lista) => void lista.pop()],
    ['trocar um papel', (lista) => void (lista[0] = 'x')],
    ['esvaziar a lista', (lista) => void (lista.length = 0)],
  ]
  const NOMES_DO_GRUPO = {
    ajuste_capital_disponivel_aplicado: 'ajuste_pla_aplicado',
    capital_disponivel_fim: 'pla_fim',
  }

  it.each([
    [
      'PAPEIS_DE_ENTRADA_DDM',
      PAPEIS_DE_ENTRADA_DDM,
      ['base_exigencia_inicial', 'crescimento_base_exigencia', 'alvo_capital'],
    ],
    [
      'PAPEIS_DE_RESULTADO_DDM',
      PAPEIS_DE_RESULTADO_DDM,
      ['base_exigencia_fim', 'crescimento_base_exigencia_aplicado', 'alvo_capital_aplicado'],
    ],
    ['PAPEIS_OPCIONAIS_DE_ENTRADA_DDM', PAPEIS_OPCIONAIS_DE_ENTRADA_DDM, ['capital_disponivel_inicial']],
    [
      'PAPEIS_OPCIONAIS_DE_RESULTADO_DDM',
      PAPEIS_OPCIONAIS_DE_RESULTADO_DDM,
      ['ajuste_capital_disponivel_aplicado', 'capital_disponivel_fim'],
    ],
  ])('%s: nenhuma edição passa, e a lista fica como era', (_nome, lista, esperado) => {
    const editavel = lista as unknown as string[]
    const original = [...editavel]
    try {
      for (const [edicao, editar] of EDICOES) {
        expect(() => editar(editavel), edicao).toThrow(TypeError)
        expect([...lista], edicao).toEqual(esperado)
      }
      expect(Object.isFrozen(lista)).toBe(true)
      // o que a edição mudava: o ano com o grupo continua saindo com as duas chaves dele
      const chaves = chavesDoAnoDdm(NOMES_DO_GRUPO).map(([, nome]) => nome)
      expect(chaves).toContain('ajuste_pla_aplicado')
      expect(chaves).toContain('pla_fim')
    } finally {
      // contra o código sem o congelamento a edição passa: desfaz, para não contaminar os outros testes
      if (!Object.isFrozen(lista)) editavel.splice(0, editavel.length, ...original)
    }
  })
})
