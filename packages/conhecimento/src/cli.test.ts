import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * O contrato do CLI é o exit code (RF-101). Testar a função de validação não
 * prova esse contrato, porque o exit code mora no tool. Aqui o CLI roda de
 * verdade, como o PROTOCOLO manda usar na verificação de etapa.
 */
const RAIZ = resolve(import.meta.dirname, '../../..')
const CLI = join(RAIZ, 'tools', 'validar-conhecimento.ts')

function rodar(argumentos: string[], cwd: string = RAIZ): { saida: string; codigo: number } {
  try {
    const saida = execFileSync('bun', [CLI, ...argumentos], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    return { saida, codigo: 0 }
  } catch (erro) {
    const falha = erro as { status?: number; stdout?: string; stderr?: string }
    return {
      saida: `${falha.stdout ?? ''}${falha.stderr ?? ''}`,
      codigo: falha.status ?? -1,
    }
  }
}

describe('o CLI sai com exit code, que é o contrato da etapa', () => {
  it('sai diferente de zero quando a fixture quebra uma regra, citando o requisito', () => {
    const { saida, codigo } = rodar([
      join('conhecimento', 'fixtures-invalidas', 'eventos', 'sem-revisar-em.yaml'),
    ])
    expect(codigo).toBe(1)
    expect(saida).toContain('RF-110')
    expect(saida).toContain('arquivos verificados: 1')
  })

  it('checa nota contra playbook mesmo no modo arquivo, sem falso verde', () => {
    const { saida, codigo } = rodar([
      join('conhecimento', 'fixtures-invalidas', 'notas', 'amplia-modelos.yaml'),
    ])
    expect(codigo).toBe(1)
    expect(saida).toContain('RF-109')
    expect(saida).toContain('não habilita')
  })

  it('recusa, no modo arquivo, a nota que aponta para playbook inexistente sem restringir modelos (D-153)', () => {
    const { saida, codigo } = rodar([
      join('conhecimento', 'fixtures-invalidas', 'notas', 'playbook-inexistente.yaml'),
    ])
    expect(codigo).toBe(1)
    expect(saida).toContain('RF-109: nota aponta para playbook playbook-que-nao-existe, que não existe')
    expect(saida).toContain('problemas encontrados: 1')
  })

  it('checa mecanismo contra os playbooks da lista no modo arquivo, sem falso verde', () => {
    const { saida, codigo } = rodar([
      join('conhecimento', 'fixtures-invalidas', 'mecanismos', 'playbook-inexistente.yaml'),
    ])
    expect(codigo).toBe(1)
    expect(saida).toContain('RF-125')
    expect(saida).toContain('playbook-que-nao-existe')
  })

  it('checa heurística contra os playbooks que ela declara no modo arquivo, sem falso verde', () => {
    const pasta = join('conhecimento', 'fixtures-invalidas', 'heuristicas')
    const inexistente = rodar([join(pasta, 'playbook-inexistente.yaml')])
    expect(inexistente.codigo).toBe(1)
    expect(inexistente.saida).toContain('RF-106, D-131')
    expect(inexistente.saida).toContain('playbook-que-nao-existe')
    // passaria na checagem fraca, contra a união de todos os playbooks
    const deOutro = rodar([join(pasta, 'campo-relacionado-de-outro-playbook.yaml')])
    expect(deOutro.codigo).toBe(1)
    expect(deOutro.saida).toContain('RF-107, D-131')
    expect(deOutro.saida).toContain('indice_capital_principal_projetado')
  })

  it('checa o conceito do playbook contra os itens de escopo geral no modo arquivo, sem falso verde', () => {
    const pasta = join('conhecimento', 'fixtures-invalidas', 'playbooks')
    const semItem = rodar([join(pasta, 'conceito-sem-item.yaml')])
    expect(semItem.codigo).toBe(1)
    expect(semItem.saida).toContain('RF-102, D-139')
    expect(semItem.saida).toContain('conceito_que_nenhum_item_aponta')
    expect(semItem.saida).toContain('problemas encontrados: 1')
    // o playbook real declara só conceito que item de escopo geral aponta
    const real = rodar([join('conhecimento', 'playbooks', 'bancos-b3.yaml')])
    expect(real.codigo).toBe(0)
    expect(real.saida).toContain('nenhum problema encontrado')
  })

  it('recusa, no modo arquivo, o mapa com dois campos para o mesmo papel (D-141)', () => {
    const repetido = rodar([join('conhecimento', 'fixtures-invalidas', 'playbooks', 'mapa-papel-repetido.yaml')])
    expect(repetido.codigo).toBe(1)
    expect(repetido.saida).toContain('Map keys must be unique')
    expect(repetido.saida).toContain('problemas encontrados: 1')
  })

  it('recusa arquivo cuja pasta não diz o tipo do item', () => {
    const { saida, codigo } = rodar([join('package.json')])
    expect(codigo).toBe(1)
    expect(saida).toContain('RF-101')
  })
})

/**
 * Uma `conhecimento/` descartável, fora do repositório, com o `bancos-b3` real e os
 * mecanismos que apontam os conceitos dele. O CLI lê a pasta a partir de onde roda,
 * e é assim que um arquivo que não carrega entra sem tocar em `conhecimento/`.
 */
function pastaDescartavel(): string {
  const raiz = mkdtempSync(join(tmpdir(), 'cli-d153-'))
  for (const tipo of ['playbooks', 'mecanismos', 'heuristicas', 'notas']) {
    mkdirSync(join(raiz, 'conhecimento', tipo), { recursive: true })
  }
  copyFileSync(
    join(RAIZ, 'conhecimento', 'playbooks', 'bancos-b3.yaml'),
    join(raiz, 'conhecimento', 'playbooks', 'bancos-b3.yaml'),
  )
  for (const id of ['M-003', 'M-006', 'M-008', 'M-020']) {
    copyFileSync(
      join(RAIZ, 'conhecimento', 'mecanismos', `${id}.yaml`),
      join(raiz, 'conhecimento', 'mecanismos', `${id}.yaml`),
    )
  }
  return raiz
}

/** Nota válida em tudo, que aponta para o playbook `quebrado`. Texto sintético, da fixture. */
function notaQueApontaParaQuebrado(raiz: string, id: string): string {
  const fixture = readFileSync(
    join(RAIZ, 'conhecimento', 'fixtures-invalidas', 'notas', 'playbook-inexistente.yaml'),
    'utf8',
  )
  const relativo = join('conhecimento', 'notas', `${id}.yaml`)
  writeFileSync(
    join(raiz, relativo),
    fixture
      .replace('id: NA-902', `id: ${id}`)
      .replace('playbook: playbook-que-nao-existe', 'playbook: quebrado'),
  )
  return relativo
}

const vezes = (texto: string, trecho: string) => texto.split(trecho).length - 1

describe('segundo acréscimo à D-153, item 2: no modo arquivo, o que não carrega é reportado', () => {
  it('a pasta descartável passa inteira antes de qualquer arquivo quebrado, para o único problema ser o do caso', () => {
    const raiz = pastaDescartavel()
    const { saida, codigo } = rodar([join('conhecimento', 'playbooks', 'bancos-b3.yaml')], raiz)
    expect(saida).toContain('nenhum problema encontrado')
    expect(codigo).toBe(0)
  })

  it('playbook de YAML malformado é reportado com o caminho, e a nota que aponta para ele não ouve "não existe"', () => {
    const raiz = pastaDescartavel()
    const quebrado = join(raiz, 'conhecimento', 'playbooks', 'quebrado.yaml')
    writeFileSync(quebrado, 'id: [\n')
    const { saida, codigo } = rodar([notaQueApontaParaQuebrado(raiz, 'NA-950')], raiz)
    expect(codigo).toBe(1)
    expect(saida).toContain('problemas encontrados: 2')
    expect(saida).toContain(`  ${quebrado}\n    campo: (yaml)\n    RF-101: YAML malformado, `)
    expect(saida).toContain(
      'RF-109: nota aponta para playbook quebrado, que não está entre os playbooks lidos. ' +
        'Há playbook que não pôde ser lido ou que não tem id legível',
    )
    expect(saida).not.toContain('que não existe')
  })

  it('playbook que não pôde ser aberto é reportado com o caminho, como arquivo', () => {
    const raiz = pastaDescartavel()
    // uma pasta com nome de YAML: a leitura falha antes de haver o que interpretar
    const quebrado = join(raiz, 'conhecimento', 'playbooks', 'quebrado.yaml')
    mkdirSync(quebrado)
    const { saida, codigo } = rodar([notaQueApontaParaQuebrado(raiz, 'NA-950')], raiz)
    expect(codigo).toBe(1)
    expect(saida).toContain('problemas encontrados: 2')
    expect(saida).toContain(`  ${quebrado}\n    campo: (arquivo)\n    RF-101: arquivo não pôde ser lido: `)
    expect(saida).toContain('que não está entre os playbooks lidos')
  })

  it('com dois alvos, o arquivo que não carrega é reportado uma vez', () => {
    const raiz = pastaDescartavel()
    const quebrado = join(raiz, 'conhecimento', 'playbooks', 'quebrado.yaml')
    writeFileSync(quebrado, 'id: [\n')
    const { saida, codigo } = rodar(
      [notaQueApontaParaQuebrado(raiz, 'NA-950'), notaQueApontaParaQuebrado(raiz, 'NA-951')],
      raiz,
    )
    expect(codigo).toBe(1)
    expect(saida).toContain('arquivos verificados: 2')
    expect(saida).toContain('problemas encontrados: 3')
    expect(vezes(saida, `  ${quebrado}\n`)).toBe(1)
    expect(vezes(saida, 'que não está entre os playbooks lidos')).toBe(2)
  })

  it('o playbook que não carrega e é também um dos alvos é reportado uma vez, em qualquer ordem dos alvos', () => {
    const raiz = pastaDescartavel()
    const quebrado = join(raiz, 'conhecimento', 'playbooks', 'quebrado.yaml')
    writeFileSync(quebrado, 'id: [\n')
    const nota = notaQueApontaParaQuebrado(raiz, 'NA-950')
    const playbook = join('conhecimento', 'playbooks', 'quebrado.yaml')
    for (const alvos of [
      [playbook, nota],
      [nota, playbook],
    ]) {
      const { saida, codigo } = rodar(alvos, raiz)
      expect(codigo, alvos.join(' ')).toBe(1)
      expect(saida, alvos.join(' ')).toContain('arquivos verificados: 2')
      expect(saida, alvos.join(' ')).toContain('problemas encontrados: 2')
      expect(vezes(saida, `  ${quebrado}\n`), alvos.join(' ')).toBe(1)
      expect(vezes(saida, 'que não está entre os playbooks lidos'), alvos.join(' ')).toBe(1)
    }
  })

  it('mecanismo e heurística que não carregam são reportados quando o alvo é playbook', () => {
    const raiz = pastaDescartavel()
    const mecanismo = join(raiz, 'conhecimento', 'mecanismos', 'M-950.yaml')
    const heuristica = join(raiz, 'conhecimento', 'heuristicas', 'H-950.yaml')
    writeFileSync(mecanismo, 'id: [\n')
    writeFileSync(heuristica, 'id: [\n')
    const { saida, codigo } = rodar([join('conhecimento', 'playbooks', 'bancos-b3.yaml')], raiz)
    expect(codigo).toBe(1)
    expect(saida).toContain('problemas encontrados: 2')
    expect(saida).toContain(`  ${mecanismo}\n    campo: (yaml)\n    RF-101: YAML malformado, `)
    expect(saida).toContain(`  ${heuristica}\n    campo: (yaml)\n    RF-101: YAML malformado, `)
  })
})
