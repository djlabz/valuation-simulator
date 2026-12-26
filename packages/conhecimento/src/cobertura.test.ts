import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { describe, expect, it } from 'vitest'
import { ativosQuaseIguais, eventosVigentesDoAtivo, itensDeEscopoGeral, notasDoAtivo } from './cobertura'

const CONHECIMENTO = resolve(import.meta.dirname, '../../..', 'conhecimento')
const doc = (documento: unknown) => ({ documento })

function lerPasta(pasta: string): { documento: unknown }[] {
  return readdirSync(join(CONHECIMENTO, pasta))
    .filter((n) => n.endsWith('.yaml'))
    .sort()
    .map((n) => doc(parseYaml(readFileSync(join(CONHECIMENTO, pasta, n), 'utf8'))))
}

describe('D-136, D-139, itensDeEscopoGeral', () => {
  it('traz só item de escopo geral, com o conceito e o modelo que ele declara', () => {
    const r = itensDeEscopoGeral(
      [
        doc({ id: 'M-2', escopo: 'geral', conceito_relacionado: 'taxa_de_desconto', modelo: 'ddm' }),
        doc({ id: 'M-1', escopo: 'geral' }),
        doc({ id: 'M-3', playbooks: ['setor-a'], campo_relacionado: 'outra' }),
      ],
      [doc({ id: 'H-1', escopo: 'geral', conceito_relacionado: 'taxa_de_desconto' })],
    )
    expect(r).toEqual([
      { tipo: 'heuristica', id: 'H-1', conceito: 'taxa_de_desconto', modelo: null },
      { tipo: 'mecanismo', id: 'M-1', conceito: null, modelo: null },
      { tipo: 'mecanismo', id: 'M-2', conceito: 'taxa_de_desconto', modelo: 'ddm' },
    ])
  })

  it('item com a forma quebrada, ou com lista e escopo juntos, fica de fora', () => {
    expect(
      itensDeEscopoGeral(
        [doc({ id: 'M-1', escopo: 'geral', playbooks: ['setor-a'] }), doc({ escopo: 'geral' }), doc('lixo')],
        [],
      ),
    ).toEqual([])
  })

  it('no conhecimento real são os 14 mecanismos da D-138 e o M-030 da D-144, e nenhuma heurística', () => {
    const r = itensDeEscopoGeral(lerPasta('mecanismos'), lerPasta('heuristicas'))
    expect(r.map((i) => i.id)).toEqual([
      'M-001', 'M-002', 'M-003', 'M-004', 'M-006', 'M-007', 'M-008',
      'M-009', 'M-011', 'M-012', 'M-013', 'M-014', 'M-018', 'M-020',
      'M-030',
    ])
    expect(r.every((i) => i.tipo === 'mecanismo')).toBe(true)
    expect(r.find((i) => i.id === 'M-020')).toEqual({
      tipo: 'mecanismo',
      id: 'M-020',
      conceito: 'retorno_projetado',
      modelo: 'ddm',
    })
    expect(r.find((i) => i.id === 'M-001')).toEqual({ tipo: 'mecanismo', id: 'M-001', conceito: null, modelo: null })
  })

  it('não altera o que recebe (RP-008)', () => {
    const itens = [doc({ id: 'M-1', escopo: 'geral' })]
    const antes = JSON.stringify(itens)
    itensDeEscopoGeral(itens, itens)
    expect(JSON.stringify(itens)).toBe(antes)
  })
})

describe('RF-109, D-139, notasDoAtivo', () => {
  const notas = [
    doc({ id: 'NA-3', ativo: 'XXXX3', playbook: 'setor-b' }),
    doc({ id: 'NA-2', ativo: 'XXXX3' }),
    doc({ id: 'NA-1', ativo: 'XXXX3', playbook: 'setor-a', sobreescreve: { modelos_habilitados: ['ddm'] } }),
    doc({ id: 'NA-4', ativo: 'YYYY4', playbook: 'setor-a' }),
    doc({ id: 'NA-5' }),
    doc('lixo'),
  ]

  it('liga a nota ao ativo pelo campo ativo, em comparação exata', () => {
    expect(notasDoAtivo('XXXX3', {}, notas).map((n) => n.id)).toEqual(['NA-1', 'NA-2', 'NA-3'])
    expect(notasDoAtivo('YYYY4', {}, notas).map((n) => n.id)).toEqual(['NA-4'])
    expect(notasDoAtivo('xxxx3', {}, notas)).toEqual([])
    expect(notasDoAtivo('XXXX', {}, notas)).toEqual([])
    expect(notasDoAtivo('ZZZZ3', {}, notas)).toEqual([])
  })

  it('com playbook, ficam a nota sem playbook e a do playbook pedido; a de outro sai', () => {
    expect(notasDoAtivo('XXXX3', { playbook: 'setor-a' }, notas)).toEqual([
      { id: 'NA-1', playbook: 'setor-a', modelos_habilitados: ['ddm'] },
      { id: 'NA-2', playbook: null, modelos_habilitados: null },
    ])
    expect(notasDoAtivo('XXXX3', { playbook: 'setor-c' }, notas).map((n) => n.id)).toEqual(['NA-2'])
  })

  it('no conhecimento real, BBAS3 em bancos-b3 traz a NA-001, e outro ticker não traz nada', () => {
    const reais = lerPasta('notas')
    expect(notasDoAtivo('BBAS3', { playbook: 'bancos-b3' }, reais)).toEqual([
      { id: 'NA-001', playbook: 'bancos-b3', modelos_habilitados: null },
    ])
    expect(notasDoAtivo('BBAS3', { playbook: 'commodities-b3' }, reais)).toEqual([])
    expect(notasDoAtivo('ITUB4', { playbook: 'bancos-b3' }, reais)).toEqual([])
  })

  it('não altera o que recebe (RP-008)', () => {
    const antes = JSON.stringify(notas)
    notasDoAtivo('XXXX3', { playbook: 'setor-a' }, notas)
    expect(JSON.stringify(notas)).toBe(antes)
  })
})

describe('D-139, ativosQuaseIguais', () => {
  const itens = [
    doc({ id: 'NA-1', ativo: 'XXXX3' }),
    doc({ id: 'NA-4', ativo: 'xxxx3' }),
    doc({ id: 'NA-3', ativo: 'XXXX-3' }),
    doc({ id: 'NA-2', ativo: 'XXXX 3' }),
    doc({ id: 'NA-5', ativo: 'XXXX4' }),
    doc({ id: 'NA-6', ativo: 'XXXX33' }),
    doc({ id: 'NA-7' }),
    doc('lixo'),
  ]

  it('acha o item escrito em outra caixa ou com separador, e não o que é o próprio ticker', () => {
    expect(ativosQuaseIguais('XXXX3', itens)).toEqual([
      { id: 'NA-2', ativo: 'XXXX 3' },
      { id: 'NA-3', ativo: 'XXXX-3' },
      { id: 'NA-4', ativo: 'xxxx3' },
    ])
  })

  it('outro ticker de verdade não é quase igual, nem o de outra classe de ação', () => {
    expect(ativosQuaseIguais('XXXX4', itens)).toEqual([])
    expect(ativosQuaseIguais('YYYY3', itens)).toEqual([])
  })

  it('no conhecimento real não há nota com ticker quase igual a BBAS3', () => {
    expect(ativosQuaseIguais('BBAS3', lerPasta('notas'))).toEqual([])
  })
})

describe('RF-110, RF-910, D-139, eventosVigentesDoAtivo', () => {
  const eventos = [
    doc({ id: 'EV-3', ativo: 'XXXX3', validade_ate: '2027-01-01', campo_relacionado: 'taxa_do_setor' }),
    doc({ id: 'EV-2', ativo: 'XXXX3', validade_ate: '2026-12-15' }),
    doc({ id: 'EV-1', ativo: 'XXXX3', validade_ate: '2026-12-14' }),
    doc({ id: 'EV-4', ativo: 'YYYY4', validade_ate: '2027-01-01' }),
    doc({ id: 'EV-5', ativo: 'XXXX3', validade_ate: 'sem prazo' }),
    doc({ id: 'EV-6', ativo: 'XXXX3' }),
    doc('lixo'),
  ]

  it('evento vencido não aparece, e o dia da validade ainda conta', () => {
    expect(eventosVigentesDoAtivo('XXXX3', '2026-12-15', eventos)).toEqual([
      { id: 'EV-2', campo: null, validade_ate: '2026-12-15' },
      { id: 'EV-3', campo: 'taxa_do_setor', validade_ate: '2027-01-01' },
    ])
    expect(eventosVigentesDoAtivo('XXXX3', '2026-12-16', eventos).map((e) => e.id)).toEqual(['EV-3'])
    expect(eventosVigentesDoAtivo('XXXX3', '2026-12-14', eventos).map((e) => e.id)).toEqual([
      'EV-1',
      'EV-2',
      'EV-3',
    ])
    expect(eventosVigentesDoAtivo('XXXX3', '2027-01-02', eventos)).toEqual([])
  })

  it('liga o evento ao ativo pelo campo ativo, em comparação exata', () => {
    expect(eventosVigentesDoAtivo('YYYY4', '2026-12-15', eventos).map((e) => e.id)).toEqual(['EV-4'])
    expect(eventosVigentesDoAtivo('xxxx3', '2026-12-15', eventos)).toEqual([])
    expect(eventosVigentesDoAtivo('ZZZZ3', '2026-12-15', eventos)).toEqual([])
  })

  it('data de referência fora do formato é erro de quem chama, e não lista vazia', () => {
    expect(() => eventosVigentesDoAtivo('XXXX3', '15/12/2026', eventos)).toThrow('RF-110, D-139')
    expect(() => eventosVigentesDoAtivo('XXXX3', '2026-12-15T10:00:00Z', eventos)).toThrow('AAAA-MM-DD')
  })

  it('não altera o que recebe (RP-008)', () => {
    const antes = JSON.stringify(eventos)
    eventosVigentesDoAtivo('XXXX3', '2026-12-15', eventos)
    expect(JSON.stringify(eventos)).toBe(antes)
  })
})
