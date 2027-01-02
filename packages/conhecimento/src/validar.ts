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
 *
 * A leitura do id serve também à checagem de RF-109 (segundo acréscimo à D-153,
 * item 1): playbook com `id` legível e lista de modelos ilegível existe, e o
 * defeito é da lista.
 */
const IdDePlaybook = z.object({ id: identificador() })

/** Premissa lida pelas checagens: o nome do campo e o conceito, quando há (D-135). */
const PremissaLida = z.object({ campo: identificador(), conceito: identificador().optional() })

const AlvosDeMecanismo = z.object({
  modelos_habilitados: z.array(identificador()),
  premissas_do_usuario: z.array(PremissaLida),
})

/**
 * Leitura mínima de mecanismo. Lista e escopo são os dois opcionais aqui porque a
 * forma, um dos dois, é do schema (D-135); a checagem cruzada só olha o item que
 * tem exatamente um.
 */
const IdentidadeDeMecanismo = z.object({
  playbooks: z.array(identificador()).optional(),
  escopo: z.literal('geral').optional(),
  modelo: identificador().optional(),
  campo_relacionado: identificador().optional(),
  conceito_relacionado: identificador().optional(),
})

/** O que a heurística em arquivo próprio confere no playbook: só as premissas (D-131). */
const AlvosDeHeuristica = z.object({
  premissas_do_usuario: z.array(PremissaLida),
})

/** Leitura mínima da heurística em arquivo próprio, para a checagem da D-131 e da D-135. */
const IdentidadeDeHeuristicaEmArquivo = z.object({
  playbooks: z.array(identificador()).optional(),
  escopo: z.literal('geral').optional(),
  campo_relacionado: identificador().optional(),
  conceito_relacionado: identificador().optional(),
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

/** Um arquivo de conhecimento como a validação o leu: o caminho e o YAML já interpretado. */
export interface DocumentoLido {
  tipo: TipoItem
  caminho: string
  documento: unknown
}

export interface Resultado {
  arquivosLidos: string[]
  problemas: Problema[]
  /**
   * Os documentos que a validação examinou, um por arquivo cujo YAML pôde ser
   * interpretado, na ordem de `arquivosLidos`. Quem consome a base depois de
   * validar usa estes, e não relê o disco: reler abriria uma janela em que o
   * arquivo usado não é o arquivo validado (revisão da PR #35).
   */
  documentos: DocumentoLido[]
}

function ehTipoConhecido(nome: string): nome is TipoItem {
  return (PASTAS_VALIDAS as readonly string[]).includes(nome)
}

/**
 * O YAML de uma pasta de tipo e o que está nela e não é YAML, arquivo ou subpasta.
 * Lança quando a pasta não pode ser listada: pasta ilegível não é pasta vazia, e
 * quem chama registra o problema (revisão da PR #35).
 */
function listarPastaDeTipo(pasta: string): { yaml: string[]; naoYaml: string[] } {
  const entradas = readdirSync(pasta)
  const caminhos = (nomes: string[]) => nomes.map((nome) => join(pasta, nome)).sort()
  return {
    yaml: caminhos(entradas.filter(ehYaml)),
    naoYaml: caminhos(entradas.filter((nome) => !ehYaml(nome))),
  }
}

/**
 * Valida um arquivo. O tipo vem do nome da pasta que o contém, o que vale tanto
 * para conhecimento/playbooks/x.yaml quanto para
 * conhecimento/fixtures-invalidas/eventos/x.yaml.
 */
export function validarArquivo(caminho: string, tipo: TipoItem): Problema[] {
  return examinarArquivo(caminho, tipo).problemas
}

/**
 * Lê o arquivo uma vez e devolve os problemas junto com o documento interpretado,
 * quando o YAML pôde ser lido. A validação da pasta usa este documento nas
 * checagens cruzadas e o entrega a quem chama, para que o que é validado e o que
 * é usado venham da mesma leitura (revisão da PR #35).
 */
function examinarArquivo(
  caminho: string,
  tipo: TipoItem,
): { problemas: Problema[]; documento?: { valor: unknown } } {
  let bruto: string
  try {
    bruto = readFileSync(caminho, 'utf8')
  } catch (erro) {
    return {
      problemas: [
        {
          arquivo: caminho,
          campo: '(arquivo)',
          mensagem: `RF-101: arquivo não pôde ser lido: ${(erro as Error).message}`,
        },
      ],
    }
  }

  let valor: unknown
  try {
    valor = parseYaml(bruto)
  } catch (erro) {
    return {
      problemas: [
        {
          arquivo: caminho,
          campo: '(yaml)',
          mensagem: `RF-101: YAML malformado, ${(erro as Error).message}`,
        },
      ],
    }
  }

  const schema = SCHEMA_POR_TIPO[tipo]
  const resultado = schema.safeParse(valor)
  if (resultado.success) return { problemas: [], documento: { valor } }

  return {
    problemas: resultado.error.issues.map((issue) => ({
      arquivo: caminho,
      campo: issue.path.length > 0 ? issue.path.join('.') : '(raiz)',
      mensagem: issue.message,
    })),
    documento: { valor },
  }
}

/**
 * RF-109 e D-020, a metade que o schema não faz sozinho.
 *
 * Nota pode restringir a lista de modelos, nunca ampliar. Saber se ampliou exige
 * a lista do playbook, que a nota não carrega. Com `playbook` declarado, a
 * comparação é direta. Sem ele, sobra a checagem fraca: modelo que não existe em
 * playbook nenhum é necessariamente ampliação.
 *
 * O `playbook` que a nota declara tem que existir, restrinja ela modelos ou não
 * (D-153). Nota sem `playbook` fica sem essa conferência.
 *
 * Existir é ter `id` legível (segundo acréscimo à D-153, item 1). Playbook com `id`
 * legível e lista de modelos ilegível é reportado no próprio playbook, e a nota que
 * aponta para ele não recebe mensagem nem tem os modelos comparados: não há lista
 * contra a qual comparar, e a união dos outros playbooks não é a lista dele.
 *
 * "Não existe" só se afirma com a leitura inteira (segundo acréscimo à D-153, item
 * 2). Quando algum playbook não pôde ser lido, que é o que `playbooksNaoLidos` traz,
 * ou não tem `id` legível, o playbook da nota pode ser justamente esse, e a mensagem
 * diz que ele não está entre os playbooks lidos.
 */
export function validarNotasContraPlaybooks(
  notas: { caminho: string; documento: unknown }[],
  playbooks: { caminho: string; documento: unknown }[],
  playbooksNaoLidos: readonly string[] = [],
): Problema[] {
  const problemas: Problema[] = []
  // há playbook cujo `id` a checagem não conhece: arquivo que não carregou, ou
  // documento sem `id` legível
  let leituraIncompleta = playbooksNaoLidos.length > 0
  const modelosPorPlaybook = new Map<string, string[]>()
  const todosOsModelos = new Set<string>()
  // os `id` legíveis, tenha o playbook lista de modelos legível ou não
  const idsLidos = new Set<string>()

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
      const soOId = IdDePlaybook.safeParse(documento)
      if (soOId.success) idsLidos.add(soOId.data.id)
      else leituraIncompleta = true
      continue
    }
    idsLidos.add(identidade.data.id)
    modelosPorPlaybook.set(identidade.data.id, identidade.data.modelos_habilitados)
    for (const modelo of identidade.data.modelos_habilitados) todosOsModelos.add(modelo)
  }

  for (const { caminho, documento } of notas) {
    const analisada = IdentidadeDeNota.safeParse(documento)
    if (!analisada.success) continue

    const doPlaybook =
      analisada.data.playbook === undefined
        ? undefined
        : modelosPorPlaybook.get(analisada.data.playbook)

    // Antes da saída por ausência de restrição, de propósito (D-153): a conferência
    // vale para toda nota que declara `playbook`. Quando vinha depois, a nota que
    // não restringe modelos apontava para playbook inexistente e passava
    if (analisada.data.playbook !== undefined && doPlaybook === undefined) {
      // o playbook existe e a lista dele é ilegível: o defeito já está reportado no
      // playbook, e sem a lista a comparação de modelos desta nota não roda
      if (idsLidos.has(analisada.data.playbook)) continue
      problemas.push({
        arquivo: caminho,
        campo: 'playbook',
        mensagem: leituraIncompleta
          ? `RF-109: nota aponta para playbook ${analisada.data.playbook}, que não está entre os ` +
            'playbooks lidos. Há playbook que não pôde ser lido ou que não tem id legível'
          : `RF-109: nota aponta para playbook ${analisada.data.playbook}, que não existe`,
      })
      continue
    }

    const restricao = analisada.data.sobreescreve?.modelos_habilitados
    if (restricao === undefined) continue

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
    const { playbooks: ids, escopo, modelo, campo_relacionado: campo } = analisado.data
    if (escopo === 'geral' && ids === undefined) {
      problemas.push(
        ...conferirItemGeral(caminho, 'RF-125', alvosPorPlaybook, {
          conceito: analisado.data.conceito_relacionado,
          modelo,
        }),
      )
      continue
    }
    // os dois ou nenhum: a forma já foi recusada pelo schema (D-135)
    if (ids === undefined || escopo !== undefined) continue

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
 * D-135, D-138: item de escopo geral tem que valer em pelo menos um playbook.
 *
 * - com `conceito_relacionado`, algum playbook tem premissa com esse conceito;
 * - com `modelo`, algum playbook habilita o modelo;
 * - com os dois, o mesmo playbook tem os dois.
 *
 * "Algum" e não "todos", ao contrário da lista de playbooks: o item geral aparece
 * só onde o conceito e o modelo existem, e é por isso que ele não precisa de lista.
 * O que se protege é o item que não aparece em lugar nenhum, que é texto aprovado
 * que ninguém vê, e quase sempre erro de digitação no conceito.
 *
 * Item geral sem conceito e sem modelo vale em todo playbook e não tem o que
 * conferir. Playbook que existe e não tem as listas legíveis é relatado quando o
 * item não achou onde valer, para a checagem não se calar no playbook com defeito,
 * que é o pior momento (mesma disciplina da checagem de RF-109).
 */
/** O que o item geral confere em cada playbook; heurística não lê modelos. */
interface AlvosDeItemGeral {
  modelos_habilitados?: string[] | undefined
  premissas_do_usuario: { campo: string; conceito?: string | undefined }[]
}

function conferirItemGeral(
  caminho: string,
  requisito: string,
  alvosPorPlaybook: Map<string, AlvosDeItemGeral | null>,
  { conceito, modelo }: { conceito: string | undefined; modelo: string | undefined },
): Problema[] {
  // vazio já é recusado pelo schema, e reportar aqui contaria o defeito duas vezes
  const c = conceito === undefined || conceito === '' ? undefined : conceito
  const m = modelo === undefined || modelo === '' ? undefined : modelo
  if (c === undefined && m === undefined) return []

  const legiveis = [...alvosPorPlaybook.values()].filter((a) => a !== null)
  const ilegiveis = [...alvosPorPlaybook.entries()].filter(([, a]) => a === null).map(([id]) => id)
  const temConceito = (a: (typeof legiveis)[number]) =>
    c === undefined || a.premissas_do_usuario.some((p) => p.conceito === c)
  const temModelo = (a: (typeof legiveis)[number]) =>
    m === undefined || (a.modelos_habilitados ?? []).includes(m)
  if (legiveis.some((a) => temConceito(a) && temModelo(a))) return []

  const problemas: Problema[] = []
  if (c !== undefined && !legiveis.some(temConceito)) {
    problemas.push({
      arquivo: caminho,
      campo: 'conceito_relacionado',
      mensagem:
        `${requisito}, D-135: conceito_relacionado aponta para ${c}, que nenhum playbook ` +
        'declara em premissa. O item de escopo geral aparece onde o conceito existe, e ele ' +
        'não existe em lugar nenhum',
    })
  } else if (m !== undefined && !legiveis.some(temModelo)) {
    problemas.push({
      arquivo: caminho,
      campo: 'modelo',
      mensagem:
        `${requisito}, D-135: modelo ${m} não está em modelos_habilitados de nenhum ` +
        'playbook. O item de escopo geral vale onde o modelo roda, e ele não roda em lugar ' +
        'nenhum',
    })
  } else {
    problemas.push({
      arquivo: caminho,
      campo: 'conceito_relacionado',
      mensagem:
        `${requisito}, D-135: nenhum playbook tem ao mesmo tempo o conceito ${c} e o ` +
        `modelo ${m}. O item vale onde os dois existem juntos, e isso não acontece em ` +
        'lugar nenhum',
    })
  }
  for (const id of ilegiveis) {
    problemas.push({
      arquivo: caminho,
      campo: 'escopo',
      mensagem:
        `${requisito}, D-135: o playbook ${id} não tem modelos_habilitados ou ` +
        'premissas_do_usuario legíveis. Sem essas listas não há como saber se o item de ' +
        'escopo geral vale nele',
    })
  }
  return problemas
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
    const { playbooks: ids, escopo, campo_relacionado: campo } = analisada.data
    if (escopo === 'geral' && ids === undefined) {
      problemas.push(
        ...conferirItemGeral(caminho, 'RF-106, RF-107', alvosPorPlaybook, {
          conceito: analisada.data.conceito_relacionado,
          modelo: undefined,
        }),
      )
      continue
    }
    // os dois ou nenhum: a forma já foi recusada pelo schema (D-135)
    if (ids === undefined || escopo !== undefined) continue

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

/**
 * RF-102 e D-139: `conceito` declarado em premissa de playbook tem que ser apontado
 * por pelo menos um item de escopo geral, mecanismo ou heurística em arquivo
 * próprio, em `conceito_relacionado`.
 *
 * É a volta da checagem de `conferirItemGeral`, que exige do item que o conceito
 * exista em algum playbook. Com as duas, o vocabulário de conceitos continua
 * livre e fecha nas duas pontas: um erro de digitação no `conceito` de um playbook
 * não acha item que o aponte, e reprova. Antes só o teste da tabela da D-138 pegava
 * esse erro, e o CLI saía com zero (achado da inspeção da PR 2a).
 *
 * A leitura é defensiva, premissa a premissa, como a de `checarConceitoUnico`:
 * roda mesmo com outro campo do playbook quebrado. `conceito` ausente ou vazio fica
 * para o schema, para o mesmo defeito não ser contado duas vezes. Item com
 * `playbooks` e `escopo` juntos não conta como geral, porque a forma já foi
 * recusada pelo schema (D-135).
 */
export function validarConceitosDePlaybooks(
  playbooks: { caminho: string; documento: unknown }[],
  mecanismos: { documento: unknown }[],
  heuristicas: { documento: unknown }[],
): Problema[] {
  const apontados = new Set<string>()
  for (const { documento } of [...mecanismos, ...heuristicas]) {
    const lido = IdentidadeDeMecanismo.safeParse(documento)
    if (!lido.success) continue
    const { playbooks: ids, escopo, conceito_relacionado: conceito } = lido.data
    if (escopo !== 'geral' || ids !== undefined) continue
    if (conceito !== undefined && conceito !== '') apontados.add(conceito)
  }

  const problemas: Problema[] = []
  for (const { caminho, documento } of playbooks) {
    if (typeof documento !== 'object' || documento === null) continue
    const { id, premissas_do_usuario: premissas } = documento as {
      id?: unknown
      premissas_do_usuario?: unknown
    }
    if (!Array.isArray(premissas)) continue
    const idDoPlaybook = typeof id === 'string' ? id.trim() : '?'
    for (const premissa of premissas) {
      if (typeof premissa !== 'object' || premissa === null) continue
      const { campo, conceito } = premissa as { campo?: unknown; conceito?: unknown }
      if (typeof conceito !== 'string' || conceito.trim() === '') continue
      if (apontados.has(conceito.trim())) continue
      const nome = typeof campo === 'string' ? campo.trim() : '?'
      problemas.push({
        arquivo: caminho,
        campo: `premissas_do_usuario.${nome}.conceito`,
        mensagem:
          `RF-102, D-139: a premissa ${nome} do playbook ${idDoPlaybook} declara o conceito ` +
          `${conceito.trim()}, que nenhum item de escopo geral aponta em conceito_relacionado. ` +
          'O conceito liga a premissa aos itens de escopo geral, e este não liga a nenhum',
      })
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
  const documentos: DocumentoLido[] = []
  const porTipo = new Map<TipoItem, { caminho: string; documento: unknown }[]>()
  const playbooksNaoLidos: string[] = []

  let entradas: string[]
  try {
    entradas = readdirSync(raiz)
  } catch (erro) {
    return {
      arquivosLidos: [],
      documentos: [],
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
    // link quebrado ou entrada sem permissão faz o statSync lançar: vira problema da
    // pasta, e não exceção crua para quem chama (revisão da PR #35)
    let ehPasta: boolean
    try {
      ehPasta = statSync(caminhoPasta).isDirectory()
    } catch (erro) {
      problemas.push({
        arquivo: caminhoPasta,
        campo: '(pasta)',
        mensagem: `RF-101: ${basename(raiz)}/${entrada} não pôde ser lida: ${(erro as Error).message}`,
      })
      continue
    }
    if (!ehTipoConhecido(entrada) || !ehPasta) {
      problemas.push({
        arquivo: caminhoPasta,
        campo: '(pasta)',
        mensagem:
          `RF-101: ${basename(raiz)}/${entrada} não é tipo de conhecimento; ` +
          'material bruto fica em ingest/ (D-042, RNF-013)',
      })
      continue
    }

    // pasta de tipo que existe e não pode ser listada não é pasta vazia: sem isto a
    // validação sairia sem problema e a camada daquele tipo sairia vazia sem ter sido
    // lida (revisão da PR #35)
    let conteudo: { yaml: string[]; naoYaml: string[] }
    try {
      conteudo = listarPastaDeTipo(caminhoPasta)
    } catch (erro) {
      problemas.push({
        arquivo: caminhoPasta,
        campo: '(pasta)',
        mensagem: `RF-101: ${basename(raiz)}/${entrada} não pôde ser lida: ${(erro as Error).message}`,
      })
      continue
    }

    for (const intruso of conteudo.naoYaml) {
      problemas.push({
        arquivo: intruso,
        campo: '(arquivo)',
        mensagem:
          `RF-101: ${basename(raiz)}/${entrada}/${basename(intruso)} não é YAML, e item de ` +
          'conhecimento é arquivo .yaml; material bruto fica em ingest/ (D-042, RNF-013)',
      })
    }

    const doTipo: { caminho: string; documento: unknown }[] = []
    for (const arquivo of conteudo.yaml) {
      arquivosLidos.push(arquivo)
      // uma leitura só por arquivo: o documento das checagens cruzadas e o que sai em
      // `documentos` é o mesmo que passou pelo schema
      const examinado = examinarArquivo(arquivo, entrada)
      problemas.push(...examinado.problemas)
      if (examinado.documento === undefined) {
        // o arquivo já está reportado acima. A checagem das notas precisa saber que
        // houve playbook que não carregou, para não afirmar que ele não existe
        if (entrada === 'playbooks') playbooksNaoLidos.push(arquivo)
        continue
      }
      doTipo.push({ caminho: arquivo, documento: examinado.documento.valor })
      documentos.push({ tipo: entrada, caminho: arquivo, documento: examinado.documento.valor })
    }
    porTipo.set(entrada, doTipo)
    problemas.push(...validarNomeEIdNaPasta(doTipo, entrada))
  }

  const playbooks = porTipo.get('playbooks') ?? []
  problemas.push(
    ...validarNotasContraPlaybooks(porTipo.get('notas') ?? [], playbooks, playbooksNaoLidos),
  )
  // heurística em arquivo próprio tem checagem forte, contra os playbooks que
  // declara; evento continua com a fraca, contra a união de todos (D-131)
  problemas.push(...validarCamposRelacionados(porTipo.get('eventos') ?? [], playbooks))
  problemas.push(
    ...validarHeuristicasContraPlaybooks(porTipo.get('heuristicas') ?? [], playbooks),
  )
  problemas.push(...validarMecanismosContraPlaybooks(porTipo.get('mecanismos') ?? [], playbooks))
  // a volta da checagem do item geral: conceito de playbook que nenhum item aponta (D-139)
  problemas.push(
    ...validarConceitosDePlaybooks(
      playbooks,
      porTipo.get('mecanismos') ?? [],
      porTipo.get('heuristicas') ?? [],
    ),
  )

  return { arquivosLidos, problemas, documentos }
}

/** Tipo inferido pelo nome da pasta que contém o arquivo. */
export function tipoPeloCaminho(caminho: string): TipoItem | undefined {
  const pasta = basename(caminho.slice(0, caminho.lastIndexOf('/')))
  return ehTipoConhecido(pasta) ? pasta : undefined
}

/** Um mecanismo ou heurística que se aplica a um playbook, e o campo a que se liga. */
export interface ItemAplicavel {
  tipo: 'mecanismo' | 'heuristica'
  id: string
  /** Premissa do playbook a que o item se liga, ou null quando não se liga a campo. */
  campo: string | null
  /**
   * Como o item chegou ao playbook: pela lista de playbooks, pelo conceito de
   * escopo geral, ou por ser geral sem conceito, que vale em todo playbook.
   */
  via: 'lista' | 'conceito' | 'geral'
}

const PlaybookParaAplicar = z.object({
  id: identificador(),
  modelos_habilitados: z.array(identificador()),
  premissas_do_usuario: z.array(PremissaLida),
})

const ItemParaAplicar = z.object({
  id: identificador(),
  playbooks: z.array(identificador()).optional(),
  escopo: z.literal('geral').optional(),
  modelo: identificador().optional(),
  campo_relacionado: identificador().optional(),
  conceito_relacionado: identificador().optional(),
})

/**
 * D-135, D-138: os mecanismos e as heurísticas em arquivo próprio que se aplicam a
 * um playbook, e a qual campo cada um se liga.
 *
 * - item com lista de playbooks: entra se o playbook está na lista, e se liga ao
 *   `campo_relacionado`, pelo nome;
 * - item de escopo geral com conceito: entra se o playbook tem premissa com o
 *   conceito, e se liga a essa premissa;
 * - item de escopo geral sem conceito: entra em todo playbook, sem campo.
 *
 * Item com `modelo` entra só se o playbook habilita o modelo. Com `modelo` nas
 * opções, o item de outro modelo sai; sem ele, o filtro por modelo não se aplica,
 * e o resultado é tudo o que o playbook recebe em algum modelo. A heurística
 * embutida no playbook não passa por aqui, porque já pertence a ele.
 *
 * Função pura e sem efeito sobre o que recebe (RP-008). Espera conhecimento já
 * validado: item que não tem a forma mínima fica de fora, e playbook ou modelo que
 * não existe é erro de quem chama, e por isso lança, em vez de devolver lista vazia
 * que pareceria playbook sem conhecimento. A ordem é a de tipo e id, alfabética.
 */
export function itensQueSeAplicam(
  playbookId: string,
  opcoes: { modelo?: string },
  playbooks: { documento: unknown }[],
  mecanismos: { documento: unknown }[],
  heuristicas: { documento: unknown }[],
): ItemAplicavel[] {
  const playbook = playbooks
    .map(({ documento }) => PlaybookParaAplicar.safeParse(documento))
    .find((lido) => lido.success && lido.data.id === playbookId.trim())?.data
  if (playbook === undefined) {
    throw new Error(`RF-125, D-135: o playbook ${playbookId} não existe ou não é legível`)
  }
  const modeloPedido = opcoes.modelo?.trim()
  if (modeloPedido !== undefined && !playbook.modelos_habilitados.includes(modeloPedido)) {
    throw new Error(
      `RF-125, D-135: o modelo ${modeloPedido} não está em modelos_habilitados do playbook ` +
        playbook.id,
    )
  }

  const aplicaveis: ItemAplicavel[] = []
  const grupos: [ItemAplicavel['tipo'], { documento: unknown }[]][] = [
    ['heuristica', heuristicas],
    ['mecanismo', mecanismos],
  ]
  for (const [tipo, itens] of grupos) {
    for (const { documento } of itens) {
      const lido = ItemParaAplicar.safeParse(documento)
      if (!lido.success) continue
      const item = lido.data
      if (item.modelo !== undefined) {
        if (!playbook.modelos_habilitados.includes(item.modelo)) continue
        if (modeloPedido !== undefined && item.modelo !== modeloPedido) continue
      }
      if (item.playbooks !== undefined && item.escopo === undefined) {
        if (!item.playbooks.includes(playbook.id)) continue
        aplicaveis.push({ tipo, id: item.id, campo: item.campo_relacionado ?? null, via: 'lista' })
        continue
      }
      if (item.escopo !== 'geral' || item.playbooks !== undefined) continue
      if (item.conceito_relacionado === undefined) {
        aplicaveis.push({ tipo, id: item.id, campo: null, via: 'geral' })
        continue
      }
      const premissa = playbook.premissas_do_usuario.find(
        (p) => p.conceito === item.conceito_relacionado,
      )
      if (premissa === undefined) continue
      aplicaveis.push({ tipo, id: item.id, campo: premissa.campo, via: 'conceito' })
    }
  }
  return aplicaveis.sort((a, b) =>
    a.tipo === b.tipo ? a.id.localeCompare(b.id) : a.tipo.localeCompare(b.tipo),
  )
}
