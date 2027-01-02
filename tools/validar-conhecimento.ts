#!/usr/bin/env bun
/**
 * CLI de validação do conhecimento (RF-101, RF-110, RF-112).
 *
 * Sem argumento, valida a pasta conhecimento/ inteira, só as pastas da lista
 * branca de PASTAS_VALIDAS. Com argumentos, valida os arquivos indicados, o que
 * é como as fixtures inválidas são exercitadas sem entrar na varredura normal.
 *
 * Exit code 0 quando tudo passa, 1 quando alguma coisa reprova.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parse as parseYaml } from 'yaml'
import {
  type Problema,
  tipoPeloCaminho,
  validarArquivo,
  validarCamposRelacionados,
  validarConceitosDePlaybooks,
  validarHeuristicasContraPlaybooks,
  validarMecanismosContraPlaybooks,
  validarNotasContraPlaybooks,
  validarPasta,
} from '@valuation/conhecimento'

/**
 * Carrega os playbooks do repositório para as checagens cruzadas de RF-109,
 * RF-107, RF-125 e D-131. A do `conceito` de playbook (RF-102, D-139) carrega os
 * mecanismos e as heurísticas, pelo mesmo motivo.
 *
 * No modo arquivo, sem isto, uma nota que amplia a lista de modelos passaria com
 * "nenhum problema encontrado", porque a comparação precisa da lista do playbook.
 * Verde sem substrato é o que a D-052 manda não aceitar.
 */
function carregarPlaybooks(): PastaCarregada {
  return carregarPastaDeTipo('playbooks')
}

/** O que carregou de uma pasta de tipo, e o que não carregou, já como problema. */
type PastaCarregada = {
  carregados: { caminho: string; documento: unknown }[]
  naoLidos: Problema[]
}

/**
 * Carrega uma pasta de tipo do repositório. Serve aos playbooks, e desde a D-139
 * também aos mecanismos e às heurísticas, que são o outro lado da checagem do
 * `conceito` de um playbook validado no modo arquivo.
 *
 * Arquivo que não pôde ser lido volta em `naoLidos`, com o caminho e as mensagens
 * que a validação da pasta usa (segundo acréscimo à D-153, item 2). O modo arquivo
 * não roda a validação da pasta: quando o arquivo era só descartado aqui, ninguém
 * o reportava, e a nota que apontava para um playbook de YAML malformado recebia
 * só a mensagem de que o playbook não existe.
 */
function carregarPastaDeTipo(tipo: string): PastaCarregada {
  const pasta = resolve('conhecimento', tipo)
  let nomes: string[]
  try {
    nomes = readdirSync(pasta)
  } catch {
    return { carregados: [], naoLidos: [] }
  }
  const carregados: { caminho: string; documento: unknown }[] = []
  const naoLidos: Problema[] = []
  for (const nome of nomes.filter((n) => n.endsWith('.yaml') || n.endsWith('.yml'))) {
    const caminho = join(pasta, nome)
    let bruto: string
    try {
      bruto = readFileSync(caminho, 'utf8')
    } catch (erro) {
      naoLidos.push({
        arquivo: caminho,
        campo: '(arquivo)',
        mensagem: `RF-101: arquivo não pôde ser lido: ${(erro as Error).message}`,
      })
      continue
    }
    try {
      carregados.push({ caminho, documento: parseYaml(bruto) })
    } catch (erro) {
      naoLidos.push({
        arquivo: caminho,
        campo: '(yaml)',
        mensagem: `RF-101: YAML malformado, ${(erro as Error).message}`,
      })
    }
  }
  return { carregados, naoLidos }
}

function imprimirProblemas(problemas: Problema[]): void {
  for (const problema of problemas) {
    console.error(`  ${problema.arquivo}`)
    console.error(`    campo: ${problema.campo}`)
    console.error(`    ${problema.mensagem}`)
  }
}

function main(argumentos: string[]): number {
  if (argumentos.length > 0) {
    const problemas: Problema[] = []
    // o arquivo que não carrega é reportado uma vez, por mais alvos que o carreguem.
    // O alvo já nasce na lista: quem reporta a leitura dele é o `validarArquivo`
    const reportados = new Set<string>(argumentos.map((alvo) => resolve(alvo)))
    const carregar = (pasta: PastaCarregada): PastaCarregada => {
      for (const problema of pasta.naoLidos) {
        if (reportados.has(problema.arquivo)) continue
        reportados.add(problema.arquivo)
        problemas.push(problema)
      }
      return pasta
    }
    for (const alvo of argumentos) {
      const caminho = resolve(alvo)
      const tipo = tipoPeloCaminho(caminho)
      if (tipo === undefined) {
        problemas.push({
          arquivo: caminho,
          campo: '(pasta)',
          mensagem:
            'RF-101: tipo do item vem do nome da pasta. ' +
            'Use playbooks, heuristicas, notas, eventos ou mecanismos',
        })
        continue
      }
      problemas.push(...validarArquivo(caminho, tipo))
      if (tipo === 'playbooks') {
        // D-139: o conceito do playbook é conferido contra os itens de escopo geral
        // do repositório. Sem isto, playbook com conceito que nenhum item aponta
        // sairia com "nenhum problema encontrado" no modo arquivo (D-052)
        try {
          const playbook = [{ caminho, documento: parseYaml(readFileSync(caminho, 'utf8')) }]
          problemas.push(
            ...validarConceitosDePlaybooks(
              playbook,
              carregar(carregarPastaDeTipo('mecanismos')).carregados,
              carregar(carregarPastaDeTipo('heuristicas')).carregados,
            ),
          )
        } catch {
          // leitura ou parse já reportados por validarArquivo
        }
      } else {
        try {
          const item = [{ caminho, documento: parseYaml(readFileSync(caminho, 'utf8')) }]
          const lidos = carregar(carregarPlaybooks())
          const playbooks = lidos.carregados
          if (tipo === 'notas') {
            problemas.push(
              ...validarNotasContraPlaybooks(
                item,
                playbooks,
                lidos.naoLidos.map((p) => p.arquivo),
              ),
            )
          } else if (tipo === 'mecanismos') {
            problemas.push(...validarMecanismosContraPlaybooks(item, playbooks))
          } else if (tipo === 'heuristicas') {
            // checagem forte, contra os playbooks que a heurística declara (D-131)
            problemas.push(...validarHeuristicasContraPlaybooks(item, playbooks))
          } else {
            // evento: checagem fraca, contra a união das premissas de todos (RF-107)
            problemas.push(...validarCamposRelacionados(item, playbooks))
          }
        } catch {
          // leitura ou parse já reportados por validarArquivo
        }
      }
    }
    console.log(`arquivos verificados: ${argumentos.length}`)
    if (problemas.length === 0) {
      console.log('nenhum problema encontrado')
      return 0
    }
    console.error(`problemas encontrados: ${problemas.length}`)
    imprimirProblemas(problemas)
    return 1
  }

  const raiz = resolve('conhecimento')
  const { arquivosLidos, problemas } = validarPasta(raiz)
  console.log(`pasta: ${raiz}`)
  console.log(`arquivos verificados: ${arquivosLidos.length}`)
  for (const arquivo of arquivosLidos) console.log(`  lido: ${arquivo}`)

  if (problemas.length === 0) {
    console.log('nenhum problema encontrado')
    return 0
  }
  console.error(`problemas encontrados: ${problemas.length}`)
  imprimirProblemas(problemas)
  return 1
}

process.exit(main(process.argv.slice(2)))
