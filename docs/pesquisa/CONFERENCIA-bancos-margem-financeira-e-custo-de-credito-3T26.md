> # Ressalva de leitura, obrigatória antes de usar qualquer coisa daqui
>
> **O que este arquivo é.** Registro de conferência de onde Banco do Brasil, Bradesco e Itaú
> publicam a margem financeira e o custo de crédito, lado a lado, no relatório trimestral de
> resultados do 3T26 (data-base 30/09/2026), feita em 08/12/2026 a pedido do curador. Serve para o
> `aplica_em` e o `onde_olhar` da heurística H-003, que a D-131 só deixa sair de documento conferido.
>
> **Alcance: três companhias, um trimestre, um tipo de documento.** É indício para o setor, e não
> prova setorial. Só o relatório trimestral de cada banco foi conferido para este registro. As
> apresentações de resultados não foram conferidas para estas duas linhas, e por isso a H-003 não
> as cita.
>
> **Como foi lido.** Por extração de texto dos PDFs (`pdftotext -layout`, página a página), e não
> por leitura da imagem renderizada. O glossário do BB-AD, que tem duas colunas, foi lido também
> sem `-layout`. Gráfico não foi lido como número.
>
> **Sem conferência independente.** Diferente do registro da carteira e do custo de crédito, este
> não passou por outra IA às cegas.
>
> **Este arquivo não é fonte de verdade nem conhecimento.** Nada daqui entra em `conhecimento/`
> por cópia. O texto da heurística é do curador.

# Conferência documental: margem financeira e custo de crédito, 3T26

## Documentos abertos

Os mesmos arquivos de `CONFERENCIA-bancos-carteira-e-custo-de-credito-3T26.md`, com o mesmo
sha256. Página "PDF" é a posição no arquivo; página "impressa" é o número no rodapé ou no topo,
quando difere.

| Id | Documento | sha256 (início) |
|---|---|---|
| BB-AD | Análise do Desempenho 3T26, Banco do Brasil | `068178f8b411282b` |
| BD-RA | Relatório de Análise Econômica e Financeira 3T26, Bradesco | `bc388fd2e7c0d354` |
| IT-AG | Análise Gerencial da Operação 3T26, Itaú | `e823b64e03edcc11` |

**Limite de origem.** O mesmo do registro anterior: os PDFs vieram do investidor10, que repassa os
arquivos entregues à CVM, e não foram conferidos contra o site de RI nem contra o sistema da CVM.

---

## 1. Onde está cada dado

| Dado | Banco do Brasil | Bradesco | Itaú |
|---|---|---|---|
| Tabela | BB-AD, PDF 17 (impressa 15), Tabela 3, "Demonstração do Resultado com Realocações"; BB-AD, PDF 13 (impressa 11), Tabela 1, bloco "Resultado Gerencial", com as duas primeiras linhas | BD-RA, PDF 7, "Demonstração do Resultado Recorrente" | IT-AG, PDF 5 (impressa 7), Sumário Executivo, "Demonstração de Resultado do 3º trimestre de 2026"; IT-AG, PDF 3 (impressa 5), com a linha da margem |
| Linha da margem | "Margem Financeira Bruta" | "Margem Financeira", aberta em "Margem com Clientes" e "Margem com Mercado" | "Margem Financeira Gerencial", aberta em "Margem Financeira com Clientes" e "Margem Financeira com o Mercado" |
| Linha do custo de crédito | "Custo do Crédito", aberta em recuperação de crédito, despesa de perda esperada e descontos concedidos | "Despesa de PDD Expandida" | "Custo do Crédito", aberta em despesa de perda esperada, descontos concedidos e recuperação de créditos baixados como prejuízo |
| Linha do que sobra | "Margem Financeira Líquida", logo abaixo do custo do crédito | "Margem Financeira Líquida", logo abaixo da despesa de PDD expandida, e "Margem com Clientes Líquida" | Não há linha para a margem total nas páginas conferidas. IT-AG, PDF 10 (impressa 12), seção "Margem Financeira Gerencial", quadro "Taxas Médias anualizadas da Margem Financeira com Clientes", linha "Margem Financeira com Clientes ajustada ao Risco" |
| Definição | BB-AD, PDF 120 (impressa 118), glossário, verbete "Margem Financeira Bruta"; BB-AD, PDF 31 (impressa 29), nota (2) da Tabela 25 | BD-RA, PDF 8, seção "Margem Financeira", nota (1) da margem com clientes | IT-AG, PDF 29 (impressa 31), glossário, verbetes "Margem Financeira Gerencial", "Margem Financeira com Clientes" e "Margem Financeira com o Mercado" |

O que os trechos dizem, copiados do documento:

- BB-AD, PDF 120, glossário: "Margem Financeira Bruta: é calculada pela diferença entre as receitas
  e despesas de intermediação financeira considerando as realocações. Representa o resultado das
  operações de intermediação financeira, antes da provisão para risco de crédito."
- BB-AD, PDF 31 (impressa 29), nota (2) da Tabela 25, "Spread Global e Spread Ajustado pelo Risco": "Margem
  Financeira Líquida (MFB menos Custo do Crédito) dividida pelo Saldo Médio dos Ativos Rentáveis,
  anualizado."
- IT-AG, PDF 29, glossário: "Margem Financeira Gerencial. É a soma da Margem Financeira com Clientes
  e da Margem Financeira com o Mercado."

## 2. O que muda de um banco para outro

1. **O nome da margem.** "Margem Financeira Bruta" no BB, "Margem Financeira" no Bradesco e "Margem
   Financeira Gerencial" no Itaú. No glossário do BB-AD, "Margem Financeira Gerencial" é outro
   verbete, a soma da margem com clientes e da margem com mercado.
2. **O nome do custo.** "Custo do Crédito" no BB e no Itaú, "Despesa de PDD Expandida" no Bradesco,
   como já registrado na conferência da carteira e do custo de crédito.
3. **A linha do que sobra.** BB e Bradesco trazem "Margem Financeira Líquida" na própria
   demonstração. O Itaú, nas páginas conferidas, só traz a margem com clientes ajustada ao risco,
   em outra seção, sem a margem com o mercado.
4. **O percentual.** Nas páginas conferidas, nenhum dos três traz pronta a parte da margem que o
   custo de crédito consome. Ela sai da divisão das duas linhas.
5. **A base da demonstração.** As três são gerenciais, cada uma com o seu ajuste: "com Realocações"
   no BB, "Recorrente" no Bradesco e "Gerencial" no Itaú.

## 3. Notas

- A linha do que sobra fecha com as outras duas, em R$ milhões, no 3T26: no BB-AD, 25.982 − 21.234 =
  4.748, igual ao impresso; no BD-RA, 21.372 − 10.642 = 10.730, igual ao impresso; no IT-AG, 33.286
  − 10.415 = 22.871, contra 22.870 impresso, que é arredondamento.
- Conta feita aqui, que não está nos documentos: custo de crédito dividido pela margem da mesma
  tabela. BB-AD: 21.234 / 25.982 = 81,7% no 3T26, e 17.928 / 26.365 = 68,0% no 3T25. BD-RA: 10.642 /
  21.372 = 49,8% no 3T26, e 8.560 / 18.710 = 45,8% no 3T25. IT-AG: 10.415 / 34.611 = 30,1% no 3T26, e
  9.447 / 32.118 = 29,4% no 3T25. Como o nome e a composição das duas linhas mudam de banco para
  banco (seção 2), os percentuais de bancos diferentes não medem a mesma coisa.
- A capa do IT-AG diz "1o trimestre de 2026", e o conteúdo é do 3T26, como já registrado em
  `CONFERENCIA-itau-3T26.md`.
