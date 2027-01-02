import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { describe, expect, it } from 'vitest'
import { Evento } from './evento'
import { Heuristica, HeuristicaEmArquivo } from './heuristica'
import { Mecanismo } from './mecanismo'
import { Nota } from './nota'
import {
  InputObrigatorio,
  ModoGranularidade,
  PAPEIS_DA_ENGINE,
  PAPEIS_OPCIONAIS_DA_ENGINE,
  Playbook,
  PremissaDoUsuario,
} from './playbook'
import {
  FaixaReferencia,
  PADROES_DE_PROBABILIDADE,
  paraBuscaGlobal,
  texto,
  textoInterno,
} from './comum'
import {
  EXCECOES_NA_RAIZ,
  itensQueSeAplicam,
  PASTAS_VALIDAS,
  tipoPeloCaminho,
  validarArquivo,
  validarCamposRelacionados,
  validarConceitosDePlaybooks,
  validarHeuristicasContraPlaybooks,
  validarMecanismosContraPlaybooks,
  validarNotasContraPlaybooks,
  validarPasta,
} from './validar'

const RAIZ = resolve(import.meta.dirname, '../../..')
const CONHECIMENTO = join(RAIZ, 'conhecimento')
const FIXTURES = join(CONHECIMENTO, 'fixtures-invalidas')

function mensagens(
  caminho: string,
  tipo: 'playbooks' | 'eventos' | 'notas' | 'heuristicas' | 'mecanismos',
) {
  return validarArquivo(caminho, tipo).map((problema) => problema.mensagem)
}

function carregar(caminho: string): unknown {
  return parseYaml(readFileSync(caminho, 'utf8'))
}

describe('a varredura normal não enxerga a pasta de fixtures inválidas', () => {
  it('só percorre as cinco pastas da lista branca', () => {
    expect([...PASTAS_VALIDAS]).toEqual([
      'playbooks',
      'heuristicas',
      'notas',
      'eventos',
      'mecanismos',
    ])
  })

  it('nenhum arquivo de fixtures-invalidas aparece na varredura de conhecimento/', () => {
    const { arquivosLidos } = validarPasta(CONHECIMENTO)
    expect(arquivosLidos.length).toBeGreaterThan(0)
    expect(arquivosLidos.filter((a) => a.includes('fixtures-invalidas'))).toEqual([])
  })

  it('a fixture continua validável quando apontada de propósito', () => {
    const alvo = join(FIXTURES, 'eventos', 'sem-validade-ate.yaml')
    expect(tipoPeloCaminho(alvo)).toBe('eventos')
    expect(validarArquivo(alvo, 'eventos').length).toBeGreaterThan(0)
  })
})

/**
 * Um mecanismo real de escopo geral para cada conceito que os playbooks declaram
 * (D-138). Desde a D-139, conceito de playbook que nenhum item aponta reprova, e a
 * pasta descartável precisa deles para o playbook real passar sozinho.
 */
const MECANISMOS_DOS_CONCEITOS = ['M-003', 'M-006', 'M-008', 'M-020'] as const

/**
 * Monta uma conhecimento/ descartável com um playbook real dentro e os mecanismos
 * que apontam os conceitos dele, para a checagem cruzada ter substrato e o único
 * problema possível ser o do caso.
 */
function conhecimentoDescartavel(): string {
  const raiz = join(mkdtempSync(join(tmpdir(), 'conhecimento-d102-')), 'conhecimento')
  mkdirSync(join(raiz, 'playbooks'), { recursive: true })
  copyFileSync(
    join(CONHECIMENTO, 'playbooks', 'bancos-b3.yaml'),
    join(raiz, 'playbooks', 'bancos-b3.yaml'),
  )
  mkdirSync(join(raiz, 'mecanismos'))
  for (const id of MECANISMOS_DOS_CONCEITOS) {
    copyFileSync(join(CONHECIMENTO, 'mecanismos', `${id}.yaml`), join(raiz, 'mecanismos', `${id}.yaml`))
  }
  return raiz
}

describe('RF-101, a validação entrega o que leu, e pasta que não se lê reprova (revisão da PR #35)', () => {
  it('documentos traz um por arquivo lido, com o tipo da pasta e o YAML interpretado', () => {
    const { arquivosLidos, documentos, problemas } = validarPasta(CONHECIMENTO)
    expect(problemas).toEqual([])
    expect(documentos.map((d) => d.caminho)).toEqual(arquivosLidos)
    for (const d of documentos) {
      expect(tipoPeloCaminho(d.caminho)).toBe(d.tipo)
      expect(d.documento).toEqual(parseYaml(readFileSync(d.caminho, 'utf8')))
    }
    expect(new Set(documentos.map((d) => d.tipo))).toEqual(
      new Set(['playbooks', 'mecanismos', 'heuristicas', 'notas']),
    )
  })

  it('arquivo de YAML quebrado conta como lido e não entra em documentos', () => {
    const raiz = conhecimentoDescartavel()
    writeFileSync(join(raiz, 'mecanismos', 'M-950.yaml'), 'id: [\n')
    const { arquivosLidos, documentos, problemas } = validarPasta(raiz)
    expect(arquivosLidos.map((a) => basename(a))).toContain('M-950.yaml')
    expect(documentos.map((d) => basename(d.caminho))).not.toContain('M-950.yaml')
    expect(problemas.map((p) => [basename(p.arquivo), p.campo])).toEqual([['M-950.yaml', '(yaml)']])
  })

  // como root o chmod não tira a leitura, e o teste não exercitaria nada
  it.skipIf(process.getuid?.() === 0)('pasta de tipo sem permissão de leitura vira problema, e não pasta vazia', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'notas'))
    writeFileSync(join(raiz, 'notas', 'NA-950.yaml'), 'id: NA-950\n')
    chmodSync(join(raiz, 'notas'), 0o000)
    let resultado: ReturnType<typeof validarPasta>
    try {
      resultado = validarPasta(raiz)
    } finally {
      chmodSync(join(raiz, 'notas'), 0o755)
    }
    expect(resultado.problemas.map((p) => [basename(p.arquivo), p.campo, p.mensagem.slice(0, 51)])).toEqual([
      ['notas', '(pasta)', 'RF-101: conhecimento/notas não pôde ser lida: EACCE'],
    ])
    // as outras pastas continuam sendo validadas
    expect(resultado.arquivosLidos.length).toBeGreaterThan(0)
  })

  it('pasta de tipo vazia, que se lê, continua sem problema', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'notas'))
    expect(validarPasta(raiz).problemas).toEqual([])
  })

  it('link quebrado no lugar de uma pasta de tipo vira problema, e não exceção', () => {
    const raiz = conhecimentoDescartavel()
    symlinkSync(join(raiz, 'nao-existe'), join(raiz, 'notas'))
    const { problemas } = validarPasta(raiz)
    expect(problemas.map((p) => [basename(p.arquivo), p.campo, p.mensagem.slice(0, 51)])).toEqual([
      ['notas', '(pasta)', 'RF-101: conhecimento/notas não pôde ser lida: ENOEN'],
    ])
  })
})

describe('D-102, conhecimento/ reprova o que não é item de conhecimento', () => {
  it('aprova a pasta só com tipo conhecido e a exceção declarada, mesmo com lixo dentro dela', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'fixtures-invalidas', 'notas'), { recursive: true })
    writeFileSync(join(raiz, 'fixtures-invalidas', 'notas', 'legenda.txt'), 'qualquer coisa\n')
    expect([...EXCECOES_NA_RAIZ]).toEqual(['fixtures-invalidas'])
    expect(validarPasta(raiz).problemas).toEqual([])
  })

  it('recusa pasta desconhecida na raiz, citando RF-101 e onde o material bruto mora', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'ingest'))
    writeFileSync(join(raiz, 'ingest', 'legenda.txt'), 'qualquer coisa\n')
    const { problemas } = validarPasta(raiz)
    expect(problemas.map((p) => p.mensagem)).toEqual([
      'RF-101: conhecimento/ingest não é tipo de conhecimento; ' +
        'material bruto fica em ingest/ (D-042, RNF-013)',
    ])
  })

  it('recusa também arquivo solto na raiz, que não é pasta de tipo', () => {
    const raiz = conhecimentoDescartavel()
    writeFileSync(join(raiz, 'annotations.json'), '{}\n')
    const { problemas } = validarPasta(raiz)
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('conhecimento/annotations.json não é tipo de conhecimento')
  })

  it('recusa arquivo que não é YAML dentro de uma pasta de tipo', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'notas'))
    writeFileSync(join(raiz, 'notas', 'normalized.txt'), 'qualquer coisa\n')
    const { problemas } = validarPasta(raiz)
    expect(problemas.map((p) => p.mensagem)).toEqual([
      'RF-101: conhecimento/notas/normalized.txt não é YAML, e item de conhecimento é ' +
        'arquivo .yaml; material bruto fica em ingest/ (D-042, RNF-013)',
    ])
  })
})

describe('RF-110, evento exige os dois prazos', () => {
  it('recusa evento sem validade_ate', () => {
    const erros = mensagens(join(FIXTURES, 'eventos', 'sem-validade-ate.yaml'), 'eventos')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-110')
    expect(erros[0]).toContain('validade_ate')
  })

  it('recusa evento sem revisar_em, que é o segundo prazo que o handoff omite', () => {
    const erros = mensagens(join(FIXTURES, 'eventos', 'sem-revisar-em.yaml'), 'eventos')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-110')
    expect(erros[0]).toContain('revisar_em')
  })
})

describe('RF-103, input obrigatório declara onde_encontrar', () => {
  it('recusa input sem onde_encontrar, citando o requisito que exige e o que exibe', () => {
    const erros = mensagens(
      join(FIXTURES, 'playbooks', 'input-sem-onde-encontrar.yaml'),
      'playbooks',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-103')
    expect(erros[0]).toContain('RF-302')
  })
})

describe('RF-103 e D-131, input obrigatório pode declarar ajuda', () => {
  const inputBase = (): Record<string, unknown> => ({
    campo: 'entrada',
    onde_encontrar: 'Release de resultados, secao qualquer',
  })
  const errosDoInput = (objeto: Record<string, unknown>): string[] => {
    const r = InputObrigatorio.safeParse(objeto)
    return r.success ? [] : r.error.issues.map((i) => i.message)
  }

  it('aceita input com ajuda em texto comum', () => {
    expect(
      errosDoInput({ ...inputBase(), ajuda: 'Texto sintetico que diz o que o campo e' }),
    ).toEqual([])
  })

  it('aceita input sem ajuda, porque ela é opcional', () => {
    expect(errosDoInput(inputBase())).toEqual([])
  })

  it('recusa ajuda com percentual, citando RF-103, RF-112 e RP-006', () => {
    const e = errosDoInput({ ...inputBase(), ajuda: 'Texto sintetico com 12% dentro' })
    expect(e).toEqual([
      'RF-103, RF-112, RP-006: ajuda contém percentual ("12%"). ' +
        'Texto de conhecimento não carrega valor de premissa, nem como exemplo',
    ])
  })

  it('recusa ajuda com valor em reais, citando RF-103, RF-112 e RP-006', () => {
    const e = errosDoInput({ ...inputBase(), ajuda: 'Texto sintetico com R$ 5 dentro' })
    expect(e.length).toBe(1)
    expect(e[0]).toContain('RF-103, RF-112, RP-006: ajuda contém valor em reais')
    expect(e[0]).toContain('R$ 5')
  })

  it('recusa ajuda que qualifica probabilidade, citando RF-103, RF-112 e RP-007', () => {
    const e = errosDoInput({ ...inputBase(), ajuda: 'Ha chance de reversao' })
    expect(e).toEqual([
      'RF-103, RF-112, RP-007: ajuda qualifica probabilidade ("chance de"). ' +
        'Texto de conhecimento descreve fato e mecanismo, e quem pondera desfecho é o usuário',
    ])
  })

  it('recusa ajuda valorativa, pelo filtro padrão de RP-004', () => {
    const e = errosDoInput({ ...inputBase(), ajuda: 'Texto sintetico de papel barato' })
    expect(e.length).toBe(1)
    expect(e[0]).toContain('RF-103, RF-112, RP-004')
  })

  it('recusa pela fixture de valor, com uma mensagem só', () => {
    const erros = mensagens(
      join(FIXTURES, 'playbooks', 'input-ajuda-com-valor.yaml'),
      'playbooks',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-103, RF-112, RP-006: ajuda contém percentual')
  })

  it('recusa pela fixture de probabilidade, com uma mensagem só', () => {
    const erros = mensagens(
      join(FIXTURES, 'playbooks', 'input-ajuda-qualifica-probabilidade.yaml'),
      'playbooks',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-103, RF-112, RP-007: ajuda qualifica probabilidade')
  })

  const FIXTURES_DE_AJUDA = ['input-ajuda-com-valor.yaml', 'input-ajuda-qualifica-probabilidade.yaml']
  for (const arquivo of FIXTURES_DE_AJUDA) {
    it(`${arquivo} passa, corrigida a única violação (prova B)`, () => {
      const playbook = carregar(join(FIXTURES, 'playbooks', arquivo)) as {
        inputs_obrigatorios: Record<string, unknown>[]
      }
      const [input] = playbook.inputs_obrigatorios
      if (input !== undefined) input['ajuda'] = 'Texto sintetico de fixture'
      expect(Playbook.safeParse(playbook).success).toBe(true)
    })
  }
})

describe('RF-507, regra dura declara mensagem', () => {
  it('recusa regra dura sem mensagem, citando RF-507', () => {
    const erros = mensagens(
      join(FIXTURES, 'playbooks', 'regra-dura-sem-mensagem.yaml'),
      'playbooks',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-507')
    expect(erros[0]).toContain('mensagem')
  })
})

describe('RF-106, heurística declara os campos que o requisito exige', () => {
  // heurística completa sem fonte, escrita aqui e não em fixtures-invalidas/,
  // porque desde a D-108 ela valida e arquivo válido em pasta de inválidos engana
  const heuristicaSemFonte = () => ({
    id: 'H-901',
    aplica_em: ['release_resultados'],
    onde_olhar: 'Secao qualquer do release',
    o_que_verificar: 'Item qualquer',
    por_que_importa: 'Altera o fluxo projetado',
    acao_do_agente: 'sinalizar_ao_usuario',
    severidade: 'informativo',
    confianca: 'alta',
  })

  it('aceita heurística sem fonte, porque a fonte é opcional desde a D-108', () => {
    const r = Heuristica.safeParse(heuristicaSemFonte())
    expect(r.success ? [] : r.error.issues.map((i) => i.message)).toEqual([])
  })

  it('recusa fonte presente e vazia, citando RF-106', () => {
    const r = Heuristica.safeParse({ ...heuristicaSemFonte(), fonte: '   ' })
    expect(r.success).toBe(false)
    const mensagensDoErro = r.success ? [] : r.error.issues.map((i) => i.message)
    expect(mensagensDoErro.length).toBe(1)
    expect(mensagensDoErro[0]).toContain('RF-106')
    expect(mensagensDoErro[0]).toContain('fonte')
  })

  it('fonte presente continua passando pelo filtro de RP-004', () => {
    const r = Heuristica.safeParse({ ...heuristicaSemFonte(), fonte: 'Release com preço barato' })
    expect(r.success).toBe(false)
    const mensagensDoErro = r.success ? [] : r.error.issues.map((i) => i.message)
    expect(mensagensDoErro.some((m) => m.includes('fonte'))).toBe(true)
  })
})

describe('RF-107, campo_relacionado vincula heurística a premissa', () => {
  it('recusa campo_relacionado presente e vazio, citando RF-107', () => {
    const erros = mensagens(
      join(FIXTURES, 'heuristicas', 'campo-relacionado-vazio.yaml'),
      'heuristicas',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-107')
  })

  it('a checagem cruzada recusa campo_relacionado que não é premissa do playbook listado', () => {
    const alvo = join(FIXTURES, 'heuristicas', 'campo-relacionado-inexistente.yaml')
    const playbooks = ['transmissao-energia-b3', 'bancos-b3', 'commodities-b3'].map((n) => ({
      caminho: n,
      documento: carregar(join(CONHECIMENTO, 'playbooks', `${n}.yaml`)),
    }))
    const problemas = validarHeuristicasContraPlaybooks(
      [{ caminho: alvo, documento: carregar(alvo) }],
      playbooks,
    )
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('RF-107')
    expect(problemas[0]?.mensagem).toContain('premissa_que_nao_existe')
  })

  // desde a D-131 a checagem fraca, contra a união das premissas de todos os
  // playbooks, vale só para evento, que não declara a que playbook pertence
  it('evento: a checagem fraca recusa campo_relacionado ausente de todos os playbooks', () => {
    const evento = { id: 'E-901', campo_relacionado: 'premissa_que_nao_existe' }
    const playbooks = ['transmissao-energia-b3', 'bancos-b3', 'commodities-b3'].map((n) => ({
      caminho: n,
      documento: carregar(join(CONHECIMENTO, 'playbooks', `${n}.yaml`)),
    }))
    const problemas = validarCamposRelacionados(
      [{ caminho: 'memoria', documento: evento }],
      playbooks,
    )
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('RF-107')
    expect(problemas[0]?.mensagem).toContain('nenhum playbook do repositório')
  })

  // o schema tira os espaços das pontas, e a checagem cruzada compara do mesmo
  // jeito (revisão da PR #25)
  it('evento: campo_relacionado com espaço nas pontas passa, se sem o espaço é válido', () => {
    const evento = { id: 'E-903', campo_relacionado: ' taxa_desconto ' }
    const playbooks = ['transmissao-energia-b3'].map((n) => ({
      caminho: n,
      documento: carregar(join(CONHECIMENTO, 'playbooks', `${n}.yaml`)),
    }))
    expect(
      validarCamposRelacionados([{ caminho: 'memoria', documento: evento }], playbooks),
    ).toEqual([])
  })

  it('evento: campo desconhecido com espaço continua recusado', () => {
    const evento = { id: 'E-904', campo_relacionado: ' premissa_que_nao_existe ' }
    const playbooks = ['transmissao-energia-b3'].map((n) => ({
      caminho: n,
      documento: carregar(join(CONHECIMENTO, 'playbooks', `${n}.yaml`)),
    }))
    expect(
      validarCamposRelacionados([{ caminho: 'memoria', documento: evento }], playbooks).map(
        (p) => p.mensagem,
      ),
    ).toEqual([
      'RF-107: campo_relacionado aponta para premissa_que_nao_existe, que não é premissa de ' +
        'nenhum playbook do repositório. O alerta aparece junto ao campo, e esse campo não existe',
    ])
  })

  it('heurística embutida: campo_relacionado com espaço nas pontas passa, se válido', () => {
    const playbook = carregar(
      join(CONHECIMENTO, 'playbooks', 'transmissao-energia-b3.yaml'),
    ) as Record<string, unknown>
    playbook['heuristicas_de_leitura'] = [{ id: 'H-907', campo_relacionado: ' taxa_desconto ' }]
    expect(validarCamposRelacionados([], [{ caminho: 'memoria', documento: playbook }])).toEqual(
      [],
    )
  })

  it('evento: a checagem fraca deixa passar campo_relacionado de algum playbook', () => {
    const evento = { id: 'E-902', campo_relacionado: 'indice_capital_principal_projetado' }
    const playbooks = ['transmissao-energia-b3', 'bancos-b3'].map((n) => ({
      caminho: n,
      documento: carregar(join(CONHECIMENTO, 'playbooks', `${n}.yaml`)),
    }))
    expect(
      validarCamposRelacionados([{ caminho: 'memoria', documento: evento }], playbooks),
    ).toEqual([])
  })

  it('o schema sozinho continua deixando passar, e a proteção vive na checagem cruzada', () => {
    // registro deliberado de onde a proteção mora. O teste de limite anterior
    // afirmava o schema e por isso NÃO ficou vermelho quando a checagem entrou:
    // schema e checagem cruzada são camadas diferentes
    const heuristica = {
      id: 'H-902',
      aplica_em: ['release_resultados'],
      onde_olhar: 'Secao qualquer do release',
      o_que_verificar: 'Item qualquer',
      por_que_importa: 'Altera o fluxo projetado',
      campo_relacionado: 'premissa_que_nao_existe_em_playbook_nenhum',
      severidade: 'informativo',
      confianca: 'alta',
      fonte: 'Fixture de teste',
    }
    expect(Heuristica.safeParse(heuristica).success).toBe(true)
  })

  it('heurística embutida em playbook é conferida contra as premissas daquele playbook', () => {
    const playbook = carregar(
      join(CONHECIMENTO, 'playbooks', 'transmissao-energia-b3.yaml'),
    ) as Record<string, unknown>
    playbook['heuristicas_de_leitura'] = [
      { id: 'H-906', campo_relacionado: 'indice_capital_principal_projetado' },
    ]
    const problemas = validarCamposRelacionados([], [{ caminho: 'memoria', documento: playbook }])
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('RF-107')
    expect(problemas[0]?.mensagem).toContain('indice_capital_principal_projetado')
  })

  it('relata explicitamente quando as premissas do playbook não são legíveis', () => {
    const problemas = validarCamposRelacionados([], [{ caminho: 'quebrado', documento: { id: 'x' } }])
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('RF-107')
    expect(problemas[0]?.mensagem).toContain('premissas_do_usuario')
  })
})

describe('RF-106, RF-107 e D-131, heurística em arquivo próprio declara playbooks', () => {
  const playbooksReais = () =>
    ['transmissao-energia-b3', 'bancos-b3', 'commodities-b3'].map((n) => ({
      caminho: n,
      documento: carregar(join(CONHECIMENTO, 'playbooks', `${n}.yaml`)),
    }))
  const cruzar = (documento: unknown) =>
    validarHeuristicasContraPlaybooks([{ caminho: 'memoria', documento }], playbooksReais())
  const heuristicaValida = (): Record<string, unknown> => ({
    id: 'H-910',
    playbooks: ['transmissao-energia-b3'],
    aplica_em: ['release_resultados'],
    onde_olhar: 'Secao qualquer do release',
    o_que_verificar: 'Item qualquer',
    por_que_importa: 'Altera o fluxo projetado',
    severidade: 'informativo',
    confianca: 'alta',
  })

  it('aprova a heurística mínima com playbooks, no schema e na checagem cruzada', () => {
    expect(HeuristicaEmArquivo.safeParse(heuristicaValida()).success).toBe(true)
    expect(cruzar(heuristicaValida())).toEqual([])
  })

  // o schema tira os espaços das pontas, e a checagem cruzada compara do mesmo
  // jeito, senão acusa playbook ou campo inexistente (revisão da PR #25)
  it('id de playbook com espaço nas pontas passa, se sem o espaço é válido', () => {
    const h = { ...heuristicaValida(), playbooks: [' transmissao-energia-b3 '] }
    expect(HeuristicaEmArquivo.safeParse(h).success).toBe(true)
    expect(cruzar(h)).toEqual([])
  })

  it('campo_relacionado com espaço nas pontas passa, se sem o espaço é válido', () => {
    const h = { ...heuristicaValida(), campo_relacionado: ' taxa_desconto ' }
    expect(HeuristicaEmArquivo.safeParse(h).success).toBe(true)
    expect(cruzar(h)).toEqual([])
  })

  it('id de playbook desconhecido continua recusado, com ou sem espaço', () => {
    const h = { ...heuristicaValida(), playbooks: [' playbook-que-nao-existe '] }
    expect(cruzar(h).map((p) => p.mensagem)).toEqual([
      'RF-106, D-131: heurística aponta para o playbook playbook-que-nao-existe, que não existe',
    ])
  })

  it('aprova campo_relacionado que é premissa de todos os playbooks da lista', () => {
    const h = {
      ...heuristicaValida(),
      playbooks: ['bancos-b3', 'commodities-b3'],
      campo_relacionado: 'crescimento_perpetuidade',
    }
    expect(HeuristicaEmArquivo.safeParse(h).success).toBe(true)
    expect(cruzar(h)).toEqual([])
  })

  // desde a D-135, a heurística sem lista pode ter escopo geral, então a fixture sem
  // os dois cai na regra de forma, que cita a D-135
  it('recusa heurística sem playbooks nem escopo, pela fixture, citando RF-106 e D-135', () => {
    const erros = mensagens(join(FIXTURES, 'heuristicas', 'sem-playbooks.yaml'), 'heuristicas')
    expect(erros).toEqual([
      'RF-106, RF-107, D-135: o item não declara playbooks nem escopo. Declara um dos dois: ' +
        'playbooks, quando vale para os playbooks da lista, ou escopo: geral, quando vale ' +
        'para todo playbook que tem o conceito que aponta',
    ])
  })

  it('recusa playbooks vazio, pela fixture, citando RF-106 e D-131', () => {
    const erros = mensagens(join(FIXTURES, 'heuristicas', 'playbooks-vazio.yaml'), 'heuristicas')
    expect(erros).toEqual([
      'RF-106, D-131: playbooks da heurística em arquivo próprio precisa de pelo menos um id',
    ])
  })

  it('recusa playbooks escrito como texto solto, e não como lista', () => {
    const r = HeuristicaEmArquivo.safeParse({ ...heuristicaValida(), playbooks: 'bancos-b3' })
    expect(r.success).toBe(false)
    expect(r.success ? '' : r.error.issues[0]?.message).toContain('RF-106, D-131')
  })

  it('recusa playbook inexistente na lista, uma vez só, pela fixture', () => {
    const alvo = join(FIXTURES, 'heuristicas', 'playbook-inexistente.yaml')
    expect(mensagens(alvo, 'heuristicas')).toEqual([])
    const problemas = cruzar(carregar(alvo))
    expect(problemas.map((p) => p.mensagem)).toEqual([
      'RF-106, D-131: heurística aponta para o playbook playbook-que-nao-existe, que não existe',
    ])
  })

  it('playbook inexistente não gera também erro de campo', () => {
    const problemas = cruzar({
      ...heuristicaValida(),
      playbooks: ['playbook-que-nao-existe'],
      campo_relacionado: 'premissa_que_nao_existe',
    })
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.campo).toBe('playbooks')
  })

  it('recusa campo_relacionado que existe em outro playbook do repositório, pela fixture', () => {
    const alvo = join(FIXTURES, 'heuristicas', 'campo-relacionado-de-outro-playbook.yaml')
    expect(mensagens(alvo, 'heuristicas')).toEqual([])
    const problemas = cruzar(carregar(alvo))
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('RF-107, D-131')
    expect(problemas[0]?.mensagem).toContain('indice_capital_principal_projetado')
    expect(problemas[0]?.mensagem).toContain('transmissao-energia-b3')
    // a mesma fixture passaria na checagem fraca, que é a que a D-131 tirou da heurística
    expect(
      validarCamposRelacionados([{ caminho: alvo, documento: carregar(alvo) }], playbooksReais()),
    ).toEqual([])
  })

  it('campo_relacionado tem que existir em todos os playbooks da lista, não em algum', () => {
    const problemas = cruzar({
      ...heuristicaValida(),
      playbooks: ['bancos-b3', 'transmissao-energia-b3'],
      campo_relacionado: 'indice_capital_principal_projetado',
    })
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('transmissao-energia-b3')
  })

  it('não se cala quando o playbook existe mas não tem as premissas legíveis', () => {
    const problemas = validarHeuristicasContraPlaybooks(
      [{ caminho: 'memoria', documento: { ...heuristicaValida(), campo_relacionado: 'x' } }],
      [{ caminho: 'quebrado', documento: { id: 'transmissao-energia-b3' } }],
    )
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('RF-106, RF-107, D-131')
    expect(problemas[0]?.mensagem).toContain('premissas_do_usuario')
  })

  it('a heurística embutida no playbook não ganha playbooks', () => {
    const r = Heuristica.safeParse({ ...heuristicaValida() })
    expect(r.success).toBe(false)
    const semLista = heuristicaValida()
    delete semLista['playbooks']
    expect(Heuristica.safeParse(semLista).success).toBe(true)
  })

  it('a varredura da pasta aplica o schema e a checagem forte à heurística', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'heuristicas'))
    copyFileSync(
      join(FIXTURES, 'heuristicas', 'campo-relacionado-de-outro-playbook.yaml'),
      join(raiz, 'heuristicas', 'H-909.yaml'),
    )
    // bancos-b3, que a pasta descartável já tem, declara indice_capital_principal_projetado; o listado não
    copyFileSync(
      join(CONHECIMENTO, 'playbooks', 'transmissao-energia-b3.yaml'),
      join(raiz, 'playbooks', 'transmissao-energia-b3.yaml'),
    )
    const { problemas } = validarPasta(raiz)
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.arquivo.endsWith('H-909.yaml')).toBe(true)
    expect(problemas[0]?.mensagem).toContain('RF-107, D-131')
  })

  it('a varredura da pasta recusa heurística sem playbooks nem escopo', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'heuristicas'))
    copyFileSync(
      join(FIXTURES, 'heuristicas', 'sem-playbooks.yaml'),
      join(raiz, 'heuristicas', 'H-906.yaml'),
    )
    const { problemas } = validarPasta(raiz)
    expect(problemas.map((p) => p.mensagem)).toEqual([
      expect.stringContaining('RF-106, RF-107, D-135: o item não declara playbooks nem escopo'),
    ])
  })

  // prova B: corrigir a única violação de cada fixture nova faz ela passar no
  // schema e na checagem cruzada
  const CORRECOES: [string, Record<string, unknown>][] = [
    ['sem-playbooks.yaml', { playbooks: ['transmissao-energia-b3'] }],
    ['playbooks-vazio.yaml', { playbooks: ['transmissao-energia-b3'] }],
    ['playbook-inexistente.yaml', { playbooks: ['transmissao-energia-b3'] }],
    ['campo-relacionado-de-outro-playbook.yaml', { campo_relacionado: 'taxa_desconto' }],
    ['campo-relacionado-inexistente.yaml', { campo_relacionado: 'taxa_desconto' }],
  ]
  for (const [arquivo, correcao] of CORRECOES) {
    it(`${arquivo} passa, corrigida a única violação (prova B)`, () => {
      const corrigido = {
        ...(carregar(join(FIXTURES, 'heuristicas', arquivo)) as Record<string, unknown>),
        ...correcao,
      }
      expect(HeuristicaEmArquivo.safeParse(corrigido).success).toBe(true)
      expect(cruzar(corrigido)).toEqual([])
    })
  }
})

describe('RF-108, divergência exige as visões lado a lado', () => {
  it('recusa divergencia true sem visoes, citando RF-108', () => {
    const erros = mensagens(
      join(FIXTURES, 'heuristicas', 'divergencia-sem-visoes.yaml'),
      'heuristicas',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-108')
    expect(erros[0]).toContain('duas visões')
  })

  it('recusa também uma visão só, porque lado a lado exige duas', () => {
    const base = carregar(
      join(FIXTURES, 'heuristicas', 'divergencia-sem-visoes.yaml'),
    ) as Record<string, unknown>
    base['visoes'] = [{ fonte: 'Fonte A de fixture', posicao: 'Posicao A' }]
    const r = HeuristicaEmArquivo.safeParse(base)
    expect(r.success).toBe(false)
    expect(r.success ? '' : r.error.issues[0]?.message).toContain('RF-108')
  })

  it('recusa visoes sem divergencia, que é a condição invertida', () => {
    const base = carregar(
      join(FIXTURES, 'heuristicas', 'divergencia-sem-visoes.yaml'),
    ) as Record<string, unknown>
    delete base['divergencia']
    base['visoes'] = [
      { fonte: 'Fonte A de fixture', posicao: 'Posicao A' },
      { fonte: 'Fonte B de fixture', posicao: 'Posicao B' },
    ]
    const r = HeuristicaEmArquivo.safeParse(base)
    expect(r.success).toBe(false)
    expect(r.success ? '' : r.error.issues[0]?.message).toContain('RF-108')
  })

  it('o refine de RF-108 não roda se outro campo estiver quebrado, e por isso a prova B existe', () => {
    const base = carregar(
      join(FIXTURES, 'heuristicas', 'divergencia-sem-visoes.yaml'),
    ) as Record<string, unknown>
    delete base['confianca']
    const r = HeuristicaEmArquivo.safeParse(base)
    expect(r.success).toBe(false)
    const mensagensDoErro = r.success ? [] : r.error.issues.map((i) => i.message)
    expect(mensagensDoErro.some((m) => m.includes('RF-108'))).toBe(false)
    expect(mensagensDoErro.some((m) => m.includes('confianca'))).toBe(true)
  })
})

describe('RF-116, evento declara a procedência que o bloco 1 do alerta exige', () => {
  it('recusa evento sem fonte, citando RF-116', () => {
    const erros = mensagens(join(FIXTURES, 'eventos', 'sem-fonte.yaml'), 'eventos')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-116')
    expect(erros[0]).toContain('fonte')
  })
})

describe('RF-111 e RP-007, evento não qualifica probabilidade de desfecho', () => {
  it('recusa qualificação de probabilidade na descricao, citando RF-111', () => {
    const erros = mensagens(join(FIXTURES, 'eventos', 'qualifica-probabilidade.yaml'), 'eventos')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-111')
    expect(erros[0]).toContain('RP-007')
  })

  it('recusa também no mecanismo, que é o outro campo inspecionado', () => {
    const base = carregar(
      join(FIXTURES, 'eventos', 'qualifica-probabilidade.yaml'),
    ) as Record<string, unknown>
    base['descricao'] = 'Fato registrado no documento, sem qualificar desfecho'
    base['mecanismo'] = 'A reversao tende a acontecer'
    const r = Evento.safeParse(base)
    expect(r.success).toBe(false)
    expect(r.success ? '' : r.error.issues[0]?.message).toContain('RF-111')
  })

  it('limite conhecido: probabilidade escrita em tipo passa, o filtro não olha lá (D-073)', () => {
    const base = carregar(
      join(FIXTURES, 'eventos', 'qualifica-probabilidade.yaml'),
    ) as Record<string, unknown>
    base['descricao'] = 'Fato registrado no documento, sem qualificar desfecho'
    base['tipo'] = 'processo com chance de reversao'
    expect(Evento.safeParse(base).success).toBe(true)
  })
})

describe('RP-007 e D-125, filtro de probabilidade em mecanismo, heurística e ajuda', () => {
  // Um caso por padrão, na ordem de PADROES_DE_PROBABILIDADE, e cada caso casa só
  // com o seu padrão. Assim nenhum padrão fica sem exercício, como o primeiro
  // ficou até a D-125, e padrão novo sem caso derruba o primeiro teste (D-074)
  const CASO_POR_PADRAO = [
    'O desfecho é provável',
    'O cenario mais provavel',
    'A reversao e improvavel',
    'Ha probabilidade de reversao',
    'Ha chance de reversao',
    'A taxa tende a subir',
    'A decisao deve reverter',
  ]

  const eventoBase = (): Record<string, unknown> =>
    carregar(join(FIXTURES, 'eventos', 'qualifica-probabilidade.yaml')) as Record<string, unknown>
  const heuristicaBase = (): Record<string, unknown> =>
    carregar(join(FIXTURES, 'heuristicas', 'qualifica-probabilidade.yaml')) as Record<
      string,
      unknown
    >
  const premissaBase = (): Record<string, unknown> => ({
    campo: 'taxa_desconto',
    obrigatorio: true,
    default: null,
  })
  const primeiraMensagem = (r: {
    success: boolean
    error?: { issues: { message: string }[] }
  }) => (r.success ? '' : (r.error?.issues[0]?.message ?? ''))

  it('existe um caso para cada padrão, nem a mais nem a menos', () => {
    expect(CASO_POR_PADRAO.length).toBe(PADROES_DE_PROBABILIDADE.length)
  })

  CASO_POR_PADRAO.forEach((caso, i) => {
    it(`padrão ${i + 1} casa sozinho com "${caso}" e é recusado nos quatro tipos de texto`, () => {
      const casam = PADROES_DE_PROBABILIDADE.flatMap((p, j) => (p.test(caso) ? [j] : []))
      expect(casam).toEqual([i])

      const mecanismo = Mecanismo.safeParse({ ...mecanismoValido(), texto: caso })
      expect(primeiraMensagem(mecanismo)).toContain(
        'RF-125, RP-007: texto qualifica probabilidade',
      )

      const heuristica = HeuristicaEmArquivo.safeParse({ ...heuristicaBase(), o_que_verificar: caso })
      expect(primeiraMensagem(heuristica)).toContain(
        'RF-106, RF-116, RP-007: o_que_verificar qualifica probabilidade',
      )

      const ajuda = PremissaDoUsuario.safeParse({ ...premissaBase(), ajuda: caso })
      expect(primeiraMensagem(ajuda)).toContain('RF-112, RP-007: ajuda qualifica probabilidade')

      const evento = Evento.safeParse({ ...eventoBase(), descricao: caso })
      expect(primeiraMensagem(evento)).toContain(
        'RF-111, RP-007: descricao qualifica probabilidade',
      )
    })
  })

  it('o padrão 1 pega maiúscula e "pouco provável", e não pega "é" dentro de palavra', () => {
    const [p1] = PADROES_DE_PROBABILIDADE
    expect(p1?.test('É provável que reverta')).toBe(true)
    expect(p1?.test('O desfecho é pouco provável')).toBe(true)
    // "é" colado a letra antes não é a palavra "é"
    expect(p1?.test('xé provável')).toBe(false)
  })

  it('a mensagem diz que quem pondera desfecho é o usuário, e não fala só de evento', () => {
    const msg = primeiraMensagem(
      Mecanismo.safeParse({ ...mecanismoValido(), texto: 'Ha chance de reversao' }),
    )
    expect(msg).toContain('Texto de conhecimento descreve fato e mecanismo')
    expect(msg).toContain('quem pondera desfecho é o usuário')
  })

  it('recusa no mecanismo, pela fixture, citando RF-125 e RP-007', () => {
    const erros = mensagens(
      join(FIXTURES, 'mecanismos', 'qualifica-probabilidade.yaml'),
      'mecanismos',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-125, RP-007')
    expect(erros[0]).toContain('mais provavel')
  })

  it('recusa no mecanismo em qualquer campo de texto, e não só em texto', () => {
    for (const [campo, valor] of [
      ['id', 'M-tende a'],
      ['modelo', 'ddm com chance de'],
      ['campo_relacionado', 'campo improvavel'],
    ] as const) {
      const r = Mecanismo.safeParse({ ...mecanismoValido(), [campo]: valor })
      expect(primeiraMensagem(r), campo).toContain(`RF-125, RP-007: ${campo} qualifica`)
    }
    const naLista = Mecanismo.safeParse({ ...mecanismoValido(), playbooks: ['setor tende a'] })
    expect(primeiraMensagem(naLista)).toContain('RF-125, RP-007: playbooks qualifica')
  })

  it('recusa na heurística, pela fixture, em o_que_verificar e em por_que_importa', () => {
    const erros = mensagens(
      join(FIXTURES, 'heuristicas', 'qualifica-probabilidade.yaml'),
      'heuristicas',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-106, RF-116, RP-007')
    expect(erros[0]).toContain('tende a')
    const r = HeuristicaEmArquivo.safeParse({
      ...heuristicaBase(),
      o_que_verificar: 'Item qualquer',
      por_que_importa: 'Ha probabilidade de reversao',
    })
    expect(primeiraMensagem(r)).toContain('RF-106, RF-116, RP-007: por_que_importa qualifica')
  })

  it('recusa na ajuda de premissa, pela fixture, citando RF-112 e RP-007', () => {
    const erros = mensagens(
      join(FIXTURES, 'playbooks', 'ajuda-qualifica-probabilidade.yaml'),
      'playbooks',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-112, RP-007')
    expect(erros[0]).toContain('chance de')
  })

  it('aprova texto que diz direção de efeito sem qualificar desfecho, nos três tipos', () => {
    const limpo = 'Texto sintetico: com o mesmo fluxo, taxa menor da valor presente maior'
    expect(Mecanismo.safeParse({ ...mecanismoValido(), texto: limpo }).success).toBe(true)
    expect(
      HeuristicaEmArquivo.safeParse({ ...heuristicaBase(), o_que_verificar: limpo, por_que_importa: limpo })
        .success,
    ).toBe(true)
    expect(PremissaDoUsuario.safeParse({ ...premissaBase(), ajuda: limpo }).success).toBe(true)
  })

  it('prova B: cada fixture passa, corrigida a única violação', () => {
    const heuristica = { ...heuristicaBase(), o_que_verificar: 'Item qualquer' }
    expect(HeuristicaEmArquivo.safeParse(heuristica).success).toBe(true)
    const playbook = carregar(
      join(FIXTURES, 'playbooks', 'ajuda-qualifica-probabilidade.yaml'),
    ) as { premissas_do_usuario: Record<string, unknown>[] }
    const [premissa] = playbook.premissas_do_usuario
    if (premissa !== undefined) premissa['ajuda'] = 'Texto sintetico de fixture'
    expect(Playbook.safeParse(playbook).success).toBe(true)
  })

  it('limite conhecido: campos fora do escopo da D-125 e palavras fora da lista passam', () => {
    // onde_olhar aponta documento e visoes.posicao é posição atribuída a fonte
    // nomeada (RF-108); "esperado" tem uso legítimo em retorno esperado do CAPM,
    // e "provavelmente" não foi medido. Rede, não prova (D-061)
    const ondeOlhar = HeuristicaEmArquivo.safeParse({
      ...heuristicaBase(),
      o_que_verificar: 'Item qualquer',
      onde_olhar: 'Secao com chance de reversao',
    })
    expect(ondeOlhar.success).toBe(true)
    for (const texto of ['O desfecho e esperado', 'O desfecho provavelmente se confirma']) {
      expect(Mecanismo.safeParse({ ...mecanismoValido(), texto }).success, texto).toBe(true)
    }
  })
})

describe('RP-007 e D-153, o filtro de probabilidade vale para a justificativa da nota, o aviso da faixa e o aviso do modo', () => {
  const NOTA = join(FIXTURES, 'notas', 'justificativa-qualifica-probabilidade.yaml')
  const FAIXA = join(FIXTURES, 'playbooks', 'faixa-aviso-qualifica-probabilidade.yaml')
  const MODO = join(FIXTURES, 'playbooks', 'modo-aviso-qualifica-probabilidade.yaml')

  // a primeira é a frase medida na inspeção de 29/11/2026, que passava na faixa
  const FRASES = ['A reversao e improvavel', 'Ha chance de reversao', 'A decisao deve reverter']
  const LIMPO = 'Texto sintetico de fixture, sem afirmacao sobre setor ou empresa'

  const notaBase = (): Record<string, unknown> => carregar(NOTA) as Record<string, unknown>
  // n_observacoes é contagem, e os números são de fixture, sem observação real
  const faixaBase = (): Record<string, unknown> => ({
    minimo: '0.09',
    maximo: '0.14',
    n_observacoes: 7,
    base: 'base de fixture, sem observação real',
    confianca: 'media',
    atualizado_em: '2026-08',
  })
  const modoBase = (): Record<string, unknown> => ({
    id: 'unico',
    label: 'Modo unico',
    precisao: 'reduzida',
  })
  const mensagensDe = (r: { success: boolean; error?: { issues: { message: string }[] } }) =>
    r.success ? [] : (r.error?.issues ?? []).map((i) => i.message)

  it('recusa na justificativa da nota, pela fixture, citando RF-109, RF-116 e RP-007', () => {
    expect(mensagens(NOTA, 'notas')).toEqual([
      'RF-109, RF-116, RP-007: justificativa qualifica probabilidade ("chance de"). ' +
        'Texto de conhecimento descreve fato e mecanismo, e quem pondera desfecho é o usuário',
    ])
  })

  it('recusa no aviso da faixa de referência, pela fixture, citando RF-113, RF-116 e RP-007', () => {
    expect(mensagens(FAIXA, 'playbooks')).toEqual([
      'RF-113, RF-116, RP-007: faixa_referencia.aviso qualifica probabilidade ("chance de"). ' +
        'Texto de conhecimento descreve fato e mecanismo, e quem pondera desfecho é o usuário',
    ])
  })

  it('recusa no aviso_obrigatorio do modo, pela fixture, citando RF-105 e RP-007', () => {
    expect(mensagens(MODO, 'playbooks')).toEqual([
      'RF-105, RP-007: aviso_obrigatorio qualifica probabilidade ("chance de"). ' +
        'Texto de conhecimento descreve fato e mecanismo, e quem pondera desfecho é o usuário',
    ])
  })

  it('cada fixture passa, corrigida a única violação', () => {
    expect(Nota.safeParse({ ...notaBase(), justificativa: LIMPO }).success).toBe(true)
    const daFaixa = carregar(FAIXA) as {
      premissas_do_usuario: { faixa_referencia: Record<string, unknown> }[]
    }
    const faixa = daFaixa.premissas_do_usuario[0]?.faixa_referencia
    expect(faixa?.['aviso']).toBeDefined()
    if (faixa !== undefined) faixa['aviso'] = LIMPO
    expect(Playbook.safeParse(daFaixa).success).toBe(true)
    const doModo = carregar(MODO) as { modos: Record<string, unknown>[] }
    const modo = doModo.modos[0]
    expect(modo?.['aviso_obrigatorio']).toBeDefined()
    if (modo !== undefined) modo['aviso_obrigatorio'] = LIMPO
    expect(Playbook.safeParse(doModo).success).toBe(true)
  })

  it('recusa cada frase nos três campos, direto no schema, com uma mensagem só', () => {
    for (const frase of FRASES) {
      const daNota = mensagensDe(Nota.safeParse({ ...notaBase(), justificativa: frase }))
      expect(daNota, frase).toHaveLength(1)
      expect(daNota[0], frase).toContain('RF-109, RF-116, RP-007: justificativa qualifica')
      const daFaixa = mensagensDe(FaixaReferencia.safeParse({ ...faixaBase(), aviso: frase }))
      expect(daFaixa, frase).toHaveLength(1)
      expect(daFaixa[0], frase).toContain('RF-113, RF-116, RP-007: faixa_referencia.aviso qualifica')
      const doModo = mensagensDe(
        ModoGranularidade.safeParse({ ...modoBase(), aviso_obrigatorio: frase }),
      )
      expect(doModo, frase).toHaveLength(1)
      expect(doModo[0], frase).toContain('RF-105, RP-007: aviso_obrigatorio qualifica')
    }
  })

  it('texto que não qualifica desfecho passa nos três campos', () => {
    expect(Nota.safeParse({ ...notaBase(), justificativa: LIMPO }).success).toBe(true)
    expect(FaixaReferencia.safeParse({ ...faixaBase(), aviso: LIMPO }).success).toBe(true)
    expect(FaixaReferencia.safeParse(faixaBase()).success).toBe(true)
    expect(ModoGranularidade.safeParse({ ...modoBase(), aviso_obrigatorio: LIMPO }).success).toBe(
      true,
    )
  })

  it('o filtro valorativo continua valendo nos três campos, e a mensagem cita os dois requisitos (D-074)', () => {
    const valorativo = 'Texto sintetico de fixture com papel barato'
    expect(mensagensDe(Nota.safeParse({ ...notaBase(), justificativa: valorativo }))).toEqual([
      expect.stringContaining('RF-109, RF-116, RP-004, D-061: justificativa usa vocabulário valorativo'),
    ])
    expect(mensagensDe(FaixaReferencia.safeParse({ ...faixaBase(), aviso: valorativo }))).toEqual([
      expect.stringContaining(
        'RF-113, RF-116, RP-004, D-061: faixa_referencia.aviso usa vocabulário valorativo',
      ),
    ])
    expect(
      mensagensDe(ModoGranularidade.safeParse({ ...modoBase(), aviso_obrigatorio: valorativo })),
    ).toEqual([
      expect.stringContaining('RF-105, RP-004, D-061: aviso_obrigatorio usa vocabulário valorativo'),
    ])
  })

  it('a proteção da RF-105 continua reprovando modo reduzido sem aviso, e só por isso', () => {
    expect(mensagensDe(ModoGranularidade.safeParse(modoBase()))).toEqual([
      'RF-105: modo unico tem precisao reduzida e precisa de aviso_obrigatorio, ' +
        'exibido antes da seleção',
    ])
  })
})

describe('RF-112 e RP-006, nenhum item de conhecimento contém valor de premissa', () => {
  it('recusa premissa com default preenchido', () => {
    const erros = mensagens(join(FIXTURES, 'playbooks', 'premissa-com-valor.yaml'), 'playbooks')
    expect(erros.length).toBeGreaterThan(0)
    expect(erros.join(' ')).toContain('RF-112')
    expect(erros.join(' ')).toMatch(/RP-003|RP-006/)
  })

  it('recusa chave nova que carregue valor, que é por onde a premissa escaparia', () => {
    // a lista de chaves é fechada, então valor_sugerido nem chega a ser lido como número
    const erros = validarArquivo(
      join(FIXTURES, 'playbooks', 'premissa-chave-nova.yaml'),
      'playbooks',
    ).map((p) => p.mensagem)
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-112')
    expect(erros[0]).toContain('RP-006')
  })
})

describe('RF-112 e D-111, número em texto de heurística só entra com fonte', () => {
  // heurística válida em todo o resto, para o refine do objeto rodar (D-073)
  const base = (): Record<string, unknown> => ({
    id: 'H-911',
    aplica_em: ['release_resultados'],
    onde_olhar: 'Secao qualquer do release',
    o_que_verificar: 'Item qualquer',
    por_que_importa: 'Altera o fluxo projetado',
    acao_do_agente: 'sinalizar_ao_usuario',
    severidade: 'informativo',
    confianca: 'alta',
  })
  const FONTE = 'Fixture de teste'

  function erros(objeto: Record<string, unknown>): string[] {
    const r = Heuristica.safeParse(objeto)
    return r.success ? [] : r.error.issues.map((i) => i.message)
  }

  // [texto, tem número que a regra olha em o_que_verificar e por_que_importa,
  //  é barrado em onde_olhar]
  const CASOS: [string, boolean, boolean][] = [
    ['Use taxa de desconto de 12%', true, true],
    ['taxa de 0,12', true, false],
    ['inadimplência acima de 90 dias', false, false],
    ['Notas Explicativas, item 24', false, false],
    ['3 a 5 anos', false, false],
    ['Basileia mínimo regulatório de 10,5% (Resolução CMN 4.958)', true, true],
    ['multa de R$ 2,3 bilhões reportada no ITR', true, true],
    ['Nota 24.1 do ITR', true, false],
  ]

  it('a base passa, com e sem fonte, então toda reprovação abaixo vem do campo trocado', () => {
    expect(erros(base())).toEqual([])
    expect(erros({ ...base(), fonte: FONTE })).toEqual([])
  })

  for (const campo of ['o_que_verificar', 'por_que_importa'] as const) {
    for (const [frase, temNumero] of CASOS) {
      if (temNumero) {
        it(`${campo} sem fonte recusa "${frase}", citando RF-112 (prova A)`, () => {
          const e = erros({ ...base(), [campo]: frase })
          expect(e.length).toBe(1)
          expect(e[0]).toContain('RF-112')
          expect(e[0]).toContain('D-111')
          expect(e[0]).toContain(campo)
          expect(e[0]).toContain('heurística')
          expect(e[0]).not.toContain(
            'Texto de conhecimento não carrega valor de premissa, nem como exemplo',
          )
        })
        it(`${campo} com fonte aceita "${frase}", corrigida a única violação (prova B)`, () => {
          expect(erros({ ...base(), [campo]: frase, fonte: FONTE })).toEqual([])
        })
      } else {
        it(`${campo} aceita "${frase}" sem fonte e com fonte`, () => {
          expect(erros({ ...base(), [campo]: frase })).toEqual([])
          expect(erros({ ...base(), [campo]: frase, fonte: FONTE })).toEqual([])
        })
      }
    }
  }

  for (const [frase, , barradoEmOndeOlhar] of CASOS) {
    if (barradoEmOndeOlhar) {
      for (const comFonte of [false, true]) {
        const rotulo = comFonte ? 'com fonte' : 'sem fonte'
        it(`onde_olhar ${rotulo} recusa "${frase}", citando RF-112 (prova A)`, () => {
          const objeto = { ...base(), onde_olhar: frase, ...(comFonte ? { fonte: FONTE } : {}) }
          const e = erros(objeto)
          expect(e.length).toBe(1)
          expect(e[0]).toContain('RF-112')
          expect(e[0]).toContain('D-111')
          expect(e[0]).toContain('onde_olhar')
          expect(e[0]).not.toContain(
            'Texto de conhecimento não carrega valor de premissa, nem como exemplo',
          )
        })
        it(`onde_olhar ${rotulo}: voltar o texto da base faz passar (prova B)`, () => {
          const objeto = { ...base(), ...(comFonte ? { fonte: FONTE } : {}) }
          expect(erros(objeto)).toEqual([])
        })
      }
    } else {
      it(`onde_olhar aceita "${frase}" sem fonte e com fonte`, () => {
        expect(erros({ ...base(), onde_olhar: frase })).toEqual([])
        expect(erros({ ...base(), onde_olhar: frase, fonte: FONTE })).toEqual([])
      })
    }
  }

  it('recusa pelo validador completo, citando RF-112 (prova A da fixture)', () => {
    const e = mensagens(join(FIXTURES, 'heuristicas', 'valor-sem-fonte.yaml'), 'heuristicas')
    expect(e.length).toBe(1)
    expect(e[0]).toContain('RF-112')
    expect(e[0]).toContain('o_que_verificar')
  })

  it('a fixture com fonte passa no validador completo (prova B da fixture)', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'd111-'))
    const copia = join(pasta, 'valor-sem-fonte.yaml')
    copyFileSync(join(FIXTURES, 'heuristicas', 'valor-sem-fonte.yaml'), copia)
    writeFileSync(copia, `${readFileSync(copia, 'utf8')}fonte: "${FONTE}"\n`)
    expect(mensagens(copia, 'heuristicas')).toEqual([])
  })

  it('o refine de fonte não roda com outro campo quebrado (D-073); onde_olhar roda', () => {
    const objeto: Record<string, unknown> = {
      ...base(),
      o_que_verificar: 'taxa de 12%',
      onde_olhar: 'R$ 5 no release',
    }
    delete objeto['confianca']
    const e = erros(objeto)
    expect(e.some((m) => m.includes('o_que_verificar'))).toBe(false)
    expect(e.some((m) => m.includes('onde_olhar'))).toBe(true)
    expect(e.some((m) => m.includes('confianca'))).toBe(true)
  })

  it('limite conhecido: inteiro e número por extenso passam sem fonte (D-111)', () => {
    expect(erros({ ...base(), o_que_verificar: 'Use horizonte de 5 anos' })).toEqual([])
    expect(erros({ ...base(), por_que_importa: 'Use doze por cento de desconto' })).toEqual([])
  })

  it('limite conhecido: decimal solto em onde_olhar passa, porque o campo aceita decimal', () => {
    expect(erros({ ...base(), onde_olhar: 'taxa de 0,12' })).toEqual([])
  })
})

describe('RF-421 e D-040, flag booleana de premissa é proibida', () => {
  it('recusa premissa declarada como booleano', () => {
    const erros = mensagens(join(FIXTURES, 'playbooks', 'premissa-booleana.yaml'), 'playbooks')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-421')
    expect(erros[0]).toContain('D-040')
  })
})

describe('D-114 e D-116, tipo de premissa é lista fechada: lista_por_ano e escolha', () => {
  function premissa(extra: Record<string, unknown>) {
    return PremissaDoUsuario.safeParse({
      campo: 'premissa_de_teste',
      obrigatorio: true,
      default: null,
      ...extra,
    })
  }

  it('aceita os dois tipos, e premissa sem tipo continua valendo', () => {
    expect(premissa({ tipo: 'lista_por_ano' }).success).toBe(true)
    expect(premissa({ tipo: 'escolha', subcampos: ['nominal', 'real'] }).success).toBe(true)
    expect(premissa({}).success).toBe(true)
  })

  it('recusa tipo fora da lista, que seria lugar para valor com nome de tipo', () => {
    const r = premissa({ tipo: 'taxa_de_12' })
    expect(r.error?.issues[0]?.message).toContain('RF-112, D-114')
    expect(r.error?.issues[0]?.message).toContain('taxa_de_12')
  })

  it('booleano continua recusado citando RF-421, e não a lista de tipos', () => {
    const r = premissa({ tipo: 'booleano' })
    expect(r.error?.issues.length).toBe(1)
    expect(r.error?.issues[0]?.message).toContain('RF-421')
    expect(premissa({ tipo: 'boolean' }).error?.issues[0]?.message).toContain('RF-421')
  })

  it('recusa escolha com uma opção só ou sem opções, pela fixture e em memória', () => {
    const erros = mensagens(join(FIXTURES, 'playbooks', 'escolha-sem-opcoes.yaml'), 'playbooks')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('pelo menos duas')
    expect(premissa({ tipo: 'escolha' }).error?.issues[0]?.message).toContain('pelo menos duas')
    // duas entradas iguais são uma opção só
    const repetida = premissa({ tipo: 'escolha', subcampos: ['nominal', 'nominal'] })
    expect(repetida.error?.issues[0]?.message).toContain('opções distintas')
  })

  it('horizonte_anos declarado como lista não dá tamanho à lista_por_ano', () => {
    const doc = carregar(join(FIXTURES, 'playbooks', 'lista-por-ano-sem-horizonte.yaml')) as {
      premissas_do_usuario: Record<string, unknown>[]
    }
    doc.premissas_do_usuario.push({
      campo: 'horizonte_anos',
      obrigatorio: true,
      tipo: 'lista_por_ano',
      default: null,
    })
    const mensagens = Playbook.safeParse(doc).error?.issues.map((i) => i.message) ?? []
    expect(mensagens.some((m) => m.includes('horizonte_anos como valor único'))).toBe(true)
  })

  it('recusa opção de escolha com número, pela fixture', () => {
    const erros = mensagens(join(FIXTURES, 'playbooks', 'escolha-com-valor.yaml'), 'playbooks')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-112, RP-006: subcampos contém')
  })

  it('recusa lista_por_ano sem horizonte_anos no playbook, pela fixture', () => {
    const erros = mensagens(
      join(FIXTURES, 'playbooks', 'lista-por-ano-sem-horizonte.yaml'),
      'playbooks',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-112, D-116')
    expect(erros[0]).toContain('serie_de_fixture')
    const doc = carregar(join(FIXTURES, 'playbooks', 'lista-por-ano-sem-horizonte.yaml'))
    expect(Playbook.safeParse(doc).error?.issues[0]?.path).toEqual(['premissas_do_usuario'])
  })

  // Prova B da D-073: corrigida a única violação, cada fixture passa
  it('escolha-sem-opcoes passa com duas opções (prova B)', () => {
    const doc = carregar(join(FIXTURES, 'playbooks', 'escolha-sem-opcoes.yaml')) as {
      premissas_do_usuario: Record<string, unknown>[]
    }
    doc.premissas_do_usuario[0]!['subcampos'] = ['opcao_a', 'opcao_b']
    expect(Playbook.safeParse(doc).success).toBe(true)
  })

  it('escolha-com-valor passa com nomes sem número (prova B)', () => {
    const doc = carregar(join(FIXTURES, 'playbooks', 'escolha-com-valor.yaml')) as {
      premissas_do_usuario: Record<string, unknown>[]
    }
    doc.premissas_do_usuario[0]!['subcampos'] = ['opcao_a', 'opcao_b']
    expect(Playbook.safeParse(doc).success).toBe(true)
  })

  it('lista-por-ano-sem-horizonte passa com horizonte_anos declarado (prova B)', () => {
    const doc = carregar(join(FIXTURES, 'playbooks', 'lista-por-ano-sem-horizonte.yaml')) as {
      premissas_do_usuario: Record<string, unknown>[]
    }
    doc.premissas_do_usuario.push({ campo: 'horizonte_anos', obrigatorio: true, default: null })
    expect(Playbook.safeParse(doc).success).toBe(true)
  })
})

describe('RF-105, modo de granularidade reduzida exige aviso', () => {
  it('recusa modo de precisão reduzida sem aviso_obrigatorio', () => {
    const erros = mensagens(
      join(FIXTURES, 'playbooks', 'modo-reduzido-sem-aviso.yaml'),
      'playbooks',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-105')
    expect(erros[0]).toContain('aviso_obrigatorio')
  })
})

describe('RF-113 e D-024, faixa de referência é sempre setorial', () => {
  it('recusa faixa que carrega ativo', () => {
    const erros = mensagens(join(FIXTURES, 'playbooks', 'faixa-por-ativo.yaml'), 'playbooks')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-113')
    expect(erros[0]).toContain('D-024')
  })
})

describe('D-058, taxa em arquivo de conhecimento é texto entre aspas', () => {
  it('recusa taxa de faixa escrita sem aspas, que o YAML entrega como float', () => {
    const erros = mensagens(join(FIXTURES, 'playbooks', 'taxa-sem-aspas.yaml'), 'playbooks')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('D-045')
    expect(erros[0]).toContain('D-058')
    expect(erros[0]).toContain('minimo')
  })
})

describe('D-059, null explícito declara ausência deliberada', () => {
  it('aceita faixa_referencia: null, que é o caso de preco_normalizado_lp por D-014', () => {
    const comNull = {
      campo: 'preco_normalizado_lp',
      obrigatorio: true,
      default: null,
      faixa_referencia: null,
    }
    expect(PremissaDoUsuario.safeParse(comNull).success).toBe(true)
  })

  it('aceita também a omissão da chave, que é ausência sem declaração', () => {
    const semChave = { campo: 'taxa_desconto', obrigatorio: true, default: null }
    expect(PremissaDoUsuario.safeParse(semChave).success).toBe(true)
  })
})

describe('D-071, modos e heuristicas_de_leitura são opcionais', () => {
  it('aceita playbook sem modos, e RF-105 continua de pé para quando existir modo reduzido', () => {
    const base = carregar(join(FIXTURES, 'playbooks', 'premissa-com-valor.yaml')) as Record<
      string,
      unknown
    >
    base['premissas_do_usuario'] = [{ campo: 'taxa_desconto', obrigatorio: true, default: null }]
    delete base['modos']
    delete base['heuristicas_de_leitura']
    expect(Playbook.safeParse(base).success).toBe(true)
  })

  it('aceita null explícito, que é como a ausência deliberada se declara (D-059)', () => {
    const base = carregar(join(FIXTURES, 'playbooks', 'premissa-com-valor.yaml')) as Record<
      string,
      unknown
    >
    base['premissas_do_usuario'] = [{ campo: 'taxa_desconto', obrigatorio: true, default: null }]
    base['modos'] = null
    base['heuristicas_de_leitura'] = null
    base['horizonte_projecao'] = null
    expect(Playbook.safeParse(base).success).toBe(true)
  })

  it('a proteção de RF-105 continua reprovando modo reduzido sem aviso', () => {
    const erros = mensagens(
      join(FIXTURES, 'playbooks', 'modo-reduzido-sem-aviso.yaml'),
      'playbooks',
    )
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-105')
  })
})

describe('D-061, texto exibido ao usuário passa por filtro de RP-004', () => {
  it('recusa vocabulário valorativo em campo de interface', () => {
    const erros = mensagens(join(FIXTURES, 'playbooks', 'texto-valorativo.yaml'), 'playbooks')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RP-004')
    expect(erros[0]).toContain('D-061')
    expect(erros[0]).toContain('barata')
  })

  it('deixa passar metodologia legítima que usa as mesmas palavras', () => {
    const legitimos = [
      'O fluxo de caixa descontado usa a taxa que você informou',
      'O custo de oportunidade do capital vem da composição por CAPM',
    ]
    for (const frase of legitimos) {
      expect(texto('motivo', 'RF-104').safeParse(frase).success).toBe(true)
    }
  })

  it('pega o valorativo quando a palavra não vem na colocação metodológica', () => {
    const r = texto('motivo', 'RF-104').safeParse('Ativo descontado frente aos pares')
    expect(r.success).toBe(false)
  })

  it('olha toda ocorrência: a colocação metodológica na primeira não libera a segunda', () => {
    // revisão da PR #17: o filtro parava na primeira ocorrência de cada gatilho
    for (const frase of [
      'fluxo descontado, com pagamento anual e projecao de longo prazo, ativo descontado',
      'custo de oportunidade e depois uma oportunidade de compra',
    ]) {
      const r = texto('motivo', 'RF-104').safeParse(frase)
      expect(r.success, frase).toBe(false)
      expect(r.error?.issues[0]?.message).toContain('RP-004')
    }
    expect(
      texto('motivo', 'RF-104').safeParse('fluxo descontado e valor descontado').success,
    ).toBe(true)
  })

  it('gatilho escrito já com flag g não quebra a construção nem perde ocorrência', () => {
    const gatilho = /\bbarat[oa]s?\b/gi
    gatilho.lastIndex = 5
    const busca = paraBuscaGlobal(gatilho)
    expect(busca.flags).toBe('gi')
    expect(busca).not.toBe(gatilho)
    expect([...'barato e barata'.matchAll(busca)].map((m) => m.index)).toEqual([0, 9])
    expect(paraBuscaGlobal(/x/i).flags).toBe('gi')
  })

  it('o filtro não substitui revisão: paráfrase passa limpo, e isso é declarado na D-061', () => {
    const parafrase = 'o desenlace positivo para o emissor é o cenário natural'
    expect(texto('motivo', 'RF-104').safeParse(parafrase).success).toBe(true)
  })
})

describe('D-062, o filtro é o padrão e não a exceção', () => {
  // valores de enum: mutar estes reprova por enum inválido, não por RP-004, então
  // ficam de fora para o teste medir o que promete medir
  const CAMINHOS_DE_ENUM = [
    'multiplos_bloqueados.0.severidade',
    'horizonte_projecao.tipo',
    'modos.0.precisao',
    'premissas_do_usuario.0.composicao_disponivel',
    'heuristicas_de_leitura.0.severidade',
    'heuristicas_de_leitura.0.confianca',
  ]

  function folhasDeTexto(no: unknown, prefixo = ''): string[] {
    if (typeof no === 'string') return [prefixo]
    if (Array.isArray(no)) {
      return no.flatMap((item, i) => folhasDeTexto(item, `${prefixo}${prefixo ? '.' : ''}${i}`))
    }
    if (typeof no === 'object' && no !== null) {
      return Object.entries(no).flatMap(([chave, valor]) =>
        folhasDeTexto(valor, `${prefixo}${prefixo ? '.' : ''}${chave}`),
      )
    }
    return []
  }

  function comValorativo(base: unknown, caminho: string): unknown {
    const copia = structuredClone(base) as Record<string, unknown>
    const partes = caminho.split('.')
    let no: Record<string, unknown> = copia
    for (const parte of partes.slice(0, -1)) {
      no = no[parte] as Record<string, unknown>
    }
    const ultima = partes[partes.length - 1]
    if (ultima !== undefined) no[ultima] = 'papel barato frente aos pares'
    return copia
  }

  it('todo campo de texto livre do playbook recusa vocabulário valorativo', () => {
    const base = carregar(join(FIXTURES, 'playbooks', 'premissa-com-valor.yaml')) as Record<
      string,
      unknown
    >
    // conceito entra na base para o campo novo da D-135 ser coberto também
    base['premissas_do_usuario'] = [
      { campo: 'taxa_desconto', conceito: 'taxa_de_desconto', obrigatorio: true, default: null },
    ]
    expect(Playbook.safeParse(base).success).toBe(true)

    const caminhos = folhasDeTexto(base).filter((c) => !CAMINHOS_DE_ENUM.includes(c))
    expect(caminhos.length).toBeGreaterThan(15)

    const passaram: string[] = []
    for (const caminho of caminhos) {
      const resultado = Playbook.safeParse(comValorativo(base, caminho))
      const pegouRp004 =
        !resultado.success &&
        resultado.error.issues.some((i) => i.message.includes('RP-004'))
      if (!pegouRp004) passaram.push(caminho)
    }
    // lista de exceções internas declaradas hoje: vazia
    expect(passaram).toEqual([])
  })

  it('textoInterno é a porta de saída declarada, e não filtra', () => {
    const interno = textoInterno('validador', 'RF-102', 'nome de função, nunca vira tela')
    expect(interno.safeParse('papel barato frente aos pares').success).toBe(true)
  })

  it('os gatilhos novos da D-062 pegam subavaliação e a família', () => {
    for (const frase of [
      'Concessões próximas do vencimento aparentam subavaliação',
      'ativo sobreavaliado frente aos pares',
      'papel subprecificado no setor',
      'ação sobrevalorizada',
    ]) {
      expect(texto('motivo', 'RF-104').safeParse(frase).success).toBe(false)
    }
  })
})

describe('RF-109 e D-020, nota restringe mas não amplia nem altera regra dura', () => {
  it('recusa nota que altera regra dura, direto no schema', () => {
    const erros = mensagens(join(FIXTURES, 'notas', 'altera-regra-dura.yaml'), 'notas')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-109')
    expect(erros[0]).toContain('D-020')
  })

  it('recusa nota que amplia a lista de modelos, na validação cruzada com o playbook', () => {
    const nota = join(FIXTURES, 'notas', 'amplia-modelos.yaml')
    const playbook = join(CONHECIMENTO, 'playbooks', 'commodities-b3.yaml')
    const problemas = validarNotasContraPlaybooks(
      [{ caminho: nota, documento: carregar(nota) }],
      [{ caminho: playbook, documento: carregar(playbook) }],
    )
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('RF-109')
    expect(problemas[0]?.mensagem).toContain('ddm')
  })

  it('deixa passar nota que apenas restringe', () => {
    const playbook = join(CONHECIMENTO, 'playbooks', 'commodities-b3.yaml')
    const restritiva = {
      id: 'NA-007',
      ativo: 'KLBN11',
      tipo: 'caracteristica_estrutural',
      playbook: 'commodities-b3',
      sobreescreve: { modelos_habilitados: ['fcff_normalizado'] },
      justificativa: 'Modelo verticalizado com receita relevante fora de celulose',
      confianca: 'alta',
      fonte: 'Analise propria',
    }
    const problemas = validarNotasContraPlaybooks(
      [{ caminho: 'memoria', documento: restritiva }],
      [{ caminho: playbook, documento: carregar(playbook) }],
    )
    expect(problemas).toEqual([])
  })

  // o schema da nota tira os espaços das pontas, e a checagem cruzada compara do
  // mesmo jeito (revisão da PR #25)
  const notaRestritiva = (playbook: string, modelo: string) => ({
    id: 'NA-901',
    playbook,
    sobreescreve: { modelos_habilitados: [modelo] },
  })
  const commodities = () => {
    const caminho = join(CONHECIMENTO, 'playbooks', 'commodities-b3.yaml')
    return [{ caminho, documento: carregar(caminho) }]
  }

  it('playbook e modelo com espaço nas pontas passam, se sem o espaço são válidos', () => {
    const nota = notaRestritiva(' commodities-b3 ', ' fcff_normalizado ')
    expect(validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], commodities()))
      .toEqual([])
  })

  it('playbook desconhecido continua recusado, com ou sem espaço', () => {
    const nota = notaRestritiva(' playbook-que-nao-existe ', 'fcff_normalizado')
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], commodities()).map(
        (p) => p.mensagem,
      ),
    ).toEqual(['RF-109: nota aponta para playbook playbook-que-nao-existe, que não existe'])
  })

  it('modelo que amplia a lista continua recusado, com ou sem espaço', () => {
    const nota = notaRestritiva('commodities-b3', ' ddm ')
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], commodities()).map(
        (p) => p.mensagem,
      ),
    ).toEqual([
      'RF-109, D-020: nota inclui o modelo ddm, que o playbook commodities-b3 não habilita. ' +
        'Nota restringe a lista, nunca amplia',
    ])
  })

  // D-153: a conferência de que o playbook existe vale para toda nota que declara
  // `playbook`. Antes ela só rodava quando a nota restringia modelos
  it('recusa nota que aponta para playbook inexistente sem restringir modelos, e a fixture quebra só essa regra (D-153)', () => {
    const nota = join(FIXTURES, 'notas', 'playbook-inexistente.yaml')
    expect(mensagens(nota, 'notas')).toEqual([])
    const documento = carregar(nota) as Record<string, unknown>
    expect(documento['sobreescreve']).toBeUndefined()
    expect(
      validarNotasContraPlaybooks([{ caminho: nota, documento }], playbooksDoRepositorio()),
    ).toEqual([
      {
        arquivo: nota,
        campo: 'playbook',
        mensagem: 'RF-109: nota aponta para playbook playbook-que-nao-existe, que não existe',
      },
    ])
  })

  it('a mesma nota com `sobreescreve` vazio também é recusada (D-153)', () => {
    const nota = { id: 'NA-902', playbook: 'playbook-que-nao-existe', sobreescreve: {} }
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], commodities()).map(
        (p) => p.mensagem,
      ),
    ).toEqual(['RF-109: nota aponta para playbook playbook-que-nao-existe, que não existe'])
  })

  it('nota sem `playbook` e sem restrição continua sem a conferência (D-153)', () => {
    const nota = { id: 'NA-902' }
    expect(validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], commodities()))
      .toEqual([])
  })

  // Classificação dos sobreviventes da mutação da etapa (D-153): a checagem fraca, da
  // nota sem `playbook`, e a nota que a leitura mínima não lê não tinham exercício, e
  // a diferença entre a lista do playbook e a união só aparecia pelo CLI
  it('nota sem `playbook` que restringe modelos continua na checagem fraca, contra a união dos playbooks (D-153)', () => {
    const nota = (modelo: string) => ({
      id: 'NA-902',
      sobreescreve: { modelos_habilitados: [modelo] },
    })
    const cruzar = (modelo: string) =>
      validarNotasContraPlaybooks(
        [{ caminho: 'memoria', documento: nota(modelo) }],
        playbooksDoRepositorio(),
      ).map((p) => p.mensagem)
    // ddm não é de commodities-b3, e passa porque outro playbook do repositório o habilita
    expect(cruzar('ddm')).toEqual([])
    expect(cruzar('modelo_que_nao_existe')).toEqual([
      'RF-109, D-020: nota inclui o modelo modelo_que_nao_existe, que nenhum playbook do ' +
        'repositório habilita. Nota restringe a lista, nunca amplia',
    ])
  })

  it('com `playbook` declarado a comparação é com a lista dele, e não com a união dos playbooks (D-153)', () => {
    const nota = notaRestritiva('commodities-b3', 'ddm')
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], playbooksDoRepositorio()).map(
        (p) => p.mensagem,
      ),
    ).toEqual([
      'RF-109, D-020: nota inclui o modelo ddm, que o playbook commodities-b3 não habilita. ' +
        'Nota restringe a lista, nunca amplia',
    ])
  })

  it('nota que a leitura mínima não lê é pulada sem derrubar a checagem das outras, e quem a reprova é o schema (D-153)', () => {
    const fixture = join(FIXTURES, 'notas', 'playbook-inexistente.yaml')
    const boa = carregar(fixture) as Record<string, unknown>
    // sem `playbook`, e com a lista de modelos escrita como texto, e não como lista
    const torta = { ...boa, playbook: undefined, sobreescreve: { modelos_habilitados: 'ddm' } }
    expect(Nota.safeParse(torta).success).toBe(false)
    expect(
      validarNotasContraPlaybooks(
        [
          { caminho: 'torta', documento: torta },
          { caminho: fixture, documento: boa },
        ],
        playbooksDoRepositorio(),
      ).map((p) => p.arquivo),
    ).toEqual([fixture])
  })

  // Segundo acréscimo à D-153, item 1: playbook com `id` legível e lista de modelos
  // ilegível existe. O defeito é da lista, reportado no playbook, e a nota que aponta
  // para ele não recebe a mensagem de que o playbook não existe
  const DEFEITO_DA_LISTA =
    'RF-109: playbook sem id ou sem modelos_habilitados legíveis. ' +
    'Sem essa lista não há como verificar se alguma nota amplia os modelos'
  const bancosComListaIlegivel = () => [
    ...commodities(),
    { caminho: 'bancos-b3.yaml', documento: { id: 'bancos-b3', modelos_habilitados: 'ddm' } },
  ]

  it('playbook com id legível e lista de modelos ilegível não vira "não existe" na nota, e o defeito continua no playbook (D-153)', () => {
    const nota = { id: 'NA-902', playbook: 'bancos-b3' }
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], bancosComListaIlegivel()),
    ).toEqual([{ arquivo: 'bancos-b3.yaml', campo: 'modelos_habilitados', mensagem: DEFEITO_DA_LISTA }])
  })

  it('a comparação de modelos não roda para a nota desse playbook, nem contra a união dos outros (D-153)', () => {
    // nem o modelo que a união dos outros playbooks tem, nem o que ela não tem
    for (const modelo of ['fcff_normalizado', 'modelo_que_nao_existe']) {
      const nota = notaRestritiva('bancos-b3', modelo)
      expect(
        validarNotasContraPlaybooks(
          [{ caminho: 'memoria', documento: nota }],
          bancosComListaIlegivel(),
        ).map((p) => p.mensagem),
        modelo,
      ).toEqual([DEFEITO_DA_LISTA])
    }
  })

  it('playbook sem a chave da lista de modelos também existe, pelo id (D-153)', () => {
    const playbooks = [...commodities(), { caminho: 'bancos-b3.yaml', documento: { id: ' bancos-b3 ' } }]
    const nota = { id: 'NA-902', playbook: 'bancos-b3' }
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], playbooks).map(
        (p) => p.mensagem,
      ),
    ).toEqual([DEFEITO_DA_LISTA])
  })

  it('com um playbook de lista ilegível na pasta, a nota que aponta para outro, que não existe, continua recusada (D-153)', () => {
    const nota = { id: 'NA-902', playbook: 'playbook-que-nao-existe' }
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], bancosComListaIlegivel()),
    ).toEqual([
      { arquivo: 'bancos-b3.yaml', campo: 'modelos_habilitados', mensagem: DEFEITO_DA_LISTA },
      {
        arquivo: 'memoria',
        campo: 'playbook',
        mensagem: 'RF-109: nota aponta para playbook playbook-que-nao-existe, que não existe',
      },
    ])
  })

  // Segundo acréscimo à D-153, item 2: "não existe" só se afirma com a leitura
  // inteira. Com playbook que não carregou, ou sem `id` legível, o playbook da nota
  // pode ser justamente esse
  const foraDosLidos = (id: string) =>
    `RF-109: nota aponta para playbook ${id}, que não está entre os playbooks lidos. ` +
    'Há playbook que não pôde ser lido ou que não tem id legível'

  it('com playbook sem id legível, a nota que aponta para fora dos lidos não ouve "não existe" (D-153)', () => {
    const playbooks = [
      ...commodities(),
      { caminho: 'sem-id.yaml', documento: { modelos_habilitados: ['ddm'] } },
    ]
    const nota = { id: 'NA-902', playbook: 'bancos-b3' }
    expect(validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], playbooks)).toEqual([
      { arquivo: 'sem-id.yaml', campo: 'modelos_habilitados', mensagem: DEFEITO_DA_LISTA },
      { arquivo: 'memoria', campo: 'playbook', mensagem: foraDosLidos('bancos-b3') },
    ])
  })

  it('com playbook que não pôde ser lido, a nota que aponta para fora dos lidos não ouve "não existe" (D-153)', () => {
    const nota = { id: 'NA-902', playbook: 'quebrado' }
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], playbooksDoRepositorio(), [
        'quebrado.yaml',
      ]),
    ).toEqual([{ arquivo: 'memoria', campo: 'playbook', mensagem: foraDosLidos('quebrado') }])
  })

  it('a leitura incompleta não muda nada para a nota cujo playbook foi lido (D-153)', () => {
    const cruzar = (nota: unknown) =>
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], commodities(), [
        'quebrado.yaml',
      ]).map((p) => p.mensagem)
    expect(cruzar({ id: 'NA-902', playbook: 'commodities-b3' })).toEqual([])
    expect(cruzar(notaRestritiva('commodities-b3', 'ddm'))).toEqual([
      'RF-109, D-020: nota inclui o modelo ddm, que o playbook commodities-b3 não habilita. ' +
        'Nota restringe a lista, nunca amplia',
    ])
  })

  it('com a lista de não lidos vazia e todo playbook com id, a mensagem continua "não existe" (D-153)', () => {
    const nota = { id: 'NA-902', playbook: 'playbook-que-nao-existe' }
    expect(
      validarNotasContraPlaybooks([{ caminho: 'memoria', documento: nota }], commodities(), []).map(
        (p) => p.mensagem,
      ),
    ).toEqual(['RF-109: nota aponta para playbook playbook-que-nao-existe, que não existe'])
  })

  it('na pasta, playbook de YAML malformado é reportado, e a nota que aponta para ele não ouve "não existe" (D-153)', () => {
    const raiz = conhecimentoDescartavel()
    writeFileSync(join(raiz, 'playbooks', 'quebrado.yaml'), 'id: [\n')
    mkdirSync(join(raiz, 'notas'))
    const fixture = readFileSync(join(FIXTURES, 'notas', 'playbook-inexistente.yaml'), 'utf8')
    writeFileSync(
      join(raiz, 'notas', 'NA-950.yaml'),
      fixture.replace('id: NA-902', 'id: NA-950').replace('playbook: playbook-que-nao-existe', 'playbook: quebrado'),
    )
    const { problemas } = validarPasta(raiz)
    expect(problemas.map((p) => [basename(p.arquivo), p.campo])).toEqual([
      ['quebrado.yaml', '(yaml)'],
      ['NA-950.yaml', 'playbook'],
    ])
    expect(problemas[1]?.mensagem).toBe(foraDosLidos('quebrado'))
  })

  it('na pasta, com todo playbook lido, a nota que aponta para playbook que não existe continua ouvindo "não existe" (D-153)', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'notas'))
    const fixture = readFileSync(join(FIXTURES, 'notas', 'playbook-inexistente.yaml'), 'utf8')
    writeFileSync(join(raiz, 'notas', 'NA-950.yaml'), fixture.replace('id: NA-902', 'id: NA-950'))
    expect(validarPasta(raiz).problemas.map((p) => p.mensagem)).toEqual([
      'RF-109: nota aponta para playbook playbook-que-nao-existe, que não existe',
    ])
  })

  // classificação dos sobreviventes de mutação do segundo acréscimo: só playbook que
  // não carrega torna a leitura dos playbooks incompleta
  it('na pasta, mecanismo de YAML malformado não torna incompleta a leitura dos playbooks, e a nota continua ouvindo "não existe" (D-153)', () => {
    const raiz = conhecimentoDescartavel()
    writeFileSync(join(raiz, 'mecanismos', 'M-950.yaml'), 'id: [\n')
    mkdirSync(join(raiz, 'notas'))
    const fixture = readFileSync(join(FIXTURES, 'notas', 'playbook-inexistente.yaml'), 'utf8')
    writeFileSync(join(raiz, 'notas', 'NA-950.yaml'), fixture.replace('id: NA-902', 'id: NA-950'))
    const { problemas } = validarPasta(raiz)
    expect(problemas.map((p) => [basename(p.arquivo), p.campo])).toEqual([
      ['M-950.yaml', '(yaml)'],
      ['NA-950.yaml', 'playbook'],
    ])
    expect(problemas[1]?.mensagem).toBe(
      'RF-109: nota aponta para playbook playbook-que-nao-existe, que não existe',
    )
  })

  it('a NA-001, que declara playbook e não restringe modelos, continua sem problema (D-153)', () => {
    const nota = join(CONHECIMENTO, 'notas', 'NA-001.yaml')
    const documento = carregar(nota) as Record<string, unknown>
    expect(documento['playbook']).toBe('bancos-b3')
    expect(documento['sobreescreve']).toBeUndefined()
    expect(mensagens(nota, 'notas')).toEqual([])
    expect(
      validarNotasContraPlaybooks([{ caminho: nota, documento }], playbooksDoRepositorio()),
    ).toEqual([])
  })
})

/** Os quatro playbooks do repositório, como a checagem cruzada os recebe. */
function playbooksDoRepositorio(): { caminho: string; documento: unknown }[] {
  return ['bancos-b3', 'commodities-b3', 'seguradoras-b3', 'transmissao-energia-b3'].map((n) => {
    const caminho = join(CONHECIMENTO, 'playbooks', `${n}.yaml`)
    return { caminho, documento: carregar(caminho) }
  })
}

/** Mecanismo válido em tudo, para cada caso mexer numa coisa só. Texto sintético. */
function mecanismoValido(): Record<string, unknown> {
  return {
    id: 'M-910',
    playbooks: ['transmissao-energia-b3'],
    texto: 'Texto sintetico de teste, sem afirmacao sobre setor ou empresa',
  }
}

function cruzar(documento: unknown) {
  return validarMecanismosContraPlaybooks(
    [{ caminho: 'memoria', documento }],
    playbooksDoRepositorio(),
  )
}

describe('RF-125 e D-120, mecanismo de cálculo', () => {
  it('aprova o mecanismo mínimo, no schema e na checagem cruzada', () => {
    expect(Mecanismo.safeParse(mecanismoValido()).success).toBe(true)
    expect(cruzar(mecanismoValido())).toEqual([])
  })

  // o schema tira os espaços das pontas, e a checagem cruzada compara do mesmo
  // jeito, senão acusa playbook ou campo inexistente (revisão da PR #25)
  it('id de playbook com espaço nas pontas passa, se sem o espaço é válido', () => {
    const mecanismo = { ...mecanismoValido(), playbooks: [' transmissao-energia-b3 '] }
    expect(Mecanismo.safeParse(mecanismo).success).toBe(true)
    expect(cruzar(mecanismo)).toEqual([])
  })

  it('campo_relacionado com espaço nas pontas passa, se sem o espaço é válido', () => {
    const mecanismo = { ...mecanismoValido(), campo_relacionado: ' taxa_desconto ' }
    expect(Mecanismo.safeParse(mecanismo).success).toBe(true)
    expect(cruzar(mecanismo)).toEqual([])
  })

  it('modelo com espaço nas pontas passa, se sem o espaço é válido', () => {
    const mecanismo = { ...mecanismoValido(), modelo: ' ddm ' }
    expect(Mecanismo.safeParse(mecanismo).success).toBe(true)
    expect(cruzar(mecanismo)).toEqual([])
  })

  it('modelo desconhecido continua recusado, com ou sem espaço', () => {
    const mecanismo = { ...mecanismoValido(), modelo: ' modelo_que_nao_existe ' }
    expect(Mecanismo.safeParse(mecanismo).success).toBe(true)
    expect(cruzar(mecanismo).map((p) => p.mensagem)).toEqual([
      'RF-125: modelo modelo_que_nao_existe não está em modelos_habilitados do playbook ' +
        'transmissao-energia-b3. O mecanismo vale para todos os playbooks da lista, e nesse ' +
        'o modelo não roda',
    ])
  })

  it('id de playbook desconhecido continua recusado, com ou sem espaço', () => {
    const mecanismo = { ...mecanismoValido(), playbooks: [' playbook-que-nao-existe '] }
    expect(cruzar(mecanismo).map((p) => p.mensagem)).toEqual([
      'RF-125: mecanismo aponta para o playbook playbook-que-nao-existe, que não existe',
    ])
  })

  it('aprova modelo e campo que valem em todos os playbooks da lista', () => {
    // ddm está habilitado em bancos-b3 e em transmissao-energia-b3
    const mecanismo = {
      ...mecanismoValido(),
      playbooks: ['bancos-b3', 'transmissao-energia-b3'],
      modelo: 'ddm',
    }
    expect(Mecanismo.safeParse(mecanismo).success).toBe(true)
    expect(cruzar(mecanismo)).toEqual([])
    // taxa_desconto é premissa de commodities-b3 e de transmissao-energia-b3
    const comCampo = {
      ...mecanismoValido(),
      playbooks: ['commodities-b3', 'transmissao-energia-b3'],
      campo_relacionado: 'taxa_desconto',
    }
    expect(cruzar(comCampo)).toEqual([])
  })

  it('aceita vários mecanismos no mesmo campo, e mecanismo sem campo', () => {
    const a = { ...mecanismoValido(), id: 'M-911', campo_relacionado: 'taxa_desconto' }
    const b = { ...mecanismoValido(), id: 'M-912', campo_relacionado: 'taxa_desconto' }
    const problemas = validarMecanismosContraPlaybooks(
      [
        { caminho: 'a', documento: a },
        { caminho: 'b', documento: b },
        { caminho: 'c', documento: mecanismoValido() },
      ],
      playbooksDoRepositorio(),
    )
    expect(problemas).toEqual([])
  })

  it('recusa número no texto, pela fixture, citando RF-125 e RP-006', () => {
    const erros = mensagens(join(FIXTURES, 'mecanismos', 'com-numero.yaml'), 'mecanismos')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-125')
    expect(erros[0]).toContain('RP-006')
    expect(erros[0]).toContain('7,5%')
  })

  it('recusa número decimal e valor em reais também, e em qualquer campo de texto', () => {
    for (const [campo, valor] of [
      ['texto', 'Texto sintetico com 0,35 no meio'],
      ['texto', 'Texto sintetico com R$ 10 no meio'],
      ['id', 'M-1.5'],
      ['modelo', 'ddm 2,5'],
      ['campo_relacionado', 'campo 10%'],
    ] as const) {
      const resultado = Mecanismo.safeParse({ ...mecanismoValido(), [campo]: valor })
      expect(resultado.success, `${campo}: ${valor}`).toBe(false)
      // a mensagem diz o requisito e o campo, para quem lê saber onde mexer
      expect(resultado.error?.issues[0]?.message).toContain(`RF-125, RP-006: ${campo} contém`)
    }
    const naLista = Mecanismo.safeParse({ ...mecanismoValido(), playbooks: ['setor 9%'] })
    expect(naLista.error?.issues[0]?.message).toContain('RF-125, RP-006: playbooks contém')
  })

  it('recusa linguagem valorativa, pela fixture, citando RP-004 e D-061', () => {
    const erros = mensagens(join(FIXTURES, 'mecanismos', 'texto-valorativo.yaml'), 'mecanismos')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-125')
    expect(erros[0]).toContain('RP-004')
    expect(erros[0]).toContain('barato')
  })

  it('recusa campo de heurística, porque mecanismo não aponta documento nem gera alerta', () => {
    for (const extra of [
      { severidade: 'informativo' },
      { onde_olhar: 'Secao qualquer' },
      { confianca: 'alta' },
      { fonte: 'Fixture' },
    ]) {
      const resultado = Mecanismo.safeParse({ ...mecanismoValido(), ...extra })
      expect(resultado.success, JSON.stringify(extra)).toBe(false)
      expect(resultado.error?.issues[0]?.message).toContain('RF-125')
      expect(resultado.error?.issues[0]?.message).toContain(
        'não é heurística de leitura e não gera alerta',
      )
    }
  })

  it('recusa lista de playbooks vazia, ausente ou escrita como texto solto', () => {
    const vazia = Mecanismo.safeParse({ ...mecanismoValido(), playbooks: [] })
    expect(vazia.error?.issues[0]?.message).toContain('pelo menos um id')
    const { playbooks: _, ...semLista } = mecanismoValido()
    expect(Mecanismo.safeParse(semLista).success).toBe(false)
    const solta = Mecanismo.safeParse({ ...mecanismoValido(), playbooks: 'bancos-b3' })
    expect(solta.error?.issues[0]?.message).toContain('RF-125: playbooks é lista')
  })

  it('recusa texto ausente ou vazio', () => {
    const { texto: _, ...semTexto } = mecanismoValido()
    expect(Mecanismo.safeParse(semTexto).success).toBe(false)
    expect(Mecanismo.safeParse({ ...mecanismoValido(), texto: '  ' }).success).toBe(false)
  })

  it('recusa campo_relacionado que não é premissa do playbook, pela fixture', () => {
    const alvo = join(FIXTURES, 'mecanismos', 'campo-relacionado-inexistente.yaml')
    expect(mensagens(alvo, 'mecanismos')).toEqual([])
    const problemas = validarMecanismosContraPlaybooks(
      [{ caminho: alvo, documento: carregar(alvo) }],
      playbooksDoRepositorio(),
    )
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.campo).toBe('campo_relacionado')
    expect(problemas[0]?.mensagem).toContain('premissa_que_nao_existe')
    expect(problemas[0]?.mensagem).toContain('nesse o campo não existe')
  })

  it('campo_relacionado tem que existir em todos os playbooks, não em algum', () => {
    // taxa_desconto existe em transmissao-energia-b3 e não em bancos-b3. Conferir
    // contra a união dos playbooks, como a heurística em arquivo próprio faz,
    // deixaria passar
    const problemas = cruzar({
      ...mecanismoValido(),
      playbooks: ['bancos-b3', 'transmissao-energia-b3'],
      campo_relacionado: 'taxa_desconto',
    })
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('playbook bancos-b3')
  })

  it('recusa modelo fora da lista de um dos playbooks, pela fixture', () => {
    const alvo = join(FIXTURES, 'mecanismos', 'modelo-fora-da-lista.yaml')
    expect(mensagens(alvo, 'mecanismos')).toEqual([])
    const problemas = validarMecanismosContraPlaybooks(
      [{ caminho: alvo, documento: carregar(alvo) }],
      playbooksDoRepositorio(),
    )
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.campo).toBe('modelo')
    expect(problemas[0]?.mensagem).toContain('fcff_por_concessao')
    expect(problemas[0]?.mensagem).toContain('playbook bancos-b3')
    expect(problemas[0]?.mensagem).toContain('nesse o modelo não roda')
  })

  it('recusa playbook inexistente na lista, uma vez só, pela fixture', () => {
    const alvo = join(FIXTURES, 'mecanismos', 'playbook-inexistente.yaml')
    expect(mensagens(alvo, 'mecanismos')).toEqual([])
    const problemas = validarMecanismosContraPlaybooks(
      [{ caminho: alvo, documento: carregar(alvo) }],
      playbooksDoRepositorio(),
    )
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.campo).toBe('playbooks')
    expect(problemas[0]?.mensagem).toContain('playbook-que-nao-existe')
  })

  it('playbook inexistente não gera também erro de modelo ou de campo', () => {
    const problemas = cruzar({
      ...mecanismoValido(),
      playbooks: ['playbook-que-nao-existe'],
      modelo: 'ddm',
      campo_relacionado: 'taxa_desconto',
    })
    expect(problemas.map((p) => p.campo)).toEqual(['playbooks'])
  })

  it('não se cala quando o playbook existe mas não tem as listas legíveis', () => {
    const problemas = validarMecanismosContraPlaybooks(
      [{ caminho: 'memoria', documento: mecanismoValido() }],
      [{ caminho: 'quebrado', documento: { id: 'transmissao-energia-b3' } }],
    )
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.campo).toBe('playbooks')
    expect(problemas[0]?.mensagem).toContain('RF-125')
    expect(problemas[0]?.mensagem).toContain('legíveis')
    expect(problemas[0]?.mensagem).not.toContain('não existe')
  })

  it('playbook sem id não derruba a checagem, e o mecanismo que aponta para ele é recusado', () => {
    const problemas = validarMecanismosContraPlaybooks(
      [{ caminho: 'memoria', documento: mecanismoValido() }],
      [{ caminho: 'sem-id', documento: { modelos_habilitados: [] } }],
    )
    expect(problemas.map((p) => p.mensagem)).toEqual([
      'RF-125: mecanismo aponta para o playbook transmissao-energia-b3, que não existe',
    ])
  })

  it('mecanismo com forma quebrada fica para o schema, sem derrubar a checagem cruzada', () => {
    expect(cruzar({ ...mecanismoValido(), playbooks: 'transmissao-energia-b3' })).toEqual([])
  })

  it('campo_relacionado em branco fica para o schema, sem acusar o mesmo defeito duas vezes', () => {
    const mecanismo = { ...mecanismoValido(), campo_relacionado: '  ' }
    expect(Mecanismo.safeParse(mecanismo).success).toBe(false)
    expect(cruzar(mecanismo)).toEqual([])
  })

  it('a varredura da pasta lê conhecimento/mecanismos e aplica a checagem cruzada', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'mecanismos'), { recursive: true })
    copyFileSync(
      join(FIXTURES, 'mecanismos', 'campo-relacionado-inexistente.yaml'),
      join(raiz, 'mecanismos', 'M-903.yaml'),
    )
    const { arquivosLidos, problemas } = validarPasta(raiz)
    expect(arquivosLidos.some((a) => a.endsWith(join('mecanismos', 'M-903.yaml')))).toBe(true)
    // o descartável só tem bancos-b3, então o transmissao da fixture não existe ali
    expect(problemas.map((p) => p.mensagem)).toEqual([
      'RF-125: mecanismo aponta para o playbook transmissao-energia-b3, que não existe',
    ])
  })

  it('a varredura da pasta aplica o schema ao mecanismo', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'mecanismos'), { recursive: true })
    copyFileSync(
      join(FIXTURES, 'mecanismos', 'texto-valorativo.yaml'),
      join(raiz, 'mecanismos', 'M-902.yaml'),
    )
    const { problemas } = validarPasta(raiz)
    expect(problemas.some((p) => p.mensagem.includes('RP-004'))).toBe(true)
  })

  // Prova B da D-073: corrigir a única violação de cada fixture faz ela passar no
  // schema e na checagem cruzada. Sem isto, a reprovação podia vir de outro defeito
  // na mesma fixture (revisão da PR #17)
  const CORRECOES: [string, Record<string, unknown>][] = [
    ['com-numero.yaml', { texto: 'Texto sintetico de fixture, sem afirmacao sobre setor' }],
    ['texto-valorativo.yaml', { texto: 'Texto sintetico de fixture, sem afirmacao sobre setor' }],
    [
      'qualifica-probabilidade.yaml',
      { texto: 'Texto sintetico de fixture, sem afirmacao sobre setor' },
    ],
    ['campo-relacionado-inexistente.yaml', { campo_relacionado: 'taxa_desconto' }],
    ['modelo-fora-da-lista.yaml', { modelo: 'ddm' }],
    ['playbook-inexistente.yaml', { playbooks: ['transmissao-energia-b3'] }],
  ]
  for (const [arquivo, correcao] of CORRECOES) {
    it(`${arquivo} passa, corrigida a única violação (prova B)`, () => {
      const corrigido = {
        ...(carregar(join(FIXTURES, 'mecanismos', arquivo)) as Record<string, unknown>),
        ...correcao,
      }
      expect(Mecanismo.safeParse(corrigido).success).toBe(true)
      expect(cruzar(corrigido)).toEqual([])
    })
  }
})

describe('D-132, nome de arquivo igual ao id e id sem repetição na pasta', () => {
  const M018 = join(CONHECIMENTO, 'mecanismos', 'M-018.yaml')
  const H001 = join(CONHECIMENTO, 'heuristicas', 'H-001.yaml')

  /** Pasta descartável com bancos-b3 e as pastas de mecanismo e de heurística. */
  function pastaComItens(): string {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'mecanismos'), { recursive: true })
    mkdirSync(join(raiz, 'heuristicas'))
    return raiz
  }

  it('aprova nome igual ao id, também com espaço nas pontas do id', () => {
    const raiz = pastaComItens()
    copyFileSync(M018, join(raiz, 'mecanismos', 'M-018.yaml'))
    copyFileSync(H001, join(raiz, 'heuristicas', 'H-001.yaml'))
    writeFileSync(
      join(raiz, 'mecanismos', 'M-952.yaml'),
      readFileSync(M018, 'utf8').replace('id: M-018\n', 'id: " M-952 "\n'),
    )
    expect(validarPasta(raiz).problemas).toEqual([])
  })

  it('recusa mecanismo com nome diferente do id', () => {
    const raiz = pastaComItens()
    copyFileSync(M018, join(raiz, 'mecanismos', 'M-950.yaml'))
    expect(validarPasta(raiz).problemas).toEqual([
      {
        arquivo: join(raiz, 'mecanismos', 'M-950.yaml'),
        campo: 'id',
        mensagem:
          'RF-125, D-132: o arquivo mecanismos/M-950.yaml tem id M-018. ' +
          'O nome do arquivo em pasta própria é o id, sem a extensão',
      },
    ])
  })

  it('recusa heurística com nome diferente do id', () => {
    const raiz = pastaComItens()
    copyFileSync(H001, join(raiz, 'heuristicas', 'H-950.yaml'))
    expect(validarPasta(raiz).problemas).toEqual([
      {
        arquivo: join(raiz, 'heuristicas', 'H-950.yaml'),
        campo: 'id',
        mensagem:
          'RF-106, D-132: o arquivo heuristicas/H-950.yaml tem id H-001. ' +
          'O nome do arquivo em pasta própria é o id, sem a extensão',
      },
    ])
  })

  it('recusa id de mecanismo repetido, relatado em cada arquivo que o repete', () => {
    const raiz = pastaComItens()
    copyFileSync(M018, join(raiz, 'mecanismos', 'M-018.yaml'))
    copyFileSync(M018, join(raiz, 'mecanismos', 'M-951.yaml'))
    expect(validarPasta(raiz).problemas).toEqual([
      {
        arquivo: join(raiz, 'mecanismos', 'M-951.yaml'),
        campo: 'id',
        mensagem:
          'RF-125, D-132: o arquivo mecanismos/M-951.yaml tem id M-018. ' +
          'O nome do arquivo em pasta própria é o id, sem a extensão',
      },
      {
        arquivo: join(raiz, 'mecanismos', 'M-018.yaml'),
        campo: 'id',
        mensagem:
          'RF-125, D-132: o id M-018 se repete na pasta mecanismos, também em ' +
          'mecanismos/M-951.yaml. O id não se repete na pasta',
      },
      {
        arquivo: join(raiz, 'mecanismos', 'M-951.yaml'),
        campo: 'id',
        mensagem:
          'RF-125, D-132: o id M-018 se repete na pasta mecanismos, também em ' +
          'mecanismos/M-018.yaml. O id não se repete na pasta',
      },
    ])
  })

  it('recusa id de heurística repetido, relatado em cada arquivo que o repete', () => {
    const raiz = pastaComItens()
    copyFileSync(H001, join(raiz, 'heuristicas', 'H-001.yaml'))
    copyFileSync(H001, join(raiz, 'heuristicas', 'H-951.yaml'))
    expect(validarPasta(raiz).problemas).toEqual([
      {
        arquivo: join(raiz, 'heuristicas', 'H-951.yaml'),
        campo: 'id',
        mensagem:
          'RF-106, D-132: o arquivo heuristicas/H-951.yaml tem id H-001. ' +
          'O nome do arquivo em pasta própria é o id, sem a extensão',
      },
      {
        arquivo: join(raiz, 'heuristicas', 'H-001.yaml'),
        campo: 'id',
        mensagem:
          'RF-106, D-132: o id H-001 se repete na pasta heuristicas, também em ' +
          'heuristicas/H-951.yaml. O id não se repete na pasta',
      },
      {
        arquivo: join(raiz, 'heuristicas', 'H-951.yaml'),
        campo: 'id',
        mensagem:
          'RF-106, D-132: o id H-001 se repete na pasta heuristicas, também em ' +
          'heuristicas/H-001.yaml. O id não se repete na pasta',
      },
    ])
  })

  it('recusa id repetido mesmo quando os dois nomes são o id, em .yaml e .yml', () => {
    const raiz = pastaComItens()
    copyFileSync(M018, join(raiz, 'mecanismos', 'M-018.yaml'))
    copyFileSync(M018, join(raiz, 'mecanismos', 'M-018.yml'))
    expect(validarPasta(raiz).problemas.map((p) => p.mensagem)).toEqual([
      'RF-125, D-132: o id M-018 se repete na pasta mecanismos, também em ' +
        'mecanismos/M-018.yml. O id não se repete na pasta',
      'RF-125, D-132: o id M-018 se repete na pasta mecanismos, também em ' +
        'mecanismos/M-018.yaml. O id não se repete na pasta',
    ])
  })

  it('não vale no modo arquivo nem para as fixtures inválidas', () => {
    const raiz = pastaComItens()
    copyFileSync(M018, join(raiz, 'mecanismos', 'M-950.yaml'))
    expect(validarArquivo(join(raiz, 'mecanismos', 'M-950.yaml'), 'mecanismos')).toEqual([])
    rmSync(join(raiz, 'mecanismos', 'M-950.yaml'))
    mkdirSync(join(raiz, 'fixtures-invalidas', 'mecanismos'), { recursive: true })
    copyFileSync(M018, join(raiz, 'fixtures-invalidas', 'mecanismos', 'nome-da-regra.yaml'))
    copyFileSync(M018, join(raiz, 'fixtures-invalidas', 'mecanismos', 'outra-regra.yaml'))
    expect(validarPasta(raiz).problemas).toEqual([])
  })
})

/** Primeira mensagem de um safeParse que falhou, ou vazio se passou. */
function mensagensDe(r: { success: boolean; error?: { issues: { message: string }[] } }) {
  return r.success ? [] : (r.error?.issues ?? []).map((i) => i.message)
}

/** Mecanismo de escopo geral válido em tudo, para cada caso mexer numa coisa só. */
function mecanismoGeral(): Record<string, unknown> {
  return {
    id: 'M-930',
    escopo: 'geral',
    texto: 'Texto sintetico de teste, sem afirmacao sobre setor ou empresa',
  }
}

/** Heurística de escopo geral válida em tudo. */
function heuristicaGeral(): Record<string, unknown> {
  return {
    id: 'H-930',
    escopo: 'geral',
    aplica_em: ['release_resultados'],
    onde_olhar: 'Secao qualquer do release',
    o_que_verificar: 'Item qualquer',
    por_que_importa: 'Altera o fluxo projetado',
    severidade: 'informativo',
    confianca: 'alta',
  }
}

const cruzarHeuristica = (documento: unknown) =>
  validarHeuristicasContraPlaybooks([{ caminho: 'memoria', documento }], playbooksDoRepositorio())

const FORMA =
  'Declara um dos dois: playbooks, quando vale para os playbooks da lista, ou escopo: ' +
  'geral, quando vale para todo playbook que tem o conceito que aponta'

describe('D-135, forma do escopo: playbooks ou escopo geral, um dos dois', () => {
  it('aprova mecanismo e heurística de escopo geral, com e sem conceito', () => {
    for (const extra of [{}, { conceito_relacionado: 'taxa_de_desconto' }]) {
      expect(Mecanismo.safeParse({ ...mecanismoGeral(), ...extra }).success).toBe(true)
      expect(cruzar({ ...mecanismoGeral(), ...extra })).toEqual([])
      expect(HeuristicaEmArquivo.safeParse({ ...heuristicaGeral(), ...extra }).success).toBe(true)
      expect(cruzarHeuristica({ ...heuristicaGeral(), ...extra })).toEqual([])
    }
  })

  const CASOS: [string, 'mecanismos' | 'heuristicas', string][] = [
    ['escopo-e-playbooks.yaml', 'mecanismos', `RF-125, D-135: o item declara playbooks e escopo. ${FORMA}`],
    ['sem-escopo-nem-playbooks.yaml', 'mecanismos', `RF-125, D-135: o item não declara playbooks nem escopo. ${FORMA}`],
    ['escopo-invalido.yaml', 'mecanismos', 'RF-125, D-135: escopo só aceita geral. Item que vale para playbooks nomeados declara a lista em playbooks, e não escopo'],
    ['geral-com-campo-relacionado.yaml', 'mecanismos', 'RF-125, D-135: item de escopo geral não aponta campo pelo nome, porque o nome muda de playbook para playbook. Aponta o conceito, em conceito_relacionado'],
    ['playbooks-com-conceito-relacionado.yaml', 'mecanismos', 'RF-125, D-135: item com lista de playbooks aponta o campo pelo nome, em campo_relacionado. conceito_relacionado é de item de escopo geral'],
    ['escopo-e-playbooks.yaml', 'heuristicas', `RF-106, RF-107, D-135: o item declara playbooks e escopo. ${FORMA}`],
    ['escopo-invalido.yaml', 'heuristicas', 'RF-106, RF-107, D-135: escopo só aceita geral. Item que vale para playbooks nomeados declara a lista em playbooks, e não escopo'],
    ['geral-com-campo-relacionado.yaml', 'heuristicas', 'RF-106, RF-107, D-135: item de escopo geral não aponta campo pelo nome, porque o nome muda de playbook para playbook. Aponta o conceito, em conceito_relacionado'],
    ['playbooks-com-conceito-relacionado.yaml', 'heuristicas', 'RF-106, RF-107, D-135: item com lista de playbooks aponta o campo pelo nome, em campo_relacionado. conceito_relacionado é de item de escopo geral'],
  ]
  for (const [arquivo, tipo, esperada] of CASOS) {
    it(`recusa ${tipo}/${arquivo}, com uma mensagem só, e a checagem cruzada não repete`, () => {
      const alvo = join(FIXTURES, tipo, arquivo)
      expect(mensagens(alvo, tipo)).toEqual([esperada])
      const cruzado =
        tipo === 'mecanismos' ? cruzar(carregar(alvo)) : cruzarHeuristica(carregar(alvo))
      expect(cruzado).toEqual([])
    })
  }

  // a razão do `when` (D-073): a regra de forma roda mesmo com outro campo quebrado,
  // e o erro do outro campo continua aparecendo. Com união de dois objetos estritos
  // a segunda mensagem sumia, e com refine sem `when` sumia a primeira
  it('a regra de forma e o erro de campo aparecem juntos, no mecanismo e na heurística', () => {
    const mec = mensagensDe(
      Mecanismo.safeParse({
        ...mecanismoGeral(),
        playbooks: ['bancos-b3'],
        texto: 'papel barato frente aos pares',
      }),
    )
    expect(mec).toEqual([
      expect.stringContaining('RP-004'),
      `RF-125, D-135: o item declara playbooks e escopo. ${FORMA}`,
    ])
    const { escopo: _, ...semEscopo } = heuristicaGeral()
    const heur = mensagensDe(
      HeuristicaEmArquivo.safeParse({ ...semEscopo, severidade: 'qualquer' }),
    )
    expect(heur).toContain(`RF-106, RF-107, D-135: o item não declara playbooks nem escopo. ${FORMA}`)
    expect(heur.some((m) => m.includes('RF-106: severidade'))).toBe(true)
  })

  it('valor que não é objeto fica para o schema, sem a regra de forma', () => {
    expect(mensagensDe(Mecanismo.safeParse('lixo')).length).toBe(1)
    expect(mensagensDe(Mecanismo.safeParse([])).length).toBe(1)
  })

  it('com os dois ou com nenhum, a regra de campo não acusa de novo', () => {
    const r = mensagensDe(
      Mecanismo.safeParse({
        ...mecanismoGeral(),
        playbooks: ['bancos-b3'],
        campo_relacionado: 'taxa_desconto',
        conceito_relacionado: 'taxa_de_desconto',
      }),
    )
    expect(r).toEqual([`RF-125, D-135: o item declara playbooks e escopo. ${FORMA}`])
  })

  it('a heurística embutida no playbook não aceita escopo nem conceito_relacionado', () => {
    const { escopo: _, ...embutida } = heuristicaGeral()
    expect(Heuristica.safeParse(embutida).success).toBe(true)
    expect(Heuristica.safeParse({ ...embutida, escopo: 'geral' }).success).toBe(false)
    expect(
      Heuristica.safeParse({ ...embutida, conceito_relacionado: 'taxa_de_desconto' }).success,
    ).toBe(false)
  })

  const CORRECOES: [string, 'mecanismos' | 'heuristicas', Record<string, unknown>, string[]][] = [
    ['escopo-e-playbooks.yaml', 'mecanismos', {}, ['escopo']],
    ['sem-escopo-nem-playbooks.yaml', 'mecanismos', { escopo: 'geral' }, []],
    ['escopo-invalido.yaml', 'mecanismos', { escopo: 'geral' }, []],
    ['geral-com-campo-relacionado.yaml', 'mecanismos', { conceito_relacionado: 'taxa_de_desconto' }, ['campo_relacionado']],
    ['playbooks-com-conceito-relacionado.yaml', 'mecanismos', { campo_relacionado: 'taxa_desconto' }, ['conceito_relacionado']],
    ['escopo-e-playbooks.yaml', 'heuristicas', {}, ['escopo']],
    ['sem-playbooks.yaml', 'heuristicas', { escopo: 'geral' }, []],
    ['escopo-invalido.yaml', 'heuristicas', { escopo: 'geral' }, []],
    ['geral-com-campo-relacionado.yaml', 'heuristicas', { conceito_relacionado: 'taxa_de_desconto' }, ['campo_relacionado']],
    ['playbooks-com-conceito-relacionado.yaml', 'heuristicas', { campo_relacionado: 'taxa_desconto' }, ['conceito_relacionado']],
  ]
  for (const [arquivo, tipo, correcao, remover] of CORRECOES) {
    it(`${tipo}/${arquivo} passa, corrigida a única violação (prova B)`, () => {
      const corrigido: Record<string, unknown> = {
        ...(carregar(join(FIXTURES, tipo, arquivo)) as Record<string, unknown>),
        ...correcao,
      }
      for (const chave of remover) delete corrigido[chave]
      if (tipo === 'mecanismos') {
        expect(mensagensDe(Mecanismo.safeParse(corrigido))).toEqual([])
        expect(cruzar(corrigido)).toEqual([])
      } else {
        expect(mensagensDe(HeuristicaEmArquivo.safeParse(corrigido))).toEqual([])
        expect(cruzarHeuristica(corrigido)).toEqual([])
      }
    })
  }
})

describe('D-062 e D-135, os campos novos passam pelos filtros dos vizinhos', () => {
  it('conceito_relacionado de mecanismo recusa valor, pela fixture, com uma mensagem no schema', () => {
    const alvo = join(FIXTURES, 'mecanismos', 'conceito-relacionado-com-numero.yaml')
    expect(mensagens(alvo, 'mecanismos')).toEqual([
      'RF-125, RP-006: conceito_relacionado contém percentual ("12%"). Texto de conhecimento ' +
        'não carrega valor de premissa, nem como exemplo',
    ])
  })

  it('conceito_relacionado de mecanismo recusa também valorativo e probabilidade', () => {
    for (const [valor, trecho] of [
      ['conceito barato', 'RP-004'],
      ['conceito tende a', 'RF-125, RP-007: conceito_relacionado qualifica'],
    ] as const) {
      const r = Mecanismo.safeParse({ ...mecanismoGeral(), conceito_relacionado: valor })
      expect(mensagensDe(r).some((m) => m.includes(trecho)), valor).toBe(true)
    }
  })

  it('conceito_relacionado de heurística recusa valorativo, pela fixture, com uma mensagem no schema', () => {
    const alvo = join(FIXTURES, 'heuristicas', 'conceito-relacionado-valorativo.yaml')
    const erros = mensagens(alvo, 'heuristicas')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-107, D-135, RP-004')
    expect(erros[0]).toContain('barato')
  })

  // inspeção da PR 2a: com o filtro dos vizinhos, estes passavam
  it('conceito de premissa recusa também probabilidade de desfecho', () => {
    for (const valor of ['cenario mais provavel', 'tende a subir']) {
      const r = PremissaDoUsuario.safeParse({ campo: 'x', obrigatorio: true, conceito: valor })
      expect(mensagensDe(r), valor).toEqual([
        expect.stringContaining('RF-102, RF-112, RP-007: conceito qualifica'),
      ])
    }
  })

  it('conceito_relacionado de heurística recusa valor e probabilidade já no schema', () => {
    for (const [valor, trecho] of [
      ['taxa de 12%', 'RF-107, D-135, RP-006: conceito_relacionado contém'],
      ['conceito mais provavel', 'RF-107, D-135, RP-007: conceito_relacionado qualifica'],
    ] as const) {
      const r = HeuristicaEmArquivo.safeParse({ ...heuristicaGeral(), conceito_relacionado: valor })
      expect(mensagensDe(r), valor).toEqual([expect.stringContaining(trecho)])
    }
  })

  it('conceito de premissa recusa valor, pela fixture, com uma mensagem só', () => {
    const erros = mensagens(join(FIXTURES, 'playbooks', 'conceito-com-valor.yaml'), 'playbooks')
    expect(erros).toEqual([
      'RF-102, RF-112, RP-006: conceito contém percentual ("12%"). Texto de conhecimento não ' +
        'carrega valor de premissa, nem como exemplo',
    ])
  })

  it('prova B dos filtros: cada fixture passa, corrigido o campo', () => {
    const mec = carregar(join(FIXTURES, 'mecanismos', 'conceito-relacionado-com-numero.yaml'))
    const corrigidoMec = { ...(mec as object), conceito_relacionado: 'taxa_de_desconto' }
    expect(mensagensDe(Mecanismo.safeParse(corrigidoMec))).toEqual([])
    expect(cruzar(corrigidoMec)).toEqual([])
    const heur = carregar(join(FIXTURES, 'heuristicas', 'conceito-relacionado-valorativo.yaml'))
    const corrigidaHeur = { ...(heur as object), conceito_relacionado: 'taxa_de_desconto' }
    expect(mensagensDe(HeuristicaEmArquivo.safeParse(corrigidaHeur))).toEqual([])
    expect(cruzarHeuristica(corrigidaHeur)).toEqual([])
    const pb = carregar(join(FIXTURES, 'playbooks', 'conceito-com-valor.yaml')) as {
      premissas_do_usuario: { conceito: string }[]
    }
    pb.premissas_do_usuario[0]!.conceito = 'taxa_de_desconto'
    expect(mensagensDe(Playbook.safeParse(pb))).toEqual([])
  })
})

describe('D-135, dentro de um playbook um conceito aparece em no máximo uma premissa', () => {
  const MENSAGEM =
    'RF-102, D-135: o conceito taxa_de_desconto aparece em mais de uma premissa do ' +
    'playbook (premissa_a, premissa_b). Um conceito aparece em no máximo uma premissa, senão o ' +
    'item de escopo geral que aponta o conceito não tem um campo só onde aparecer'
  const fixture = () =>
    carregar(join(FIXTURES, 'playbooks', 'conceito-repetido.yaml')) as Record<string, unknown> & {
      premissas_do_usuario: Record<string, unknown>[]
    }

  it('recusa pela fixture, com uma mensagem só, também no modo arquivo', () => {
    expect(mensagens(join(FIXTURES, 'playbooks', 'conceito-repetido.yaml'), 'playbooks')).toEqual([
      MENSAGEM,
    ])
  })

  it('compara o conceito sem os espaços das pontas, como o schema o aceita', () => {
    const pb = fixture()
    pb.premissas_do_usuario[1]!['conceito'] = ' taxa_de_desconto '
    expect(mensagensDe(Playbook.safeParse(pb))).toEqual([MENSAGEM])
  })

  it('roda mesmo com outro campo do playbook quebrado (o limite da D-073 não vale aqui)', () => {
    // erro de tipo, que aborta o parse: sem o when, o refine não rodaria aqui
    const pb = { ...fixture(), versao: 7 }
    const erros = mensagensDe(Playbook.safeParse(pb))
    expect(erros).toContain(MENSAGEM)
    expect(erros.length).toBe(2)
  })

  it('prova B: com conceitos diferentes, ou com um só, passa', () => {
    const pb = fixture()
    pb.premissas_do_usuario[1]!['conceito'] = 'outro_conceito'
    expect(mensagensDe(Playbook.safeParse(pb))).toEqual([])
    delete pb.premissas_do_usuario[1]!['conceito']
    expect(mensagensDe(Playbook.safeParse(pb))).toEqual([])
  })
})

describe('D-135, item de escopo geral vale em pelo menos um playbook', () => {
  const CASOS: [string, 'mecanismos' | 'heuristicas', string, string][] = [
    [
      'conceito-sem-playbook.yaml',
      'mecanismos',
      'conceito_relacionado',
      'RF-125, D-135: conceito_relacionado aponta para conceito_que_nao_existe, que nenhum ' +
        'playbook declara em premissa. O item de escopo geral aparece onde o conceito existe, e ' +
        'ele não existe em lugar nenhum',
    ],
    [
      'modelo-geral-sem-playbook.yaml',
      'mecanismos',
      'modelo',
      'RF-125, D-135: modelo modelo_que_nao_existe não está em modelos_habilitados de nenhum ' +
        'playbook. O item de escopo geral vale onde o modelo roda, e ele não roda em lugar nenhum',
    ],
    [
      'conceito-e-modelo-em-playbooks-diferentes.yaml',
      'mecanismos',
      'conceito_relacionado',
      'RF-125, D-135: nenhum playbook tem ao mesmo tempo o conceito retorno_projetado e o ' +
        'modelo fcff_normalizado. O item vale onde os dois existem juntos, e isso não acontece ' +
        'em lugar nenhum',
    ],
    [
      'conceito-sem-playbook.yaml',
      'heuristicas',
      'conceito_relacionado',
      'RF-106, RF-107, D-135: conceito_relacionado aponta para conceito_que_nao_existe, que ' +
        'nenhum playbook declara em premissa. O item de escopo geral aparece onde o conceito ' +
        'existe, e ele não existe em lugar nenhum',
    ],
  ]
  for (const [arquivo, tipo, campo, esperada] of CASOS) {
    it(`recusa ${tipo}/${arquivo} na checagem cruzada, uma vez só, e o schema aprova`, () => {
      const alvo = join(FIXTURES, tipo, arquivo)
      expect(mensagens(alvo, tipo)).toEqual([])
      const problemas =
        tipo === 'mecanismos' ? cruzar(carregar(alvo)) : cruzarHeuristica(carregar(alvo))
      expect(problemas.map((p) => [p.campo, p.mensagem])).toEqual([[campo, esperada]])
    })
  }

  it('o conceito e o modelo existindo juntos em algum playbook passa, como o M-020', () => {
    const m020 = carregar(join(CONHECIMENTO, 'mecanismos', 'M-020.yaml'))
    expect(cruzar(m020)).toEqual([])
    // ddm existe em transmissão também, e lá não há retorno_projetado: "algum", não "todos"
    expect(
      cruzar({ ...mecanismoGeral(), conceito_relacionado: 'retorno_projetado', modelo: 'ddm' }),
    ).toEqual([])
  })

  it('conceito ou modelo vazio fica para o schema, sem acusar o mesmo defeito duas vezes', () => {
    expect(cruzar({ ...mecanismoGeral(), conceito_relacionado: '  ' })).toEqual([])
    expect(cruzar({ ...mecanismoGeral(), modelo: '' })).toEqual([])
  })

  it('não se cala quando um playbook existe e não tem as listas legíveis', () => {
    const problemas = validarMecanismosContraPlaybooks(
      [{ caminho: 'memoria', documento: { ...mecanismoGeral(), conceito_relacionado: 'x' } }],
      [{ caminho: 'quebrado', documento: { id: 'transmissao-energia-b3' } }],
    )
    expect(problemas.map((p) => p.campo)).toEqual(['conceito_relacionado', 'escopo'])
    expect(problemas[1]?.mensagem).toContain('o playbook transmissao-energia-b3 não tem')
  })

  it('item geral sem conceito e sem modelo não tem o que conferir', () => {
    expect(
      validarMecanismosContraPlaybooks(
        [{ caminho: 'memoria', documento: mecanismoGeral() }],
        [],
      ),
    ).toEqual([])
  })

  const CORRECOES: [string, 'mecanismos' | 'heuristicas', Record<string, unknown>][] = [
    ['conceito-sem-playbook.yaml', 'mecanismos', { conceito_relacionado: 'taxa_de_desconto' }],
    ['modelo-geral-sem-playbook.yaml', 'mecanismos', { modelo: 'ddm' }],
    ['conceito-e-modelo-em-playbooks-diferentes.yaml', 'mecanismos', { modelo: 'ddm' }],
    ['conceito-sem-playbook.yaml', 'heuristicas', { conceito_relacionado: 'taxa_de_desconto' }],
  ]
  for (const [arquivo, tipo, correcao] of CORRECOES) {
    it(`${tipo}/${arquivo} passa, corrigida a única violação (prova B)`, () => {
      const corrigido = {
        ...(carregar(join(FIXTURES, tipo, arquivo)) as Record<string, unknown>),
        ...correcao,
      }
      expect(tipo === 'mecanismos' ? cruzar(corrigido) : cruzarHeuristica(corrigido)).toEqual([])
    })
  }

  it('a varredura da pasta aplica a checagem ao item geral', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'mecanismos'), { recursive: true })
    mkdirSync(join(raiz, 'heuristicas'))
    copyFileSync(
      join(FIXTURES, 'mecanismos', 'conceito-sem-playbook.yaml'),
      join(raiz, 'mecanismos', 'M-926.yaml'),
    )
    copyFileSync(
      join(FIXTURES, 'heuristicas', 'conceito-sem-playbook.yaml'),
      join(raiz, 'heuristicas', 'H-925.yaml'),
    )
    copyFileSync(join(CONHECIMENTO, 'mecanismos', 'M-003.yaml'), join(raiz, 'mecanismos', 'M-003.yaml'))
    const { problemas } = validarPasta(raiz)
    expect(problemas.map((p) => basename(p.arquivo))).toEqual(['H-925.yaml', 'M-926.yaml'])
  })
})

describe('RF-102 e D-139, conceito de playbook é apontado por algum item de escopo geral', () => {
  const FIXTURE = join(FIXTURES, 'playbooks', 'conceito-sem-item.yaml')
  const MENSAGEM =
    'RF-102, D-139: a premissa premissa_a do playbook fixture-setor declara o conceito ' +
    'conceito_que_nenhum_item_aponta, que nenhum item de escopo geral aponta em ' +
    'conceito_relacionado. O conceito liga a premissa aos itens de escopo geral, e este ' +
    'não liga a nenhum'
  const doc = (documento: unknown) => ({ caminho: 'x.yaml', documento })
  const playbookCom = (conceito: unknown) =>
    doc({ id: 'setor-a', premissas_do_usuario: [{ campo: 'taxa_do_setor', conceito }] })
  const geral = (conceito: string) => doc({ id: 'M-1', escopo: 'geral', conceito_relacionado: conceito })

  it('a fixture passa no schema, e a regra é só da checagem cruzada', () => {
    expect(mensagens(FIXTURE, 'playbooks')).toEqual([])
  })

  it('recusa pela fixture contra os itens reais, com uma mensagem só', () => {
    const problemas = validarConceitosDePlaybooks(
      [{ caminho: FIXTURE, documento: carregar(FIXTURE) }],
      lerPasta('mecanismos'),
      lerPasta('heuristicas'),
    )
    expect(problemas).toEqual([
      { arquivo: FIXTURE, campo: 'premissas_do_usuario.premissa_a.conceito', mensagem: MENSAGEM },
    ])
  })

  it('prova B: com um conceito que item de escopo geral aponta, a fixture passa', () => {
    const pb = carregar(FIXTURE) as { premissas_do_usuario: { conceito: string }[] }
    pb.premissas_do_usuario[0]!.conceito = 'taxa_de_desconto'
    expect(mensagensDe(Playbook.safeParse(pb))).toEqual([])
    expect(
      validarConceitosDePlaybooks([doc(pb)], lerPasta('mecanismos'), lerPasta('heuristicas')),
    ).toEqual([])
  })

  it('a varredura da pasta aplica a regra, e é o erro de digitação que ela pega', () => {
    const raiz = conhecimentoDescartavel()
    const caminho = join(raiz, 'playbooks', 'bancos-b3.yaml')
    writeFileSync(
      caminho,
      readFileSync(caminho, 'utf8').replace('conceito: taxa_de_desconto', 'conceito: taxa_de_descontto'),
    )
    // as duas pontas fecham: o conceito errado não acha item, e o item que apontava
    // o conceito certo, o M-003, fica sem playbook nenhum nesta pasta de um playbook só
    expect(validarPasta(raiz).problemas).toEqual([
      {
        arquivo: join(raiz, 'mecanismos', 'M-003.yaml'),
        campo: 'conceito_relacionado',
        mensagem: expect.stringContaining('RF-125, D-135: conceito_relacionado aponta para taxa_de_desconto'),
      },
      {
        arquivo: caminho,
        campo: 'premissas_do_usuario.custo_capital_proprio_ke.conceito',
        mensagem:
          'RF-102, D-139: a premissa custo_capital_proprio_ke do playbook bancos-b3 declara o ' +
          'conceito taxa_de_descontto, que nenhum item de escopo geral aponta em ' +
          'conceito_relacionado. O conceito liga a premissa aos itens de escopo geral, e este ' +
          'não liga a nenhum',
      },
    ])
  })

  it('os playbooks do repositório só declaram conceito que algum item aponta', () => {
    expect(
      validarConceitosDePlaybooks(lerPasta('playbooks'), lerPasta('mecanismos'), lerPasta('heuristicas')),
    ).toEqual([])
  })

  it('heurística de escopo geral também conta como item que aponta', () => {
    expect(validarConceitosDePlaybooks([playbookCom('taxa_de_desconto')], [], [])).toHaveLength(1)
    expect(
      validarConceitosDePlaybooks([playbookCom('taxa_de_desconto')], [], [geral('taxa_de_desconto')]),
    ).toEqual([])
  })

  it('item com lista de playbooks, ou com lista e escopo juntos, não conta como geral', () => {
    const comLista = doc({ id: 'M-1', playbooks: ['setor-a'], conceito_relacionado: 'taxa_de_desconto' })
    const comOsDois = doc({
      id: 'M-2',
      playbooks: ['setor-a'],
      escopo: 'geral',
      conceito_relacionado: 'taxa_de_desconto',
    })
    expect(
      validarConceitosDePlaybooks([playbookCom('taxa_de_desconto')], [comLista, comOsDois], []),
    ).toHaveLength(1)
  })

  it('compara sem os espaços das pontas, dos dois lados', () => {
    expect(
      validarConceitosDePlaybooks([playbookCom(' taxa_de_desconto ')], [geral(' taxa_de_desconto ')], []),
    ).toEqual([])
  })

  it('conceito ausente ou vazio fica para o schema, e premissa quebrada não derruba a leitura', () => {
    const pb = doc({
      id: 'setor-a',
      premissas_do_usuario: [{ campo: 'a' }, { campo: 'b', conceito: '  ' }, 'lixo', null, { campo: 'c', conceito: 7 }],
    })
    expect(validarConceitosDePlaybooks([pb, doc('lixo'), doc({ id: 'x' })], [], [])).toEqual([])
  })

  it('roda mesmo com outro campo do playbook quebrado', () => {
    const pb = { ...(carregar(FIXTURE) as object), versao: 7 }
    expect(mensagensDe(Playbook.safeParse(pb)).length).toBeGreaterThan(0)
    expect(validarConceitosDePlaybooks([doc(pb)], lerPasta('mecanismos'), [])).toHaveLength(1)
  })
})

/** Lê uma pasta de conhecimento/ inteira, um item por arquivo YAML. */
function lerPasta(pasta: string): { caminho: string; documento: unknown }[] {
  return readdirSync(join(CONHECIMENTO, pasta))
    .filter((n) => n.endsWith('.yaml'))
    .sort()
    .map((n) => ({ caminho: join(CONHECIMENTO, pasta, n), documento: carregar(join(CONHECIMENTO, pasta, n)) }))
}

describe('D-135, itensQueSeAplicam', () => {
  const playbook = {
    id: 'setor-a',
    modelos_habilitados: ['ddm', 'excess_return'],
    premissas_do_usuario: [
      { campo: 'taxa_do_setor', conceito: 'taxa_de_desconto' },
      { campo: 'outra', conceito: undefined },
    ],
  }
  const doc = (documento: unknown) => ({ documento })
  const pbs = [doc(playbook), doc({ ...playbook, id: 'setor-b', premissas_do_usuario: [] })]

  it('liga item de lista pelo nome, item geral pelo conceito, e geral sem conceito sem campo', () => {
    const r = itensQueSeAplicam(
      'setor-a',
      {},
      pbs,
      [
        doc({ id: 'M-3', escopo: 'geral' }),
        doc({ id: 'M-2', escopo: 'geral', conceito_relacionado: 'taxa_de_desconto' }),
        doc({ id: 'M-1', playbooks: ['setor-a'], campo_relacionado: 'outra' }),
        doc({ id: 'M-4', playbooks: ['setor-b'] }),
        doc({ id: 'M-5', escopo: 'geral', conceito_relacionado: 'conceito_ausente' }),
      ],
      [doc({ id: 'H-1', escopo: 'geral', conceito_relacionado: 'taxa_de_desconto' })],
    )
    expect(r).toEqual([
      { tipo: 'heuristica', id: 'H-1', campo: 'taxa_do_setor', via: 'conceito' },
      { tipo: 'mecanismo', id: 'M-1', campo: 'outra', via: 'lista' },
      { tipo: 'mecanismo', id: 'M-2', campo: 'taxa_do_setor', via: 'conceito' },
      { tipo: 'mecanismo', id: 'M-3', campo: null, via: 'geral' },
    ])
  })

  it('sem modelo não filtra; com modelo, item de outro modelo sai', () => {
    const itens = [
      doc({ id: 'M-1', escopo: 'geral', modelo: 'ddm' }),
      doc({ id: 'M-2', playbooks: ['setor-a'], modelo: 'excess_return' }),
      doc({ id: 'M-3', escopo: 'geral', modelo: 'modelo_de_outro_setor' }),
    ]
    expect(itensQueSeAplicam('setor-a', {}, pbs, itens, []).map((i) => i.id)).toEqual(['M-1', 'M-2'])
    expect(itensQueSeAplicam('setor-a', { modelo: 'ddm' }, pbs, itens, []).map((i) => i.id)).toEqual([
      'M-1',
    ])
  })

  it('item com a forma quebrada fica de fora', () => {
    const itens = [
      doc({ id: 'M-1', escopo: 'geral', playbooks: ['setor-a'] }),
      doc({ id: 'M-2' }),
      doc('lixo'),
    ]
    expect(itensQueSeAplicam('setor-a', {}, pbs, itens, [])).toEqual([])
  })

  it('playbook ou modelo inexistente é erro de quem chama, e não lista vazia', () => {
    expect(() => itensQueSeAplicam('setor-x', {}, pbs, [], [])).toThrow('setor-x não existe')
    expect(() => itensQueSeAplicam('setor-a', { modelo: 'fcff_normalizado' }, pbs, [], [])).toThrow(
      'fcff_normalizado não está em modelos_habilitados',
    )
  })

  it('não altera o que recebe (RP-008)', () => {
    const itens = [doc({ id: 'M-1', escopo: 'geral', conceito_relacionado: 'taxa_de_desconto' })]
    const antes = JSON.stringify([pbs, itens])
    itensQueSeAplicam('setor-a', {}, pbs, itens, [])
    expect(JSON.stringify([pbs, itens])).toBe(antes)
  })
})

describe('D-138, o que cada playbook do repositório recebe', () => {
  type Linha = [string, string | null, 'lista' | 'conceito' | 'geral']
  const GERAIS_SEM_CONCEITO: Linha[] = [
    ['M-001', null, 'geral'],
    ['M-002', null, 'geral'],
    ['M-004', null, 'geral'],
    ['M-011', null, 'geral'],
  ]
  const taxa = (campo: string): Linha[] =>
    ['M-003', 'M-013', 'M-014', 'M-018'].map((id) => [id, campo, 'conceito'])
  const ordenar = (linhas: Linha[]) => [...linhas].sort((a, b) => a[0].localeCompare(b[0]))

  const BANCOS: Linha[] = ordenar([
    ...GERAIS_SEM_CONCEITO,
    ...taxa('custo_capital_proprio_ke'),
    ['M-005', null, 'lista'],
    ['M-006', 'horizonte_anos', 'conceito'],
    ['M-007', 'horizonte_anos', 'conceito'],
    ['M-008', 'crescimento_perpetuidade', 'conceito'],
    ['M-009', 'crescimento_perpetuidade', 'conceito'],
    ['M-010', 'crescimento_perpetuidade', 'lista'],
    ['M-012', 'horizonte_anos', 'conceito'],
    ['M-015', 'crescimento_rwa', 'lista'],
    ['M-016', 'indice_capital_principal_projetado', 'lista'],
    ['M-017', 'custo_capital_proprio_ke', 'lista'],
    ['M-019', 'crescimento_rwa', 'lista'],
    ['M-020', 'roe_projetado_por_ano', 'conceito'],
    ['M-028', 'roe_projetado_por_ano', 'lista'],
    ['M-029', 'roe_projetado_por_ano', 'lista'],
    ['M-030', 'roe_projetado_por_ano', 'conceito'],
    ['M-031', 'custo_capital_proprio_ke', 'lista'],
    ['M-032', 'roe_projetado_por_ano', 'lista'],
    ['M-033', 'base_nominal_ou_real', 'lista'],
    ['M-034', 'crescimento_perpetuidade', 'lista'],
  ])
  const HEURISTICAS_BANCOS: Linha[] = [
    ['H-001', 'roe_projetado_por_ano', 'lista'],
    ['H-002', 'crescimento_rwa', 'lista'],
    ['H-003', 'roe_projetado_por_ano', 'lista'],
    ['H-007', 'roe_projetado_por_ano', 'lista'],
    ['H-008', 'roe_projetado_por_ano', 'lista'],
    ['H-009', 'roe_projetado_por_ano', 'lista'],
    ['H-010', 'roe_projetado_por_ano', 'lista'],
  ]
  // A tabela esperada, um playbook por chave. Playbook novo em conhecimento/playbooks/
  // sem linha aqui reprova, para ninguém deixar de declarar o que ele recebe: é a
  // proteção contra erro de digitação em conceito, já que o vocabulário é livre
  const ESPERADO: Record<string, { modelo?: string; mecanismos: Linha[]; heuristicas: Linha[] }[]> = {
    'bancos-b3': [
      { mecanismos: BANCOS, heuristicas: HEURISTICAS_BANCOS },
      {
        modelo: 'excess_return',
        mecanismos: BANCOS.filter(([id]) => !['M-015', 'M-016', 'M-020'].includes(id)),
        heuristicas: HEURISTICAS_BANCOS,
      },
    ],
    'commodities-b3': [
      {
        mecanismos: ordenar([
          ...GERAIS_SEM_CONCEITO,
          ...taxa('taxa_desconto'),
          ['M-008', 'crescimento_perpetuidade', 'conceito'],
          ['M-009', 'crescimento_perpetuidade', 'conceito'],
          ['M-037', 'cambio_normalizado_lp', 'lista'],
          ['M-039', 'preco_normalizado_lp', 'lista'],
          ['M-040', 'preco_normalizado_lp', 'lista'],
        ]),
        heuristicas: [
          ['H-012', 'preco_normalizado_lp', 'lista'],
          ['H-013', null, 'lista'],
          ['H-014', null, 'lista'],
          ['H-015', null, 'lista'],
          ['H-016', null, 'lista'],
        ],
      },
    ],
    // D-142: seguradoras-b3 nasce com os itens de escopo geral, pelos quatro conceitos
    // que declara, e os itens de lista entram um a um, por aprovação do curador
    'seguradoras-b3': [
      {
        mecanismos: ordenar([
          ...GERAIS_SEM_CONCEITO,
          ...taxa('custo_capital_proprio_ke'),
          ['M-006', 'horizonte_anos', 'conceito'],
          ['M-007', 'horizonte_anos', 'conceito'],
          ['M-008', 'crescimento_perpetuidade', 'conceito'],
          ['M-009', 'crescimento_perpetuidade', 'conceito'],
          ['M-012', 'horizonte_anos', 'conceito'],
          ['M-005', null, 'lista'],
          ['M-010', 'crescimento_perpetuidade', 'lista'],
          ['M-017', 'custo_capital_proprio_ke', 'lista'],
          ['M-020', 'roe_projetado_por_ano', 'conceito'],
          ['M-021', 'roe_projetado_por_ano', 'lista'],
          ['M-022', 'roe_projetado_por_ano', 'lista'],
          ['M-023', 'roe_projetado_por_ano', 'lista'],
          ['M-024', 'roe_projetado_por_ano', 'lista'],
          ['M-025', 'roe_projetado_por_ano', 'lista'],
          ['M-026', 'roe_projetado_por_ano', 'lista'],
          ['M-027', 'indice_solvencia_projetado', 'lista'],
          ['M-030', 'roe_projetado_por_ano', 'conceito'],
          ['M-033', 'base_nominal_ou_real', 'lista'],
          ['M-034', 'crescimento_perpetuidade', 'lista'],
          ['M-035', 'roe_projetado_por_ano', 'lista'],
          ['M-036', 'roe_projetado_por_ano', 'lista'],
        ]),
        heuristicas: [
          ['H-004', 'roe_projetado_por_ano', 'lista'],
          ['H-005', 'roe_projetado_por_ano', 'lista'],
          ['H-006', 'roe_projetado_por_ano', 'lista'],
          ['H-011', 'roe_projetado_por_ano', 'lista'],
        ],
      },
    ],
    'transmissao-energia-b3': [
      { mecanismos: ordenar([...GERAIS_SEM_CONCEITO, ...taxa('taxa_desconto')]), heuristicas: [] },
      // transmissão habilita a ddm, e o M-020 continua fora: lá não há retorno_projetado
      {
        modelo: 'ddm',
        mecanismos: ordenar([...GERAIS_SEM_CONCEITO, ...taxa('taxa_desconto')]),
        heuristicas: [],
      },
    ],
  }

  const playbooks = lerPasta('playbooks')
  const mecanismos = lerPasta('mecanismos')
  const heuristicas = lerPasta('heuristicas')

  it('todo playbook do repositório tem linha na tabela esperada, e nenhuma linha sobra', () => {
    const ids = playbooks.map(({ documento }) => (documento as { id: string }).id).sort()
    expect(ids).toEqual(Object.keys(ESPERADO).sort())
  })

  for (const [id, casos] of Object.entries(ESPERADO)) {
    for (const caso of casos) {
      it(`${id}${caso.modelo ? ` com ${caso.modelo}` : ''}: ${caso.mecanismos.length} mecanismos e ${caso.heuristicas.length} heurísticas, cada um no seu campo`, () => {
        const r = itensQueSeAplicam(
          id,
          caso.modelo === undefined ? {} : { modelo: caso.modelo },
          playbooks,
          mecanismos,
          heuristicas,
        )
        const linhas = (tipo: string) =>
          r.filter((i) => i.tipo === tipo).map((i): Linha => [i.id, i.campo, i.via])
        expect(linhas('mecanismo')).toEqual(caso.mecanismos)
        expect(linhas('heuristica')).toEqual(caso.heuristicas)
      })
    }
  }

  it('os números da D-138, com os itens da D-144 e da D-150: 27, 13 e 8 mecanismos; 24 em bancos com excess_return', () => {
    const conta = (id: string, modelo?: string) =>
      itensQueSeAplicam(id, modelo ? { modelo } : {}, playbooks, mecanismos, heuristicas).filter(
        (i) => i.tipo === 'mecanismo',
      ).length
    expect([
      conta('bancos-b3'),
      conta('commodities-b3'),
      conta('transmissao-energia-b3'),
      conta('bancos-b3', 'excess_return'),
    ]).toEqual([27, 13, 8, 24])
  })
})

describe('D-140, D-141, o mapa campos_da_engine do playbook', () => {
  type Mapa = { entrada: Record<string, unknown>; resultado: Record<string, unknown> }
  /** O bancos-b3 real, para cada caso mexer numa coisa só. */
  const bancos = () =>
    carregar(join(CONHECIMENTO, 'playbooks', 'bancos-b3.yaml')) as Record<string, unknown> & {
      campos_da_engine: Record<string, unknown> & { ddm: Mapa }
      modelos_habilitados: string[]
    }
  /** Sem o grupo opcional da D-142, para o caso falar só dos papéis obrigatórios. */
  const bancosSemOGrupo = () => {
    const pb = bancos()
    for (const papel of PAPEIS_OPCIONAIS_DA_ENGINE.ddm.entrada) delete pb.campos_da_engine.ddm.entrada[papel]
    for (const papel of PAPEIS_OPCIONAIS_DA_ENGINE.ddm.resultado) delete pb.campos_da_engine.ddm.resultado[papel]
    return pb
  }
  const erros = (pb: unknown) => mensagensDe(Playbook.safeParse(pb))

  it('prova B: o bancos-b3 real passa, e playbook sem o mapa também', () => {
    expect(erros(bancos())).toEqual([])
    const { campos_da_engine: _, ...semMapa } = bancos()
    expect(erros(semMapa)).toEqual([])
    expect(erros(carregar(join(CONHECIMENTO, 'playbooks', 'commodities-b3.yaml')))).toEqual([])
  })

  it('mapa para modelo que o playbook não habilita', () => {
    const pb = bancos()
    pb.modelos_habilitados = ['excess_return']
    expect(erros(pb)).toEqual([
      'RF-102, D-141: campos_da_engine tem mapa para ddm, que não está em modelos_habilitados. ' +
        'Mapa de modelo que o playbook não habilita não é usado por ninguém',
    ])
  })

  it('mapa para modelo cuja engine não nomeia campos pelo papel', () => {
    const pb = bancos()
    pb.campos_da_engine['fcff_por_concessao'] = { entrada: {}, resultado: {} }
    expect(erros(pb)).toEqual([
      'RF-102, D-141: campos_da_engine aceita só modelo cuja engine nomeia campos pelo papel: ddm',
    ])
  })

  it('papel a mais, na entrada e no resultado', () => {
    for (const parte of ['entrada', 'resultado'] as const) {
      const pb = bancos()
      pb.campos_da_engine.ddm[parte]['rwa_medio'] = 'rwa_atual'
      const papeis =
        parte === 'entrada'
          ? 'base_exigencia_inicial, crescimento_base_exigencia, alvo_capital; o grupo opcional da ' +
            'D-142 acrescenta capital_disponivel_inicial'
          : 'base_exigencia_fim, crescimento_base_exigencia_aplicado, alvo_capital_aplicado; o grupo ' +
            'opcional da D-142 acrescenta ajuste_capital_disponivel_aplicado, capital_disponivel_fim'
      expect(erros(pb), parte).toEqual([
        `RF-102, D-141: campos_da_engine.ddm.${parte} tem um nome para cada papel da engine, e só ` +
          `eles: ${papeis}`,
      ])
    }
  })

  it('papel faltando: o mapa de um modelo está completo ou não existe', () => {
    const pb = bancos()
    delete pb.campos_da_engine.ddm.entrada['alvo_capital']
    expect(erros(pb)).toEqual([
      'RF-102, D-141: falta campos_da_engine.ddm.entrada.alvo_capital. O mapa de um modelo diz qual ' +
        'campo faz cada papel da engine, todos eles, ou não existe',
    ])
    const semNome = bancos()
    delete semNome.campos_da_engine.ddm.resultado['alvo_capital_aplicado']
    expect(erros(semNome)[0]).toContain('falta campos_da_engine.ddm.resultado.alvo_capital_aplicado')
  })

  it('parte faltando, e chave fora de entrada e resultado', () => {
    const semResultado = bancosSemOGrupo()
    delete (semResultado.campos_da_engine.ddm as Partial<Mapa>).resultado
    expect(erros(semResultado)).toEqual([
      'RF-102, D-141: campos_da_engine.ddm.resultado tem um nome para cada papel da engine, e só ' +
        'eles: base_exigencia_fim, crescimento_base_exigencia_aplicado, alvo_capital_aplicado; o ' +
        'grupo opcional da D-142 acrescenta ajuste_capital_disponivel_aplicado, capital_disponivel_fim',
    ])
    const comOutra = bancos()
    ;(comOutra.campos_da_engine.ddm as Record<string, unknown>)['saida'] = {}
    expect(erros(comOutra)).toEqual([
      'RF-102, D-141: o mapa de um modelo tem duas partes, entrada e resultado, as duas obrigatórias',
    ])
  })

  it('entrada que aponta campo que o playbook não tem', () => {
    const pb = bancos()
    pb.campos_da_engine.ddm.entrada['base_exigencia_inicial'] = 'rwa_medio'
    expect(erros(pb)).toEqual([
      'RF-102, D-141: campos_da_engine.ddm.entrada.base_exigencia_inicial aponta rwa_medio, que não é ' +
        'campo de inputs_obrigatorios nem de premissas_do_usuario deste playbook',
    ])
  })

  it('o mesmo campo do playbook em dois papéis', () => {
    const pb = bancos()
    pb.campos_da_engine.ddm.entrada['alvo_capital'] = 'crescimento_rwa'
    expect(erros(pb)).toEqual([
      'RF-102, D-141: o campo crescimento_rwa faz mais de um papel da engine ddm ' +
        '(crescimento_base_exigencia, alvo_capital). Cada campo do playbook alimenta um papel só',
    ])
  })

  it('o mesmo nome de resultado para dois papéis', () => {
    const pb = bancos()
    pb.campos_da_engine.ddm.resultado['alvo_capital_aplicado'] = 'rwa_fim'
    expect(erros(pb)).toEqual([
      'RF-102, D-141: o nome rwa_fim sai no resultado para mais de um papel da engine ddm ' +
        '(base_exigencia_fim, alvo_capital_aplicado). Cada papel sai com um nome só',
    ])
  })

  it('nome que não é identificador, ou que não passa pelos filtros de texto', () => {
    for (const nome of ['Basileia_Alvo', 'basileia alvo', ' rwa_fim', '1_rwa', '']) {
      const pb = bancos()
      pb.campos_da_engine.ddm.resultado['base_exigencia_fim'] = nome
      expect(erros(pb), JSON.stringify(nome)).toEqual([
        'RF-102, D-141: campos_da_engine.ddm.resultado.base_exigencia_fim é nome de campo, com ' +
          'letras minúsculas, dígitos e sublinhado',
      ])
    }
    const naoTexto = bancos()
    naoTexto.campos_da_engine.ddm.resultado['base_exigencia_fim'] = 7
    expect(erros(naoTexto)).toEqual([
      'RF-102, D-141: campos_da_engine.ddm.resultado.base_exigencia_fim precisa ser texto',
    ])
    // na entrada também, e com uma mensagem só: número não é procurado entre os campos
    const naoTextoNaEntrada = bancos()
    naoTextoNaEntrada.campos_da_engine.ddm.entrada['alvo_capital'] = 7
    expect(erros(naoTextoNaEntrada)).toEqual([
      'RF-102, D-141: campos_da_engine.ddm.entrada.alvo_capital precisa ser texto',
    ])
    // o nome sai impresso no resultado, e passa pelo filtro valorativo (RP-004)
    const valorativo = bancos()
    valorativo.campos_da_engine.ddm.resultado['base_exigencia_fim'] = 'barato'
    const achados = erros(valorativo)
    expect(achados.length).toBe(1)
    expect(achados[0]).toContain('RF-102, D-141, RP-004, D-061')
    expect(achados[0]).toContain('campos_da_engine.ddm.resultado.base_exigencia_fim')
  })

  it('roda mesmo com outro campo do playbook quebrado', () => {
    // erro de tipo, que aborta o parse: sem o when, a checagem do mapa não rodaria aqui
    const pb = { ...bancos(), versao: 7 }
    pb.campos_da_engine.ddm.entrada['base_exigencia_inicial'] = 'rwa_medio'
    const achados = erros(pb)
    expect(achados.length).toBe(2)
    expect(achados).toContain(
      'RF-102, D-141: campos_da_engine.ddm.entrada.base_exigencia_inicial aponta rwa_medio, que não é ' +
        'campo de inputs_obrigatorios nem de premissas_do_usuario deste playbook',
    )
  })

  it('o erro aponta o lugar do mapa, que é o campo que o validador imprime', () => {
    const caminhos = (pb: unknown) => {
      const r = Playbook.safeParse(pb)
      return r.success ? [] : r.error.issues.map((i) => i.path.join('.'))
    }
    const naoHabilitado = bancos()
    naoHabilitado.modelos_habilitados = ['excess_return']
    expect(caminhos(naoHabilitado)).toEqual(['campos_da_engine.ddm'])
    const inexistente = bancos()
    inexistente.campos_da_engine.ddm.entrada['base_exigencia_inicial'] = 'rwa_medio'
    expect(caminhos(inexistente)).toEqual(['campos_da_engine.ddm.entrada.base_exigencia_inicial'])
    const repetido = bancos()
    repetido.campos_da_engine.ddm.resultado['alvo_capital_aplicado'] = 'rwa_fim'
    expect(caminhos(repetido)).toEqual(['campos_da_engine.ddm.resultado'])
  })

  it('o campo com espaço em volta chega aparado ao mapa, como chega ao comando', () => {
    // o texto() do schema apara o campo, e o mapa compara com o campo já aparado
    const pb = bancos()
    const input = (pb['inputs_obrigatorios'] as { campo: string }[]).find((i) => i.campo === 'rwa_atual')
    if (input === undefined) throw new Error('bancos-b3 sem rwa_atual')
    input.campo = ' rwa_atual '
    expect(erros(pb)).toEqual([])
    const lido = Playbook.parse(pb) as { inputs_obrigatorios: { campo: string }[] }
    expect(lido.inputs_obrigatorios.map((i) => i.campo)).toContain('rwa_atual')
  })

  it('valor vazio ou quebrado em volta do mapa vira erro, nunca exceção', () => {
    // `campos_da_engine:` sem nada embaixo, no YAML, chega como null, e o mesmo vale para
    // `ddm:` e `entrada:`; a checagem do mapa roda mesmo com outro campo quebrado, e por isso
    // tem que aguentar qualquer forma
    const comMapa = (mapa: unknown) => ({ ...bancos(), campos_da_engine: mapa })
    const ddm = () => bancosSemOGrupo().campos_da_engine.ddm
    expect(erros(comMapa(null))).toEqual([
      'RF-102, D-141: campos_da_engine aceita só modelo cuja engine nomeia campos pelo papel: ddm',
    ])
    expect(erros(comMapa({ ddm: null }))).toEqual([
      'RF-102, D-141: o mapa de um modelo tem duas partes, entrada e resultado, as duas obrigatórias',
    ])
    expect(erros(comMapa({ ddm: { ...ddm(), entrada: null } }))).toEqual([
      'RF-102, D-141: campos_da_engine.ddm.entrada tem um nome para cada papel da engine, e só ' +
        'eles: base_exigencia_inicial, crescimento_base_exigencia, alvo_capital; o grupo opcional ' +
        'da D-142 acrescenta capital_disponivel_inicial',
    ])
    for (const item of [null, undefined, 7, 'rwa_atual']) {
      const pb = bancos()
      ;(pb['inputs_obrigatorios'] as unknown[]).push(item)
      expect(() => Playbook.safeParse(pb), String(item)).not.toThrow()
      expect(Playbook.safeParse(pb).success, String(item)).toBe(false)
    }
    const campoNumero = bancos()
    ;(campoNumero['inputs_obrigatorios'] as { campo: unknown }[])[0]!.campo = 7
    expect(() => Playbook.safeParse(campoNumero)).not.toThrow()
    for (const documento of [null, undefined, 'texto', 7, []]) {
      expect(() => Playbook.safeParse(documento), String(documento)).not.toThrow()
      expect(Playbook.safeParse(documento).success, String(documento)).toBe(false)
    }
  })

  it('dois campos para o mesmo papel são chave repetida, e a leitura do arquivo recusa', () => {
    const arquivo = join(FIXTURES, 'playbooks', 'mapa-papel-repetido.yaml')
    const achados = mensagens(arquivo, 'playbooks')
    expect(achados.length).toBe(1)
    expect(achados[0]).toContain('RF-101: YAML malformado, Map keys must be unique')
    expect(achados[0]).toContain('alvo_capital: premissa_c')
    // prova B: sem a linha repetida, a fixture passa
    const semRepetida = readFileSync(arquivo, 'utf8').replace('      alvo_capital: premissa_c\n', '')
    expect(mensagensDe(Playbook.safeParse(parseYaml(semRepetida)))).toEqual([])
  })
})

describe('D-142, o grupo opcional do mapa e os múltiplos bloqueados nulos', () => {
  type Mapa = { entrada: Record<string, unknown>; resultado: Record<string, unknown> }
  const ARQUIVO = join(FIXTURES, 'playbooks', 'mapa-papel-opcional-pela-metade.yaml')
  /** A fixture com o grupo inteiro, que é a prova B dela, para cada caso tirar uma coisa só. */
  const inteiro = () => {
    const texto = readFileSync(ARQUIVO, 'utf8').replace(
      '      ajuste_capital_disponivel_aplicado: saida_d\n',
      '      ajuste_capital_disponivel_aplicado: saida_d\n      capital_disponivel_fim: saida_e\n',
    )
    return parseYaml(texto) as Record<string, unknown> & { campos_da_engine: { ddm: Mapa } }
  }
  const erros = (pb: unknown) => mensagensDe(Playbook.safeParse(pb))
  const GRUPO =
    'entrada.capital_disponivel_inicial, resultado.ajuste_capital_disponivel_aplicado, ' +
    'resultado.capital_disponivel_fim'
  const mensagem = (presentes: string) =>
    'RF-102, D-142: o grupo opcional da engine ddm entra inteiro ou não entra no mapa. ' +
    `São ${GRUPO}, e o mapa traz só ${presentes}`

  it('a lista do grupo opcional é fechada, e não repete papel obrigatório', () => {
    expect(PAPEIS_OPCIONAIS_DA_ENGINE).toEqual({
      ddm: {
        entrada: ['capital_disponivel_inicial'],
        resultado: ['ajuste_capital_disponivel_aplicado', 'capital_disponivel_fim'],
      },
    })
    for (const parte of ['entrada', 'resultado'] as const) {
      for (const papel of PAPEIS_OPCIONAIS_DA_ENGINE.ddm[parte]) {
        expect(PAPEIS_DA_ENGINE.ddm[parte] as readonly string[], papel).not.toContain(papel)
      }
    }
  })

  it('a fixture reprova pela regra do grupo, e só por ela', () => {
    expect(mensagens(ARQUIVO, 'playbooks')).toEqual([
      mensagem('entrada.capital_disponivel_inicial, resultado.ajuste_capital_disponivel_aplicado'),
    ])
  })

  it('prova B: com o grupo inteiro passa, e sem nenhum papel do grupo também', () => {
    expect(erros(inteiro())).toEqual([])
    const sem = inteiro()
    delete sem.campos_da_engine.ddm.entrada['capital_disponivel_inicial']
    delete sem.campos_da_engine.ddm.resultado['ajuste_capital_disponivel_aplicado']
    delete sem.campos_da_engine.ddm.resultado['capital_disponivel_fim']
    expect(erros(sem)).toEqual([])
  })

  it('cada um dos três papéis, faltando sozinho, reprova, e a mensagem diz o que veio', () => {
    const casos: [keyof Mapa, string, string][] = [
      [
        'entrada',
        'capital_disponivel_inicial',
        'resultado.ajuste_capital_disponivel_aplicado, resultado.capital_disponivel_fim',
      ],
      [
        'resultado',
        'ajuste_capital_disponivel_aplicado',
        'entrada.capital_disponivel_inicial, resultado.capital_disponivel_fim',
      ],
      [
        'resultado',
        'capital_disponivel_fim',
        'entrada.capital_disponivel_inicial, resultado.ajuste_capital_disponivel_aplicado',
      ],
    ]
    for (const [parte, papel, presentes] of casos) {
      const pb = inteiro()
      delete pb.campos_da_engine.ddm[parte][papel]
      expect(erros(pb), papel).toEqual([mensagem(presentes)])
    }
  })

  it('um papel do grupo sozinho também reprova, e o erro aponta o mapa do modelo', () => {
    const pb = inteiro()
    delete pb.campos_da_engine.ddm.resultado['ajuste_capital_disponivel_aplicado']
    delete pb.campos_da_engine.ddm.resultado['capital_disponivel_fim']
    expect(erros(pb)).toEqual([mensagem('entrada.capital_disponivel_inicial')])
    const r = Playbook.safeParse(pb)
    expect(r.error?.issues.map((i) => i.path.join('.'))).toEqual(['campos_da_engine.ddm'])
  })

  it('o resto do item 3 da D-141 vale para o papel opcional como vale para o obrigatório', () => {
    const inexistente = inteiro()
    inexistente.campos_da_engine.ddm.entrada['capital_disponivel_inicial'] = 'campo_que_nao_existe'
    expect(erros(inexistente)).toEqual([
      'RF-102, D-141: campos_da_engine.ddm.entrada.capital_disponivel_inicial aponta ' +
        'campo_que_nao_existe, que não é campo de inputs_obrigatorios nem de premissas_do_usuario ' +
        'deste playbook',
    ])
    const doisPapeis = inteiro()
    doisPapeis.campos_da_engine.ddm.entrada['capital_disponivel_inicial'] = 'entrada'
    expect(erros(doisPapeis)).toEqual([
      'RF-102, D-141: o campo entrada faz mais de um papel da engine ddm ' +
        '(base_exigencia_inicial, capital_disponivel_inicial). Cada campo do playbook alimenta um papel só',
    ])
    const nomeRepetido = inteiro()
    nomeRepetido.campos_da_engine.ddm.resultado['capital_disponivel_fim'] = 'saida_a'
    expect(erros(nomeRepetido)).toEqual([
      'RF-102, D-141: o nome saida_a sai no resultado para mais de um papel da engine ddm ' +
        '(base_exigencia_fim, capital_disponivel_fim). Cada papel sai com um nome só',
    ])
    const valorativo = inteiro()
    valorativo.campos_da_engine.ddm.resultado['capital_disponivel_fim'] = 'barato'
    expect(erros(valorativo)[0]).toContain('RF-102, D-141, RP-004, D-061')
    const naoTexto = inteiro()
    naoTexto.campos_da_engine.ddm.resultado['capital_disponivel_fim'] = 7
    expect(erros(naoTexto)).toEqual([
      'RF-102, D-141: campos_da_engine.ddm.resultado.capital_disponivel_fim precisa ser texto',
    ])
  })

  it('papel do grupo com valor nulo conta como presente e reprova pelo campo, sem exceção', () => {
    const pb = inteiro()
    pb.campos_da_engine.ddm.resultado['capital_disponivel_fim'] = null
    expect(() => Playbook.safeParse(pb)).not.toThrow()
    expect(erros(pb)).toEqual([
      'RF-102, D-141: campos_da_engine.ddm.resultado.capital_disponivel_fim precisa ser texto',
    ])
  })

  it('bancos-b3 declara o grupo inteiro desde a D-145, com o capital principal, e sem ele continua válido', () => {
    const bancos = carregar(join(CONHECIMENTO, 'playbooks', 'bancos-b3.yaml')) as {
      campos_da_engine: { ddm: Mapa }
    }
    const { entrada, resultado } = bancos.campos_da_engine.ddm
    expect(Object.keys(entrada)).toEqual([
      ...PAPEIS_DA_ENGINE.ddm.entrada,
      ...PAPEIS_OPCIONAIS_DA_ENGINE.ddm.entrada,
    ])
    expect(Object.keys(resultado)).toEqual([
      ...PAPEIS_DA_ENGINE.ddm.resultado,
      ...PAPEIS_OPCIONAIS_DA_ENGINE.ddm.resultado,
    ])
    expect(entrada['capital_disponivel_inicial']).toBe('capital_principal_atual')
    expect(resultado['ajuste_capital_disponivel_aplicado']).toBe('ajuste_capital_principal_aplicado')
    expect(resultado['capital_disponivel_fim']).toBe('capital_principal_fim')
    expect(erros(bancos)).toEqual([])
    // o grupo é opcional no schema; quem o exige em bancos é o comando (traducaoDeBancos)
    for (const papel of PAPEIS_OPCIONAIS_DA_ENGINE.ddm.entrada) delete entrada[papel]
    for (const papel of PAPEIS_OPCIONAIS_DA_ENGINE.ddm.resultado) delete resultado[papel]
    expect(erros(bancos)).toEqual([])
  })

  it('multiplos_bloqueados nulo passa; lista vazia, chave ausente e outro valor continuam recusados', () => {
    expect(erros({ ...inteiro(), multiplos_bloqueados: null })).toEqual([])
    expect(erros({ ...inteiro(), multiplos_bloqueados: [] })).toEqual([
      'RF-102, RF-104: playbook declara os múltiplos bloqueados do setor',
    ])
    const { multiplos_bloqueados: _, ...semChave } = inteiro()
    expect(Playbook.safeParse(semChave).success).toBe(false)
    expect(Playbook.safeParse(semChave).error?.issues.map((i) => i.path.join('.'))).toEqual([
      'multiplos_bloqueados',
    ])
    for (const valor of ['', false, 0, {}]) {
      expect(Playbook.safeParse({ ...inteiro(), multiplos_bloqueados: valor }).success, String(valor)).toBe(false)
    }
  })

  it('múltiplo bloqueado, quando existe, continua exigindo severidade e motivo (RF-104)', () => {
    const semMotivo = { ...inteiro(), multiplos_bloqueados: [{ metrica: 'P/L', severidade: 'alerta' }] }
    expect(Playbook.safeParse(semMotivo).success).toBe(false)
  })
})

/**
 * Revisão do PR 41. As listas de papéis são `as const`, que só vale no TypeScript.
 * Em runtime quem importava a lista conseguia editá-la, em qualquer nível, e a
 * checagem do grupo opcional lê a lista a cada playbook: com ela vazia, o mapa pela
 * metade deixava de ser recusado. A lista dos papéis obrigatórios, que é da D-141 e
 * já estava na main, tinha o mesmo defeito: é por ela que o schema sabe qual modelo
 * tem mapa.
 */
describe('as listas de papéis do schema de playbook não são editáveis em runtime', () => {
  type Papeis = Record<string, unknown> & { ddm: { entrada: string[]; resultado: string[] } }
  const EDICOES: [string, (papeis: Papeis) => void][] = [
    ['acrescentar uma engine', (papeis) => void (papeis['outra'] = { entrada: [], resultado: [] })],
    ['tirar a ddm', (papeis) => void delete (papeis as Record<string, unknown>)['ddm']],
    ['trocar a lista de entrada', (papeis) => void (papeis.ddm.entrada = [])],
    ['trocar a lista de resultado', (papeis) => void (papeis.ddm.resultado = [])],
    ['acrescentar um papel de entrada', (papeis) => void papeis.ddm.entrada.push('x')],
    ['trocar um papel de entrada', (papeis) => void (papeis.ddm.entrada[0] = 'x')],
    ['tirar um papel de resultado', (papeis) => void papeis.ddm.resultado.pop()],
    ['esvaziar os papéis de resultado', (papeis) => void (papeis.ddm.resultado.length = 0)],
  ]

  // contra o código sem o congelamento a edição passa: desfaz, para não contaminar os outros testes
  function desfazer(editavel: Papeis, original: Papeis): void {
    if (!Object.isFrozen(editavel)) {
      for (const chave of Object.keys(editavel)) if (!(chave in original)) delete editavel[chave]
      if (editavel.ddm === undefined) editavel.ddm = { entrada: [], resultado: [] }
    }
    for (const parte of ['entrada', 'resultado'] as const) {
      if (!Object.isFrozen(editavel.ddm) && !Array.isArray(editavel.ddm[parte])) editavel.ddm[parte] = []
      const lista = editavel.ddm[parte]
      if (!Object.isFrozen(lista)) lista.splice(0, lista.length, ...original.ddm[parte])
    }
  }

  it.each([
    [
      'PAPEIS_DA_ENGINE',
      PAPEIS_DA_ENGINE,
      {
        ddm: {
          entrada: ['base_exigencia_inicial', 'crescimento_base_exigencia', 'alvo_capital'],
          resultado: ['base_exigencia_fim', 'crescimento_base_exigencia_aplicado', 'alvo_capital_aplicado'],
        },
      },
    ],
    [
      'PAPEIS_OPCIONAIS_DA_ENGINE',
      PAPEIS_OPCIONAIS_DA_ENGINE,
      {
        ddm: {
          entrada: ['capital_disponivel_inicial'],
          resultado: ['ajuste_capital_disponivel_aplicado', 'capital_disponivel_fim'],
        },
      },
    ],
  ])('%s: nenhuma edição passa, em nenhum nível, e a lista fica como era', (_nome, papeis, esperado) => {
    const editavel = papeis as unknown as Papeis
    const original = structuredClone(editavel)
    try {
      for (const [edicao, editar] of EDICOES) {
        expect(() => editar(editavel), edicao).toThrow(TypeError)
        expect(papeis, edicao).toEqual(esperado)
      }
      expect(Object.isFrozen(papeis)).toBe(true)
      expect(Object.isFrozen(papeis.ddm)).toBe(true)
      expect(Object.isFrozen(papeis.ddm.entrada)).toBe(true)
      expect(Object.isFrozen(papeis.ddm.resultado)).toBe(true)
    } finally {
      desfazer(editavel, original)
    }
  })
})
