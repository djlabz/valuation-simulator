import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ErroDeLeituraDePremissas, bloqueantesAbertas, lerBloqueantes } from './bloqueantes'

const RAIZ = resolve(import.meta.dirname, '..', '..')
const ARQUIVO_DDM = 'docs/premissas-de-interpretacao-ddm.md'

describe('D-123, as BLOQUEANTES abertas lidas do arquivo de premissas da ddm', () => {
  const texto = readFileSync(join(RAIZ, ARQUIVO_DDM), 'utf8')

  it('batem com a linha de resumo do próprio arquivo, para as duas não divergirem', () => {
    // "BLOQUEANTES abertas: A1, A3, A4 e A5." é escrita à mão; quem atualizar uma
    // premissa e esquecer o resumo, ou o contrário, quebra este teste
    const resumo = /^BLOQUEANTES abertas: (.+)\.$/m.exec(texto)
    expect(resumo).not.toBeNull()
    const doResumo = (resumo?.[1] as string).split(/, | e /)
    expect(bloqueantesAbertas(texto, ARQUIVO_DDM).map((p) => p.id)).toEqual(doResumo)
  })

  it('copia o parágrafo inteiro do estado, sem cortar no fim da linha', () => {
    const a3 = bloqueantesAbertas(texto, ARQUIVO_DDM).find((p) => p.id === 'A3')
    expect(a3?.estado).toBe(
      'ABERTA. A norma e os documentos foram abertos (D-129), e a pergunta sobre a conta da ' +
        'engine continua sem resposta. Mesma questão da N11 do arquivo da fcff (consolidação, ' +
        'contradição 7), que fala em RWA médio do período.',
    )
  })

  it('não lê premissa de fora da seção BLOQUEANTE', () => {
    const ids = lerBloqueantes(texto, ARQUIVO_DDM).map((p) => p.id)
    expect(ids).not.toContain('A2')
    expect(ids).not.toContain('C1')
  })
})

const SECAO = (corpo: string) => `# Premissas\n\n## BLOQUEANTE\n\n${corpo}\n\n## ROBUSTEZ\n\n### R1. Outra\n\n**Estado:** ABERTA.\n`

describe('D-123, o critério de aberta', () => {
  it('CONFERIDA, com ou sem negrito, sai da lista; o resto entra', () => {
    const texto = SECAO(
      [
        '### B1. Uma',
        '**Estado:** CONFERIDA no documento.',
        '',
        '### B2. Duas',
        '**Estado:** **CONFERIDA** para a escala.',
        '',
        '### B3. Três',
        '**Estado:** CITADA E NÃO ABERTA.',
        '',
        '### B4. Quatro',
        '**Estado:** CONVENÇÃO.',
      ].join('\n'),
    )
    expect(bloqueantesAbertas(texto, 'x.md').map((p) => p.id)).toEqual(['B3', 'B4'])
  })

  it('"NÃO CONFERIDA" conta como aberta, porque não começa com CONFERIDA', () => {
    const texto = SECAO('### B1. Uma\n**Estado:** NÃO CONFERIDA.')
    expect(bloqueantesAbertas(texto, 'x.md').map((p) => p.id)).toEqual(['B1'])
  })
})

describe('D-123, falha fechada', () => {
  it('seção BLOQUEANTE ausente lança', () => {
    expect(() => bloqueantesAbertas('# Premissas\n\n## ROBUSTEZ\n', 'x.md')).toThrow(
      ErroDeLeituraDePremissas,
    )
  })

  it('seção sem nenhuma premissa lança', () => {
    expect(() => bloqueantesAbertas(SECAO('texto solto, sem item'), 'x.md')).toThrow(/sem nenhuma premissa/)
  })

  it('premissa sem linha de estado lança, e não some da lista', () => {
    const texto = SECAO('### B1. Uma\n**Estado:** ABERTA.\n\n### B2. Sem estado\n\ntexto')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/B2 sem linha \*\*Estado:\*\*/)
  })

  it('título fora do formato lança, em vez de pular a premissa', () => {
    const texto = SECAO('### B1 sem ponto\n**Estado:** ABERTA.')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/fora do formato/)
  })

  it('título indentado aborta, e não some da lista (revisão da PR #19)', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:** CONFERIDA.\n\n ### A2. Segunda\n\n**Estado:** ABERTA.')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/fora do formato/)
  })

  it('estado antes de qualquer título de premissa aborta, e a premissa não some da lista (D-139)', () => {
    // título em negrito no lugar de ###: com a linha de estado pulada, a A0 sumia
    // e a leitura devolvia lista vazia, que diz que nada está aberto
    const texto =
      '# P\n\n## BLOQUEANTE\n\n**A0. Premissa com título em negrito, e não em ###**\n\n**Estado:** ABERTA.\n\n### A1. Outra\n\n**Estado:** CONFERIDA.\n\n## ROBUSTEZ\n'
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(
      new ErroDeLeituraDePremissas(
        'x.md',
        'linha **Estado:** antes de qualquer título de premissa: "**Estado:** ABERTA."',
      ),
    )
  })

  it('título indentado de outro nível também aborta', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:** ABERTA.\n\n   #### A2. Segunda')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/fora do formato/)
  })

  it('título de nível quatro em coluna zero aborta', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:** ABERTA.\n\n#### A2. Segunda')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/fora do formato/)
  })

  it('segundo Estado no mesmo item aborta, separado por linha vazia', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:** CONFERIDA.\n\n**Estado:** ABERTA.')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/A1 com mais de uma linha \*\*Estado:\*\*/)
  })

  it('segundo Estado colado no parágrafo do primeiro também aborta', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:** CONFERIDA.\n**Estado:** ABERTA.')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/mais de uma linha/)
  })

  it('estado vazio depois do trim aborta', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:**   ')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/A1 com \*\*Estado:\*\* vazio/)
  })

  it('segundo Estado vazio, separado por linha vazia, aborta e não é ignorado (revisão da PR #20)', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:** ABERTA.\n\n**Estado:**')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/A1 com mais de uma linha \*\*Estado:\*\*/)
  })

  it('segundo Estado vazio colado no parágrafo aborta, e não é anexado ao primeiro (revisão da PR #20)', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:** ABERTA.\n**Estado:**')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/A1 com mais de uma linha \*\*Estado:\*\*/)
  })

  it('Estado único sem nada depois do marcador aborta como vazio (revisão da PR #20)', () => {
    const texto = SECAO('### A1. Primeira\n\n**Estado:**')
    expect(() => bloqueantesAbertas(texto, 'x.md')).toThrow(/A1 com \*\*Estado:\*\* vazio/)
  })
})

describe('D-123, o que a leitura aceita do markdown escrito à mão', () => {
  // Classificação de sobreviventes do Stryker em tools/calcular/ (D-139). O teste do
  // parágrafo inteiro usava a A3 do arquivo real, que passou a caber numa linha só, e a
  // continuação do parágrafo ficou sem exercício
  it('estado em mais de uma linha vira um parágrafo só, e para na linha em branco, mesmo com espaço', () => {
    const texto = SECAO(
      [
        '### A1. Primeira',
        '**Estado:** ABERTA. A norma foi lida,',
        '  e a pergunta continua sem resposta.  ',
        '   ',
        '**Onde está materializada:** fora do estado.',
        '',
        '### A2. Segunda',
        '**Estado:** CONFERIDA.',
      ].join('\n'),
    )
    expect(lerBloqueantes(texto, 'x.md')).toEqual([
      { id: 'A1', titulo: 'Primeira', estado: 'ABERTA. A norma foi lida, e a pergunta continua sem resposta.' },
      { id: 'A2', titulo: 'Segunda', estado: 'CONFERIDA.' },
    ])
  })

  it('seção BLOQUEANTE no fim do arquivo é lida até a última linha', () => {
    // com uma premissa aberta na seção de antes, que não pode entrar na lista
    const texto =
      '# Premissas\n\n## ROBUSTEZ\n\n### R1. Outra\n**Estado:** ABERTA.\n\n## BLOQUEANTE\n\n### A1. Única\n**Estado:** ABERTA.\n'
    expect(bloqueantesAbertas(texto, 'x.md').map((p) => p.id)).toEqual(['A1'])
  })

  it('título da seção com espaço no fim é achado', () => {
    const texto = '# Premissas\n\n## BLOQUEANTE  \n\n### A1. Única\n**Estado:** ABERTA.\n'
    expect(bloqueantesAbertas(texto, 'x.md').map((p) => p.id)).toEqual(['A1'])
  })

  it('id com duas letras ou com dois dígitos é lido, e não aborta como título fora do formato', () => {
    const texto = SECAO('### A10. Décima\n**Estado:** ABERTA.\n\n### AB2. Outra\n**Estado:** ABERTA.')
    expect(bloqueantesAbertas(texto, 'x.md').map((p) => p.id)).toEqual(['A10', 'AB2'])
  })
})
