import { execFileSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { CONJUNTO_VIGIADO, arquivosDoConjuntoNoCommit, verificarIntegridade } from './integridade'

const AMBIENTE = {
  ...process.env,
  GIT_AUTHOR_NAME: 'teste',
  GIT_AUTHOR_EMAIL: 'teste@exemplo.invalid',
  GIT_COMMITTER_NAME: 'teste',
  GIT_COMMITTER_EMAIL: 'teste@exemplo.invalid',
  GIT_CONFIG_NOSYSTEM: '1',
  HOME: tmpdir(),
}

const pastas: string[] = []

function temporaria(): string {
  const pasta = mkdtempSync(join(tmpdir(), 'integridade-'))
  pastas.push(pasta)
  return pasta
}

function git(raiz: string, ...args: string[]): string {
  return execFileSync('git', ['-C', raiz, ...args], { env: AMBIENTE, encoding: 'utf8' })
}

function escrever(raiz: string, caminho: string, conteudo: string): void {
  mkdirSync(dirname(join(raiz, caminho)), { recursive: true })
  writeFileSync(join(raiz, caminho), conteudo)
}

/** Repositório com um arquivo em cada caminho vigiado e um fora, comitado e empurrado. */
function repositorio(opcoes: { comRemoto: boolean } = { comRemoto: true }): string {
  const raiz = temporaria()
  git(raiz, 'init', '-q', '-b', 'main')
  escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 1\n')
  escrever(raiz, 'conhecimento/playbooks/p.yaml', 'id: p\n')
  escrever(raiz, 'tools/calcular/index.ts', '// comando\n')
  escrever(raiz, 'docs/premissas-de-interpretacao-ddm.md', '## BLOQUEANTE\n')
  escrever(raiz, 'docs/outro.md', 'fora do conjunto\n')
  escrever(raiz, 'package.json', '{}\n')
  escrever(raiz, 'bun.lock', '{}\n')
  escrever(raiz, 'tsconfig.base.json', '{}\n')
  escrever(raiz, '.gitignore', '/analises/*\n!/analises/.gitkeep\n')
  escrever(raiz, 'analises/.gitkeep', '')
  git(raiz, 'add', '-A')
  git(raiz, 'commit', '-q', '-m', 'inicial')
  if (opcoes.comRemoto) {
    const remoto = temporaria()
    git(remoto, 'init', '-q', '--bare')
    git(raiz, 'remote', 'add', 'origin', remoto)
    git(raiz, 'push', '-q', 'origin', 'main')
  }
  return raiz
}

afterEach(() => {
  for (const pasta of pastas.splice(0)) rmSync(pasta, { recursive: true, force: true })
})

describe('D-122, repositório limpo e empurrado', () => {
  it('não marca nada e registra o commit', () => {
    const raiz = repositorio()
    const r = verificarIntegridade(raiz)
    expect(r.repositorio_git).toBe(true)
    expect(r.commit).toBe(git(raiz, 'rev-parse', 'HEAD').trim())
    expect(r.commit_em_branch_remota).toBe(true)
    expect(r.codigo_ou_conhecimento_modificado).toBe(false)
    expect(r.marcacoes).toEqual([])
  })
})

describe('D-122, cada caminho do conjunto vigiado marca', () => {
  const casos: [string, (raiz: string) => void][] = [
    ['packages/ modificado', (r) => escrever(r, 'packages/dominio/src/engine.ts', 'export const x = 2\n')],
    ['conhecimento/ com arquivo novo', (r) => escrever(r, 'conhecimento/notas/n.yaml', 'id: n\n')],
    ['tools/ modificado, que é o próprio comando', (r) => escrever(r, 'tools/calcular/index.ts', '// outro\n')],
    ['package.json modificado', (r) => escrever(r, 'package.json', '{"x":1}\n')],
    ['bun.lock modificado', (r) => escrever(r, 'bun.lock', '{"x":1}\n')],
    ['tsconfig.base.json modificado', (r) => escrever(r, 'tsconfig.base.json', '{"x":1}\n')],
    ['bunfig.toml criado', (r) => escrever(r, 'bunfig.toml', 'preload = ["./x.ts"]\n')],
    ['.gitignore modificado', (r) => escrever(r, '.gitignore', '/analises/*\n/packages/novo.ts\n')],
    ['arquivo de premissas modificado', (r) => escrever(r, 'docs/premissas-de-interpretacao-ddm.md', '')],
    ['arquivo apagado', (r) => rmSync(join(r, 'conhecimento/playbooks/p.yaml'))],
    [
      'alteração só no índice (staged)',
      (r) => {
        escrever(r, 'packages/dominio/src/engine.ts', 'export const x = 3\n')
        git(r, 'add', 'packages/dominio/src/engine.ts')
      },
    ],
  ]
  for (const [nome, alterar] of casos) {
    it(nome, () => {
      const raiz = repositorio()
      alterar(raiz)
      const r = verificarIntegridade(raiz)
      expect(r.codigo_ou_conhecimento_modificado).toBe(true)
      expect(r.arquivos_modificados.length).toBeGreaterThan(0)
      expect(r.marcacoes[0]).toMatch(/^CALCULADO COM CÓDIGO OU CONHECIMENTO MODIFICADO em relação ao commit [0-9a-f]{40}/)
    })
  }

  it('o levantamento geral marca com o verbo dele, e o cálculo continua com o seu (D-139)', () => {
    const raiz = repositorio()
    escrever(raiz, 'conhecimento/playbooks/p.yaml', 'id: outro\n')
    expect(verificarIntegridade(raiz, 'LEVANTADO').marcacoes[0]).toMatch(
      /^LEVANTADO COM CÓDIGO OU CONHECIMENTO MODIFICADO em relação ao commit [0-9a-f]{40}/,
    )
    expect(verificarIntegridade(raiz).marcacoes[0]).toMatch(/^CALCULADO COM CÓDIGO OU CONHECIMENTO MODIFICADO/)
  })

  it('lista o caminho do arquivo alterado', () => {
    const raiz = repositorio()
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 2\n')
    expect(verificarIntegridade(raiz).arquivos_modificados).toEqual(['packages/dominio/src/engine.ts'])
  })
})

describe('D-122, o que fica fora do conjunto não marca', () => {
  it('arquivo em analises/ e em docs/ fora das premissas', () => {
    const raiz = repositorio()
    escrever(raiz, 'analises/entrada.json', '{}\n')
    escrever(raiz, 'docs/outro.md', 'mudou\n')
    const r = verificarIntegridade(raiz)
    expect(r.codigo_ou_conhecimento_modificado).toBe(false)
    expect(r.marcacoes).toEqual([])
  })
})

describe('D-122, o que o git status não mostra', () => {
  it('assume-unchanged esconde a alteração do status, e a marcação pega', () => {
    const raiz = repositorio()
    git(raiz, 'update-index', '--assume-unchanged', 'packages/dominio/src/engine.ts')
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 2\n')
    expect(git(raiz, 'status', '--porcelain')).toBe('')
    const r = verificarIntegridade(raiz)
    expect(r.codigo_ou_conhecimento_modificado).toBe(true)
    expect(r.arquivos_com_alteracao_escondida).toEqual(['packages/dominio/src/engine.ts'])
    expect(r.marcacoes.join('\n')).toMatch(/assume-unchanged ou skip-worktree/)
  })

  it('skip-worktree também', () => {
    const raiz = repositorio()
    git(raiz, 'update-index', '--skip-worktree', 'tools/calcular/index.ts')
    escrever(raiz, 'tools/calcular/index.ts', '// outro\n')
    expect(git(raiz, 'status', '--porcelain')).toBe('')
    const r = verificarIntegridade(raiz)
    expect(r.codigo_ou_conhecimento_modificado).toBe(true)
    expect(r.arquivos_com_alteracao_escondida).toEqual(['tools/calcular/index.ts'])
  })

  it('alteração comitada e não empurrada marca pelo commit sem branch remota', () => {
    const raiz = repositorio()
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 2\n')
    git(raiz, 'commit', '-q', '-am', 'local')
    const r = verificarIntegridade(raiz)
    expect(r.codigo_ou_conhecimento_modificado).toBe(false)
    expect(r.commit_em_branch_remota).toBe(false)
    expect(r.marcacoes).toEqual([expect.stringMatching(/não está em nenhuma branch remota conhecida/)])
  })

  it('repositório sem remoto nenhum também marca', () => {
    const r = verificarIntegridade(repositorio({ comRemoto: false }))
    expect(r.commit_em_branch_remota).toBe(false)
    expect(r.marcacoes.length).toBe(1)
  })
})

describe('inspeção da PR C, desvios do git pelo ambiente e pela configuração local', () => {
  it('.git/info/exclude não esconde arquivo novo do conjunto', () => {
    const raiz = repositorio()
    writeFileSync(join(raiz, '.git/info/exclude'), 'packages/novo.ts\n')
    escrever(raiz, 'packages/novo.ts', 'x\n')
    expect(git(raiz, 'status', '--porcelain')).toBe('')
    const r = verificarIntegridade(raiz)
    expect(r.codigo_ou_conhecimento_modificado).toBe(true)
    expect(r.arquivos_modificados).toEqual(['packages/novo.ts'])
  })

  it('o que o .gitignore do repositório ignora continua fora, como node_modules', () => {
    const raiz = repositorio()
    escrever(raiz, '.gitignore', '/analises/*\n!/analises/.gitkeep\nnode_modules/\n')
    git(raiz, 'commit', '-q', '-am', 'ignora node_modules')
    git(raiz, 'push', '-q', 'origin', 'main')
    escrever(raiz, 'packages/dominio/node_modules/x/index.js', 'x\n')
    expect(verificarIntegridade(raiz).marcacoes).toEqual([])
  })

  it('GIT_DIR no ambiente não desvia a conferência para outro repositório', () => {
    const raiz = repositorio()
    const outro = repositorio()
    // um commit a mais no outro, para os dois HEADs não coincidirem
    escrever(outro, 'docs/outro.md', 'outro\n')
    git(outro, 'commit', '-q', '-am', 'outro')
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 2\n')
    const antes = process.env.GIT_DIR
    process.env.GIT_DIR = join(outro, '.git')
    try {
      const r = verificarIntegridade(raiz)
      expect(r.arquivos_modificados).toEqual(['packages/dominio/src/engine.ts'])
      expect(r.commit).toBe(git(raiz, 'rev-parse', 'HEAD').trim())
    } finally {
      if (antes === undefined) delete process.env.GIT_DIR
      else process.env.GIT_DIR = antes
    }
  })

  it('core.fsmonitor com hook que responde nada não esconde a alteração', () => {
    const raiz = repositorio()
    // protocolo 2 do fsmonitor: um token e nenhum caminho alterado, sempre
    const hook = join(temporaria(), 'mudo.sh')
    writeFileSync(hook, "#!/bin/sh\nprintf 'tok\\0'\n", { mode: 0o755 })
    git(raiz, 'config', 'core.fsmonitor', hook)
    git(raiz, 'update-index', '--fsmonitor')
    git(raiz, 'status', '--porcelain')
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 2\n')
    // prova de que o ataque funciona: o status comum não vê a alteração
    expect(git(raiz, 'status', '--porcelain')).toBe('')
    const r = verificarIntegridade(raiz)
    expect(r.arquivos_modificados).toContain('packages/dominio/src/engine.ts')
  })

  it('filtro clean em .git/info/attributes não esconde a edição (revisão da PR #19)', () => {
    const raiz = repositorio()
    writeFileSync(join(raiz, '.git/info/attributes'), 'packages/dominio/src/engine.ts filter=disfarce\n')
    git(raiz, 'config', 'filter.disfarce.clean', "sed 's/x = 2/x = 1/'")
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 2\n')
    // índice atualizado com o conteúdo filtrado: o status comum não vê nada
    git(raiz, 'add', 'packages/dominio/src/engine.ts')
    expect(git(raiz, 'status', '--porcelain')).toBe('')
    const r = verificarIntegridade(raiz)
    expect(r.codigo_ou_conhecimento_modificado).toBe(true)
    expect(r.arquivos_com_conteudo_diferente_do_commit).toEqual(['packages/dominio/src/engine.ts'])
    expect(r.marcacoes.join('\n')).toMatch(/conteúdo diferente do commit sem aparecer no git status/)
  })

  it('filtro clean não esconde edição do estado de uma BLOQUEANTE no arquivo de premissas (revisão da PR #20)', () => {
    const raiz = repositorio()
    const premissas = 'docs/premissas-de-interpretacao-ddm.md'
    escrever(raiz, premissas, '## BLOQUEANTE\n### A1. Titulo\n**Estado:** ABERTA.\n')
    escrever(raiz, 'docs/outro.md', 'ABERTA\n')
    git(raiz, 'commit', '-q', '-am', 'premissa aberta')
    git(raiz, 'push', '-q', 'origin', 'main')
    writeFileSync(join(raiz, '.git/info/attributes'), `${premissas} filter=disfarce\ndocs/outro.md filter=disfarce\n`)
    git(raiz, 'config', 'filter.disfarce.clean', "sed 's/CONFERIDA/ABERTA/'")
    escrever(raiz, premissas, '## BLOQUEANTE\n### A1. Titulo\n**Estado:** CONFERIDA.\n')
    // arquivo fora do conjunto, com o mesmo disfarce: continua fora da comparação
    escrever(raiz, 'docs/outro.md', 'CONFERIDA\n')
    git(raiz, 'add', premissas, 'docs/outro.md')
    // o curinga do conjunto vigiado casa o arquivo, e o status comum não vê nada
    expect(git(raiz, 'status', '--porcelain')).toBe('')
    const r = verificarIntegridade(raiz)
    expect(r.codigo_ou_conhecimento_modificado).toBe(true)
    expect(r.arquivos_com_conteudo_diferente_do_commit).toEqual([premissas])
  })

  it('consequência aceita: CRLF no disco com core.autocrlf sai marcado, sem edição de conteúdo', () => {
    const raiz = repositorio()
    git(raiz, 'config', 'core.autocrlf', 'true')
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 1\r\n')
    git(raiz, 'add', 'packages/dominio/src/engine.ts')
    expect(git(raiz, 'status', '--porcelain')).toBe('')
    const r = verificarIntegridade(raiz)
    expect(r.arquivos_com_conteudo_diferente_do_commit).toEqual(['packages/dominio/src/engine.ts'])
  })

  it('arquivo editado comum aparece só na lista do status, e não na do conteúdo diferente', () => {
    const raiz = repositorio()
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 2\n')
    const r = verificarIntegridade(raiz)
    expect(r.arquivos_modificados).toEqual(['packages/dominio/src/engine.ts'])
    expect(r.arquivos_com_conteudo_diferente_do_commit).toEqual([])
  })

  it('LIMITE registrado: ref remoto forjado faz o commit local parecer empurrado', () => {
    // este teste afirma o limite, para ele não sumir de vista (D-074): se um dia a
    // marcação passar a pegar o ref forjado, o teste cai e o limite sai do AGENTS
    const raiz = repositorio()
    escrever(raiz, 'packages/dominio/src/engine.ts', 'export const x = 2\n')
    git(raiz, 'commit', '-q', '-am', 'local')
    git(raiz, 'update-ref', 'refs/remotes/origin/forjado', 'HEAD')
    expect(verificarIntegridade(raiz).marcacoes).toEqual([])
  })
})

describe('D-122, fora de repositório git a integridade é não verificável, e não limpa', () => {
  it('pasta sem git', () => {
    const raiz = temporaria()
    // o registro inteiro, com o motivo e as listas vazias: o motivo é o que quem lê o
    // resultado usa para saber por que não houve verificação (classificação do Stryker, D-139)
    expect(verificarIntegridade(raiz)).toEqual({
      repositorio_git: false,
      commit: null,
      commit_em_branch_remota: null,
      codigo_ou_conhecimento_modificado: null,
      arquivos_modificados: [],
      arquivos_com_alteracao_escondida: [],
      arquivos_com_conteudo_diferente_do_commit: [],
      marcacoes: [
        'INTEGRIDADE NÃO VERIFICÁVEL: o comando não está rodando dentro de um repositório git, ou o git não ' +
          'está instalado (D-122)',
      ],
    })
  })

  it('repositório sem commit', () => {
    const raiz = temporaria()
    git(raiz, 'init', '-q', '-b', 'main')
    escrever(raiz, 'package.json', '{}\n')
    const r = verificarIntegridade(raiz)
    expect(r.repositorio_git).toBe(false)
    expect(r.codigo_ou_conhecimento_modificado).toBeNull()
    expect(r.marcacoes).toEqual(['INTEGRIDADE NÃO VERIFICÁVEL: o repositório não tem commit (D-122)'])
  })

  it('cópia dentro de outro repositório não usa o HEAD dele', () => {
    const externo = repositorio()
    const copia = join(externo, 'copia')
    mkdirSync(copia)
    const r = verificarIntegridade(copia)
    expect(r.repositorio_git).toBe(false)
    expect(r.marcacoes[0]).toMatch(/não é a raiz do repositório git/)
  })
})

describe('D-122, a comparação sem filtro cobre o conjunto vigiado inteiro (revisão da PR #20)', () => {
  // Pega curinga que a listagem não expande, hoje ou em padrão acrescentado depois:
  // a lista que sai da árvore do commit tem que ser a mesma do git ls-files, com o
  // mesmo pathspec, sobre um índice montado a partir do commit, e não sobre o
  // índice de trabalho, que pode ter arquivo adicionado e não comitado
  const RAIZ = resolve(import.meta.dirname, '..', '..')

  function raizDoRepositorio(): string | null {
    try {
      return execFileSync('git', ['-C', RAIZ, 'rev-parse', '--show-toplevel'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim()
    } catch {
      return null
    }
  }

  it('no repositório real, a lista da árvore do commit é a do git ls-files com o mesmo pathspec', (contexto) => {
    const topo = raizDoRepositorio()
    if (topo === null || resolve(topo) !== RAIZ) {
      // fora de git não há commit para listar: pula declarado, com o motivo na saída
      const motivo = `PULADO: ${RAIZ} não é a raiz de um repositório git, e a cobertura do conjunto vigiado precisa do commit`
      console.warn(motivo)
      contexto.skip(motivo)
    }
    const semGit = Object.fromEntries(Object.entries(process.env).filter(([nome]) => !nome.startsWith('GIT_')))
    const indice = join(temporaria(), 'index')
    const ambiente = { ...semGit, GIT_INDEX_FILE: indice }
    execFileSync('git', ['-C', RAIZ, 'read-tree', 'HEAD'], { env: ambiente })
    const esperado = execFileSync('git', ['-C', RAIZ, 'ls-files', '-z', '--', ...CONJUNTO_VIGIADO], {
      env: ambiente,
      encoding: 'utf8',
    })
      .split('\0')
      .filter((c) => c !== '')
      .sort()
    const daArvore = arquivosDoConjuntoNoCommit(RAIZ, 'HEAD')
    expect(daArvore).not.toBeNull()
    expect((daArvore ?? []).map((a) => a.caminho).sort()).toEqual(esperado)
    // os arquivos de premissas, que eram os que o curinga deixava de fora, estão na lista
    expect(esperado).toContain('docs/premissas-de-interpretacao-ddm.md')
  })
})

describe('D-122, falha do git em qualquer passo deixa a integridade não verificável, e nunca limpa', () => {
  // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139): a falha de cada
  // chamada do git não tinha teste, e com a checagem tirada a saída vazia do comando que
  // falhou se lia como "nada mudou". Um git falso no PATH falha numa chamada só, pelo
  // argumento que só ela usa, e passa as outras para o git de verdade
  const GIT_REAL = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim()

  function comGitFalso<T>(argumento: string, efeito: string, executar: () => T): T {
    const pasta = temporaria()
    const script = join(pasta, 'git')
    writeFileSync(
      script,
      `#!/bin/sh\nfor a in "$@"; do\n  if [ "$a" = "${argumento}" ]; then\n    ${efeito}\n  fi\ndone\nexec "${GIT_REAL}" "$@"\n`,
    )
    chmodSync(script, 0o755)
    const antes = process.env.PATH
    process.env.PATH = `${pasta}:${antes ?? ''}`
    try {
      return executar()
    } finally {
      process.env.PATH = antes
    }
  }

  const FALHA = 'INTEGRIDADE NÃO VERIFICÁVEL: o git falhou ao listar o estado dos arquivos (D-122)'
  const casos: [string, string, string][] = [
    ['git diff-tree, a lista do commit para a comparação sem filtro', 'diff-tree', 'exit 1'],
    ['git hash-object --no-filters, o conteúdo do disco', '--no-filters', 'exit 1'],
    ['git hash-object --no-filters devolvendo menos linhas que os arquivos pedidos', '--no-filters', `"${GIT_REAL}" "$@" | head -n 1; exit 0`],
    ['git status', 'status', 'exit 1'],
    ['git ls-files -v, os arquivos escondidos', '-v', 'exit 1'],
    ['git ls-files --others, os arquivos novos', '--others', 'exit 1'],
    ['git branch -r, o commit em branch remota', 'branch', 'exit 1'],
  ]
  for (const [nome, argumento, efeito] of casos) {
    it(nome, () => {
      const raiz = repositorio()
      // repositório limpo: com a falha ignorada, a saída vazia sairia como limpo
      const r = comGitFalso(argumento, efeito, () => verificarIntegridade(raiz))
      expect(r.repositorio_git).toBe(false)
      expect(r.codigo_ou_conhecimento_modificado).toBeNull()
      expect(r.marcacoes).toEqual([FALHA])
    })
  }
})

describe('D-122, link simbólico e troca de tipo no conjunto vigiado', () => {
  // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139): o ramo de link
  // simbólico da comparação sem filtro não tinha nenhum teste
  function comLinks(): string {
    const raiz = repositorio()
    symlinkSync('calcular/index.ts', join(raiz, 'tools/link'))
    symlinkSync('nao-existe', join(raiz, 'tools/quebrado'))
    git(raiz, 'add', '-A')
    git(raiz, 'commit', '-q', '-m', 'links')
    git(raiz, 'push', '-q', 'origin', 'main')
    return raiz
  }

  it('link comitado e intacto, inclusive o que aponta para arquivo que não existe, não marca', () => {
    const r = verificarIntegridade(comLinks())
    expect(r.codigo_ou_conhecimento_modificado).toBe(false)
    expect(r.arquivos_com_conteudo_diferente_do_commit).toEqual([])
    expect(r.marcacoes).toEqual([])
  })

  it('link apontando para outro alvo marca', () => {
    const raiz = comLinks()
    rmSync(join(raiz, 'tools/link'))
    symlinkSync('../package.json', join(raiz, 'tools/link'))
    const r = verificarIntegridade(raiz)
    expect(r.codigo_ou_conhecimento_modificado).toBe(true)
    expect(r.arquivos_modificados).toContain('tools/link')
  })

  it('arquivo comitado que virou pasta marca como modificado, e não como não verificável', () => {
    const raiz = repositorio()
    rmSync(join(raiz, 'packages/dominio/src/engine.ts'))
    escrever(raiz, 'packages/dominio/src/engine.ts/dentro.ts', 'export const x = 1\n')
    const r = verificarIntegridade(raiz)
    expect(r.repositorio_git).toBe(true)
    expect(r.codigo_ou_conhecimento_modificado).toBe(true)
  })
})
