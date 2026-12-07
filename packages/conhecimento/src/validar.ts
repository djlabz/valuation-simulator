import { readFileSync, readdirSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { z, type ZodType } from 'zod'
import { Evento } from './evento'
import { HeuristicaEmArquivo } from './heuristica'
import { Mecanismo } from './mecanismo'
import { Nota } from './nota'
import { Playbook } from './playbook'

/**
 * Identificador lido pelas checagens cruzadas: id de playbook, modelo, campo de
 * premissa, `campo_relacionado` e o playbook da nota. Sai sem os espaços das
 * pontas, dos dois lados da comparação, como o schema já o aceita. Sem isso,
 * `playbooks: ["bancos-b3 "]` passava no schema e a checagem cruzada acusava que
 * o playbook não existe (revisão da PR #25).
 */
const identificador = () => z.string().trim()

/**
 * Leituras mínimas para a checagem cruzada de RF-109. Não são schema de
 * validação, são extração dos dois campos de que a comparação precisa, para ela
 * funcionar mesmo quando o arquivo tem outro problema em outro lugar.
 */
const IdentidadeDePlaybook = z.object({
  id: identificador(),
  modelos_habilitados: z.array(identificador()),
})

/**
 * Leitura mínima dos campos de premissa de um playbook, mais as heurísticas que
 * ele embute, para a checagem de RF-107. Mesma disciplina da de RF-109: não exige
 * o playbook inteiro válido, senão a proteção se cala justamente no arquivo que
 * tem outro defeito.
 */
const IdentidadeDePremissas = z.object({
  id: identificador(),
  premissas_do_usuario: z.array(z.object({ campo: identificador() })),
  heuristicas_de_leitura: z
    .array(
      z.object({ id: z.string().optional(), campo_relacionado: identificador().optional() }),
    )
    .nullish(),
})

const IdentidadeDeVinculo = z.object({
  id: z.string().optional(),
  campo_relacionado: identificador().optional(),
})

/**
 * Leituras mínimas para a checagem de RF-125. O playbook entra em duas leituras
 * separadas de propósito: a do id diz se ele existe, e a dos dois campos diz se dá
 * para conferir o mecanismo contra ele. Juntar as duas faria playbook com defeito
 * em outro lugar aparecer como inexistente, que é diagnóstico errado.
 */
const IdDePlaybook = z.object({ id: identificador() })

const AlvosDeMecanismo = z.object({
  modelos_habilitados: z.array(identificador()),
  premissas_do_usuario: z.array(z.object({ campo: identificador() })),
})

const IdentidadeDeMecanismo = z.object({
  playbooks: z.array(identificador()),
  modelo: identificador().optional(),
  campo_relacionado: identificador().optional(),
})

/** O que a heurística em arquivo próprio confere no playbook: só as premissas (D-131). */
const AlvosDeHeuristica = z.object({
  premissas_do_usuario: z.array(z.object({ campo: identificador() })),
})

/** Leitura mínima da heurística em arquivo próprio, para a checagem da D-131. */
const IdentidadeDeHeuristicaEmArquivo = z.object({
  playbooks: z.array(identificador()),
  campo_relacionado: identificador().optional(),
})

const IdentidadeDeNota = z.object({
  playbook: identificador().optional(),
  sobreescreve: z
    .object({ modelos_habilitados: z.array(identificador()).optional() })
    .optional(),
})

/**
 * Validação da pasta conhecimento/ (RF-101).
 *
 * A varredura usa lista branca de pastas, não lista negra. Só entram playbooks,
 * heuristicas, notas, eventos e mecanismos (RF-125, D-120).
 *
 * Até a D-102, qualquer outra entrada dentro de conhecimento/ era ignorada em
 * silêncio, e arquivo que não fosse YAML dentro de uma pasta de tipo também.
 * Então conhecimento/ingest/legenda.txt, ou um annotations.json copiado para
 * notas/, passava com exit 0. Agora as duas coisas reprovam. A única exceção é
 * declarada, fixtures-invalidas, que fica fora da validação normal e é
 * exercitada apontando o arquivo de propósito.
 */
export const PASTAS_VALIDAS = [
  'playbooks',
  'heuristicas',
  'notas',
  'eventos',
  'mecanismos',
] as const
export type TipoItem = (typeof PASTAS_VALIDAS)[number]

/** Entradas da raiz que existem e não são tipo de conhecimento, declaradas uma a uma. */
export const EXCECOES_NA_RAIZ = ['fixtures-invalidas'] as const

function ehYaml(nome: string): boolean {
  return nome.endsWith('.yaml') || nome.endsWith('.yml')
}

const SCHEMA_POR_TIPO: Record<TipoItem, ZodType> = {
  playbooks: Playbook,
  // a heurística solta na pasta declara playbooks; a embutida no playbook não (D-131)
  heuristicas: HeuristicaEmArquivo,
  notas: Nota,
  eventos: Evento,
  mecanismos: Mecanismo,
}

export interface Problema {
  arquivo: string
  campo: string
  mensagem: string
}

export interface Resultado {
  arquivosLidos: string[]
  problemas: Problema[]
}

function ehTipoConhecido(nome: string): nome is TipoItem {
  return (PASTAS_VALIDAS as readonly string[]).includes(nome)
}

function listarYaml(pasta: string): string[] {
  let entradas: string[]
  try {
    entradas = readdirSync(pasta)
  } catch {
    return []
  }
  return entradas
    .filter(ehYaml)
    .map((nome) => join(pasta, nome))
    .sort()
}

/** O que está dentro de uma pasta de tipo e não é YAML, arquivo ou subpasta. */
function listarNaoYaml(pasta: string): string[] {
  let entradas: string[]
  try {
    entradas = readdirSync(pasta)
  } catch {
    return []
  }
  return entradas
    .filter((nome) => !ehYaml(nome))
    .map((nome) => join(pasta, nome))
    .sort()
}

/**
 * Valida um arquivo. O tipo vem do nome da pasta que o contém, o que vale tanto
 * para conhecimento/playbooks/x.yaml quanto para
 * conhecimento/fixtures-invalidas/eventos/x.yaml.
 */
export function validarArquivo(caminho: string, tipo: TipoItem): Problema[] {
  let bruto: string
  try {
    bruto = readFileSync(caminho, 'utf8')
  } catch (erro) {
    return [
      {
        arquivo: caminho,
        campo: '(arquivo)',
        mensagem: `RF-101: arquivo não pôde ser lido: ${(erro as Error).message}`,
      },
    ]
  }

  let documento: unknown
  try {
    documento = parseYaml(bruto)
  } catch (erro) {
    return [
      {
        arquivo: caminho,
        campo: '(yaml)',
        mensagem: `RF-101: YAML malformado, ${(erro as Error).message}`,
      },
    ]
  }

  const schema = SCHEMA_POR_TIPO[tipo]
  const resultado = schema.safeParse(documento)
  if (resultado.success) return []

  return resultado.error.issues.map((issue) => ({
    arquivo: caminho,
    campo: issue.path.length > 0 ? issue.path.join('.') : '(raiz)',
    mensagem: issue.message,
  }))
}

/**
 * RF-109 e D-020, a metade que o schema não faz sozinho.
 *
 * Nota pode restringir a lista de modelos, nunca ampliar. Saber se ampliou exige
 * a lista do playbook, que a nota não carrega. Com `playbook` declarado, a
 * comparação é direta. Sem ele, sobra a checagem fraca: modelo que não existe em
 * playbook nenhum é necessariamente ampliação.
 */
export function validarNotasContraPlaybooks(
  notas: { caminho: string; documento: unknown }[],
  playbooks: { caminho: string; documento: unknown }[],
): Problema[] {
  const problemas: Problema[] = []
  const modelosPorPlaybook = new Map<string, string[]>()
  const todosOsModelos = new Set<string>()

  for (const { caminho, documento } of playbooks) {
    // Leitura mínima de propósito. Se isto exigisse playbook inteiro válido, a
    // checagem de RF-109 se calaria justamente no playbook que tem outro defeito,
    // que é o pior momento possível para uma proteção ficar em silêncio.
    const identidade = IdentidadeDePlaybook.safeParse(documento)
    if (!identidade.success) {
      problemas.push({
        arquivo: caminho,
        campo: 'modelos_habilitados',
        mensagem:
          'RF-109: playbook sem id ou sem modelos_habilitados legíveis. ' +
          'Sem essa lista não há como verificar se alguma nota amplia os modelos',
      })
      continue
    }
    modelosPorPlaybook.set(identidade.data.id, identidade.data.modelos_habilitados)
    for (const modelo of identidade.data.modelos_habilitados) todosOsModelos.add(modelo)
  }

  for (const { caminho, documento } of notas) {
    const analisada = IdentidadeDeNota.safeParse(documento)
    if (!analisada.success) continue
    const restricao = analisada.data.sobreescreve?.modelos_habilitados
    if (restricao === undefined) continue

    const doPlaybook =
      analisada.data.playbook === undefined
        ? undefined
        : modelosPorPlaybook.get(analisada.data.playbook)

    if (analisada.data.playbook !== undefined && doPlaybook === undefined) {
      problemas.push({
        arquivo: caminho,
        campo: 'playbook',
        mensagem: `RF-109: nota aponta para playbook ${analisada.data.playbook}, que não existe`,
      })
      continue
    }

    const permitidos = doPlaybook ?? [...todosOsModelos]
    const origem =
      doPlaybook === undefined
        ? 'nenhum playbook do repositório habilita'
        : `o playbook ${analisada.data.playbook} não habilita`

    for (const modelo of restricao) {
      if (!permitidos.includes(modelo)) {
        problemas.push({
          arquivo: caminho,
          campo: 'sobreescreve.modelos_habilitados',
          mensagem:
            `RF-109, D-020: nota inclui o modelo ${modelo}, que ${origem}. ` +
            'Nota restringe a lista, nunca amplia',
        })
      }
    }
  }
  return problemas
}

/**
 * RF-107, a metade que o schema não faz sozinho.
 *
 * `campo_relacionado` vincula o alerta a uma premissa, e o alerta aparece junto
 * ao campo no momento do preenchimento. Vínculo com campo que não existe não tem
 * onde aparecer, e o schema sozinho só checa tipo e não vazio.
 *
 * Heurística embutida em playbook é conferida aqui contra as premissas daquele
 * playbook. Os itens da lista `itens` são os eventos: só RF-107 declara a
 * semântica, e ele fala de heurística, mas o campo existe no evento e o modo de
 * falha é idêntico, alerta apontando para campo inexistente não é exibível. O
 * evento não declara a que playbook pertence, então sobra a checagem fraca contra
 * a união das premissas de todos os playbooks: campo que não existe em playbook
 * nenhum é necessariamente vínculo quebrado. É a mesma gradação da checagem de
 * RF-109.
 *
 * Heurística em arquivo próprio não passa por aqui desde a D-131: ela declara
 * `playbooks`, e a checagem forte, contra os playbooks nomeados, mora em
 * `validarHeuristicasContraPlaybooks`. A fraca deixaria passar um campo que existe
 * em bancos numa heurística escrita para transmissão.
 */
export function validarCamposRelacionados(
  itens: { caminho: string; documento: unknown }[],
  playbooks: { caminho: string; documento: unknown }[],
): Problema[] {
  const problemas: Problema[] = []
  const todasAsPremissas = new Set<string>()

  for (const { caminho, documento } of playbooks) {
    const identidade = IdentidadeDePremissas.safeParse(documento)
    if (!identidade.success) {
      problemas.push({
        arquivo: caminho,
        campo: 'premissas_do_usuario',
        mensagem:
          'RF-107: playbook sem id ou sem premissas_do_usuario legíveis. ' +
          'Sem essa lista não há como verificar se algum campo_relacionado aponta para ' +
          'premissa que existe',
      })
      continue
    }
    const doPlaybook = identidade.data.premissas_do_usuario.map((p) => p.campo)
    for (const campo of doPlaybook) todasAsPremissas.add(campo)

    for (const heuristica of identidade.data.heuristicas_de_leitura ?? []) {
      const alvo = heuristica.campo_relacionado
      if (alvo === undefined || alvo.trim() === '' || doPlaybook.includes(alvo)) continue
      problemas.push({
        arquivo: caminho,
        campo: `heuristicas_de_leitura.${heuristica.id ?? '?'}.campo_relacionado`,
        mensagem:
          `RF-107: campo_relacionado aponta para ${alvo}, que não é premissa do playbook ` +
          `${identidade.data.id}. O alerta aparece junto ao campo, e esse campo não existe`,
      })
    }
  }

  for (const { caminho, documento } of itens) {
    const analisado = IdentidadeDeVinculo.safeParse(documento)
    if (!analisado.success) continue
    const alvo = analisado.data.campo_relacionado
    // vazio já é recusado pelo schema com RF-107, e reportar aqui de novo contaria
    // o mesmo defeito duas vezes, que é o que faz fixture deixar de apontar uma regra
    if (alvo === undefined || alvo.trim() === '' || todasAsPremissas.has(alvo)) continue
    problemas.push({
      arquivo: caminho,
      campo: 'campo_relacionado',
      mensagem:
        `RF-107: campo_relacionado aponta para ${alvo}, que não é premissa de nenhum ` +
        'playbook do repositório. O alerta aparece junto ao campo, e esse campo não existe',
    })
  }

  return problemas
}

/**
 * RF-125 e D-120, a metade que o schema não faz sozinho.
 *
 * O mecanismo declara a lista de playbooks a que se aplica. Cada um tem que
 * existir; `modelo`, quando declarado, tem que estar em `modelos_habilitados` de
 * todos; `campo_relacionado`, quando declarado, tem que ser premissa do usuário em
 * todos. "Todos" e não "algum", porque o texto é um só e aparece em cada setor da
 * lista: num setor onde o modelo não roda ou o campo não existe, ele não tem onde
 * aparecer, e é a mesma falha do RF-107.
 *
 * Diferente do evento, aqui a checagem é forte, contra os playbooks nomeados, e não
 * contra a união de todos. Foi para isso que o campo `playbooks` nasceu
 * obrigatório. A heurística em arquivo próprio ganhou a mesma checagem pela D-131,
 * em `validarHeuristicasContraPlaybooks`.
 *
 * Playbook que não existe é relatado uma vez, e modelo e campo são conferidos só
 * contra os que existem, para a fixture que quebra uma regra não acusar três.
 */
export function validarMecanismosContraPlaybooks(
  mecanismos: { caminho: string; documento: unknown }[],
  playbooks: { caminho: string; documento: unknown }[],
): Problema[] {
  const problemas: Problema[] = []
  const alvosPorPlaybook = lerAlvosPorPlaybook(playbooks, AlvosDeMecanismo)

  for (const { caminho, documento } of mecanismos) {
    const analisado = IdentidadeDeMecanismo.safeParse(documento)
    if (!analisado.success) continue
    const { playbooks: ids, modelo, campo_relacionado: campo } = analisado.data

    for (const id of ids) {
      if (!alvosPorPlaybook.has(id)) {
        problemas.push({
          arquivo: caminho,
          campo: 'playbooks',
          mensagem: `RF-125: mecanismo aponta para o playbook ${id}, que não existe`,
        })
        continue
      }
      const alvos = alvosPorPlaybook.get(id)
      if (!alvos) {
        // proteção que se cala no playbook com defeito é o pior momento possível
        // para ficar em silêncio, mesma disciplina da checagem de RF-109
        problemas.push({
          arquivo: caminho,
          campo: 'playbooks',
          mensagem:
            `RF-125: o playbook ${id} não tem modelos_habilitados ou premissas_do_usuario ` +
            'legíveis. Sem essas listas não há como conferir o mecanismo contra ele',
        })
        continue
      }
      if (modelo !== undefined && !alvos.modelos_habilitados.includes(modelo)) {
        problemas.push({
          arquivo: caminho,
          campo: 'modelo',
          mensagem:
            `RF-125: modelo ${modelo} não está em modelos_habilitados do playbook ${id}. ` +
            'O mecanismo vale para todos os playbooks da lista, e nesse o modelo não roda',
        })
      }
      if (
        campo !== undefined &&
        campo.trim() !== '' &&
        !alvos.premissas_do_usuario.some((p) => p.campo === campo)
      ) {
        problemas.push({
          arquivo: caminho,
          campo: 'campo_relacionado',
          mensagem:
            `RF-125: campo_relacionado aponta para ${campo}, que não é premissa do usuário ` +
            `do playbook ${id}. O mecanismo vale para todos os playbooks da lista, e nesse ` +
            'o campo não existe',
        })
      }
    }
  }
  return problemas
}

/**
 * Mapa de id de playbook para as listas que mecanismo e heurística conferem, cada
 * um com a sua leitura. O valor null quer dizer que o playbook existe e as listas
 * não são legíveis, que é diferente de não existir.
 */
function lerAlvosPorPlaybook<T extends ZodType>(
  playbooks: { caminho: string; documento: unknown }[],
  leitura: T,
): Map<string, z.infer<T> | null> {
  const alvosPorPlaybook = new Map<string, z.infer<T> | null>()
  for (const { documento } of playbooks) {
    const id = IdDePlaybook.safeParse(documento)
    if (!id.success) continue
    const alvos = leitura.safeParse(documento)
    alvosPorPlaybook.set(id.data.id, alvos.success ? (alvos.data as z.infer<T>) : null)
  }
  return alvosPorPlaybook
}

/**
 * RF-106, RF-107 e D-131, a metade que o schema não faz sozinho.
 *
 * A heurística em arquivo próprio declara a lista de playbooks a que se aplica.
 * Cada um tem que existir, e `campo_relacionado`, quando declarado, tem que ser
 * premissa do usuário em todos. "Todos" e não "algum", pelo mesmo motivo do
 * mecanismo: o texto é um só e o alerta aparece junto ao campo em cada setor da
 * lista, e num setor onde o campo não existe ele não tem onde aparecer.
 *
 * Mesma disciplina de `validarMecanismosContraPlaybooks`: playbook que não existe
 * é relatado uma vez e não gera também erro de campo, e playbook sem as listas
 * legíveis é relatado em vez de calar a checagem.
 */
export function validarHeuristicasContraPlaybooks(
  heuristicas: { caminho: string; documento: unknown }[],
  playbooks: { caminho: string; documento: unknown }[],
): Problema[] {
  const problemas: Problema[] = []
  const alvosPorPlaybook = lerAlvosPorPlaybook(playbooks, AlvosDeHeuristica)

  for (const { caminho, documento } of heuristicas) {
    const analisada = IdentidadeDeHeuristicaEmArquivo.safeParse(documento)
    if (!analisada.success) continue
    const { playbooks: ids, campo_relacionado: campo } = analisada.data

    for (const id of ids) {
      if (!alvosPorPlaybook.has(id)) {
        problemas.push({
          arquivo: caminho,
          campo: 'playbooks',
          mensagem:
            `RF-106, D-131: heurística aponta para o playbook ${id}, que não existe`,
        })
        continue
      }
      const alvos = alvosPorPlaybook.get(id)
      if (!alvos) {
        problemas.push({
          arquivo: caminho,
          campo: 'playbooks',
          mensagem:
            `RF-106, RF-107, D-131: o playbook ${id} não tem premissas_do_usuario legíveis. ` +
            'Sem essa lista não há como conferir o campo_relacionado da heurística contra ele',
        })
        continue
      }
      // vazio já é recusado pelo schema com RF-107, e reportar aqui de novo contaria
      // o mesmo defeito duas vezes
      if (
        campo !== undefined &&
        campo.trim() !== '' &&
        !alvos.premissas_do_usuario.some((p) => p.campo === campo)
      ) {
        problemas.push({
          arquivo: caminho,
          campo: 'campo_relacionado',
          mensagem:
            `RF-107, D-131: campo_relacionado aponta para ${campo}, que não é premissa do ` +
            `usuário do playbook ${id}. A heurística vale para todos os playbooks da lista, e ` +
            'nesse o alerta não tem campo onde aparecer',
        })
      }
    }
  }
  return problemas
}

/** Leitura mínima do `id` de mecanismo e de heurística em arquivo próprio (D-132). */
const IdDeItem = z.object({ id: identificador() })

/** Requisito citado pela regra da D-132 em cada pasta onde ela vale. */
const REQUISITO_DO_NOME: Partial<Record<TipoItem, string>> = {
  mecanismos: 'RF-125',
  heuristicas: 'RF-106',
}

function nomeSemExtensao(caminho: string): string {
  return basename(caminho).replace(/\.ya?ml$/, '')
}

/**
 * D-132: na pasta de mecanismos e na de heurísticas, o nome do arquivo sem a
 * extensão é o `id`, e o `id` não se repete na pasta.
 *
 * Vale só na validação da pasta inteira, porque um arquivo validado sozinho não
 * tem com o que comparar, e por isso não roda no modo arquivo do CLI nem nas
 * fixtures inválidas, cujo nome diz a regra que quebram. O `id` é lido sem os
 * espaços das pontas, como o schema o aceita; `id` ausente ou vazio fica para o
 * schema, para o mesmo defeito não ser contado duas vezes. O repetido é relatado
 * em cada arquivo que o repete, porque não há como saber qual dos dois é o certo.
 */
function validarNomeEIdNaPasta(
  itens: { caminho: string; documento: unknown }[],
  tipo: TipoItem,
): Problema[] {
  const requisito = REQUISITO_DO_NOME[tipo]
  if (requisito === undefined) return []
  const problemas: Problema[] = []
  const caminhosPorId = new Map<string, string[]>()

  for (const { caminho, documento } of itens) {
    const lido = IdDeItem.safeParse(documento)
    if (!lido.success || lido.data.id === '') continue
    const { id } = lido.data
    const nome = nomeSemExtensao(caminho)
    if (nome !== id) {
      problemas.push({
        arquivo: caminho,
        campo: 'id',
        mensagem:
          `${requisito}, D-132: o arquivo ${tipo}/${basename(caminho)} tem id ${id}. ` +
          'O nome do arquivo em pasta própria é o id, sem a extensão',
      })
    }
    caminhosPorId.set(id, [...(caminhosPorId.get(id) ?? []), caminho])
  }

  for (const [id, caminhos] of caminhosPorId) {
    if (caminhos.length < 2) continue
    for (const caminho of caminhos) {
      const outros = caminhos
        .filter((outro) => outro !== caminho)
        .map((outro) => `${tipo}/${basename(outro)}`)
        .join(', ')
      problemas.push({
        arquivo: caminho,
        campo: 'id',
        mensagem:
          `${requisito}, D-132: o id ${id} se repete na pasta ${tipo}, também em ${outros}. ` +
          'O id não se repete na pasta',
      })
    }
  }
  return problemas
}

/** Valida a pasta inteira: as pastas da lista branca, e reprova o que não é delas. */
export function validarPasta(raiz: string): Resultado {
  const arquivosLidos: string[] = []
  const problemas: Problema[] = []
  const porTipo = new Map<TipoItem, { caminho: string; documento: unknown }[]>()

  let entradas: string[]
  try {
    entradas = readdirSync(raiz)
  } catch (erro) {
    return {
      arquivosLidos: [],
      problemas: [
        {
          arquivo: raiz,
          campo: '(pasta)',
          mensagem: `RF-101: pasta de conhecimento não pôde ser lida: ${(erro as Error).message}`,
        },
      ],
    }
  }

  for (const entrada of [...entradas].sort()) {
    const caminhoPasta = join(raiz, entrada)
    if ((EXCECOES_NA_RAIZ as readonly string[]).includes(entrada)) continue
    if (!ehTipoConhecido(entrada) || !statSync(caminhoPasta).isDirectory()) {
      problemas.push({
        arquivo: caminhoPasta,
        campo: '(pasta)',
        mensagem:
          `RF-101: ${basename(raiz)}/${entrada} não é tipo de conhecimento; ` +
          'material bruto fica em ingest/ (D-042, RNF-013)',
      })
      continue
    }

    for (const intruso of listarNaoYaml(caminhoPasta)) {
      problemas.push({
        arquivo: intruso,
        campo: '(arquivo)',
        mensagem:
          `RF-101: ${basename(raiz)}/${entrada}/${basename(intruso)} não é YAML, e item de ` +
          'conhecimento é arquivo .yaml; material bruto fica em ingest/ (D-042, RNF-013)',
      })
    }

    const doTipo: { caminho: string; documento: unknown }[] = []
    for (const arquivo of listarYaml(caminhoPasta)) {
      arquivosLidos.push(arquivo)
      problemas.push(...validarArquivo(arquivo, entrada))
      try {
        doTipo.push({ caminho: arquivo, documento: parseYaml(readFileSync(arquivo, 'utf8')) })
      } catch {
        // problema de leitura ou de parse já foi registrado por validarArquivo
      }
    }
    porTipo.set(entrada, doTipo)
    problemas.push(...validarNomeEIdNaPasta(doTipo, entrada))
  }

  const playbooks = porTipo.get('playbooks') ?? []
  problemas.push(...validarNotasContraPlaybooks(porTipo.get('notas') ?? [], playbooks))
  // heurística em arquivo próprio tem checagem forte, contra os playbooks que
  // declara; evento continua com a fraca, contra a união de todos (D-131)
  problemas.push(...validarCamposRelacionados(porTipo.get('eventos') ?? [], playbooks))
  problemas.push(
    ...validarHeuristicasContraPlaybooks(porTipo.get('heuristicas') ?? [], playbooks),
  )
  problemas.push(...validarMecanismosContraPlaybooks(porTipo.get('mecanismos') ?? [], playbooks))

  return { arquivosLidos, problemas }
}

/** Tipo inferido pelo nome da pasta que contém o arquivo. */
export function tipoPeloCaminho(caminho: string): TipoItem | undefined {
  const pasta = basename(caminho.slice(0, caminho.lastIndexOf('/')))
  return ehTipoConhecido(pasta) ? pasta : undefined
}
