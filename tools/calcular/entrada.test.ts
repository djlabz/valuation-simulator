import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse as parseYaml } from 'yaml'
import {
  BANCO_TRES_ANOS,
  BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL,
} from '../../packages/dominio/src/engines/ddm.fixtures'
import {
  Ativo,
  Cabecalho,
  ErroDeEntrada,
  type Playbook,
  carregarPlaybook,
  gruposDoPlaybook,
  montarEntrada,
} from './entrada'
import { traducaoDeBancos } from './mapa'
import { esquemaDoResultadoPara } from './resultado'

const RAIZ = resolve(import.meta.dirname, '..', '..')
/** Os playbooks reais, lidos como a validação da base os entrega: caminho e documento. */
function playbooksReais(): { caminho: string; documento: unknown }[] {
  const pasta = join(RAIZ, 'conhecimento', 'playbooks')
  return readdirSync(pasta)
    .filter((nome) => nome.endsWith('.yaml'))
    .map((nome) => ({ caminho: join(pasta, nome), documento: parseYaml(readFileSync(join(pasta, nome), 'utf8')) }))
}
const playbook = carregarPlaybook(playbooksReais(), 'bancos-b3')
// D-141: a forma da entrada da engine com os nomes do playbook, pelo mapa dele
const ESQUEMA = traducaoDeBancos(playbook).formaDaEntrada

function exemplo(): Record<string, unknown> {
  return JSON.parse(readFileSync(join(import.meta.dirname, 'exemplo-ddm-sintetico.json'), 'utf8'))
}

function problemasDe(bruto: unknown): { caminho: string; mensagem: string }[] {
  try {
    montarEntrada(bruto, playbook, ESQUEMA)
  } catch (erro) {
    if (erro instanceof ErroDeEntrada) return erro.problemas
    throw erro
  }
  throw new Error('esperava ErroDeEntrada, e a entrada passou')
}

describe('o arquivo de exemplo', () => {
  it('monta exatamente a BANCO_TRES_ANOS com o capital principal e a exigência, sem outro número novo (D-113, D-145)', () => {
    // a montagem fala os nomes do playbook, e a tradução pelo mapa leva aos papéis (D-141)
    const montada = montarEntrada(exemplo(), playbook, ESQUEMA).entrada
    expect(montada['rwa_atual']).toBe('800')
    const paraOPontoUnico = traducaoDeBancos(playbook).paraAEngine(montada)
    expect(paraOPontoUnico).toEqual(BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL)
    // sem os dois campos da D-145, é a fixture que a main já usava
    const { capital_disponivel_inicial, exigencia_capital_principal, ...daMain } = paraOPontoUnico
    expect(daMain).toEqual(BANCO_TRES_ANOS)
    expect(capital_disponivel_inicial).toBe(daMain['patrimonio_liquido_inicial'])
    expect(exigencia_capital_principal).toBe('0.08')
  })

  it('não traz ticker nem nome de empresa, e a procedência declara que é sintético', () => {
    const texto = readFileSync(join(import.meta.dirname, 'exemplo-ddm-sintetico.json'), 'utf8')
    for (const exemploDoPlaybook of ['ITUB4', 'BBAS3', 'BBDC4', 'SANB11', 'Ita', 'Bradesco', 'Banco do Brasil', 'Santander']) {
      expect(texto).not.toContain(exemploDoPlaybook)
    }
    expect(texto).not.toMatch(/\b[A-Z]{4}\d{1,2}\b/)
    const fatos = montarEntrada(exemplo(), playbook, ESQUEMA).fatos
    for (const fato of Object.values(fatos)) {
      expect(fato.procedencia.documento).toBe('exemplo sintético do repositório, não é documento de companhia')
    }
  })
})

describe('D-123, a divisão entre fato e premissa vem do playbook', () => {
  it('fato é input obrigatório do bancos-b3, e a lista bate com a do schema do resultado', () => {
    const fatos = Object.keys(montarEntrada(exemplo(), playbook, ESQUEMA).fatos).sort()
    expect(fatos).toEqual([
      'acoes_ex_tesouraria',
      'capital_principal_atual',
      'exigencia_capital_principal',
      'patrimonio_liquido_inicial',
      'rwa_atual',
    ])
    expect(Object.keys(esquemaDoResultadoPara(playbook).shape.fatos.shape).sort()).toEqual(fatos)
    const inputs = playbook.inputs_obrigatorios.map((i) => i.campo)
    for (const fato of fatos) expect(inputs).toContain(fato)
  })

  it('toda premissa da entrada é premissa do usuário no playbook', () => {
    const premissas = Object.keys(montarEntrada(exemplo(), playbook, ESQUEMA).premissas_do_usuario)
    const doPlaybook = playbook.premissas_do_usuario.map((p) => p.campo)
    expect(premissas.sort()).toEqual(doPlaybook.sort())
  })
})

/**
 * D-146, item 3: em bancos-b3, o `uso` do input diz se o comando o consome. Input
 * obrigatório que o comando não consome declara `uso` com esta frase, e input que o
 * comando consome não declara. É o que o guia do agente operador lê para saber quais
 * campos pedir, no lugar de uma lista escrita no guia, que poderia divergir do comando.
 *
 * Vale para o par que o comando roda hoje, bancos-b3 com a ddm. Quando outro modelo
 * entrar no comando, o texto do `uso` é revisto, e este teste junto.
 */
const FORA_DO_CALCULO = 'não entra no cálculo'

/** Os inputs em que o `uso` e o comando discordam, num sentido ou no outro. */
function usoQueDiscordaDoComando(doPlaybook: Playbook): string[] {
  const consumidos = gruposDoPlaybook(
    doPlaybook,
    Object.keys(traducaoDeBancos(doPlaybook).formaDaEntrada),
  ).camposDeFato
  return doPlaybook.inputs_obrigatorios.flatMap((input) => {
    const consome = consumidos.includes(input.campo)
    // sem diferença de caixa, para "Não entra no cálculo" num input consumido também reprovar
    const dizQueNaoEntra = (input.uso ?? '').toLowerCase().includes(FORA_DO_CALCULO)
    if (consome && dizQueNaoEntra) return [`${input.campo}: o comando consome, e o uso diz que não entra`]
    if (!consome && !dizQueNaoEntra) return [`${input.campo}: o comando não consome, e o uso não diz isso`]
    return []
  })
}

/** O bancos-b3 real com o `uso` de um input trocado, ou tirado quando vem `undefined`. */
function comUso(campo: string, uso: string | undefined): Playbook {
  return {
    ...playbook,
    inputs_obrigatorios: playbook.inputs_obrigatorios.map((input) => {
      if (input.campo !== campo) return input
      const { uso: _uso, ...semUso } = input
      return uso === undefined ? semUso : { ...semUso, uso }
    }),
  }
}

describe('D-146 item 3, o uso do input de bancos-b3 diz se o comando o consome', () => {
  it('no playbook real, nenhum input discorda do comando', () => {
    expect(usoQueDiscordaDoComando(playbook)).toEqual([])
  })

  it('os que declaram a frase são os três que o comando não consome, e os outros cinco não declaram', () => {
    const declaram = playbook.inputs_obrigatorios
      .filter((input) => (input.uso ?? '').includes(FORA_DO_CALCULO))
      .map((input) => input.campo)
    expect(declaram.sort()).toEqual(['indice_basileia_atual', 'npl_90_e_cobertura', 'roe_historico_3a'])
    expect(playbook.inputs_obrigatorios).toHaveLength(8)
  })

  it('reprova input que o comando não consome e que perdeu o uso', () => {
    expect(usoQueDiscordaDoComando(comUso('roe_historico_3a', undefined))).toEqual([
      'roe_historico_3a: o comando não consome, e o uso não diz isso',
    ])
  })

  it('reprova input que o comando não consome com uso que não traz a frase', () => {
    expect(usoQueDiscordaDoComando(comUso('indice_basileia_atual', 'leitura do quadro de capital'))).toEqual([
      'indice_basileia_atual: o comando não consome, e o uso não diz isso',
    ])
  })

  it('reprova input que o comando consome e que declara a frase, inclusive a exigência, que a engine não recebe', () => {
    for (const campo of ['rwa_atual', 'exigencia_capital_principal']) {
      expect(usoQueDiscordaDoComando(comUso(campo, `leitura, ${FORA_DO_CALCULO}`)), campo).toEqual([
        `${campo}: o comando consome, e o uso diz que não entra`,
      ])
    }
  })

  it('reprova input que o comando consome e que declara a frase com outra caixa', () => {
    expect(usoQueDiscordaDoComando(comUso('rwa_atual', 'Não Entra No Cálculo'))).toEqual([
      'rwa_atual: o comando consome, e o uso diz que não entra',
    ])
  })

  it('uso com outro texto em input que o comando consome não reprova', () => {
    expect(usoQueDiscordaDoComando(comUso('rwa_atual', 'entra na retenção'))).toEqual([])
  })
})

describe('RF-304, fato sem procedência é rejeitado', () => {
  it('procedência ausente', () => {
    const e = exemplo() as { fatos: Record<string, Record<string, unknown>> }
    delete e.fatos.rwa_atual?.procedencia
    expect(problemasDe(e)).toEqual([
      expect.objectContaining({ caminho: 'fatos.rwa_atual.procedencia', mensagem: expect.stringMatching(/RF-304/) }),
    ])
  })

  for (const campo of ['documento', 'pagina', 'trecho_original']) {
    it(`procedência com ${campo} vazio`, () => {
      const e = exemplo() as { fatos: Record<string, { procedencia: Record<string, string> }> }
      ;(e.fatos.patrimonio_liquido_inicial as { procedencia: Record<string, string> }).procedencia[campo] = '  '
      expect(problemasDe(e)).toEqual([
        expect.objectContaining({
          caminho: `fatos.patrimonio_liquido_inicial.procedencia.${campo}`,
          mensagem: `RF-304: procedencia.${campo} não pode ser vazio`,
        }),
      ])
    })
  }

  it('fato sem o envelope {valor, procedencia}', () => {
    const e = exemplo() as { fatos: Record<string, unknown> }
    e.fatos.rwa_atual = '800'
    expect(problemasDe(e)[0]?.caminho).toBe('fatos.rwa_atual')
  })
})

describe('RF-401, RF-302, campo ausente é erro, e o comando não completa', () => {
  it('premissa ausente bloqueia o cálculo citando RF-401', () => {
    const e = exemplo() as { premissas_do_usuario: Record<string, unknown> }
    delete e.premissas_do_usuario.custo_capital_proprio_ke
    expect(problemasDe(e)).toEqual([
      {
        caminho: 'premissas_do_usuario.custo_capital_proprio_ke',
        mensagem: expect.stringMatching(/^RF-401: premissa obrigatória não preenchida/),
      },
    ])
  })

  it('fato ausente devolve o onde_encontrar do playbook', () => {
    const e = exemplo() as { fatos: Record<string, unknown> }
    delete e.fatos.patrimonio_liquido_inicial
    expect(problemasDe(e)).toEqual([
      {
        caminho: 'fatos.patrimonio_liquido_inicial',
        mensagem:
          'RF-302, RF-304: fato ausente. Onde encontrar: Balanço patrimonial consolidado das ' +
          'demonstrações financeiras, grupo do patrimônio líquido. O balanço separa o patrimônio ' +
          'dos controladores da participação dos não controladores; alguns bancos imprimem a ' +
          'linha dos controladores e outros só o total e a linha dos não controladores. Um banco ' +
          'pode publicar um balanço pelas normas do Banco Central e outro em IFRS, e o patrimônio ' +
          'líquido muda entre os dois. O patrimônio líquido que aparece no quadro de capital ' +
          'regulatório pode ser de outra base. Quando o balanço imprime só o total e a linha dos ' +
          'não controladores, o dos controladores é o total menos essa linha.',
      },
    ])
  })
})

describe('D-084, D-123, campo que a engine não consome, ou no grupo errado, é recusado', () => {
  it('campo de diagnóstico do playbook em fatos', () => {
    const e = exemplo() as { fatos: Record<string, unknown> }
    e.fatos.indice_basileia_atual = { valor: '0.15', procedencia: { documento: 'd', pagina: '1', trecho_original: 't' } }
    expect(problemasDe(e)).toEqual([
      { caminho: 'fatos.indice_basileia_atual', mensagem: expect.stringMatching(/^D-084, D-123: a engine não consome/) },
    ])
  })

  it('premissa do usuário posta em fatos', () => {
    const e = exemplo() as { fatos: Record<string, unknown>; premissas_do_usuario: Record<string, unknown> }
    e.fatos.custo_capital_proprio_ke = { valor: '0.13', procedencia: { documento: 'd', pagina: '1', trecho_original: 't' } }
    delete e.premissas_do_usuario.custo_capital_proprio_ke
    expect(problemasDe(e)).toEqual([
      { caminho: 'fatos.custo_capital_proprio_ke', mensagem: 'D-123: o campo está no grupo errado, ele vai em premissas_do_usuario' },
      expect.objectContaining({ caminho: 'premissas_do_usuario.custo_capital_proprio_ke' }),
    ])
  })

  it('a exigência é fato, e em premissas_do_usuario é recusada pelo grupo (D-145)', () => {
    const e = exemplo() as { fatos: Record<string, unknown>; premissas_do_usuario: Record<string, unknown> }
    delete e.fatos.exigencia_capital_principal
    e.premissas_do_usuario.exigencia_capital_principal = '0.08'
    expect(problemasDe(e)).toEqual([
      expect.objectContaining({ caminho: 'fatos.exigencia_capital_principal' }),
      { caminho: 'premissas_do_usuario.exigencia_capital_principal', mensagem: 'D-123: o campo está no grupo errado, ele vai em fatos' },
    ])
  })

  it('chave a mais na raiz do arquivo, como um ticker', () => {
    const e = exemplo()
    e.ticker = 'XXXX3'
    expect(problemasDe(e)[0]?.caminho).toBe('(arquivo)')
  })
})

describe('D-139, o ativo é opcional, e confere forma', () => {
  it('com o ticker na raiz, a entrada monta igual, e o ativo não entra no cálculo', () => {
    const e = exemplo()
    e.ativo = 'BBAS3'
    const montada = montarEntrada(e, playbook, ESQUEMA)
    expect(traducaoDeBancos(playbook).paraAEngine(montada.entrada)).toEqual(BANCO_TRES_ANOS_COM_CAPITAL_PRINCIPAL)
    expect(JSON.stringify(montada)).not.toContain('BBAS3')
    expect(Cabecalho.parse(e).ativo).toBe('BBAS3')
  })

  it('sem o ativo, o cabeçalho passa e o campo fica ausente', () => {
    expect(Cabecalho.parse(exemplo()).ativo).toBeUndefined()
  })

  it('aceita letras maiúsculas e dígitos', () => {
    for (const ticker of ['BBAS3', 'TAEE11', 'B3SA3', 'AAPL34']) expect(Ativo.safeParse(ticker).success).toBe(true)
  })

  for (const [caso, valor] of [
    ['minúsculas', 'bbas3'],
    ['espaço', 'BBAS3 '],
    ['ponto', 'BBAS3.SA'],
    ['palavra solta em maiúsculas', 'COMPRAR'],
    ['código sem o dígito do fim', 'BBAS'],
    ['código do fracionário', 'PETR4F'],
    ['três dígitos no fim', 'BBAS123'],
    ['texto vazio', ''],
    ['null', null],
    ['número', 3],
  ] as const) {
    it(`recusa ${caso}, citando a D-139, no cabeçalho e na montagem`, () => {
      const lido = Cabecalho.safeParse({ ...exemplo(), ativo: valor })
      expect(lido.success).toBe(false)
      expect(lido.error?.issues.map((i) => i.message).join('\n')).toMatch(/^D-139: ativo é o ticker/)
      const problemas = problemasDe({ ...exemplo(), ativo: valor })
      expect(problemas).toEqual([{ caminho: 'ativo', mensagem: expect.stringMatching(/^D-139/) }])
    })
  }
})

describe('carregarPlaybook tira o playbook dos documentos que a validação leu (D-139, revisão da PR #35)', () => {
  function mensagemDe(playbooks: { caminho: string; documento: unknown }[], id: string): string {
    try {
      carregarPlaybook(playbooks, id)
    } catch (erro) {
      if (erro instanceof ErroDeEntrada) return erro.problemas.map((p) => `${p.caminho}: ${p.mensagem}`).join('\n')
      throw erro
    }
    throw new Error('esperava ErroDeEntrada')
  }

  it('acha pelo nome do arquivo, e não pela ordem nem pelo id de dentro', () => {
    const reais = playbooksReais()
    expect(reais.length).toBeGreaterThan(1)
    for (const id of ['bancos-b3', 'commodities-b3', 'seguradoras-b3', 'transmissao-energia-b3']) {
      expect(carregarPlaybook(reais, id).id).toBe(id)
      expect(carregarPlaybook([...reais].reverse(), id).id).toBe(id)
    }
  })

  it('playbook ausente', () => {
    expect(mensagemDe([], 'setor')).toBe('playbook: playbook "setor" não existe em conhecimento/playbooks/')
    expect(mensagemDe(playbooksReais(), 'bancos')).toBe(
      'playbook: playbook "bancos" não existe em conhecimento/playbooks/',
    )
  })

  it('documento que não passa no schema', () => {
    expect(mensagemDe([{ caminho: '/base/playbooks/setor.yaml', documento: { id: 'setor' } }], 'setor')).toBe(
      'playbook: playbook "setor" não passa na validação; rode bun run validar-conhecimento',
    )
  })
})

describe('o valor de cada campo passa pelo schema da própria engine', () => {
  it('number em campo financeiro é recusado com a mensagem da engine (D-045)', () => {
    const e = exemplo() as { premissas_do_usuario: Record<string, unknown> }
    e.premissas_do_usuario.custo_capital_proprio_ke = 0.13
    expect(problemasDe(e)).toEqual([
      expect.objectContaining({ mensagem: expect.stringMatching(/nunca number \(D-045\)/) }),
    ])
  })
})

describe('D-123, engine e playbook descasados param o comando antes de ler a entrada', () => {
  // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139): nenhum teste
  // exercitava a checagem. Sem ela, campo da engine que o playbook perdeu deixaria de
  // ser exigido na entrada, e campo nos dois grupos aceitaria fato sem procedência
  it('campo que a engine consome e o playbook não declara em grupo nenhum', () => {
    const semHorizonte = structuredClone(playbook)
    semHorizonte.premissas_do_usuario = semHorizonte.premissas_do_usuario.filter((p) => p.campo !== 'horizonte_anos')
    expect(() => montarEntrada(exemplo(), semHorizonte, ESQUEMA)).toThrow(
      'engine e playbook bancos-b3 descasaram: sem grupo [horizonte_anos], nos dois grupos []',
    )
  })

  it('campo que o playbook declara como fato e como premissa do usuário', () => {
    const nosDois = structuredClone(playbook)
    const premissa = nosDois.premissas_do_usuario[0] as (typeof nosDois.premissas_do_usuario)[number]
    nosDois.premissas_do_usuario = [...nosDois.premissas_do_usuario, { ...premissa, campo: 'rwa_atual' }]
    expect(() => montarEntrada(exemplo(), nosDois, ESQUEMA)).toThrow(
      'engine e playbook bancos-b3 descasaram: sem grupo [], nos dois grupos [rwa_atual]',
    )
  })
})

describe('D-123, fatos e premissas_do_usuario têm que ser objeto com um campo por chave', () => {
  // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139): nenhum teste
  // mandava grupo que não fosse objeto. null chegava ao operador in e virava TypeError,
  // que o comando reporta como erro de cálculo, e lista passava como objeto vazio
  for (const [nome, valor] of [
    ['null', null],
    ['lista', []],
    ['texto', 'x'],
  ] as const) {
    for (const grupo of ['fatos', 'premissas_do_usuario'] as const) {
      it(`${grupo} como ${nome} é erro de entrada no caminho do grupo`, () => {
        const e = exemplo()
        e[grupo] = valor
        expect(problemasDe(e)).toContainEqual({
          caminho: grupo,
          mensagem: 'esperava um objeto com um campo por chave',
        })
      })
    }
  }
})
