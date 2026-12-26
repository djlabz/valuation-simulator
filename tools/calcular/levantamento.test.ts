import { execFileSync, spawnSync } from 'node:child_process'
import {
  appendFileSync,
  chmodSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { primeiroValor } from '../../packages/conhecimento/src/comum'
import { MENSAGENS_DE_CONHECIMENTO, carregarConhecimento } from './cobertura'
import { carregarPlaybook } from './entrada'
import { esquemaDoResultadoPara } from './resultado'
import {
  FORMATO_DO_LEVANTAMENTO,
  LevantamentoGeral,
  MENSAGEM_DE_ATIVO_COM_PLAYBOOK,
  NATUREZA_DO_LEVANTAMENTO,
  SEM_PLAYBOOK,
  SITUACOES_DOS_ITENS_GERAIS,
  SITUACOES_DO_LEVANTAMENTO,
  executarLevantamento,
  linhasDoLevantamento,
  nomeDoLevantamento,
} from './levantamento'

const RAIZ = resolve(import.meta.dirname, '..', '..')

// D-141: o schema do arquivo de resultado é montado pelo mapa do playbook real
const ESQUEMA_DO_RESULTADO = esquemaDoResultadoPara(
  carregarPlaybook(carregarConhecimento(resolve(import.meta.dirname, '..', '..')).playbooks, 'bancos-b3'),
)
// 15/12/2026 às 9h em Brasília
const AGORA = new Date('2026-12-15T12:00:00Z')
// ticker de forma válida que a base não cita em lugar nenhum
const SEM_PLAYBOOK_NA_BASE = 'XXXX3'

const pastas: string[] = []
afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

/** Raiz temporária com a base de conhecimento real. Fora de git. */
function raizTemporaria(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'levantamento-'))
  pastas.push(raiz)
  cpSync(join(RAIZ, 'conhecimento'), join(raiz, 'conhecimento'), { recursive: true })
  return raiz
}

function levantar(raiz: string, ativo: string, agora = AGORA) {
  return executarLevantamento({ raiz, ativo, agora })
}

function levantamentoDe(raiz: string, ativo: string, agora = AGORA): LevantamentoGeral {
  const saida = levantar(raiz, ativo, agora)
  if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
  // o que vale é o arquivo gravado, lido de volta pelo schema
  return LevantamentoGeral.parse(JSON.parse(readFileSync(join(raiz, saida.arquivo), 'utf8')))
}

function gravadosEm(raiz: string): string[] {
  try {
    return readdirSync(join(raiz, 'analises'))
  } catch {
    return []
  }
}

function escreverEvento(raiz: string, id: string, ativo: string, validade: string): void {
  mkdirSync(join(raiz, 'conhecimento', 'eventos'), { recursive: true })
  writeFileSync(
    join(raiz, 'conhecimento', 'eventos', `${id}.yaml`),
    `id: ${id}\nativo: ${ativo}\ntipo: tipo_de_fixture\n` +
      'descricao: "Fato registrado no documento, sem qualificar desfecho"\n' +
      `acao: sinalizar_ao_usuario\nvalidade_ate: ${validade}\nrevisar_em: 2026-12-31\n` +
      'confianca: media\nfonte: "Fixture de teste"\n',
  )
}

function escreverNota(raiz: string, id: string, ativo: string, playbook: string | null): void {
  writeFileSync(
    join(raiz, 'conhecimento', 'notas', `${id}.yaml`),
    `id: ${id}\nativo: ${ativo}\ntipo: tipo_de_fixture\n${playbook === null ? '' : `playbook: ${playbook}\n`}` +
      'justificativa: "Fixture de teste, sem afirmacao sobre empresa"\nconfianca: alta\nfonte: "Fixture de teste"\n',
  )
}

describe('RF-203, D-136, o levantamento geral com o conhecimento real', () => {
  it('grava os itens de escopo geral, os playbooks da base e a informação de que nenhum foi aplicado', () => {
    const raiz = raizTemporaria()
    const saida = levantar(raiz, SEM_PLAYBOOK_NA_BASE)
    if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
    expect(saida.arquivo).toBe('analises/20261215-120000-levantamento-geral-XXXX3.levantamento.json')
    const l = LevantamentoGeral.parse(JSON.parse(readFileSync(join(raiz, saida.arquivo), 'utf8')))
    expect(l.formato).toBe(FORMATO_DO_LEVANTAMENTO)
    expect(l.natureza).toBe(NATUREZA_DO_LEVANTAMENTO)
    expect(l.ativo).toBe('XXXX3')
    expect(l.levantado_em).toBe('2026-12-15T12:00:00.000Z')
    expect(l.data_do_levantamento).toEqual({ data: '2026-12-15', fuso: 'America/Sao_Paulo' })
    expect(l.playbook_do_ativo).toEqual({
      situacao: SEM_PLAYBOOK,
      playbooks_da_base: ['bancos-b3', 'commodities-b3', 'seguradoras-b3', 'transmissao-energia-b3'],
    })
    expect(l.itens_de_escopo_geral.situacao).toBe(SITUACOES_DOS_ITENS_GERAIS.com_itens)
    expect(l.itens_de_escopo_geral.itens.map((i) => `${i.tipo} ${i.id} ${i.conceito} ${i.modelo}`)).toEqual([
      'mecanismo M-001 null null',
      'mecanismo M-002 null null',
      'mecanismo M-003 taxa_de_desconto null',
      'mecanismo M-004 null null',
      'mecanismo M-006 horizonte_de_projecao null',
      'mecanismo M-007 horizonte_de_projecao null',
      'mecanismo M-008 crescimento_na_perpetuidade null',
      'mecanismo M-009 crescimento_na_perpetuidade null',
      'mecanismo M-011 null null',
      'mecanismo M-012 horizonte_de_projecao null',
      'mecanismo M-013 taxa_de_desconto null',
      'mecanismo M-014 taxa_de_desconto null',
      'mecanismo M-018 taxa_de_desconto null',
      'mecanismo M-020 retorno_projetado ddm',
      'mecanismo M-030 retorno_projetado null',
    ])
    expect(l.camadas_do_ativo).toEqual([
      { camada: 'nota_de_ativo', consultada: true, situacao: SITUACOES_DO_LEVANTAMENTO.nota_de_ativo.vazia, itens: [] },
      { camada: 'evento', consultada: true, situacao: SITUACOES_DO_LEVANTAMENTO.evento.vazia, itens: [] },
    ])
  })

  it('fora de git, sai com integridade não verificável', () => {
    const raiz = raizTemporaria()
    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    expect(l.integridade.repositorio_git).toBe(false)
    expect(l.integridade.codigo_ou_conhecimento_modificado).toBeNull()
    expect(l.integridade.marcacoes.length).toBeGreaterThan(0)
    expect(JSON.stringify(l)).not.toMatch(/CALCULADO/)
  })

  it('em git, com a base alterada, a marcação diz LEVANTADO, e não CALCULADO (D-139)', () => {
    // o teste de fora de git não exercita a marcação de modificação, que só nasce em
    // repositório: sem este, o levantamento podia sair carimbado como cálculo
    const raiz = raizTemporaria()
    const ambiente = {
      ...process.env,
      GIT_AUTHOR_NAME: 'teste',
      GIT_AUTHOR_EMAIL: 'teste@exemplo.invalid',
      GIT_COMMITTER_NAME: 'teste',
      GIT_COMMITTER_EMAIL: 'teste@exemplo.invalid',
      GIT_CONFIG_NOSYSTEM: '1',
      HOME: tmpdir(),
    }
    const git = (...args: string[]) => execFileSync('git', ['-C', raiz, ...args], { env: ambiente, encoding: 'utf8' })
    git('init', '-q', '-b', 'main')
    git('add', '-A')
    git('commit', '-q', '-m', 'inicial')
    // comentário de YAML: a base continua válida, e o arquivo fica diferente do commit
    appendFileSync(join(raiz, 'conhecimento', 'playbooks', 'bancos-b3.yaml'), '\n# alterado pelo teste\n')

    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    expect(l.integridade.repositorio_git).toBe(true)
    expect(l.integridade.codigo_ou_conhecimento_modificado).toBe(true)
    expect(l.integridade.arquivos_modificados).toEqual(['conhecimento/playbooks/bancos-b3.yaml'])
    expect(l.integridade.marcacoes[0]).toMatch(
      /^LEVANTADO COM CÓDIGO OU CONHECIMENTO MODIFICADO em relação ao commit [0-9a-f]{40}/,
    )
    expect(JSON.stringify(l)).not.toMatch(/CALCULADO/)
  })

  it('não sai número: nenhum valor em texto, nenhum number, e nenhuma chave de cálculo', () => {
    const raiz = raizTemporaria()
    escreverEvento(raiz, 'EV-950', SEM_PLAYBOOK_NA_BASE, '2027-06-30')
    escreverNota(raiz, 'NA-950', SEM_PLAYBOOK_NA_BASE, null)
    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE) as Record<string, unknown>
    for (const chave of ['resultado', 'fatos', 'premissas_do_usuario', 'premissas_de_interpretacao', 'engine', 'modelo']) {
      expect(l).not.toHaveProperty(chave)
    }
    // fora do que identifica a execução: o instante, a data e a integridade do repositório
    const { levantado_em: _i, data_do_levantamento: _d, integridade: _g, ...conteudo } = l
    const folhas: unknown[] = []
    const andar = (valor: unknown): void => {
      if (Array.isArray(valor)) valor.forEach(andar)
      else if (typeof valor === 'object' && valor !== null) Object.values(valor).forEach(andar)
      else folhas.push(valor)
    }
    andar(conteudo)
    expect(folhas.length).toBeGreaterThan(40)
    for (const folha of folhas) {
      expect(typeof folha, String(folha)).not.toBe('number')
      if (typeof folha === 'string') expect(primeiroValor(folha), folha).toBeNull()
    }
  })

  it('o arquivo de levantamento não passa pelo schema do resultado de cálculo, nem o contrário', () => {
    const raiz = raizTemporaria()
    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    expect(ESQUEMA_DO_RESULTADO.safeParse(l).success).toBe(false)
    expect(LevantamentoGeral.safeParse({ ...l, resultado: { valor: '1' } }).success).toBe(false)
  })

  it('RF-804: no mesmo instante não sobrescreve; em outro instante grava outro arquivo', () => {
    const raiz = raizTemporaria()
    expect(levantar(raiz, SEM_PLAYBOOK_NA_BASE).ok).toBe(true)
    expect(levantar(raiz, SEM_PLAYBOOK_NA_BASE)).toEqual({
      ok: false,
      erro: { erro: 'gravacao', mensagem: expect.stringMatching(/^RF-804/) },
    })
    expect(levantar(raiz, SEM_PLAYBOOK_NA_BASE, new Date('2026-12-15T12:00:01Z')).ok).toBe(true)
    expect(gravadosEm(raiz)).toHaveLength(2)
    expect(nomeDoLevantamento(AGORA, 'XXXX3')).toBe('20261215-120000-levantamento-geral-XXXX3.levantamento.json')
  })

  it('a base não é alterada pelo levantamento (RP-008)', () => {
    const raiz = raizTemporaria()
    const antes = readdirSync(join(raiz, 'conhecimento', 'mecanismos')).map((n) =>
      readFileSync(join(raiz, 'conhecimento', 'mecanismos', n), 'utf8'),
    )
    levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    const depois = readdirSync(join(raiz, 'conhecimento', 'mecanismos')).map((n) =>
      readFileSync(join(raiz, 'conhecimento', 'mecanismos', n), 'utf8'),
    )
    expect(depois).toEqual(antes)
  })
})

describe('D-139, as camadas do ativo no levantamento', () => {
  it('traz a nota sem playbook e o evento vigente do ticker, e deixa de fora o vencido', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', SEM_PLAYBOOK_NA_BASE, null)
    escreverEvento(raiz, 'EV-950', SEM_PLAYBOOK_NA_BASE, '2026-12-15')
    escreverEvento(raiz, 'EV-951', SEM_PLAYBOOK_NA_BASE, '2026-12-14')
    escreverEvento(raiz, 'EV-952', 'YYYY4', '2027-06-30')
    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    expect(l.camadas_do_ativo).toEqual([
      {
        camada: 'nota_de_ativo',
        consultada: true,
        situacao: SITUACOES_DO_LEVANTAMENTO.nota_de_ativo.com_itens,
        itens: [{ tipo: 'nota_de_ativo', id: 'NA-950', campo: null }],
      },
      {
        camada: 'evento',
        consultada: true,
        situacao: SITUACOES_DO_LEVANTAMENTO.evento.com_itens,
        itens: [{ tipo: 'evento', id: 'EV-950', campo: null }],
      },
    ])
  })

  it('as frases do levantamento não falam de playbook aplicado nem de cálculo', () => {
    for (const camada of Object.values(SITUACOES_DO_LEVANTAMENTO)) {
      for (const frase of Object.values(camada)) {
        expect(frase).not.toContain('neste playbook')
        expect(frase).not.toContain('data do cálculo')
      }
    }
  })

  it('o schema recusa a frase do cálculo no lugar da do levantamento', () => {
    const raiz = raizTemporaria()
    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    const trocado = structuredClone(l)
    trocado.camadas_do_ativo[0].situacao =
      'Consultada pelo ticker informado, e veio vazia: a base não tem registro de característica ' +
      'estrutural (RF-109) ligado a esse ticker neste playbook. A camada vazia descreve a base de ' +
      'conhecimento, e não a empresa.'
    expect(LevantamentoGeral.safeParse(trocado).success).toBe(false)
    const semItem = structuredClone(l)
    semItem.itens_de_escopo_geral.itens = []
    expect(LevantamentoGeral.safeParse(semItem).error?.issues.map((i) => i.message)).toEqual([
      'RF-203: a situação dos itens de escopo geral não corresponde ao que a lista traz',
    ])
  })

  it('base sem item de escopo geral sai por extenso, falando da base', () => {
    const raiz = raizTemporaria()
    // sem os itens gerais, os conceitos dos playbooks ficam sem item e a base reprova;
    // para a lista vazia ser legítima, a base fica sem playbook e sem item que dependa de um
    for (const pasta of ['playbooks', 'mecanismos', 'heuristicas', 'notas']) {
      rmSync(join(raiz, 'conhecimento', pasta), { recursive: true })
      mkdirSync(join(raiz, 'conhecimento', pasta))
    }
    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    expect(l.itens_de_escopo_geral).toEqual({ situacao: SITUACOES_DOS_ITENS_GERAIS.vazia, itens: [] })
    expect(l.playbook_do_ativo.playbooks_da_base).toEqual([])
  })
})

describe('D-139, o levantamento não é para ativo que a base liga a um playbook', () => {
  it('recusa ticker citado nos exemplos de detecção de um playbook', () => {
    const raiz = raizTemporaria()
    expect(levantar(raiz, 'ITUB4')).toEqual({
      ok: false,
      erro: {
        erro: 'ativo_com_playbook',
        mensagem: MENSAGEM_DE_ATIVO_COM_PLAYBOOK,
        ligacoes: ['o ticker ITUB4 está entre os exemplos de detecção do playbook bancos-b3'],
      },
    })
    expect(levantar(raiz, 'TAEE11').ok).toBe(false)
    expect(levantar(raiz, 'PETR4').ok).toBe(false)
    expect(gravadosEm(raiz)).toEqual([])
  })

  it('BBAS3 é recusado pelas duas ligações: o exemplo de detecção e a NA-001', () => {
    const raiz = raizTemporaria()
    const saida = levantar(raiz, 'BBAS3')
    if (saida.ok || saida.erro.erro !== 'ativo_com_playbook') throw new Error(JSON.stringify(saida))
    expect(saida.erro.ligacoes).toEqual([
      'o ticker BBAS3 está entre os exemplos de detecção do playbook bancos-b3',
      'o registro NA-001 da base liga o ticker BBAS3 ao playbook bancos-b3',
    ])
  })

  it('recusa ticker fora dos exemplos que uma nota liga a um playbook', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', SEM_PLAYBOOK_NA_BASE, 'commodities-b3')
    const saida = levantar(raiz, SEM_PLAYBOOK_NA_BASE)
    if (saida.ok || saida.erro.erro !== 'ativo_com_playbook') throw new Error(JSON.stringify(saida))
    expect(saida.erro.ligacoes).toEqual(['o registro NA-950 da base liga o ticker XXXX3 ao playbook commodities-b3'])
    expect(gravadosEm(raiz)).toEqual([])
  })

  it('limite declarado: a conferência é exata, e ticker vizinho de um exemplo passa', () => {
    // ITUB4 está nos exemplos de bancos-b3, ITUB3 não: o comando não classifica ativo
    const raiz = raizTemporaria()
    expect(levantar(raiz, 'ITUB3').ok).toBe(true)
  })
})

describe('RF-101, D-139, base que reprova não é levantada', () => {
  // como root o chmod não tira a leitura, e o teste não exercitaria nada
  it.skipIf(process.getuid?.() === 0)(
    'pasta de notas sem permissão de leitura faz o levantamento parar, em vez de sair sem as notas (revisão da PR #35)',
    () => {
      const raiz = raizTemporaria()
      // a nota liga o ticker a um playbook: sem ela o levantamento sairia para um ativo que a base cobre
      escreverNota(raiz, 'NA-950', SEM_PLAYBOOK_NA_BASE, 'bancos-b3')
      const notas = join(raiz, 'conhecimento', 'notas')
      chmodSync(notas, 0o000)
      try {
        const saida = levantar(raiz, SEM_PLAYBOOK_NA_BASE)
        if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida).slice(0, 400))
        expect(saida.erro.mensagem).toBe(MENSAGENS_DE_CONHECIMENTO.validacao)
        expect(saida.erro.problemas.map((p) => [p.arquivo, p.campo])).toEqual([['conhecimento/notas', '(pasta)']])
      } finally {
        chmodSync(notas, 0o755)
      }
      expect(gravadosEm(raiz)).toEqual([])
    },
  )

  it('um item inválido faz o comando parar, sem gravar', () => {
    const raiz = raizTemporaria()
    writeFileSync(join(raiz, 'conhecimento', 'mecanismos', 'M-950.yaml'), 'id: M-950\nescopo: geral\n')
    const saida = levantar(raiz, SEM_PLAYBOOK_NA_BASE)
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.mensagem).toBe(MENSAGENS_DE_CONHECIMENTO.validacao)
    expect(saida.erro.problemas.map((p) => p.arquivo)).toEqual(['conhecimento/mecanismos/M-950.yaml'])
    expect(gravadosEm(raiz)).toEqual([])
  })

  it('identificador copiado que os filtros recusam aborta (D-139)', () => {
    const raiz = raizTemporaria()
    escreverEvento(raiz, 'EV-1.5', SEM_PLAYBOOK_NA_BASE, '2027-06-30')
    const saida = levantar(raiz, SEM_PLAYBOOK_NA_BASE)
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.mensagem).toBe(MENSAGENS_DE_CONHECIMENTO.leitura)
    expect(saida.erro.problemas.map((p) => p.mensagem.slice(0, 21))).toEqual(['RF-126, D-139, RP-006'])
    expect(gravadosEm(raiz)).toEqual([])
  })

  it('nota com ticker quase igual ao pedido faz o levantamento parar, em vez de sair sem ela', () => {
    // sem isto, uma nota em minúsculas que liga o ativo a um playbook não seria vista,
    // e o levantamento sairia para um ativo que a base liga a um playbook
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', 'xxxx3', 'bancos-b3')
    const saida = levantar(raiz, SEM_PLAYBOOK_NA_BASE)
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.mensagem).toBe(MENSAGENS_DE_CONHECIMENTO.leitura)
    expect(saida.erro.problemas.map((p) => p.mensagem.slice(0, 55))).toEqual([
      'RF-126, D-139: o item NA-950 declara o ativo "xxxx3", q',
    ])
    expect(gravadosEm(raiz)).toEqual([])
  })
})

describe('o ativo do levantamento confere forma', () => {
  for (const [caso, valor] of [
    ['minúsculas', 'xxxx3'],
    ['espaço', 'XXXX 3'],
    ['ponto', 'XXXX3.SA'],
    ['texto vazio', ''],
    ['caminho', '../XXXX3'],
    ['palavra solta em maiúsculas', 'COMPRAR'],
  ] as const) {
    it(`recusa ${caso} como erro de uso, sem gravar`, () => {
      const raiz = raizTemporaria()
      expect(levantar(raiz, valor)).toEqual({
        ok: false,
        erro: { erro: 'uso', mensagem: expect.stringMatching(/^D-139: ativo é o ticker.*uso: bun run levantamento <ativo>/) },
      })
      expect(gravadosEm(raiz)).toEqual([])
    })
  }
})

describe('o resumo no terminal e o CLI', () => {
  it('as linhas só formatam o que está no levantamento', () => {
    const raiz = raizTemporaria()
    const saida = levantar(raiz, SEM_PLAYBOOK_NA_BASE)
    if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
    const linhas = linhasDoLevantamento(saida.arquivo, saida.levantamento)
    expect(linhas[0]).toBe(`levantamento gravado em ${saida.arquivo}`)
    expect(linhas[1]).toBe('commit: não verificável')
    // a marcação de integridade aparece no terminal, e não só no arquivo (D-118;
    // classificação do Stryker, D-139)
    expect(linhas[2]).toBe(`marcação: ${saida.levantamento.integridade.marcacoes[0]}`)
    expect(linhas).toHaveLength(9)
    expect(linhas.slice(-6)).toEqual([
      'ativo: XXXX3',
      SEM_PLAYBOOK,
      'playbooks da base: bancos-b3, commodities-b3, seguradoras-b3, transmissao-energia-b3',
      `itens de escopo geral: 15. ${SITUACOES_DOS_ITENS_GERAIS.com_itens}`,
      `  nota_de_ativo, itens: 0. ${SITUACOES_DO_LEVANTAMENTO.nota_de_ativo.vazia}`,
      `  evento, itens: 0. ${SITUACOES_DO_LEVANTAMENTO.evento.vazia}`,
    ])
  })

  it('sem argumento sai com exit 2', () => {
    const r = spawnSync('bun', [join(import.meta.dirname, 'levantamento.ts')], { encoding: 'utf8' })
    expect(r.status).toBe(2)
    expect(JSON.parse(r.stderr).erro).toBe('uso')
  })

  it('ticker em minúsculas sai com exit 2, e ticker que a base liga a playbook sai com exit 1, sem gravar', () => {
    // este teste roda o CLI contra o repositório de verdade. Se a recusa cair, o CLI
    // grava em analises/, e o teste apaga o que ele mesmo criou para a falha não deixar
    // arquivo para trás (aconteceu na sabotagem manual desta etapa)
    const analises = join(RAIZ, 'analises')
    const antes = readdirSync(analises)
    try {
      const minusculas = spawnSync('bun', [join(import.meta.dirname, 'levantamento.ts'), 'bbas3'], { encoding: 'utf8' })
      expect(minusculas.status).toBe(2)
      const comPlaybook = spawnSync('bun', [join(import.meta.dirname, 'levantamento.ts'), 'BBAS3'], { encoding: 'utf8' })
      expect(comPlaybook.status).toBe(1)
      expect(JSON.parse(comPlaybook.stderr).erro).toBe('ativo_com_playbook')
      expect(readdirSync(analises)).toEqual(antes)
    } finally {
      for (const criado of readdirSync(analises).filter((n) => !antes.includes(n))) {
        if (/-levantamento-geral-bbas3\.levantamento\.json$/i.test(criado)) rmSync(join(analises, criado))
      }
    }
  })
})

describe('D-139, o que o levantamento grava, conferido contra base montada para o caso', () => {
  // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139)
  it('o formato do arquivo é a versão 1 do levantamento, para quem lê o arquivo saber o que esperar', () => {
    expect(FORMATO_DO_LEVANTAMENTO).toBe('levantamento-geral-modo-repositorio/1')
  })

  it('heurística de escopo geral entra na lista, com o tipo heuristica', () => {
    // a base real não tem heurística de escopo geral, e o tipo dela no schema do
    // levantamento nunca tinha sido exercitado
    const raiz = raizTemporaria()
    writeFileSync(
      join(raiz, 'conhecimento', 'heuristicas', 'H-950.yaml'),
      'id: H-950\nescopo: geral\naplica_em: ["relatório trimestral de resultados"]\n' +
        'onde_olhar: "Fixture de teste"\no_que_verificar: "Fixture de teste"\n' +
        'por_que_importa: "Fixture de teste"\nseveridade: informativo\nconfianca: media\n',
    )
    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    expect(l.itens_de_escopo_geral.itens).toContainEqual({ tipo: 'heuristica', id: 'H-950', conceito: null, modelo: null })
  })

  it('a lista de playbooks da base sai em ordem alfabética do id, e não na ordem dos arquivos (RP-002)', () => {
    const raiz = raizTemporaria()
    const original = readFileSync(join(raiz, 'conhecimento', 'playbooks', 'commodities-b3.yaml'), 'utf8')
    const copia = original.replace(/^id: commodities-b3$/m, 'id: zz-copia-de-teste')
    expect(copia).not.toBe(original)
    // o arquivo vem antes de todos na leitura, e o id vem depois de todos na ordem alfabética
    writeFileSync(join(raiz, 'conhecimento', 'playbooks', 'aa-copia-de-teste.yaml'), copia)
    const l = levantamentoDe(raiz, SEM_PLAYBOOK_NA_BASE)
    expect(l.playbook_do_ativo.playbooks_da_base).toEqual([
      'bancos-b3',
      'commodities-b3',
      'seguradoras-b3',
      'transmissao-energia-b3',
      'zz-copia-de-teste',
    ])
  })
})
