import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * O contrato do CLI é o exit code (RF-101). Testar a função de validação não
 * prova esse contrato, porque o exit code mora no tool. Aqui o CLI roda de
 * verdade, como o PROTOCOLO manda usar na verificação de etapa.
 */
const RAIZ = resolve(import.meta.dirname, '../../..')
const CLI = join(RAIZ, 'tools', 'validar-conhecimento.ts')

function rodar(argumentos: string[]): { saida: string; codigo: number } {
  try {
    const saida = execFileSync('bun', [CLI, ...argumentos], {
      cwd: RAIZ,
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
