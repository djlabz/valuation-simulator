import { spawnSync } from 'node:child_process'
import { existsSync, lstatSync, readlinkSync, realpathSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Marcação de código ou conhecimento modificado (D-118, D-122, RF-1001).
 *
 * Confere, com o git, se algum arquivo do conjunto vigiado está diferente do
 * commit, e se o commit existe em alguma branch remota. A marcação não bloqueia o
 * cálculo (D-118): ela vai para o resultado, que não consegue esconder que o
 * código mudou.
 *
 * Limites: node_modules não é vigiado (D-122). Um ref remoto forjado com
 * `git update-ref refs/remotes/...` faz o commit local parecer empurrado, e o
 * próprio arquivo de resultado pode ser editado depois de gravado; os dois ficam
 * registrados como questão aberta, porque fechar exige assinatura que o modo
 * repositório não tem. O .git/info/exclude e o exclude global, que a D-122
 * listava como limite, foram fechados na inspeção da PR C.
 */

/** O conjunto vigiado da D-122, como pathspec do git. */
export const CONJUNTO_VIGIADO = [
  'packages',
  'conhecimento',
  'tools',
  'package.json',
  'bun.lock',
  'tsconfig.base.json',
  'bunfig.toml',
  '.gitignore',
  'docs/premissas-de-interpretacao-*.md',
] as const

export interface Integridade {
  repositorio_git: boolean
  commit: string | null
  commit_em_branch_remota: boolean | null
  // null quando não dá para verificar, e não false: false afirmaria o que não se sabe
  codigo_ou_conhecimento_modificado: boolean | null
  arquivos_modificados: string[]
  arquivos_com_alteracao_escondida: string[]
  // conteúdo diferente do commit que o git status não mostrou: filtro de conteúdo,
  // conversão de fim de linha ou outro desvio do git (revisão da PR #19)
  arquivos_com_conteudo_diferente_do_commit: string[]
  marcacoes: string[]
}

interface SaidaGit {
  ok: boolean
  saida: string
}

/**
 * Ambiente sem as variáveis GIT_*: com GIT_DIR, GIT_WORK_TREE ou GIT_INDEX_FILE no
 * ambiente, o git olharia outro repositório ou outro índice, e a marcação sairia
 * limpa sem o arquivo ter voltado ao commit (achado da inspeção da PR C).
 */
function ambienteSemGit(): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(process.env).filter(([nome]) => !nome.startsWith('GIT_')))
}

/**
 * core.fsmonitor e core.untrackedCache desligados: os dois deixam o git confiar
 * num cache ou num hook para saber o que mudou, e um hook que responde "nada"
 * esconde a alteração do status.
 */
const CONFIGURACAO_FIXA = ['-c', 'core.fsmonitor=false', '-c', 'core.untrackedCache=false']

function git(raiz: string, args: string[], entrada?: string): SaidaGit {
  const r = spawnSync('git', ['-C', raiz, ...CONFIGURACAO_FIXA, ...args], {
    encoding: 'utf8',
    env: ambienteSemGit(),
    ...(entrada === undefined ? {} : { input: entrada }),
  })
  if (r.error !== undefined || r.status !== 0) return { ok: false, saida: '' }
  return { ok: true, saida: r.stdout }
}

function naoVerificavel(motivo: string): Integridade {
  return {
    repositorio_git: false,
    commit: null,
    commit_em_branch_remota: null,
    codigo_ou_conhecimento_modificado: null,
    arquivos_modificados: [],
    arquivos_com_alteracao_escondida: [],
    arquivos_com_conteudo_diferente_do_commit: [],
    marcacoes: [`INTEGRIDADE NÃO VERIFICÁVEL: ${motivo} (D-122)`],
  }
}

function mesmoCaminho(a: string, b: string): boolean {
  try {
    return realpathSync(a) === realpathSync(b)
  } catch {
    return false
  }
}

/**
 * `git status --porcelain=v1 -z --no-renames`: cada entrada é "XY caminho\0".
 * Sem renomeação, não há segundo caminho na entrada.
 */
function lerStatus(saida: string): string[] {
  return saida
    .split('\0')
    .filter((entrada) => entrada.length > 3)
    .map((entrada) => entrada.slice(3))
}

/**
 * `git ls-files -v`: letra minúscula marca assume-unchanged, S marca
 * skip-worktree. Os dois tiram o arquivo do `git status` sem desfazer a alteração.
 */
function lerEscondidos(saida: string): string[] {
  return saida
    .split('\n')
    .filter((linha) => linha.length > 2)
    .filter((linha) => {
      const marca = linha[0] as string
      return marca === 'S' || (marca !== marca.toUpperCase() && marca === marca.toLowerCase())
    })
    .map((linha) => linha.slice(2))
}

export interface ArquivoNoCommit {
  modo: string
  blob: string
  caminho: string
}

/**
 * Os arquivos do conjunto vigiado na árvore do commit, com modo e blob, sem olhar o
 * índice. Sai do `git diff-tree` da árvore vazia contra o commit, e não do `git
 * ls-tree`, porque o ls-tree não expande curinga: `docs/premissas-de-interpretacao-*.md`
 * não casava nada, e os arquivos de premissas ficavam fora da comparação sem filtro
 * (revisão da PR #20). O diff-tree aplica ao pathspec a mesma regra do `git status`
 * e do `git ls-files`, então o conjunto vigiado é lido de um jeito só. A árvore vazia
 * sai do `git hash-object`, que serve para repositório SHA-1 e SHA-256.
 *
 * Devolve null quando o git falha.
 */
export function arquivosDoConjuntoNoCommit(raiz: string, commit: string): ArquivoNoCommit[] | null {
  const vazia = git(raiz, ['hash-object', '-t', 'tree', '--stdin'], '')
  if (!vazia.ok) return null
  const diferenca = git(raiz, [
    'diff-tree',
    '-r',
    '-z',
    '--no-renames',
    '--raw',
    vazia.saida.trim(),
    commit,
    '--',
    ...CONJUNTO_VIGIADO,
  ])
  if (!diferenca.ok) return null
  // com -z, cada entrada é ":modo_antes modo blob_antes blob A\0caminho\0"
  const partes = diferenca.saida.split('\0')
  const arquivos: ArquivoNoCommit[] = []
  for (let i = 0; i + 1 < partes.length; i += 2) {
    const [, modo, , blob] = (partes[i] as string).split(' ') as [string, string, string, string]
    arquivos.push({ modo, blob, caminho: partes[i + 1] as string })
  }
  return arquivos
}

/**
 * Compara o conteúdo do disco com o blob do commit, sem passar por filtro (revisão
 * da PR #19, D-122). O `git status` compara o conteúdo depois do filtro `clean`
 * dos atributos, e um filtro declarado em .git/info/attributes e na configuração
 * local, fora do conjunto vigiado, faz uma edição comparar igual ao commit. O
 * `git hash-object --no-filters` lê os bytes do disco como estão.
 *
 * Consequência aceita: num checkout com `core.autocrlf` no Windows, o arquivo tem
 * CRLF no disco e LF no commit, e sai marcado sem ninguém ter editado. É falso
 * positivo, que a D-122 aceita porque a marcação não bloqueia o cálculo.
 *
 * Devolve null quando o git falha, e a integridade vira não verificável.
 */
function divergentesSemFiltro(raiz: string, commit: string): string[] | null {
  const arquivos = arquivosDoConjuntoNoCommit(raiz, commit)
  if (arquivos === null) return null
  const divergentes: string[] = []
  const regulares: { caminho: string; blob: string }[] = []
  for (const { modo, blob, caminho } of arquivos) {
    const noDisco = join(raiz, caminho)
    if (!existsSync(noDisco) && !lstatSyncSeguro(noDisco)) {
      divergentes.push(caminho)
      continue
    }
    const estado = lstatSync(noDisco)
    if (modo === '120000') {
      // link simbólico: o blob é o texto do alvo
      const alvo = git(raiz, ['cat-file', 'blob', blob])
      if (!alvo.ok) return null
      if (!estado.isSymbolicLink() || readlinkSync(noDisco) !== alvo.saida) divergentes.push(caminho)
      continue
    }
    if (!estado.isFile()) {
      // arquivo do commit que virou link, pasta ou outra coisa no disco
      divergentes.push(caminho)
      continue
    }
    regulares.push({ caminho, blob })
  }
  if (regulares.length === 0) return divergentes.sort()
  const hashes = git(
    raiz,
    ['hash-object', '--no-filters', '--stdin-paths'],
    `${regulares.map((r) => r.caminho).join('\n')}\n`,
  )
  if (!hashes.ok) return null
  const calculados = hashes.saida.trim().split('\n')
  if (calculados.length !== regulares.length) return null
  regulares.forEach((r, i) => {
    if (calculados[i] !== r.blob) divergentes.push(r.caminho)
  })
  return divergentes.sort()
}

function lstatSyncSeguro(caminho: string): boolean {
  try {
    lstatSync(caminho)
    return true
  } catch {
    return false
  }
}

/**
 * `oQueFoiFeito` é o verbo da marcação de modificação: o comando de cálculo calcula, e o
 * levantamento geral levanta (D-139). Um levantamento carimbado como calculado diria que
 * houve cálculo no arquivo que afirma não ser cálculo.
 */
export function verificarIntegridade(
  raiz: string,
  oQueFoiFeito: 'CALCULADO' | 'LEVANTADO' = 'CALCULADO',
): Integridade {
  const dentro = git(raiz, ['rev-parse', '--is-inside-work-tree'])
  if (!dentro.ok || dentro.saida.trim() !== 'true') {
    return naoVerificavel('o comando não está rodando dentro de um repositório git, ou o git não está instalado')
  }
  const topo = git(raiz, ['rev-parse', '--show-toplevel'])
  if (!topo.ok || !mesmoCaminho(topo.saida.trim(), raiz)) {
    // a cópia está dentro de outro repositório: o HEAD seria o dele
    return naoVerificavel('a raiz do projeto não é a raiz do repositório git em que ela está')
  }
  const head = git(raiz, ['rev-parse', 'HEAD'])
  if (!head.ok) return naoVerificavel('o repositório não tem commit')
  const commit = head.saida.trim()

  const status = git(raiz, [
    'status',
    '--porcelain=v1',
    '-z',
    '--untracked-files=all',
    '--no-renames',
    '--',
    ...CONJUNTO_VIGIADO,
  ])
  const lsFiles = git(raiz, ['ls-files', '-v', '--', ...CONJUNTO_VIGIADO])
  // Arquivo novo ignorado só por .git/info/exclude ou pelo exclude global não
  // aparece no status. Esta listagem usa só os .gitignore, que estão no conjunto
  // vigiado, então o arquivo escondido por fora deles aparece aqui
  const naoRastreados = git(raiz, [
    'ls-files',
    '--others',
    '-z',
    '--exclude-per-directory=.gitignore',
    '--',
    ...CONJUNTO_VIGIADO,
  ])
  const remoto = git(raiz, ['branch', '-r', '--contains', commit])
  const semFiltro = divergentesSemFiltro(raiz, commit)
  if (!status.ok || !lsFiles.ok || !naoRastreados.ok || !remoto.ok || semFiltro === null) {
    return naoVerificavel('o git falhou ao listar o estado dos arquivos')
  }

  const modificados = [
    ...new Set([...lerStatus(status.saida), ...naoRastreados.saida.split('\0').filter((c) => c !== '')]),
  ].sort()
  const escondidos = lerEscondidos(lsFiles.saida).sort()
  const emRemoto = remoto.saida.trim().length > 0
  // as checagens anteriores explicam o motivo; a comparação sem filtro pega o que
  // elas não viram, e só o que sobra dela entra na lista própria
  const conteudoDiferente = semFiltro.filter((c) => !modificados.includes(c) && !escondidos.includes(c))
  const modificado = modificados.length > 0 || escondidos.length > 0 || conteudoDiferente.length > 0

  const marcacoes: string[] = []
  if (modificado) {
    marcacoes.push(
      `${oQueFoiFeito} COM CÓDIGO OU CONHECIMENTO MODIFICADO em relação ao commit ${commit} (D-118, D-122)`,
    )
  }
  if (escondidos.length > 0) {
    marcacoes.push(
      'arquivo do conjunto vigiado marcado com assume-unchanged ou skip-worktree, o que o tira ' +
        'do git status sem desfazer a alteração (D-122)',
    )
  }
  if (conteudoDiferente.length > 0) {
    marcacoes.push(
      'arquivo do conjunto vigiado com conteúdo diferente do commit sem aparecer no git status, ' +
        'por filtro de conteúdo, conversão de fim de linha ou outro desvio do git (D-122)',
    )
  }
  if (!emRemoto) {
    marcacoes.push(
      `o commit ${commit} não está em nenhuma branch remota conhecida: pode conter alteração ` +
        'local comitada (D-122)',
    )
  }
  return {
    repositorio_git: true,
    commit,
    commit_em_branch_remota: emRemoto,
    codigo_ou_conhecimento_modificado: modificado,
    arquivos_modificados: modificados,
    arquivos_com_alteracao_escondida: escondidos,
    arquivos_com_conteudo_diferente_do_commit: conteudoDiferente,
    marcacoes,
  }
}
