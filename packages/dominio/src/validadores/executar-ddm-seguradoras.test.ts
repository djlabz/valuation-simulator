import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Money } from '@valuation/shared'
import { describe, expect, it } from 'vitest'
import {
  PAPEIS_DE_ENTRADA_DDM,
  PAPEIS_DE_RESULTADO_DDM,
  PAPEIS_OPCIONAIS_DE_ENTRADA_DDM,
  PAPEIS_OPCIONAIS_DE_RESULTADO_DDM,
  calcularDdmComCapitalDisponivel,
  chavesDoAnoDdm,
  esquemaDeResultadoDdm,
} from '../engines/ddm'
import { BANCO_TRES_ANOS, BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL } from '../engines/ddm.fixtures'
import {
  ARREDONDAMENTO_NO_ANO_5,
  ARREDONDAMENTO_NO_ANO_17,
  BRASILPREV_30_09_2026,
  BRASILSEG_30_09_2026,
  COBERTURA_NA_DATA_BASE,
  SEGURADORA_SINTETICA,
  casosComIndice1,
  entradaDaInvestida,
  seguradoraSintetica,
} from '../engines/ddm-seguradoras.fixtures'
import { ErroDeRegraDura } from '../erros'
import { executarDdm } from './executar-ddm'
import {
  EntradaDdmSeguradoras,
  LIMITES_DECLARADOS_DE_SEGURADORAS,
  ResultadoDdmSeguradoras,
  executarDdmSeguradoras,
} from './executar-ddm-seguradoras'

function regraDe(fn: () => unknown): string | undefined {
  try {
    fn()
  } catch (erro) {
    return erro instanceof ErroDeRegraDura ? erro.regra : `outro: ${(erro as Error).name}`
  }
  return undefined
}

function erroDe(fn: () => unknown): Error | undefined {
  try {
    fn()
  } catch (erro) {
    return erro as Error
  }
  return undefined
}

const comCobertura = (entrada: Record<string, unknown>, cobertura: unknown = 'suficiente') => ({
  ...entrada,
  cobertura_provisoes_tecnicas: cobertura,
})
const SINTETICA = comCobertura(SEGURADORA_SINTETICA)

describe('D-142, executarDdmSeguradoras roda os validadores de entrada, a engine e as guardas', () => {
  it('com tudo válido devolve o resultado da engine com capital disponível e os limites', () => {
    const saida = executarDdmSeguradoras(SINTETICA)
    expect(saida.resultado).toEqual(calcularDdmComCapitalDisponivel(SEGURADORA_SINTETICA))
    expect(Object.keys(saida)).toEqual(['resultado', 'limites_declarados'])
    expect(ResultadoDdmSeguradoras.safeParse(saida).success).toBe(true)
  })

  it('a cobertura das provisões não entra na engine nem sai no resultado dela', () => {
    expect(JSON.stringify(executarDdmSeguradoras(SINTETICA).resultado)).not.toContain('cobertura')
  })

  it('as duas investidas de teste passam por todas as regras, com a cobertura da nota b.1', () => {
    for (const fatos of [BRASILPREV_30_09_2026, BRASILSEG_30_09_2026]) {
      const entrada = comCobertura(entradaDaInvestida(fatos), COBERTURA_NA_DATA_BASE.valor)
      const saida = executarDdmSeguradoras(entrada)
      const brl = (t: string) => Money.de(t, 'BRL', 'teste')
      for (const a of saida.resultado.anos) {
        expect(
          brl(a.capital_disponivel_fim).menorQue(brl(a.base_exigencia_fim)),
          `${fatos.companhia}, ano ${a.ano}`,
        ).toBe(false)
      }
      expect(saida.limites_declarados).toHaveLength(3)
    }
  })

  // Revisão do PR 41: com a conta do ano arredondando na 34ª casa, o R-303 refazia
  // o PLA do fim em ordem diferente da engine e recusava o resultado certo dela
  it.each([
    { caso: 'ano 5', entrada: ARREDONDAMENTO_NO_ANO_5, anos: 5 },
    { caso: 'ano 17', entrada: ARREDONDAMENTO_NO_ANO_17, anos: 17 },
  ])('o resultado que arredonda no $caso passa pelas guardas, sem mudança', (c) => {
    const saida = executarDdmSeguradoras(comCobertura(c.entrada))
    expect(saida.resultado).toEqual(calcularDdmComCapitalDisponivel(c.entrada))
    expect(saida.resultado.anos).toHaveLength(c.anos)
  })

  // Revisão do PR 41: índice 1 é entrada válida pela R-301, e o arredondamento da conta
  // deixa o PLA do fim abaixo do CMR do fim na última casa em parte dos anos
  it('índice de solvência 1 em todo ano passa pelo ponto único nos 30 casos da grade', () => {
    const brl = (t: string) => Money.de(t, 'BRL', 'teste')
    let abaixo = 0
    for (const caso of casosComIndice1()) {
      const saida = executarDdmSeguradoras(comCobertura(caso.entrada))
      expect(saida.resultado, caso.nome).toEqual(calcularDdmComCapitalDisponivel(caso.entrada))
      abaixo += saida.resultado.anos.filter((a) =>
        brl(a.capital_disponivel_fim).menorQue(brl(a.base_exigencia_fim)),
      ).length
    }
    expect(abaixo).toBe(37)
  })
})

describe('RF-509, os limites declarados saem junto do resultado, com texto fixo', () => {
  it('são três, com estes ids, nesta ordem', () => {
    expect(executarDdmSeguradoras(SINTETICA).limites_declarados.map((l) => l.id)).toEqual([
      'cobertura_depois_do_dividendo',
      'medida_preventiva_da_susep',
      'perpetuidade_sem_cmr',
    ])
  })

  it('o texto de cada um diz o que não foi conferido ou não é modelado, e cita a norma', () => {
    const [cobertura, medida, perpetuidade] = executarDdmSeguradoras(SINTETICA).limites_declarados
    expect(cobertura?.texto).toBe(
      'A cobertura das provisões técnicas depois do dividendo, nos anos do horizonte, não foi ' +
        'conferida. Ela depende dos ativos garantidores e das provisões técnicas de cada ano, que ' +
        'o cálculo não projeta (Resolução CNSP 432/2021, art. 75).',
    )
    expect(medida?.texto).toBe(
      'A Susep pode exigir capital acima do capital mínimo requerido e limitar dividendo por ' +
        'medida preventiva (Resolução CNSP 444/2022, art. 5º). É decisão caso a caso, e o cálculo ' +
        'não a modela.',
    )
    expect(perpetuidade?.texto).toBe(
      'Depois do horizonte não há capital mínimo requerido projetado. A condição de patrimônio ' +
        'líquido ajustado de pelo menos o capital mínimo requerido foi conferida em cada ano do ' +
        'horizonte e não foi conferida na perpetuidade.',
    )
  })

  it('não dependem da entrada, e mexer no que foi devolvido não muda a lista fixa', () => {
    const a = executarDdmSeguradoras(SINTETICA)
    const b = executarDdmSeguradoras(comCobertura(entradaDaInvestida(BRASILPREV_30_09_2026)))
    expect(a.limites_declarados).toEqual(b.limites_declarados)
    a.limites_declarados[0]!.texto = 'adulterado'
    a.limites_declarados.pop()
    expect(executarDdmSeguradoras(SINTETICA).limites_declarados).toEqual(b.limites_declarados)
    expect(LIMITES_DECLARADOS_DE_SEGURADORAS).toEqual(b.limites_declarados)
  })

  // Revisão do PR 41: a lista exportada é a mesma que o ponto único copia para todo
  // resultado. Quem a importasse e trocasse o texto de um registro mudava o limite de
  // todo cálculo seguinte do processo, com as seis regras passando
  it('a lista exportada e cada registro dela são congelados', () => {
    expect(Object.isFrozen(LIMITES_DECLARADOS_DE_SEGURADORAS)).toBe(true)
    expect(LIMITES_DECLARADOS_DE_SEGURADORAS).toHaveLength(3)
    for (const limite of LIMITES_DECLARADOS_DE_SEGURADORAS) {
      expect(Object.isFrozen(limite), limite.id).toBe(true)
    }
  })

  it.each([
    ['trocar o texto', (l: { id: string; texto: string }) => void (l.texto = 'adulterado')],
    ['trocar o id', (l: { id: string; texto: string }) => void (l.id = 'adulterado')],
    ['apagar o texto', (l: { id: string; texto?: string }) => void delete l.texto],
  ])('%s de um registro exportado lança, e o resultado seguinte sai com os três limites inteiros', (_nome, editar) => {
    const antes = structuredClone(executarDdmSeguradoras(SINTETICA).limites_declarados)
    const registro = LIMITES_DECLARADOS_DE_SEGURADORAS[0] as { id: string; texto: string }
    const original = { ...registro }
    try {
      expect(() => editar(registro)).toThrow(TypeError)
      expect(executarDdmSeguradoras(SINTETICA).limites_declarados).toEqual(antes)
    } finally {
      // contra o código sem o congelamento a edição passa: desfaz, para não contaminar os outros testes
      if (!Object.isFrozen(registro)) Object.assign(registro, original)
    }
  })

  it.each([
    ['acrescentar um limite', (lista: { id: string; texto: string }[]) => void lista.push({ id: 'x', texto: 'x' })],
    ['tirar um limite', (lista: { id: string; texto: string }[]) => void lista.pop()],
    ['trocar um registro', (lista: { id: string; texto: string }[]) => void (lista[1] = { id: 'x', texto: 'x' })],
  ])('%s na lista exportada lança, e o resultado seguinte sai com os três limites inteiros', (_nome, editar) => {
    const antes = structuredClone(executarDdmSeguradoras(SINTETICA).limites_declarados)
    const lista = LIMITES_DECLARADOS_DE_SEGURADORAS as { id: string; texto: string }[]
    const original = [...lista]
    try {
      expect(() => editar(lista)).toThrow(TypeError)
      expect(executarDdmSeguradoras(SINTETICA).limites_declarados).toEqual(antes)
    } finally {
      if (!Object.isFrozen(lista)) lista.splice(0, lista.length, ...original)
    }
  })

  it('o resultado continua levando cópias: são objetos de quem chamou, e não os registros congelados', () => {
    const saida = executarDdmSeguradoras(SINTETICA)
    expect(Object.isFrozen(saida.limites_declarados)).toBe(false)
    saida.limites_declarados.forEach((limite, i) => {
      expect(limite).not.toBe(LIMITES_DECLARADOS_DE_SEGURADORAS[i])
      expect(limite).toEqual(LIMITES_DECLARADOS_DE_SEGURADORAS[i])
      expect(Object.isFrozen(limite)).toBe(false)
    })
  })
})

/**
 * Revisão do PR 41. A conversão dos decimais rodava antes das regras de entrada. Ela
 * também calcula um mais Ke e exige que seja positivo, então com Ke "-1" a entrada
 * saía com RangeError da conversão, e não com a recusa da R-304, que é a que diz a
 * regra, os valores e o motivo (RF-507). É o defeito que a R-104 teve em bancos. A
 * ordem aqui é schema, regras de entrada, conversão, engine, guardas; a do executarDdm
 * difere na R-105, que roda depois da conversão (D-145).
 */
describe('RF-507, as regras de entrada de seguradoras vêm antes da conversão dos decimais', () => {
  it('Ke "-1" sai com o erro estruturado da R-304, com id, valores e motivo', () => {
    const erro = erroDe(() => executarDdmSeguradoras({ ...SINTETICA, custo_capital_proprio_ke: '-1' }))
    expect(erro).toBeInstanceOf(ErroDeRegraDura)
    const e = erro as ErroDeRegraDura
    expect(e.regra).toBe('R-304')
    expect(e.message).toBe(
      'R-304: Crescimento da perpetuidade precisa ser menor que o custo de capital próprio: ' +
        'crescimento 0.05, custo de capital próprio -1',
    )
    expect(e.motivo).toBe(
      'o valor terminal é o dividendo do primeiro ano da perpetuidade dividido por Ke menos g; ' +
        'com g igual a Ke o denominador é zero, e com g maior o valor terminal troca de sinal',
    )
  })

  it.each([
    ['índice 0.9, que é a R-301', { alvo_capital: ['0.9', '1.6'] }, 'R-301'],
    ['cobertura insuficiente, que é a R-302', { cobertura_provisoes_tecnicas: 'insuficiente' }, 'R-302'],
    ['crescimento da perpetuidade igual ao Ke, que é a R-304', { crescimento_perpetuidade: '0.25' }, 'R-304'],
  ])('com %s, um valor que a conversão recusaria não esconde a regra', (_nome, mudanca, regra) => {
    // três valores que só a conversão recusa: PLA que não é decimal, que nenhuma regra
    // de entrada lê; e Ke "-1", que zera um mais Ke, nos dois casos em que a R-304 não
    // é a regra esperada
    expect(regraDe(() => executarDdmSeguradoras({ ...SINTETICA, ...mudanca, capital_disponivel_inicial: 'x' }))).toBe(
      regra,
    )
    if (regra === 'R-304') return
    expect(regraDe(() => executarDdmSeguradoras({ ...SINTETICA, ...mudanca, custo_capital_proprio_ke: '-1' }))).toBe(
      regra,
    )
  })

  it('sem regra violada, o valor que a conversão recusa continua recusado, com o erro de valor', () => {
    // Ke "-1" com crescimento "-2": o crescimento é menor que o Ke, a R-304 passa, e um
    // mais Ke igual a zero é recusado. A engine recusa com o mesmo texto, então este
    // teste não diz se foi a conversão: quem diz é o teste do rótulo do playbook, abaixo
    const erro = erroDe(() =>
      executarDdmSeguradoras({ ...SINTETICA, custo_capital_proprio_ke: '-1', crescimento_perpetuidade: '-2' }),
    )
    expect(erro).toBeInstanceOf(RangeError)
    expect(erro?.message).toBe('campo "um mais custo_capital_proprio_ke": esperava taxa maior que zero, recebeu 0')
  })
})

describe('D-140 item 5, as regras de entrada de seguradoras param antes da engine', () => {
  it('índice de solvência abaixo de 1 em qualquer ano para no R-301', () => {
    expect(regraDe(() => executarDdmSeguradoras({ ...SINTETICA, alvo_capital: ['0.9', '1.6'] }))).toBe('R-301')
    expect(regraDe(() => executarDdmSeguradoras({ ...SINTETICA, alvo_capital: ['1.5', '0.9'] }))).toBe('R-301')
  })

  it('cobertura insuficiente para no R-302', () => {
    expect(regraDe(() => executarDdmSeguradoras(comCobertura(seguradoraSintetica(), 'insuficiente')))).toBe(
      'R-302',
    )
  })

  it('g igual ou maior que Ke para no R-304, com a mensagem do R-104 e o id de seguradoras', () => {
    for (const g of ['0.25', '0.3']) {
      expect(regraDe(() => executarDdmSeguradoras({ ...SINTETICA, crescimento_perpetuidade: g })), g).toBe(
        'R-304',
      )
    }
    expect(() => executarDdmSeguradoras({ ...SINTETICA, crescimento_perpetuidade: '0.25' })).toThrow(
      'R-304: Crescimento da perpetuidade precisa ser menor que o custo de capital próprio: ' +
        'crescimento 0.25, custo de capital próprio 0.25',
    )
  })

  it('com as três falhando, a primeira a parar é o R-301, depois o R-302, depois o R-304', () => {
    const tudo = {
      ...comCobertura(seguradoraSintetica(), 'insuficiente'),
      alvo_capital: ['0.9', '1.6'],
      crescimento_perpetuidade: '0.3',
    }
    expect(regraDe(() => executarDdmSeguradoras(tudo))).toBe('R-301')
    expect(regraDe(() => executarDdmSeguradoras({ ...tudo, alvo_capital: ['1.5', '1.6'] }))).toBe('R-302')
    expect(
      regraDe(() =>
        executarDdmSeguradoras({ ...tudo, alvo_capital: ['1.5', '1.6'], cobertura_provisoes_tecnicas: 'suficiente' }),
      ),
    ).toBe('R-304')
  })
})

describe('RF-508, a forma da entrada amarra cada ponto único ao seu caminho', () => {
  it('sem a cobertura das provisões a entrada não passa, e nenhum valor é assumido (RP-003)', () => {
    const r = EntradaDdmSeguradoras.safeParse(SEGURADORA_SINTETICA)
    expect(r.error?.issues.map((i) => i.path.join('.'))).toEqual(['cobertura_provisoes_tecnicas'])
    expect(regraDe(() => executarDdmSeguradoras(SEGURADORA_SINTETICA))).toBe('outro: ZodError')
  })

  it('cobertura que não é um dos dois valores é erro de estrutura, e não regra dura', () => {
    for (const valor of [null, true, 'sim', '']) {
      expect(regraDe(() => executarDdmSeguradoras(comCobertura(seguradoraSintetica(), valor))), String(valor)).toBe(
        'outro: ZodError',
      )
    }
  })

  it('sem capital disponível a entrada não passa no ponto único de seguradoras', () => {
    const { capital_disponivel_inicial: _fora, ...sem } = SINTETICA as Record<string, unknown>
    expect(EntradaDdmSeguradoras.safeParse(sem).error?.issues.map((i) => i.path.join('.'))).toEqual([
      'capital_disponivel_inicial',
    ])
    expect(regraDe(() => executarDdmSeguradoras(sem))).toBe('outro: ZodError')
    expect(regraDe(() => executarDdmSeguradoras(comCobertura({ ...BANCO_TRES_ANOS })))).toBe('outro: ZodError')
    // a entrada de bancos tem capital disponível desde a D-145, e o que a barra é a exigência
    const deBancos = comCobertura({ ...BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL })
    expect(EntradaDdmSeguradoras.safeParse(deBancos).success).toBe(false)
    expect(() => executarDdmSeguradoras(deBancos)).toThrow(/exigencia_capital_principal/)
  })

  it('a entrada de seguradoras não passa no ponto único de bancos, com ou sem a cobertura', () => {
    expect(regraDe(() => executarDdm(SINTETICA))).toBe('outro: ZodError')
    expect(regraDe(() => executarDdm(SEGURADORA_SINTETICA))).toBe('outro: ZodError')
    // sem a cobertura, o que falta para passar em bancos é a exigência (D-145)
    expect(() => executarDdm(SEGURADORA_SINTETICA)).toThrow(/exigencia_capital_principal/)
    expect(() => executarDdm(SINTETICA)).toThrow(/cobertura_provisoes_tecnicas/)
  })

  it('chave que nenhuma das duas conhece é recusada: o objeto é estrito', () => {
    expect(regraDe(() => executarDdmSeguradoras({ ...SINTETICA, pular_regras: true }))).toBe('outro: ZodError')
  })

  it('estrutura quebrada falha como estrutura, antes de qualquer regra dura', () => {
    const entrada = { ...SINTETICA, alvo_capital: ['0.5'], crescimento_perpetuidade: '0.3' }
    expect(regraDe(() => executarDdmSeguradoras(entrada))).toBe('outro: ZodError')
  })

  it('as conferências da entrada da engine continuam valendo depois de estender o schema', () => {
    const r = EntradaDdmSeguradoras.safeParse({ ...SINTETICA, patrimonio_liquido_inicial: '0' })
    expect(r.error?.issues.map((i) => i.message)).toEqual([
      'patrimonio_liquido_inicial: esperava valor maior que zero, recebi "0"',
    ])
  })

  it('texto que não é decimal sai com o rótulo do playbook, na regra que o lê primeiro ou na conversão', () => {
    const nomes = { alvo_capital: 'indice_solvencia_projetado', capital_disponivel_inicial: 'pla_atual' }
    // o índice de solvência é lido primeiro pela R-301, e o rótulo é o do playbook: a
    // palavra "alvo" não chega à mensagem (D-142, item 4)
    const doIndice = erroDe(() => executarDdmSeguradoras({ ...SINTETICA, alvo_capital: ['1.5', 'x'] }, nomes))
    expect(doIndice).toBeInstanceOf(TypeError)
    expect(doIndice?.message).toBe(
      'campo "indice_solvencia_projetado[1]": esperava texto decimal no formato [sinal]digitos[.digitos], ' +
        'recebeu texto "x"',
    )
    // o PLA nenhuma regra de entrada lê: para na conversão, com o rótulo do playbook
    expect(() => executarDdmSeguradoras({ ...SINTETICA, capital_disponivel_inicial: 'x' }, nomes)).toThrow(
      /^campo "pla_atual /,
    )
    // sem os nomes do mapa, o rótulo é o nome do papel
    expect(() => executarDdmSeguradoras({ ...SINTETICA, alvo_capital: ['1.5', 'x'] })).toThrow(
      /^campo "alvo_capital\[1\]"/,
    )
    // a R-301 confere ano a ano: o ano 1 abaixo de 1 reprova antes de o ano 2 ser lido
    expect(regraDe(() => executarDdmSeguradoras({ ...SINTETICA, alvo_capital: ['0.5', 'x'] }, nomes))).toBe('R-301')
  })

  it('o PL do fim não positivo, com ajuste negativo grande, para na engine com o erro dela', () => {
    expect(() => executarDdmSeguradoras({ ...SINTETICA, capital_disponivel_inicial: '1900' })).toThrow(
      /ano 1: o PL do fim do ano ficou em -75/,
    )
  })
})

/**
 * D-084 e D-141 para seguradoras-b3: a entrada do ponto único e o playbook falam dos
 * mesmos campos, pelo mapa. Leitura por linha de propósito, como no teste de
 * bancos-b3: o dominio não depende do parser de YAML.
 */
describe('D-084, D-142, a entrada do ponto único e o playbook seguradoras-b3 falam dos mesmos campos', () => {
  const texto = readFileSync(
    join(resolve(import.meta.dirname, '../../../..'), 'conhecimento', 'playbooks', 'seguradoras-b3.yaml'),
    'utf8',
  )
  const linhas = texto.split('\n')
  const campos = [...texto.matchAll(/^ {2}- campo: (\w+)$/gm)].map((m) => m[1] as string)
  const inicioDoMapa = linhas.indexOf('campos_da_engine:')
  /** As linhas "papel: nome" logo abaixo de `entrada:` ou de `resultado:` no mapa da ddm. */
  const parte = (nome: 'entrada' | 'resultado'): Record<string, string> => {
    const mapa: Record<string, string> = {}
    for (const linha of linhas.slice(linhas.indexOf(`    ${nome}:`, inicioDoMapa) + 1)) {
      const par = /^ {6}(\w+): (\w+)$/.exec(linha)
      if (par === null) break
      mapa[par[1] as string] = par[2] as string
    }
    return mapa
  }
  const entrada = parte('entrada')
  const resultado = parte('resultado')
  const chavesPeloPlaybook = Object.keys(EntradaDdmSeguradoras.shape).map((chave) => entrada[chave] ?? chave)

  it('o mapa declara os papéis obrigatórios e o grupo opcional inteiro, e só eles', () => {
    expect(inicioDoMapa).toBeGreaterThan(-1)
    expect(Object.keys(entrada)).toEqual([...PAPEIS_DE_ENTRADA_DDM, ...PAPEIS_OPCIONAIS_DE_ENTRADA_DDM])
    expect(Object.keys(resultado)).toEqual([...PAPEIS_DE_RESULTADO_DDM, ...PAPEIS_OPCIONAIS_DE_RESULTADO_DDM])
  })

  it('os nomes de seguradoras-b3 são os da D-142, item 4', () => {
    expect(entrada).toEqual({
      base_exigencia_inicial: 'cmr_atual',
      crescimento_base_exigencia: 'crescimento_cmr',
      alvo_capital: 'indice_solvencia_projetado',
      capital_disponivel_inicial: 'pla_atual',
    })
    expect(resultado).toEqual({
      base_exigencia_fim: 'cmr_fim',
      crescimento_base_exigencia_aplicado: 'crescimento_cmr_aplicado',
      alvo_capital_aplicado: 'indice_solvencia_aplicado',
      ajuste_capital_disponivel_aplicado: 'ajuste_pla_aplicado',
      capital_disponivel_fim: 'pla_fim',
    })
  })

  it('toda chave da entrada, pelo mapa, é campo do playbook, e todo campo do playbook é chave da entrada', () => {
    // seguradoras-b3 não tem input só de diagnóstico: os treze campos entram na conta ou no R-302
    expect([...campos].sort()).toEqual([...chavesPeloPlaybook].sort())
    expect(campos).toHaveLength(13)
  })

  it('a palavra alvo só aparece no playbook como nome de papel da engine, nunca em campo nem em texto (D-142, RP-001)', () => {
    const comAlvo = linhas.filter((l) => /alvo/i.test(l)).map((l) => l.trim())
    expect(comAlvo).toEqual([
      'alvo_capital: indice_solvencia_projetado',
      'alvo_capital_aplicado: indice_solvencia_aplicado',
    ])
    for (const nome of [...campos, ...Object.values(resultado)]) expect(nome, nome).not.toMatch(/alvo/i)
  })

  it('o resultado pelos nomes do playbook não traz a palavra alvo em chave nenhuma', () => {
    const esquema = esquemaDeResultadoDdm(resultado)
    const { resultado: r } = executarDdmSeguradoras(SINTETICA)
    const chaves = chavesDoAnoDdm(resultado).map(([, chave]) => chave)
    expect(chaves.filter((c) => /alvo/i.test(c))).toEqual([])
    const traduzido = {
      ...r,
      anos: r.anos.map((ano) =>
        Object.fromEntries(chavesDoAnoDdm(resultado).map(([campo, chave]) => [chave, (ano as Record<string, unknown>)[campo]])),
      ),
    }
    expect(esquema.safeParse(traduzido).success).toBe(true)
    expect(JSON.stringify(traduzido)).not.toMatch(/alvo/i)
  })

  it('os limites declarados e as mensagens das seis regras não trazem a palavra alvo', () => {
    for (const limite of LIMITES_DECLARADOS_DE_SEGURADORAS) expect(limite.texto, limite.id).not.toMatch(/alvo/i)
    for (const mensagem of [...texto.matchAll(/^ {4}mensagem: (.+)$/gm)].map((m) => m[1] as string)) {
      expect(mensagem).not.toMatch(/alvo/i)
    }
  })
})
