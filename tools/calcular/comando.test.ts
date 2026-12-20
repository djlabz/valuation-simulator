import { spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { executarDdm } from '../../packages/dominio/src/validadores/executar-ddm'
import { BANCO_TRES_ANOS } from '../../packages/dominio/src/engines/ddm.fixtures'
import { executarComando } from './index'
import { carregarConhecimento } from './cobertura'
import { carregarPlaybook } from './entrada'
import { NATUREZA, esquemaDoResultadoPara } from './resultado'

const RAIZ = resolve(import.meta.dirname, '..', '..')

// D-141: o schema do arquivo de resultado é montado pelo mapa do playbook real
const ESQUEMA_DO_RESULTADO = esquemaDoResultadoPara(
  carregarPlaybook(carregarConhecimento(resolve(import.meta.dirname, '..', '..')).playbooks, 'bancos-b3'),
)
const EXEMPLO = join(import.meta.dirname, 'exemplo-ddm-sintetico.json')
const AGORA = new Date('2026-11-28T12:00:00Z')

const pastas: string[] = []
afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

/**
 * Raiz temporária com o que o comando lê do repositório: a base de conhecimento
 * inteira, que ele valida antes de calcular (D-139), e o arquivo de premissas. Fora
 * de git, então a integridade sai não verificável.
 */
function raizTemporaria(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'comando-'))
  pastas.push(raiz)
  cpSync(join(RAIZ, 'conhecimento'), join(raiz, 'conhecimento'), { recursive: true })
  const premissas = 'docs/premissas-de-interpretacao-ddm.md'
  mkdirSync(dirname(join(raiz, premissas)), { recursive: true })
  copyFileSync(join(RAIZ, premissas), join(raiz, premissas))
  return raiz
}

function entradaCom(raiz: string, alterar: (e: Record<string, any>) => void): string {
  const e = JSON.parse(readFileSync(EXEMPLO, 'utf8'))
  alterar(e)
  const caminho = join(raiz, 'entrada.json')
  writeFileSync(caminho, JSON.stringify(e))
  return caminho
}

function resultadosEm(raiz: string): string[] {
  try {
    return readdirSync(join(raiz, 'analises'))
  } catch {
    return []
  }
}

describe('o comando no exemplo', () => {
  it('grava um resultado que passa pelo próprio schema e traz o resultado da engine, só com os nomes do playbook', () => {
    const raiz = raizTemporaria()
    const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
    expect(saida.arquivo).toMatch(/^analises\/20261128-120000-bancos-b3-ddm-[0-9a-f]{8}\.resultado\.json$/)
    const gravado = ESQUEMA_DO_RESULTADO.parse(JSON.parse(readFileSync(join(raiz, saida.arquivo), 'utf8')))
    // D-141: o resultado da engine, com as três chaves de cada ano pelo nome do
    // playbook e nada mais mudado
    const daEngine = executarDdm(BANCO_TRES_ANOS)
    const { anos: anosGravados, ...restoGravado } = gravado.resultado as typeof daEngine
    const { anos: anosDaEngine, ...restoDaEngine } = daEngine
    expect(restoGravado).toEqual(restoDaEngine)
    expect(anosGravados.length).toBe(3)
    anosDaEngine.forEach((ano, i) => {
      const {
        base_exigencia_fim,
        crescimento_base_exigencia_aplicado,
        alvo_capital_aplicado,
        ...restoDoAno
      } = ano
      expect(anosGravados[i]).toEqual({
        ...restoDoAno,
        rwa_fim: base_exigencia_fim,
        crescimento_rwa_aplicado: crescimento_base_exigencia_aplicado,
        basileia_alvo_aplicada: alvo_capital_aplicado,
      })
    })
    expect(gravado.natureza).toBe(NATUREZA)
    expect(gravado.playbook).toEqual({ id: 'bancos-b3', versao: '0.9.0' })
    expect(gravado.engine).toEqual({ nome: 'ddm', versao: '0.3.0' })
    expect(gravado.regras_duras_executadas).toEqual(['R-104', 'R-102', 'R-103'])
    expect(gravado.premissas_do_usuario.origem).toBe('informado pelo usuário')
  })

  it('carrega o arquivo de premissas e as BLOQUEANTES abertas', () => {
    const raiz = raizTemporaria()
    const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
    const p = saida.resultado.premissas_de_interpretacao
    expect(p.arquivo).toBe('docs/premissas-de-interpretacao-ddm.md')
    expect(p.bloqueantes_abertas.map((b) => b.id)).toEqual(['A1', 'A3', 'A4', 'A5'])
  })

  it('fora de git, sai com integridade não verificável', () => {
    const raiz = raizTemporaria()
    const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    if (!saida.ok) throw new Error(JSON.stringify(saida.erro))
    expect(saida.resultado.integridade.repositorio_git).toBe(false)
    expect(saida.resultado.integridade.codigo_ou_conhecimento_modificado).toBeNull()
  })

  it('RF-804: segunda execução no mesmo instante falha sem sobrescrever; em outro instante grava outro arquivo', () => {
    const raiz = raizTemporaria()
    const primeira = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    expect(primeira.ok).toBe(true)
    const repetida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    expect(repetida).toEqual({ ok: false, erro: { erro: 'gravacao', mensagem: expect.stringMatching(/^RF-804/) } })
    const outra = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: new Date('2026-11-28T12:00:01Z') })
    expect(outra.ok).toBe(true)
    expect(resultadosEm(raiz)).toHaveLength(2)
  })
})

describe('RF-507, erro sai estruturado e nada é gravado', () => {
  it('R-104: crescimento da perpetuidade igual ao Ke', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      e.premissas_do_usuario.crescimento_perpetuidade = '0.13'
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: {
        erro: 'regra_dura',
        regra: 'R-104',
        mensagem: expect.stringMatching(/^R-104: /),
        motivo: expect.any(String),
      },
    })
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('premissa ausente', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      delete e.premissas_do_usuario.horizonte_anos
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    expect(saida.ok).toBe(false)
    if (!saida.ok) expect(saida.erro.erro).toBe('entrada')
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('lista por ano de tamanho diferente do horizonte, pela superRefine da engine', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      e.premissas_do_usuario.horizonte_anos = 2
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    // sem condicional: o erro da superRefine chega como ZodError, e o tipo de erro e o
    // caminho de cada problema são o que se afirma (classificação do Stryker, D-139)
    expect(saida).toEqual({
      ok: false,
      erro: {
        erro: 'entrada',
        problemas: ['roe_projetado_por_ano', 'crescimento_rwa', 'basileia_alvo'].map((caminho) => ({
          caminho,
          mensagem: expect.stringMatching(new RegExp(`^D-114, D-116: ${caminho} tem 3 valores e o horizonte tem 2 anos`)),
        })),
      },
    })
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('arquivo de premissas sem a seção BLOQUEANTE: falha fechada, sem cálculo', () => {
    const raiz = raizTemporaria()
    writeFileSync(join(raiz, 'docs/premissas-de-interpretacao-ddm.md'), '# Premissas\n\n## ROBUSTEZ\n')
    const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'premissas_de_interpretacao', mensagem: expect.stringMatching(/BLOQUEANTE" não encontrada/) },
    })
    expect(resultadosEm(raiz)).toEqual([])
  })
})

describe('revisão da PR #19, erro de disco e de YAML sai estruturado', () => {
  it('playbook com YAML quebrado vira erro de conhecimento com a orientação do validador', () => {
    // desde a D-139 a base inteira é validada antes, e o YAML quebrado para ali; o
    // ramo de carregarPlaybook para o mesmo defeito tem teste direto em entrada.test.ts
    const raiz = raizTemporaria()
    writeFileSync(join(raiz, 'conhecimento/playbooks/bancos-b3.yaml'), 'modelos_habilitados: [\n')
    const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    if (saida.ok || saida.erro.erro !== 'conhecimento') throw new Error(JSON.stringify(saida))
    expect(saida.erro.mensagem).toMatch(/Rode bun run validar-conhecimento$/)
    expect(saida.erro.problemas.map((p) => p.arquivo)).toContain('conhecimento/playbooks/bancos-b3.yaml')
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('playbook que não existe na base vira erro de entrada', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      e.playbook = 'setor-sem-playbook'
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: {
        erro: 'entrada',
        problemas: [{ caminho: 'playbook', mensagem: 'playbook "setor-sem-playbook" não existe em conhecimento/playbooks/' }],
      },
    })
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('arquivo de premissas ausente vira erro de leitura de premissas', () => {
    const raiz = raizTemporaria()
    rmSync(join(raiz, 'docs/premissas-de-interpretacao-ddm.md'))
    const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'premissas_de_interpretacao', mensagem: expect.stringMatching(/não consegui ler o arquivo \(ENOENT\)/) },
    })
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('analises/ que não pode ser pasta vira erro de gravação', () => {
    const raiz = raizTemporaria()
    writeFileSync(join(raiz, 'analises'), 'sou um arquivo')
    const saida = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'gravacao', mensagem: expect.stringMatching(/não consegui criar a pasta analises/) },
    })
  })
})

describe('RF-206, D-123, o par playbook e modelo', () => {
  it('modelo fora de modelos_habilitados é recusado por RF-206', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      e.modelo = 'fcff_normalizado'
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'entrada', problemas: [{ caminho: 'modelo', mensagem: expect.stringMatching(/^RF-206/) }] },
    })
  })

  it('excess_return, habilitado em bancos-b3 e sem implementação, é recusado', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      e.modelo = 'excess_return'
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'entrada', problemas: [{ caminho: 'modelo', mensagem: expect.stringMatching(/^D-123/) }] },
    })
  })

  it('ddm em transmissão, habilitada no playbook, é recusada: a ddm que existe é a de bancos', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      e.playbook = 'transmissao-energia-b3'
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'entrada', problemas: [{ caminho: 'modelo', mensagem: expect.stringMatching(/^D-123/) }] },
    })
  })

  it('fcff_por_concessao fica fora do comando nesta versão', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      e.playbook = 'transmissao-energia-b3'
      e.modelo = 'fcff_por_concessao'
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    expect(saida.ok).toBe(false)
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('playbook com caminho no id é recusado antes de ler o disco', () => {
    const raiz = raizTemporaria()
    const arquivo = entradaCom(raiz, (e) => {
      e.playbook = '../../etc/passwd'
    })
    const saida = executarComando({ raiz, arquivoDeEntrada: arquivo, agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'entrada', problemas: [{ caminho: 'playbook', mensagem: expect.any(String) }] },
    })
  })
})

describe('D-123, o arquivo de entrada antes do cabeçalho', () => {
  // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139): nenhum teste
  // passava arquivo ilegível nem JSON quebrado, e o registro do arquivo de entrada no
  // resultado não era afirmado
  it('arquivo que não pode ser lido é erro de uso, com o nome que foi pedido, e nada é gravado', () => {
    const raiz = raizTemporaria()
    const saida = executarComando({ raiz, arquivoDeEntrada: join(raiz, 'nao-existe.json'), agora: AGORA })
    expect(saida).toEqual({ ok: false, erro: { erro: 'uso', mensagem: `não consegui ler ${join(raiz, 'nao-existe.json')}` } })
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('JSON quebrado é erro de entrada no caminho (arquivo)', () => {
    const raiz = raizTemporaria()
    writeFileSync(join(raiz, 'entrada.json'), '{"playbook": ')
    const saida = executarComando({ raiz, arquivoDeEntrada: join(raiz, 'entrada.json'), agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'entrada', problemas: [{ caminho: '(arquivo)', mensagem: expect.stringMatching(/^JSON inválido: /) }] },
    })
    expect(resultadosEm(raiz)).toEqual([])
  })

  it('JSON que não é objeto é erro de entrada no caminho (arquivo)', () => {
    const raiz = raizTemporaria()
    writeFileSync(join(raiz, 'entrada.json'), '[]')
    const saida = executarComando({ raiz, arquivoDeEntrada: join(raiz, 'entrada.json'), agora: AGORA })
    expect(saida).toEqual({
      ok: false,
      erro: { erro: 'entrada', problemas: [{ caminho: '(arquivo)', mensagem: expect.any(String) }] },
    })
  })

  it('o resultado registra o arquivo de entrada relativo à raiz quando ele está dentro dela, e absoluto quando está fora', () => {
    const raiz = raizTemporaria()
    const dentro = entradaCom(raiz, () => {})
    const saidaDentro = executarComando({ raiz, arquivoDeEntrada: dentro, agora: AGORA })
    if (!saidaDentro.ok) throw new Error(JSON.stringify(saidaDentro.erro))
    expect(saidaDentro.resultado.entrada.arquivo).toBe('entrada.json')

    const fora = executarComando({ raiz, arquivoDeEntrada: EXEMPLO, agora: new Date('2026-11-28T12:00:01Z') })
    if (!fora.ok) throw new Error(JSON.stringify(fora.erro))
    expect(fora.resultado.entrada.arquivo).toBe(EXEMPLO)
  })
})

describe('D-124, a porta pública do dominio não exporta a engine crua', () => {
  it('calcularDdm e calcularFcffPorConcessao não estão no index', async () => {
    const porta = await import('@valuation/dominio')
    expect(porta).not.toHaveProperty('calcularDdm')
    expect(porta).not.toHaveProperty('calcularDdmComCapitalDisponivel')
    expect(porta).not.toHaveProperty('calcularFcffPorConcessao')
    expect(porta).toHaveProperty('executarDdm')
    // D-142: a porta com capital disponível sai só pelo ponto único de seguradoras
    expect(porta).toHaveProperty('executarDdmSeguradoras')
  })
})

describe('o CLI', () => {
  it('sem argumento sai com exit 2', () => {
    const r = spawnSync('bun', [join(import.meta.dirname, 'index.ts')], { encoding: 'utf8' })
    expect(r.status).toBe(2)
    expect(JSON.parse(r.stderr)).toEqual({ erro: 'uso', mensagem: 'uso: bun run calcular <arquivo de entrada>' })
  })
})
