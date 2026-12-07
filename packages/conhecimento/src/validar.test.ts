import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { describe, expect, it } from 'vitest'
import { Evento } from './evento'
import { Heuristica, HeuristicaEmArquivo } from './heuristica'
import { Mecanismo } from './mecanismo'
import { InputObrigatorio, Playbook, PremissaDoUsuario } from './playbook'
import { PADROES_DE_PROBABILIDADE, paraBuscaGlobal, texto, textoInterno } from './comum'
import {
  EXCECOES_NA_RAIZ,
  PASTAS_VALIDAS,
  tipoPeloCaminho,
  validarArquivo,
  validarCamposRelacionados,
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
 * Monta uma conhecimento/ descartável com um playbook real dentro, para a
 * checagem cruzada ter substrato e o único problema possível ser o do caso.
 */
function conhecimentoDescartavel(): string {
  const raiz = join(mkdtempSync(join(tmpdir(), 'conhecimento-d102-')), 'conhecimento')
  mkdirSync(join(raiz, 'playbooks'), { recursive: true })
  copyFileSync(
    join(CONHECIMENTO, 'playbooks', 'bancos-b3.yaml'),
    join(raiz, 'playbooks', 'bancos-b3.yaml'),
  )
  return raiz
}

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
    const evento = { id: 'E-902', campo_relacionado: 'basileia_alvo' }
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
      { id: 'H-906', campo_relacionado: 'basileia_alvo' },
    ]
    const problemas = validarCamposRelacionados([], [{ caminho: 'memoria', documento: playbook }])
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.mensagem).toContain('RF-107')
    expect(problemas[0]?.mensagem).toContain('basileia_alvo')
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

  it('recusa heurística sem playbooks, pela fixture, citando RF-106 e D-131', () => {
    const erros = mensagens(join(FIXTURES, 'heuristicas', 'sem-playbooks.yaml'), 'heuristicas')
    expect(erros.length).toBe(1)
    expect(erros[0]).toContain('RF-106, D-131')
    expect(erros[0]).toContain('playbooks')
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
    expect(problemas[0]?.mensagem).toContain('basileia_alvo')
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
      campo_relacionado: 'basileia_alvo',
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
    // bancos-b3, que a pasta descartável já tem, declara basileia_alvo; o listado não
    copyFileSync(
      join(CONHECIMENTO, 'playbooks', 'transmissao-energia-b3.yaml'),
      join(raiz, 'playbooks', 'transmissao-energia-b3.yaml'),
    )
    const { problemas } = validarPasta(raiz)
    expect(problemas.length).toBe(1)
    expect(problemas[0]?.arquivo.endsWith('H-909.yaml')).toBe(true)
    expect(problemas[0]?.mensagem).toContain('RF-107, D-131')
  })

  it('a varredura da pasta recusa heurística sem playbooks', () => {
    const raiz = conhecimentoDescartavel()
    mkdirSync(join(raiz, 'heuristicas'))
    copyFileSync(
      join(FIXTURES, 'heuristicas', 'sem-playbooks.yaml'),
      join(raiz, 'heuristicas', 'H-906.yaml'),
    )
    const { problemas } = validarPasta(raiz)
    expect(problemas.map((p) => p.mensagem)).toEqual([
      expect.stringContaining('RF-106, D-131'),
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
    base['premissas_do_usuario'] = [{ campo: 'taxa_desconto', obrigatorio: true, default: null }]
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
})

/** Os três playbooks do repositório, como a checagem cruzada os recebe. */
function playbooksDoRepositorio(): { caminho: string; documento: unknown }[] {
  return ['bancos-b3', 'commodities-b3', 'transmissao-energia-b3'].map((n) => {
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
    mkdirSync(join(raiz, 'mecanismos'))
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
    mkdirSync(join(raiz, 'mecanismos'))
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
    mkdirSync(join(raiz, 'mecanismos'))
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
