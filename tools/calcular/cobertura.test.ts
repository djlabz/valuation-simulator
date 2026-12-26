import {
  chmodSync,
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

// readFileSync que conta as leituras de cada caminho e, armado para um arquivo,
// devolve outro texto da segunda leitura em diante: é o arquivo editado entre a
// validação e o uso (revisão da PR #35). Desarmado, só conta e chama o original
const leitura = vi.hoisted(() => ({
  contagem: new Map<string, number>(),
  trocado: null as { arquivo: string; texto: string } | null,
}))
vi.mock('node:fs', async (importOriginal) => {
  const original = await importOriginal<typeof import('node:fs')>()
  const readFileSync = (...args: Parameters<typeof original.readFileSync>) => {
    const caminho = String(args[0])
    const vez = (leitura.contagem.get(caminho) ?? 0) + 1
    leitura.contagem.set(caminho, vez)
    if (leitura.trocado !== null && leitura.trocado.arquivo === caminho && vez > 1) return leitura.trocado.texto
    return original.readFileSync(...args)
  }
  return { ...original, readFileSync }
})
import {
  CAMADAS,
  CoberturaPorCamada,
  DataDoCalculo,
  ErroDeConhecimento,
  FUSO_DO_CALCULO,
  ItemDeCobertura,
  MENSAGENS_DE_CONHECIMENTO,
  SITUACOES,
  carregarConhecimento,
  conferirRestricaoDeModelo,
  dataDoCalculo,
  montarCamada,
  montarCobertura,
  situacaoDe,
} from './cobertura'
import { ErroDeEntrada, carregarPlaybook } from './entrada'
import { executarComando, linhasDaCobertura } from './index'
import { FORMATO, type ResultadoDoComando, esquemaDoResultadoPara } from './resultado'

const RAIZ = resolve(import.meta.dirname, '..', '..')

// D-141: o schema do arquivo de resultado é montado pelo mapa do playbook real
const ESQUEMA_DO_RESULTADO = esquemaDoResultadoPara(
  carregarPlaybook(carregarConhecimento(resolve(import.meta.dirname, '..', '..')).playbooks, 'bancos-b3'),
)
const EXEMPLO = join(import.meta.dirname, 'exemplo-ddm-sintetico.json')
// 15/12/2026 às 9h em Brasília
const AGORA = new Date('2026-12-15T12:00:00Z')

const pastas: string[] = []
afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

/** Raiz temporária com a base de conhecimento real e o arquivo de premissas. */
function raizTemporaria(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'cobertura-'))
  pastas.push(raiz)
  cpSync(join(RAIZ, 'conhecimento'), join(raiz, 'conhecimento'), { recursive: true })
  const premissas = 'docs/premissas-de-interpretacao-ddm.md'
  mkdirSync(dirname(join(raiz, premissas)), { recursive: true })
  copyFileSync(join(RAIZ, premissas), join(raiz, premissas))
  return raiz
}

/** O exemplo sintético, com o ativo pedido. Sem argumento, o exemplo como está. */
function entrada(raiz: string, ativo?: unknown, alterar?: (e: Record<string, any>) => void): string {
  const e = JSON.parse(readFileSync(EXEMPLO, 'utf8'))
  if (ativo !== undefined) e.ativo = ativo
  alterar?.(e)
  const caminho = join(raiz, 'entrada.json')
  writeFileSync(caminho, JSON.stringify(e))
  return caminho
}

function calcular(raiz: string, arquivo: string, agora = AGORA) {
  return executarComando({ raiz, arquivoDeEntrada: arquivo, agora })
}

function resultadoDe(raiz: string, arquivo: string, agora = AGORA): ResultadoDoComando {
  const saida = calcular(raiz, arquivo, agora)
  if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
  // o que vale é o arquivo gravado, lido de volta pelo schema
  return ESQUEMA_DO_RESULTADO.parse(JSON.parse(readFileSync(join(raiz, saida.arquivo), 'utf8')))
}

function resultadosEm(raiz: string): string[] {
  try {
    return readdirSync(join(raiz, 'analises'))
  } catch {
    return []
  }
}

/** Evento sintético, válido no schema. Estímulo de teste, e não afirmação sobre empresa. */
function escreverEvento(raiz: string, id: string, ativo: string, validade: string, extra = ''): void {
  mkdirSync(join(raiz, 'conhecimento', 'eventos'), { recursive: true })
  writeFileSync(
    join(raiz, 'conhecimento', 'eventos', `${id}.yaml`),
    `id: ${id}\nativo: ${ativo}\ntipo: tipo_de_fixture\n` +
      'descricao: "Fato registrado no documento, sem qualificar desfecho"\n' +
      `acao: sinalizar_ao_usuario\nvalidade_ate: ${validade}\nrevisar_em: 2026-12-31\n` +
      `confianca: media\nfonte: "Fixture de teste"\n${extra}`,
  )
}

/** Nota sintética, válida no schema, ligada a bancos-b3. */
function escreverNota(raiz: string, id: string, ativo: string, extra = ''): void {
  writeFileSync(
    join(raiz, 'conhecimento', 'notas', `${id}.yaml`),
    `id: ${id}\nativo: ${ativo}\ntipo: tipo_de_fixture\nplaybook: bancos-b3\n${extra}` +
      'justificativa: "Fixture de teste, sem afirmacao sobre empresa"\nconfianca: alta\nfonte: "Fixture de teste"\n',
  )
}

const camadaDe = (r: ResultadoDoComando, nome: (typeof CAMADAS)[number]) =>
  r.cobertura_por_camada.find((c) => c.camada === nome)!

describe('RF-126, a cobertura por camada com o conhecimento real', () => {
  it('bancos-b3 com BBAS3 traz a NA-001 na camada de ativo, e a de evento vem vazia', () => {
    const raiz = raizTemporaria()
    const r = resultadoDe(raiz, entrada(raiz, 'BBAS3'))
    expect(r.formato).toBe('resultado-modo-repositorio/3')
    expect(FORMATO).toBe('resultado-modo-repositorio/3')
    expect(r.ativo).toBe('BBAS3')
    expect(r.data_do_calculo).toEqual({ data: '2026-12-15', fuso: 'America/Sao_Paulo' })
    expect(r.cobertura_por_camada.map((c) => c.camada)).toEqual(['geral', 'playbook', 'nota_de_ativo', 'evento'])
    expect(camadaDe(r, 'nota_de_ativo')).toEqual({
      camada: 'nota_de_ativo',
      consultada: true,
      situacao: SITUACOES.nota_de_ativo.com_itens,
      itens: [{ tipo: 'nota_de_ativo', id: 'NA-001', campo: null }],
    })
    // não há evento na base: conhecimento/eventos/ não existe
    expect(camadaDe(r, 'evento')).toEqual({
      camada: 'evento',
      consultada: true,
      situacao: SITUACOES.evento.vazia,
      itens: [],
    })
  })

  it('com outro ticker a camada de ativo vem vazia, por extenso', () => {
    const raiz = raizTemporaria()
    const r = resultadoDe(raiz, entrada(raiz, 'ITUB4'))
    expect(r.ativo).toBe('ITUB4')
    expect(camadaDe(r, 'nota_de_ativo')).toEqual({
      camada: 'nota_de_ativo',
      consultada: true,
      situacao: SITUACOES.nota_de_ativo.vazia,
      itens: [],
    })
    expect(camadaDe(r, 'nota_de_ativo').situacao).toContain('veio vazia')
    expect(camadaDe(r, 'evento').situacao).toBe(SITUACOES.evento.vazia)
  })

  it('o exemplo sintético, sem ativo, roda, e as duas camadas do ativo saem como não consultadas', () => {
    const raiz = raizTemporaria()
    const r = resultadoDe(raiz, EXEMPLO)
    expect(r.ativo).toBeNull()
    for (const nome of ['nota_de_ativo', 'evento'] as const) {
      expect(camadaDe(r, nome)).toEqual({
        camada: nome,
        consultada: false,
        situacao: SITUACOES[nome].nao_consultada,
        itens: [],
      })
      expect(camadaDe(r, nome).situacao).not.toBe(SITUACOES[nome].vazia)
    }
  })

  it('a camada geral traz os itens de escopo geral, e a de playbook os que declaram bancos-b3', () => {
    const raiz = raizTemporaria()
    const r = resultadoDe(raiz, EXEMPLO)
    const linha = (i: { tipo: string; id: string; campo: string | null }) => `${i.tipo} ${i.id} ${i.campo}`
    expect(camadaDe(r, 'geral').situacao).toBe(SITUACOES.geral.com_itens)
    expect(camadaDe(r, 'geral').itens.map(linha)).toEqual([
      'mecanismo M-001 null',
      'mecanismo M-002 null',
      'mecanismo M-003 custo_capital_proprio_ke',
      'mecanismo M-004 null',
      'mecanismo M-006 horizonte_anos',
      'mecanismo M-007 horizonte_anos',
      'mecanismo M-008 crescimento_perpetuidade',
      'mecanismo M-009 crescimento_perpetuidade',
      'mecanismo M-011 null',
      'mecanismo M-012 horizonte_anos',
      'mecanismo M-013 custo_capital_proprio_ke',
      'mecanismo M-014 custo_capital_proprio_ke',
      'mecanismo M-018 custo_capital_proprio_ke',
      'mecanismo M-020 roe_projetado_por_ano',
      'mecanismo M-030 roe_projetado_por_ano',
    ])
    expect(camadaDe(r, 'playbook').situacao).toBe(SITUACOES.playbook.com_itens)
    expect(camadaDe(r, 'playbook').itens.map(linha)).toEqual([
      'heuristica H-001 roe_projetado_por_ano',
      'heuristica H-002 crescimento_rwa',
      'heuristica H-003 roe_projetado_por_ano',
      'heuristica H-007 roe_projetado_por_ano',
      'heuristica H-008 roe_projetado_por_ano',
      'heuristica H-009 roe_projetado_por_ano',
      'heuristica H-010 roe_projetado_por_ano',
      'mecanismo M-005 null',
      'mecanismo M-010 crescimento_perpetuidade',
      'mecanismo M-015 crescimento_rwa',
      'mecanismo M-016 indice_capital_principal_projetado',
      'mecanismo M-017 custo_capital_proprio_ke',
      'mecanismo M-019 crescimento_rwa',
      'mecanismo M-028 roe_projetado_por_ano',
      'mecanismo M-029 roe_projetado_por_ano',
      'mecanismo M-031 custo_capital_proprio_ke',
      'mecanismo M-032 roe_projetado_por_ano',
      'mecanismo M-033 base_nominal_ou_real',
      'mecanismo M-034 crescimento_perpetuidade',
    ])
  })

  it('o ativo não muda o número: o resultado da engine é o mesmo com e sem ticker', () => {
    const raiz = raizTemporaria()
    const sem = resultadoDe(raiz, EXEMPLO)
    const com = resultadoDe(raiz, entrada(raiz, 'BBAS3'), new Date('2026-12-15T12:00:01Z'))
    expect(com.resultado).toEqual(sem.resultado)
  })

  it('nenhum texto livre da base vai para o resultado: da NA-001 sai só o id', () => {
    const raiz = raizTemporaria()
    const saida = calcular(raiz, entrada(raiz, 'BBAS3'))
    if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
    const gravado = readFileSync(join(raiz, saida.arquivo), 'utf8')
    expect(gravado).toContain('NA-001')
    expect(gravado).not.toContain('concentracao_de_carteira')
    expect(gravado).not.toContain('justificativa')
  })

  it('a base não é alterada pelo cálculo (RP-008)', () => {
    const raiz = raizTemporaria()
    const nota = join(raiz, 'conhecimento', 'notas', 'NA-001.yaml')
    const antes = readFileSync(nota, 'utf8')
    resultadoDe(raiz, entrada(raiz, 'BBAS3'))
    expect(readFileSync(nota, 'utf8')).toBe(antes)
    expect(readdirSync(join(raiz, 'conhecimento')).sort()).toEqual(readdirSync(join(RAIZ, 'conhecimento')).sort())
  })
})

describe('RF-109, a nota se liga ao ativo pelo ticker e pelo playbook', () => {
  it('nota escrita para outro playbook não entra no cálculo deste', () => {
    const raiz = raizTemporaria()
    const nota = join(raiz, 'conhecimento', 'notas', 'NA-001.yaml')
    writeFileSync(nota, readFileSync(nota, 'utf8').replace('playbook: bancos-b3', 'playbook: commodities-b3'))
    const r = resultadoDe(raiz, entrada(raiz, 'BBAS3'))
    expect(camadaDe(r, 'nota_de_ativo').itens).toEqual([])
    expect(camadaDe(r, 'nota_de_ativo').situacao).toBe(SITUACOES.nota_de_ativo.vazia)
  })

  it('nota sem playbook declarado entra', () => {
    const raiz = raizTemporaria()
    const nota = join(raiz, 'conhecimento', 'notas', 'NA-001.yaml')
    writeFileSync(nota, readFileSync(nota, 'utf8').replace('playbook: bancos-b3\n', ''))
    const r = resultadoDe(raiz, entrada(raiz, 'BBAS3'))
    expect(camadaDe(r, 'nota_de_ativo').itens.map((i) => i.id)).toEqual(['NA-001'])
  })

  it('RF-206: nota que restringe os modelos e não inclui o modelo pedido faz o comando recusar', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', 'XXXX3', 'sobreescreve:\n  modelos_habilitados: [excess_return]\n')
    const saida = calcular(raiz, entrada(raiz, 'XXXX3'))
    expect(saida).toEqual({
      ok: false,
      erro: {
        erro: 'entrada',
        problemas: [
          {
            caminho: 'modelo',
            mensagem:
              'RF-109, RF-206: o registro NA-950 da base restringe os modelos habilitados para o ' +
              'ativo XXXX3 a excess_return, e o modelo "ddm" não está entre eles',
          },
        ],
      },
    })
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('a restrição que inclui o modelo pedido não barra, e a de outro ticker não vale', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', 'XXXX3', 'sobreescreve:\n  modelos_habilitados: [ddm]\n')
    escreverNota(raiz, 'NA-951', 'YYYY4', 'sobreescreve:\n  modelos_habilitados: [excess_return]\n')
    const r = resultadoDe(raiz, entrada(raiz, 'XXXX3'))
    expect(camadaDe(r, 'nota_de_ativo').itens.map((i) => i.id)).toEqual(['NA-950'])
  })

  it('limite declarado na D-139: sem o ativo, a restrição da nota não é consultada, e a marcação diz isso', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', 'XXXX3', 'sobreescreve:\n  modelos_habilitados: [excess_return]\n')
    const r = resultadoDe(raiz, EXEMPLO)
    expect(camadaDe(r, 'nota_de_ativo').consultada).toBe(false)
    expect(camadaDe(r, 'nota_de_ativo').situacao).toBe(SITUACOES.nota_de_ativo.nao_consultada)
  })

  it('conferirRestricaoDeModelo, direto: nota sem restrição não barra, e cada nota que barra é relatada', () => {
    const sem = { id: 'NA-1', playbook: null, modelos_habilitados: null }
    const inclui = { id: 'NA-2', playbook: null, modelos_habilitados: ['ddm'] }
    const barra = { id: 'NA-3', playbook: null, modelos_habilitados: ['excess_return'] }
    expect(() => conferirRestricaoDeModelo([sem, inclui], 'ddm', 'XXXX3')).not.toThrow()
    try {
      conferirRestricaoDeModelo([sem, barra, { ...barra, id: 'NA-4' }], 'ddm', 'XXXX3')
      throw new Error('esperava ErroDeEntrada')
    } catch (erro) {
      if (!(erro instanceof ErroDeEntrada)) throw erro
      expect(erro.problemas.map((p) => p.mensagem.slice(0, 36))).toEqual([
        'RF-109, RF-206: o registro NA-3 da b',
        'RF-109, RF-206: o registro NA-4 da b',
      ])
    }
  })
})

describe('D-139, ticker quase igual na base não vira camada vazia', () => {
  it('nota escrita em minúsculas para o ticker pedido faz o comando parar, sem gravar', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', 'xxxx3', 'sobreescreve:\n  modelos_habilitados: [excess_return]\n')
    const saida = calcular(raiz, entrada(raiz, 'XXXX3'))
    expect(saida).toEqual({
      ok: false,
      erro: {
        erro: 'conhecimento',
        mensagem: MENSAGENS_DE_CONHECIMENTO.leitura,
        problemas: [
          {
            arquivo: 'conhecimento/notas/',
            campo: 'ativo',
            mensagem:
              'RF-126, D-139: o item NA-950 declara o ativo "xxxx3", que é quase o ticker pedido, ' +
              'XXXX3, e não é ele. A ligação é exata, e o comando não afirma camada vazia com um ' +
              'item assim na base',
          },
        ],
      },
    })
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('evento com separador no ticker também para o comando', () => {
    const raiz = raizTemporaria()
    escreverEvento(raiz, 'EV-950', 'XXXX-3', '2027-06-30')
    const saida = calcular(raiz, entrada(raiz, 'XXXX3'))
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.problemas.map((p) => p.arquivo)).toEqual(['conhecimento/eventos/'])
  })

  it('o item quase igual só barra o ticker dele: outro ticker e a entrada sem ativo calculam', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', 'xxxx3')
    expect(calcular(raiz, entrada(raiz, 'YYYY4')).ok).toBe(true)
    expect(calcular(raiz, EXEMPLO, new Date('2026-12-15T12:00:01Z')).ok).toBe(true)
  })
})

describe('RF-110, evento vigente na data do cálculo', () => {
  it('evento vigente do ativo aparece, com o campo a que se liga', () => {
    const raiz = raizTemporaria()
    escreverEvento(raiz, 'EV-950', 'XXXX3', '2027-06-30', 'campo_relacionado: custo_capital_proprio_ke\n')
    escreverEvento(raiz, 'EV-951', 'XXXX3', '2027-06-30')
    const r = resultadoDe(raiz, entrada(raiz, 'XXXX3'))
    expect(camadaDe(r, 'evento')).toEqual({
      camada: 'evento',
      consultada: true,
      situacao: SITUACOES.evento.com_itens,
      itens: [
        { tipo: 'evento', id: 'EV-950', campo: 'custo_capital_proprio_ke' },
        { tipo: 'evento', id: 'EV-951', campo: null },
      ],
    })
  })

  it('evento vencido não aparece, e o arquivo dele fica como estava (RF-910, RP-008)', () => {
    const raiz = raizTemporaria()
    escreverEvento(raiz, 'EV-950', 'XXXX3', '2026-12-14')
    const arquivo = join(raiz, 'conhecimento', 'eventos', 'EV-950.yaml')
    const antes = readFileSync(arquivo, 'utf8')
    const r = resultadoDe(raiz, entrada(raiz, 'XXXX3'))
    expect(camadaDe(r, 'evento').itens).toEqual([])
    expect(camadaDe(r, 'evento').situacao).toBe(SITUACOES.evento.vazia)
    expect(readFileSync(arquivo, 'utf8')).toBe(antes)
  })

  it('o dia da validade ainda conta, e a data é a de Brasília, e não a de UTC', () => {
    const raiz = raizTemporaria()
    escreverEvento(raiz, 'EV-950', 'XXXX3', '2026-12-15')
    // 23h de 15/12 em Brasília já é 16/12 em UTC
    const noite = new Date('2026-12-16T02:00:00Z')
    const r = resultadoDe(raiz, entrada(raiz, 'XXXX3'), noite)
    expect(r.calculado_em).toBe('2026-12-16T02:00:00.000Z')
    expect(r.data_do_calculo.data).toBe('2026-12-15')
    expect(camadaDe(r, 'evento').itens.map((i) => i.id)).toEqual(['EV-950'])
    // uma hora depois, 0h de 16/12 em Brasília, o evento venceu
    const virada = new Date('2026-12-16T03:00:00Z')
    const depois = resultadoDe(raiz, entrada(raiz, 'XXXX3'), virada)
    expect(depois.data_do_calculo.data).toBe('2026-12-16')
    expect(camadaDe(depois, 'evento').itens).toEqual([])
  })

  it('evento de outro ticker não aparece', () => {
    const raiz = raizTemporaria()
    escreverEvento(raiz, 'EV-950', 'YYYY4', '2027-06-30')
    const r = resultadoDe(raiz, entrada(raiz, 'XXXX3'))
    expect(camadaDe(r, 'evento').itens).toEqual([])
  })

  // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139): numa máquina no
  // fuso de Brasília o teste passava com o fuso tirado do código, porque o fuso da
  // máquina dava a mesma data. Roda também com o processo em UTC e em Tóquio
  for (const fusoDaMaquina of [undefined, 'UTC', 'Asia/Tokyo']) {
    it(`dataDoCalculo vira o dia à meia-noite de Brasília, com a máquina em ${fusoDaMaquina ?? 'seu fuso'}`, () => {
      const antes = process.env.TZ
      try {
        if (fusoDaMaquina !== undefined) process.env.TZ = fusoDaMaquina
        expect(dataDoCalculo(new Date('2026-12-16T02:59:59Z'))).toBe('2026-12-15')
        expect(dataDoCalculo(new Date('2026-12-16T03:00:00Z'))).toBe('2026-12-16')
        expect(dataDoCalculo(new Date('2027-01-01T01:00:00Z'))).toBe('2026-12-31')
      } finally {
        if (antes === undefined) delete process.env.TZ
        else process.env.TZ = antes
      }
    })
  }

  it('o schema da data aceita mês e dia de um dígito e o dia 30 e 31 (D-139)', () => {
    // a regex é a do arquivo gravado: recusar uma data válida faria o comando parar em
    // nove meses do ano, e os testes rodavam só com datas de novembro e dezembro
    for (const data of ['2027-01-05', '2026-09-30', '2026-12-31', '2027-03-01']) {
      expect(DataDoCalculo.safeParse({ data, fuso: FUSO_DO_CALCULO }).success, data).toBe(true)
    }
    for (const data of ['2026-00-10', '2026-13-01', '2026-12-00', '2026-12-32']) {
      expect(DataDoCalculo.safeParse({ data, fuso: FUSO_DO_CALCULO }).success, data).toBe(false)
    }
  })
})

describe('RF-101, D-139, o que o comando usa é o que a validação leu (revisão da PR #35)', () => {
  function yamlDaBase(raiz: string): string[] {
    const base = join(raiz, 'conhecimento')
    return ['playbooks', 'mecanismos', 'heuristicas', 'notas', 'eventos'].flatMap((tipo) => {
      let nomes: string[]
      try {
        nomes = readdirSync(join(base, tipo))
      } catch {
        return []
      }
      return nomes.filter((n) => n.endsWith('.yaml')).map((n) => join(base, tipo, n))
    })
  }

  it('cada arquivo de conhecimento é lido uma vez só, o playbook do cálculo inclusive', () => {
    const raiz = raizTemporaria()
    const arquivo = entrada(raiz, 'BBAS3')
    leitura.contagem.clear()
    expect(calcular(raiz, arquivo).ok).toBe(true)
    const arquivos = yamlDaBase(raiz)
    // se o mock não alcançasse o pacote de conhecimento, a contagem viria vazia e o teste cairia aqui
    expect(arquivos.length).toBeGreaterThan(20)
    expect(arquivos.map((a) => [a, leitura.contagem.get(a)])).toEqual(arquivos.map((a) => [a, 1]))
  })

  it('nota restritiva trocada depois da primeira leitura não some do cálculo', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', 'XXXX3', 'sobreescreve:\n  modelos_habilitados: [excess_return]\n')
    const nota = join(raiz, 'conhecimento', 'notas', 'NA-950.yaml')
    const arquivo = entrada(raiz, 'XXXX3')
    // da segunda leitura em diante a nota viria sem o ativo: YAML que se lê, e que a
    // leitura por ticker pularia, levando junto a restrição de modelo
    leitura.trocado = { arquivo: nota, texto: readFileSync(nota, 'utf8').replace(/^ativo: .*\n/m, '') }
    leitura.contagem.clear()
    try {
      const saida = calcular(raiz, arquivo)
      if (saida.ok || saida.erro.erro !== 'entrada') throw new Error(JSON.stringify(saida).slice(0, 400))
      expect(saida.erro.problemas.map((p) => p.mensagem.slice(0, 54))).toEqual([
        'RF-109, RF-206: o registro NA-950 da base restringe os',
      ])
      expect(leitura.contagem.get(nota)).toBe(1)
    } finally {
      leitura.trocado = null
    }
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('com dois playbooks de mesmo id, a cobertura é a do arquivo que o cálculo usou', () => {
    const limpa = raizTemporaria()
    const esperada = resultadoDe(limpa, entrada(limpa)).cobertura_por_camada
    // cópia de bancos-b3 que vem antes na ordem dos arquivos, com o mesmo id de dentro e
    // sem o conceito da taxa de desconto. A validação aceita: id de playbook não é
    // conferido contra o nome do arquivo nem contra repetição. O cálculo escolhe
    // bancos-b3.yaml pelo nome, e a cobertura não pode descrever a cópia, que perderia
    // os itens gerais ligados por aquele conceito
    const raiz = raizTemporaria()
    const original = readFileSync(join(raiz, 'conhecimento', 'playbooks', 'bancos-b3.yaml'), 'utf8')
    const copia = original.replace(/^ *conceito: taxa_de_desconto\n/m, '')
    expect(copia).not.toBe(original)
    writeFileSync(join(raiz, 'conhecimento', 'playbooks', 'aaa.yaml'), copia)
    const comCopia = resultadoDe(raiz, entrada(raiz)).cobertura_por_camada
    expect(comCopia).toEqual(esperada)
    // a cópia tira item da camada geral quando é ela a descrita: sem isto o teste não separaria os dois arquivos
    rmSync(join(raiz, 'conhecimento', 'playbooks', 'bancos-b3.yaml'))
    const soACopia = montarCobertura({
      conhecimento: carregarConhecimento(raiz),
      playbook: carregarPlaybook(carregarConhecimento(raiz).playbooks, 'aaa'),
      modelo: 'ddm',
      ativo: undefined,
      data: '2026-12-15',
    }).cobertura
    expect(soACopia[0].itens.length).toBeLessThan(esperada[0].itens.length)
  })
})

describe('RF-101, D-139, pasta de tipo que não pode ser lida não é pasta vazia (revisão da PR #35)', () => {
  // como root o chmod não tira a leitura, e o teste não exercitaria nada
  it.skipIf(process.getuid?.() === 0)('pasta de notas sem permissão de leitura faz o comando parar', () => {
    const raiz = raizTemporaria()
    escreverNota(raiz, 'NA-950', 'XXXX3', 'sobreescreve:\n  modelos_habilitados: [excess_return]\n')
    const notas = join(raiz, 'conhecimento', 'notas')
    const arquivo = entrada(raiz, 'XXXX3')
    chmodSync(notas, 0o000)
    try {
      const saida = calcular(raiz, arquivo)
      if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida).slice(0, 400))
      expect(saida.erro.mensagem).toBe(MENSAGENS_DE_CONHECIMENTO.validacao)
      expect(saida.erro.problemas.map((p) => [p.arquivo, p.campo, p.mensagem.slice(0, 51)])).toEqual([
        ['conhecimento/notas', '(pasta)', 'RF-101: conhecimento/notas não pôde ser lida: EACCE'],
      ])
    } finally {
      chmodSync(notas, 0o755)
    }
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('link quebrado no lugar da pasta de notas vira erro de conhecimento, e não exceção crua', () => {
    const raiz = raizTemporaria()
    const notas = join(raiz, 'conhecimento', 'notas')
    rmSync(notas, { recursive: true })
    symlinkSync(join(raiz, 'nao-existe'), notas)
    const saida = calcular(raiz, entrada(raiz, 'XXXX3'))
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida).slice(0, 400))
    expect(saida.erro.mensagem).toBe(MENSAGENS_DE_CONHECIMENTO.validacao)
    expect(saida.erro.problemas.map((p) => [p.arquivo, p.campo, p.mensagem.slice(0, 51)])).toEqual([
      ['conhecimento/notas', '(pasta)', 'RF-101: conhecimento/notas não pôde ser lida: ENOEN'],
    ])
    expect(resultadosEm(raiz)).toEqual([])
  })
})

describe('RF-101, D-139, base que reprova não é usada', () => {
  it('um item inválido em qualquer pasta faz o comando não calcular', () => {
    const raiz = raizTemporaria()
    // defeito numa pasta que o cálculo de bancos nem usaria: playbook de outro setor
    const outro = join(raiz, 'conhecimento', 'playbooks', 'commodities-b3.yaml')
    writeFileSync(outro, readFileSync(outro, 'utf8').replace(/^versao: .*$/m, 'versao: 7'))
    const saida = calcular(raiz, EXEMPLO)
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.mensagem).toBe(MENSAGENS_DE_CONHECIMENTO.validacao)
    expect(saida.erro.problemas.every((p) => p.arquivo === 'conhecimento/playbooks/commodities-b3.yaml')).toBe(true)
    expect(saida.erro.problemas.length).toBeGreaterThan(0)
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('mecanismo malformado, que a leitura pularia em silêncio, faz o comando parar', () => {
    const raiz = raizTemporaria()
    writeFileSync(join(raiz, 'conhecimento', 'mecanismos', 'M-950.yaml'), 'id: M-950\nescopo: geral\n')
    const saida = calcular(raiz, EXEMPLO)
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.problemas.map((p) => p.arquivo)).toEqual(['conhecimento/mecanismos/M-950.yaml'])
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('conceito de playbook que nenhum item aponta, a regra nova, também para o cálculo', () => {
    const raiz = raizTemporaria()
    // os dois itens de escopo geral que apontam retorno_projetado (D-138, D-144)
    for (const id of ['M-020', 'M-030']) rmSync(join(raiz, 'conhecimento', 'mecanismos', `${id}.yaml`))
    const saida = calcular(raiz, EXEMPLO)
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.problemas.map((p) => p.mensagem).join('\n')).toContain('RF-102, D-139')
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('pasta de conhecimento ausente vira erro de conhecimento', () => {
    const raiz = raizTemporaria()
    rmSync(join(raiz, 'conhecimento'), { recursive: true })
    const saida = calcular(raiz, EXEMPLO)
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.problemas[0]?.mensagem).toMatch(/^RF-101: pasta de conhecimento não pôde ser lida/)
  })

  it('carregarConhecimento lança ErroDeConhecimento e, com a base real, entrega os cinco tipos', () => {
    const c = carregarConhecimento(RAIZ)
    expect(c.playbooks).toHaveLength(4)
    expect(c.mecanismos).toHaveLength(34)
    expect(c.heuristicas).toHaveLength(10)
    expect(c.notas).toHaveLength(1)
    expect(c.eventos).toHaveLength(0)
    const raiz = raizTemporaria()
    writeFileSync(join(raiz, 'conhecimento', 'solto.txt'), 'x\n')
    expect(() => carregarConhecimento(raiz)).toThrow(ErroDeConhecimento)
  })
})

describe('D-139, identificador copiado da base passa pelos três filtros', () => {
  it('id de evento com número decimal passa no schema do evento e aborta na cobertura', () => {
    const raiz = raizTemporaria()
    escreverEvento(raiz, 'EV-1.5', 'XXXX3', '2027-06-30')
    const saida = calcular(raiz, entrada(raiz, 'XXXX3'))
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    // a base passa no validador, e a mensagem não manda rodar o validador
    expect(saida.erro.mensagem).toBe(MENSAGENS_DE_CONHECIMENTO.leitura)
    expect(saida.erro.mensagem).not.toMatch(/Rode bun run validar-conhecimento/)
    expect(saida.erro.problemas).toEqual([
      {
        arquivo: 'conhecimento/',
        campo: '3.itens.0.id',
        mensagem: expect.stringMatching(/^RF-126, D-139, RP-006: id copiado da base contém número decimal/),
      },
    ])
    expect(resultadosEm(raiz)).toEqual([])
    // sem o ativo o evento não é lido, e o mesmo arquivo não barra o cálculo
    expect(calcular(raiz, EXEMPLO).ok).toBe(true)
  })

  it('o schema do item recusa valorativo, valor de premissa e probabilidade, no id e no campo', () => {
    const mensagens = (item: unknown) =>
      (ItemDeCobertura.safeParse(item).error?.issues ?? []).map((i) => i.message.slice(0, 21))
    expect(mensagens({ tipo: 'evento', id: 'EV-1', campo: null })).toEqual([])
    expect(mensagens({ tipo: 'evento', id: 'EV-1', campo: 'taxa_do_setor' })).toEqual([])
    expect(mensagens({ tipo: 'evento', id: 'ativo barato', campo: null })).toEqual(['RF-126, D-139, RP-004'])
    expect(mensagens({ tipo: 'evento', id: 'taxa de 12%', campo: null })).toEqual(['RF-126, D-139, RP-006'])
    expect(mensagens({ tipo: 'evento', id: 'reversão improvável', campo: null })).toEqual(['RF-126, D-139, RP-007'])
    expect(mensagens({ tipo: 'evento', id: 'EV-1', campo: 'ativo barato' })).toEqual(['RF-126, D-139, RP-004'])
    expect(mensagens({ tipo: 'evento', id: 'EV-1', campo: 'taxa de 12%' })).toEqual(['RF-126, D-139, RP-006'])
    expect(mensagens({ tipo: 'evento', id: 'EV-1', campo: 'tende a subir' })).toEqual(['RF-126, D-139, RP-007'])
  })

  it('o item não aceita chave a mais nem tipo fora da lista', () => {
    expect(ItemDeCobertura.safeParse({ tipo: 'evento', id: 'EV-1', campo: null, descricao: 'x' }).success).toBe(false)
    expect(ItemDeCobertura.safeParse({ tipo: 'recomendacao', id: 'EV-1', campo: null }).success).toBe(false)
  })
})

describe('RF-126, o schema da cobertura', () => {
  const valida = () =>
    [
      montarCamada('geral', true, []),
      montarCamada('playbook', true, [{ tipo: 'mecanismo', id: 'M-1', campo: null }]),
      montarCamada('nota_de_ativo', false, []),
      montarCamada('evento', false, []),
    ] as { camada: string; consultada: boolean; situacao: string; itens: unknown[] }[]

  it('aceita o que montarCamada monta', () => {
    expect(CoberturaPorCamada.safeParse(valida()).success).toBe(true)
  })

  it('são sempre as quatro camadas, na ordem da seção 1.4', () => {
    expect([...CAMADAS]).toEqual(['geral', 'playbook', 'nota_de_ativo', 'evento'])
    const c = valida()
    expect(CoberturaPorCamada.safeParse(c.slice(0, 3)).success).toBe(false)
    expect(CoberturaPorCamada.safeParse([c[1], c[0], c[2], c[3]]).success).toBe(false)
    expect(CoberturaPorCamada.safeParse([...c, c[3]]).success).toBe(false)
  })

  it('a frase de camada vazia não acompanha lista com item, nem o contrário', () => {
    const comItem = valida()
    comItem[0]!.itens = [{ tipo: 'mecanismo', id: 'M-1', campo: null }]
    expect(CoberturaPorCamada.safeParse(comItem).error?.issues.map((i) => i.message)).toEqual([
      'RF-126: a situação da camada geral não corresponde ao que a camada traz',
    ])
    const semItem = valida()
    semItem[1]!.itens = []
    expect(CoberturaPorCamada.safeParse(semItem).success).toBe(false)
  })

  it('camada não consultada não traz item, e não se passa por vazia', () => {
    const c = valida()
    c[2]!.itens = [{ tipo: 'nota_de_ativo', id: 'NA-1', campo: null }]
    expect(CoberturaPorCamada.safeParse(c).error?.issues.map((i) => i.message)).toContain(
      'RF-126: a camada nota_de_ativo não foi consultada e traz item',
    )
    const comoVazia = valida()
    comoVazia[2]!.situacao = SITUACOES.nota_de_ativo.vazia
    expect(CoberturaPorCamada.safeParse(comoVazia).success).toBe(false)
  })

  it('geral e playbook são sempre consultadas: não existe frase de não consultada para elas', () => {
    for (const nome of ['geral', 'playbook'] as const) {
      expect(situacaoDe(nome, false, 0)).toBe('')
      const c = valida()
      const i = nome === 'geral' ? 0 : 1
      c[i] = { camada: nome, consultada: false, situacao: '', itens: [] }
      expect(CoberturaPorCamada.safeParse(c).success).toBe(false)
    }
  })

  it('texto livre no lugar da situação é recusado', () => {
    const c = valida()
    c[0]!.situacao = 'Consultada. Nada relevante.'
    expect(CoberturaPorCamada.safeParse(c).success).toBe(false)
  })

  it('os itens saem em ordem alfabética de tipo e de id (RP-002)', () => {
    const camada = montarCamada('playbook', true, [
      { tipo: 'mecanismo', id: 'M-2', campo: null },
      { tipo: 'heuristica_do_playbook', id: 'H-9', campo: null },
      { tipo: 'mecanismo', id: 'M-1', campo: null },
      { tipo: 'heuristica', id: 'H-1', campo: null },
    ])
    expect(camada.itens.map((i) => i.id)).toEqual(['H-1', 'H-9', 'M-1', 'M-2'])
  })
})

describe('RF-126, montarCobertura fora do conhecimento real', () => {
  const base = () => carregarConhecimento(RAIZ)
  const playbook = carregarPlaybook(base().playbooks, 'bancos-b3')

  it('heurística escrita dentro do playbook entra na camada de playbook, com o tipo próprio', () => {
    const comEmbutida = {
      ...playbook,
      heuristicas_de_leitura: [
        { id: 'H-950', campo_relacionado: 'crescimento_rwa' },
        { id: 'H-951' },
      ],
    } as unknown as typeof playbook
    const { cobertura } = montarCobertura({
      conhecimento: base(),
      playbook: comEmbutida,
      modelo: 'ddm',
      ativo: undefined,
      data: '2026-12-15',
    })
    expect(cobertura[1].itens.filter((i) => i.tipo === 'heuristica_do_playbook')).toEqual([
      { tipo: 'heuristica_do_playbook', id: 'H-950', campo: 'crescimento_rwa' },
      { tipo: 'heuristica_do_playbook', id: 'H-951', campo: null },
    ])
  })

  it('camada geral e camada de playbook vazias saem por extenso, falando da base', () => {
    const vazio = { ...base(), mecanismos: [], heuristicas: [] }
    const { cobertura } = montarCobertura({
      conhecimento: vazio,
      playbook,
      modelo: 'ddm',
      ativo: undefined,
      data: '2026-12-15',
    })
    expect(cobertura[0]).toEqual({ camada: 'geral', consultada: true, situacao: SITUACOES.geral.vazia, itens: [] })
    expect(cobertura[1]).toEqual({ camada: 'playbook', consultada: true, situacao: SITUACOES.playbook.vazia, itens: [] })
    for (const c of cobertura.slice(0, 2)) expect(c.situacao).toContain('descreve a base de conhecimento, e não a empresa')
  })

  it('item de escopo geral com modelo diferente do pedido fica de fora da camada geral', () => {
    const c = base()
    const { cobertura } = montarCobertura({
      conhecimento: { ...c, mecanismos: [...c.mecanismos, { caminho: 'M-950.yaml', documento: { id: 'M-950', escopo: 'geral', modelo: 'excess_return' } }] },
      playbook,
      modelo: 'ddm',
      ativo: undefined,
      data: '2026-12-15',
    })
    expect(cobertura[0].itens.map((i) => i.id)).not.toContain('M-950')
    expect(cobertura[0].itens.map((i) => i.id)).toContain('M-020')
  })
})

describe('o resumo no terminal', () => {
  it('diz o ativo, a data e a situação de cada camada, sem contar item em camada não consultada', () => {
    const linhas = linhasDaCobertura(null, '2026-12-15', [
      montarCamada('geral', true, [{ tipo: 'mecanismo', id: 'M-1', campo: null }]),
      montarCamada('playbook', true, []),
      montarCamada('nota_de_ativo', false, []),
      montarCamada('evento', false, []),
    ])
    expect(linhas).toEqual([
      'ativo: não informado',
      'cobertura por camada, na data 2026-12-15 do horário de Brasília:',
      `  geral, itens: 1. ${SITUACOES.geral.com_itens}`,
      `  playbook, itens: 0. ${SITUACOES.playbook.vazia}`,
      `  nota_de_ativo. ${SITUACOES.nota_de_ativo.nao_consultada}`,
      `  evento. ${SITUACOES.evento.nao_consultada}`,
    ])
    expect(linhasDaCobertura('BBAS3', '2026-12-15', [])[0]).toBe('ativo: BBAS3')
  })
})
