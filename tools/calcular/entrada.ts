import { basename } from 'node:path'
import { Playbook as EsquemaDePlaybook } from '@valuation/conhecimento'
import { z } from 'zod'

/**
 * Arquivo de entrada do comando de cálculo (D-123).
 *
 *   { playbook, modelo, ativo,
 *     fatos: { campo: { valor, procedencia: { documento, pagina, trecho_original } } },
 *     premissas_do_usuario: { campo: valor } }
 *
 * `ativo` é opcional (D-139): o ticker, para o comando procurar as notas de ativo
 * e os eventos ligados a ele. Não entra no cálculo. Sem ele, as duas camadas saem
 * como não consultadas.
 *
 * Cada campo de `fatos` é input obrigatório do playbook, com procedência (RF-304).
 * Cada campo de `premissas_do_usuario` é premissa do usuário no playbook. O valor
 * de cada campo é validado pelo schema da própria engine, e não por um schema
 * paralelo: o mesmo campo não tem duas regras.
 *
 * Nenhum campo ganha valor aqui. Campo ausente é erro, e o comando não completa
 * (RF-401, RP-003).
 */

export interface Problema {
  caminho: string
  mensagem: string
}

export class ErroDeEntrada extends Error {
  readonly problemas: Problema[]
  constructor(problemas: Problema[]) {
    super(problemas.map((p) => `${p.caminho}: ${p.mensagem}`).join('\n'))
    this.problemas = problemas
    this.name = 'ErroDeEntrada'
  }
}

const textoNaoVazio = (campo: string) =>
  z
    .string({ error: `RF-304: ${campo} é texto` })
    .refine((t) => t.trim().length > 0, { error: `RF-304: ${campo} não pode ser vazio` })

/**
 * Procedência de fato (RF-304). Confere forma, e não verdade: texto inventado
 * passa, e a prova continua sendo quem lê o documento (D-123).
 */
export const Procedencia = z.strictObject(
  {
    documento: textoNaoVazio('procedencia.documento'),
    pagina: textoNaoVazio('procedencia.pagina'),
    trecho_original: textoNaoVazio('procedencia.trecho_original'),
  },
  { error: 'RF-304: fato sem procedência é rejeitado; esperava {documento, pagina, trecho_original}' },
)

export type Procedencia = z.infer<typeof Procedencia>

/**
 * O ticker do ativo (D-139). Confere forma, e não verdade: letras maiúsculas e
 * dígitos, comparados com exatidão ao `ativo` da nota e do evento. A forma em
 * minúsculas é recusada, em vez de convertida, porque converter em silêncio
 * esconderia de quem lê que a comparação é exata.
 *
 * A forma é a do código de negociação da B3, quatro letras ou dígitos e um ou dois
 * dígitos no fim. O valor é copiado para o arquivo de resultado, e com a forma
 * solta uma palavra qualquer em maiúsculas sairia ali como se fosse ativo (RP-001).
 * O código do mercado fracionário, com F no fim, é outro código e não passa: a nota
 * e o evento se ligam ao código do lote padrão.
 */
export const Ativo = z
  .string({ error: 'D-139: ativo é o ticker, em texto. Sem ticker, deixe o campo fora do arquivo' })
  .regex(/^[A-Z0-9]{4}[0-9]{1,2}$/, {
    error:
      'D-139: ativo é o ticker em letras maiúsculas e dígitos, sem espaço nem ponto, na forma da ' +
      'B3: quatro letras ou dígitos e um ou dois dígitos no fim, como BBAS3 ou TAEE11. A ' +
      'comparação com a base é exata',
  })

/** Só o cabeçalho, para saber qual playbook e qual modelo ler. O resto é validado depois. */
export const Cabecalho = z.object({
  ativo: Ativo.optional(),
  playbook: z
    .string({ error: 'playbook: esperava o id do playbook, em texto' })
    .regex(/^[a-z0-9-]+$/, { error: 'playbook: id com letras minúsculas, dígitos e hífen' }),
  modelo: z
    .string({ error: 'modelo: esperava o id do modelo, em texto' })
    .regex(/^[a-z0-9_]+$/, { error: 'modelo: id com letras minúsculas, dígitos e sublinhado' }),
})

export type Playbook = z.infer<typeof EsquemaDePlaybook>

/**
 * O playbook pedido, tirado dos documentos que a validação da base já leu, pelo
 * nome do arquivo. Não lê o disco: o comando valida `conhecimento/` inteira antes
 * (D-139) e usa a mesma leitura, para o playbook do cálculo ser o playbook que
 * passou na validação (revisão da PR #35). YAML quebrado não chega aqui, porque
 * reprova a base antes.
 */
export function carregarPlaybook(playbooks: { caminho: string; documento: unknown }[], id: string): Playbook {
  const achado = playbooks.find((p) => basename(p.caminho) === `${id}.yaml`)
  if (achado === undefined) {
    throw new ErroDeEntrada([
      { caminho: 'playbook', mensagem: `playbook "${id}" não existe em conhecimento/playbooks/` },
    ])
  }
  const lido = EsquemaDePlaybook.safeParse(achado.documento)
  if (!lido.success) {
    throw new ErroDeEntrada([
      {
        caminho: 'playbook',
        mensagem: `playbook "${id}" não passa na validação; rode bun run validar-conhecimento`,
      },
    ])
  }
  return lido.data
}

export interface EntradaMontada {
  entrada: Record<string, unknown>
  fatos: Record<string, { valor: unknown; procedencia: Procedencia }>
  premissas_do_usuario: Record<string, unknown>
}

/**
 * Os campos que o cálculo consome, divididos pelo playbook entre fato e premissa,
 * nos nomes do playbook. Cada campo tem que estar em exatamente um dos grupos, senão
 * engine e playbook descasaram e o comando para. Serve à montagem da entrada e ao
 * schema do arquivo de resultado, para os dois dividirem do mesmo jeito.
 */
export function gruposDoPlaybook(
  playbook: Playbook,
  consumidos: readonly string[],
): { camposDeFato: string[]; camposDePremissa: string[] } {
  const deFato = new Set(playbook.inputs_obrigatorios.map((i) => i.campo))
  const camposDeFato = consumidos.filter((c) => deFato.has(c))
  const camposDePremissa = consumidos.filter((c) =>
    playbook.premissas_do_usuario.some((p) => p.campo === c),
  )
  const semGrupo = consumidos.filter((c) => !camposDeFato.includes(c) && !camposDePremissa.includes(c))
  const nosDois = camposDeFato.filter((c) => camposDePremissa.includes(c))
  if (semGrupo.length > 0 || nosDois.length > 0) {
    throw new Error(
      `engine e playbook ${playbook.id} descasaram: sem grupo [${semGrupo.join(', ')}], ` +
        `nos dois grupos [${nosDois.join(', ')}]`,
    )
  }
  return { camposDeFato, camposDePremissa }
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

function caminhoDe(issue: z.core.$ZodIssue): string {
  const caminho = issue.path.map(String).join('.')
  return caminho === '' ? '(arquivo)' : caminho
}

/**
 * Separa os campos do playbook em fato e premissa, só os que o cálculo consome, e
 * monta a entrada nos nomes do playbook. `esquemaDaEngine` é a forma do schema de
 * entrada da engine já com os nomes do playbook (D-141); a função exige que cada
 * chave dela esteja em exatamente um dos grupos do playbook, senão engine e
 * playbook descasaram e o comando para.
 */
export function montarEntrada(
  bruto: unknown,
  playbook: Playbook,
  esquemaDaEngine: Record<string, z.ZodType>,
): EntradaMontada {
  const ondeEncontrar = new Map(playbook.inputs_obrigatorios.map((i) => [i.campo, i.onde_encontrar]))
  const { camposDeFato, camposDePremissa } = gruposDoPlaybook(playbook, Object.keys(esquemaDaEngine))

  if (!ehObjeto(bruto)) {
    throw new ErroDeEntrada([{ caminho: '(arquivo)', mensagem: 'esperava um objeto JSON' }])
  }

  const problemas: Problema[] = []
  const grupos = [
    { nome: 'fatos', campos: camposDeFato, outro: camposDePremissa, nomeDoOutro: 'premissas_do_usuario' },
    { nome: 'premissas_do_usuario', campos: camposDePremissa, outro: camposDeFato, nomeDoOutro: 'fatos' },
  ] as const
  for (const grupo of grupos) {
    const conteudo = bruto[grupo.nome]
    if (!ehObjeto(conteudo)) {
      problemas.push({ caminho: grupo.nome, mensagem: 'esperava um objeto com um campo por chave' })
      continue
    }
    for (const campo of grupo.campos) {
      if (campo in conteudo) continue
      const opcional = (esquemaDaEngine[campo] as z.ZodType).safeParse(undefined).success
      if (opcional) continue
      problemas.push(
        grupo.nome === 'fatos'
          ? {
              caminho: `fatos.${campo}`,
              mensagem: `RF-302, RF-304: fato ausente. Onde encontrar: ${ondeEncontrar.get(campo)}`,
            }
          : {
              caminho: `premissas_do_usuario.${campo}`,
              mensagem:
                'RF-401: premissa obrigatória não preenchida. O cálculo fica bloqueado, e o ' +
                'comando não preenche premissa (RP-003)',
            },
      )
    }
    for (const chave of Object.keys(conteudo)) {
      if (grupo.campos.includes(chave)) continue
      problemas.push({
        caminho: `${grupo.nome}.${chave}`,
        mensagem: grupo.outro.includes(chave)
          ? `D-123: o campo está no grupo errado, ele vai em ${grupo.nomeDoOutro}`
          : 'D-084, D-123: a engine não consome este campo, e campo informado que não muda o ' +
            'resultado é recusado',
      })
    }
  }
  if (problemas.length > 0) throw new ErroDeEntrada(problemas)

  const fatosShape = Object.fromEntries(
    camposDeFato.map((c) => [
      c,
      z.strictObject({ valor: esquemaDaEngine[c] as z.ZodType, procedencia: Procedencia }),
    ]),
  )
  const premissasShape = Object.fromEntries(
    camposDePremissa.map((c) => [c, esquemaDaEngine[c] as z.ZodType]),
  )
  const Arquivo = z.strictObject({
    playbook: z.string(),
    modelo: z.string(),
    // conferido no cabeçalho; aqui só deixa de ser chave a mais (D-139)
    ativo: Ativo.optional(),
    fatos: z.strictObject(fatosShape),
    premissas_do_usuario: z.strictObject(premissasShape),
  })
  const lido = Arquivo.safeParse(bruto)
  if (!lido.success) {
    throw new ErroDeEntrada(
      lido.error.issues.map((issue) => ({ caminho: caminhoDe(issue), mensagem: issue.message })),
    )
  }

  const fatos = lido.data.fatos as EntradaMontada['fatos']
  const premissas = lido.data.premissas_do_usuario as Record<string, unknown>
  const entrada: Record<string, unknown> = { ...premissas }
  for (const [campo, fato] of Object.entries(fatos)) entrada[campo] = fato.valor
  return { entrada, fatos, premissas_do_usuario: premissas }
}
