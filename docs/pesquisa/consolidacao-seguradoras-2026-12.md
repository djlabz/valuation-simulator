> # Ressalva de leitura, obrigatória antes de usar qualquer coisa daqui
>
> **O que este arquivo é.** Consolidação, feita em 08/12/2026 pelo chat de arquitetura a pedido do
> curador, de três leituras sobre como se avalia seguradora no Brasil e sobre a regra de capital da
> Susep. Serve de insumo para a decisão que abre o setor de seguradoras. Não é a decisão.
>
> **Aprovação.** O curador aprovou este texto em 08/12/2026 como registro de pesquisa. As duas
> leituras de fora estão versionadas ao lado, como chegaram, com ressalva no topo (D-080):
> `pesquisa-seguradoras-claude-code-2026-12-06.md` (P1) e
> `conferencia-externa-capital-solvencia-seguradoras-2026-12-08.md` (P2). A leitura P3 está
> registrada só aqui.
>
> **O que foi e o que não foi aberto.** A regra de capital foi lida no texto oficial da Susep por
> dois leitores. Os documentos das companhias, a literatura e as fórmulas dos anexos foram lidos
> por um leitor só. A classificação de cada item diz qual é o caso.
>
> **Este arquivo não é fonte de verdade nem conhecimento.** A fonte de verdade do projeto é
> `docs/REQUISITOS-valuation-simulator.md`. Nada daqui entra em `conhecimento/` por cópia (RNF-013,
> D-112). Regra dura só nasce de norma lida, e playbook só nasce com decisão registrada.

# Consolidação: avaliação de seguradoras e regra de capital da Susep

## As três leituras

| Id | Quem leu | Quando | O que perguntou | O que abriu |
|---|---|---|---|---|
| P1 | Sessão do Claude Code | 06/12/2026 | As oito perguntas amplas do prompt neutro de pesquisa | Resolução CNSP 432 numa cópia da LegisWeb; demonstrações de 2025 da BB Seguridade; relatório do 4T25 da Porto; Damodaran, cap. 21; voto da Consulta Pública 14/2026. O resto veio de busca e está marcado por ela como não verificado |
| P2 | ChatGPT, modo Work, às cegas | 08/12/2026 | Dez perguntas abertas sobre a norma, sem citar artigo nem o nome da resolução | A biblioteca oficial da Susep: compilação da 432 de 15/07/2026, os seis atos que a alteram, as Resoluções 388, 444, 453, 467 e 492, as Circulares 648 e 650, e as minutas das consultas de 2026 |
| P3 | Chat de arquitetura | 08/12/2026 | Conferir os pontos da P1 e depois os da P2 | Duas cópias privadas da 432 (LegisWeb e Normas Brasil); dois documentos da Susep no gov.br (orientação de cálculo do CMR, de março de 2022, e apresentação sobre o PLA); depois, pelos links da P2, a compilação oficial da 432, a Resolução 444, a Circular 650 e a Resolução 388. Nesses textos oficiais leu: na 432, o art. 2º (I e V a VIII), o art. 56 (caput, inciso I, alíneas a a g, inciso II e inciso III), os arts. 58 a 61 e o art. 75; na 444, o art. 5º; na Circular 650, os arts. 3º, 4º e 10; na 388, o art. 2º, IV |

A P2 não viu a P1 nem a P3. A P3 comparou por script os trechos entre aspas da P2 com os quatro
textos oficiais que abriu: de 260 trechos distintos, 171 bateram palavra por palavra. Dos outros
89, 31 batem no começo ou no fim, e 58 são de atos que a P3 não abriu ou não são citação.

A P3 leu os arts. 2º, 56 e 59 da 432 no texto oficial depois do apontamento do CodeRabbit na PR
#30, que mostrou que a classificação CONFERIDO dessas linhas ia além do que ela tinha lido lá.

## Como ler a classificação

- **CONFERIDO.** Lido no texto oficial por dois leitores, com o mesmo resultado.
- **LIDO POR UM.** Um leitor abriu a fonte. Ninguém repetiu a leitura.
- **CITADO E NÃO ABERTO.** A fonte é citada, e nenhum dos três a abriu.
- **INFERÊNCIA.** Conclusão de leitor, que não está escrita na fonte.

---

## 1. A regra de capital

| Item | O que as leituras dizem | Classificação |
|---|---|---|
| Norma vigente | Resolução CNSP 432, de 12/11/2021, com seis atos alteradores: 448/2022, 453/2022, 479/2024, 481/2025, 487/2025 e 492/2026 | CONFERIDO para a norma. LIDO POR UM (P2) para a lista de seis. A P1 listou quatro e a P3 cinco |
| Mudança pendente | Nenhuma alteração da 432 publicada depois da 492. As consultas públicas 6, 15 e 16 de 2026 encerraram o prazo e não viraram norma até 08/12/2026 | LIDO POR UM (P2) |
| Piso de capital | CMR é o maior entre o capital base e o capital de risco (art. 2º, VIII) | CONFERIDO |
| Exigência | PLA igual ou superior ao CMR, todo mês, no fechamento do balancete, e cobertura das provisões técnicas a qualquer tempo (art. 58) | CONFERIDO |
| De onde sai o PLA | Parte do patrimônio líquido contábil e sofre ajustes contábeis, ajustes econômicos e limites de qualidade (art. 56). Entre as deduções: participações societárias permanentes, despesas antecipadas, créditos tributários de prejuízo fiscal e intangíveis | CONFERIDO |
| Qualidade do capital | No mínimo 50% do CMR coberto por PLA de nível 1; no máximo 15% por nível 3; no máximo 50% por nível 2 mais nível 3 (art. 56, III) | CONFERIDO |
| Falta de capital | Até 50% de insuficiência, plano de regularização, que só é exigido se a insuficiência durar três meses seguidos ou for apurada em junho ou dezembro (art. 59, § 1º); acima de 50% e até 70%, direção fiscal; acima de 70%, liquidação extrajudicial (arts. 59 a 61) | CONFERIDO |
| Trava de dividendo | Com PLA abaixo do CMR ou cobertura insuficiente, "inclusive na hipótese de serem acarretadas por estes desembolsos", fica vedado remunerar o capital próprio, inclusive por JCP (art. 75) | CONFERIDO |
| Quando a trava vale | Não depende de plano aprovado nem de três meses de insuficiência | INFERÊNCIA (P2), coerente com o texto lido |
| Medida preventiva | A Susep pode, por decisão fundamentada, exigir "valores adicionais ao CMR" e limitar ou suspender a remuneração do capital próprio (Resolução CNSP 444/2022, art. 5º) | CONFERIDO (P2 e P3) |
| Liquidez | Não há na 432 exigência geral de liquidez sobre o capital de risco. Na compilação oficial a palavra aparece uma vez, no art. 83, I, como princípio de gestão dos investimentos. A regra era de norma revogada | CONFERIDO como ausência no texto lido |
| Fórmula de dividendo | A norma não traz percentual de lucro a reter, nem autoriza distribuir todo o excesso de PLA sobre o CMR | LIDO POR UM (P2), como "não encontrado" |
| Capital de risco | Quatro parcelas: subscrição, crédito, mercado e operacional. As três primeiras se agregam com correlação, e a operacional soma por fora (Anexo XXVI) | LIDO POR UM (P2) |
| Do que o capital de risco depende | Em danos, de prêmios e sinistros retidos dos últimos 12 meses, por classe de negócio. Em vida e previdência, de provisões, capitais segurados e rendas | LIDO POR UM (P2). A orientação da Susep de 2022, lida pela P3, diz o mesmo para danos |
| Compilação oficial | O texto "compilado" da Susep tem três trechos que não refletem a alteração. Para citar dispositivo, vale o ato alterador | LIDO POR UM (P2) |

## 2. Holding e grupo

| Item | O que as leituras dizem | Classificação |
|---|---|---|
| A quem a exigência se aplica | Às supervisionadas: seguradoras, entidades abertas de previdência, sociedades de capitalização e resseguradores locais (art. 2º, I, e art. 58) | CONFERIDO |
| Holding não supervisionada | Não tem CMR próprio só por controlar seguradoras. Quem tem são as supervisionadas | INFERÊNCIA (P1, P2 e P3), a partir dos dois artigos acima |
| Grupo prudencial | Conjunto de supervisionadas sob o mesmo controle (Resolução CNSP 388/2020, art. 2º, IV) | CONFERIDO (P2 e P3) |
| Relatório do grupo | A líder elabora o Relatório Consolidado Prudencial, com PLA consolidado e capital de risco consolidado. Entidade não supervisionada entra por equivalência patrimonial (Circular Susep 650/2021, arts. 3º, 4º e 10) | CONFERIDO (P2 e P3) |

## 3. As duas companhias

Tudo nesta seção é LIDO POR UM (P1), em documento da companhia. O texto da P1 chegou ao chat sem os links das fontes, e
os números abaixo precisam de conferência própria antes de sustentar qualquer coisa.

**BB Seguridade (demonstrações de 2025).**
- O lucro da holding vem do resultado de equivalência patrimonial.
- Consolida só a BB Seguros e a BB Corretora, as duas com 100%.
- As investidas (Brasilseg, Brasilprev, Brasildental e Brasilcap) entram por equivalência e não têm ação em bolsa.
- Dividendos recebidos e equivalência patrimonial não são o mesmo número no ano.
- Há duas bases de lucro: a societária, pelo CPC 50 (IFRS 17), e a gerencial, no padrão Susep. A companhia diz que a primeira não afeta a distribuição de dividendos nem a gestão de capital das investidas.

**Porto (relatório do 4T25).**
- Reporta quatro verticais: Seguro, Saúde, Bank e Serviço.
- O capital regulatório segue quatro reguladores: Susep, Banco Central, ANS e o Banco Central do Uruguai.
- A própria companhia avisa que o capital regulatório exibido não reflete o de cada vertical.

## 4. Avaliação, indicadores e contabilidade

| Item | O que a P1 diz | Classificação |
|---|---|---|
| Modelos | Dividendos descontados ou fluxo ao acionista, e retorno em excesso. O reinvestimento é o aumento do capital regulatório que o crescimento exige (Damodaran, cap. 21) | LIDO POR UM, literatura |
| O que não se aplica | FCFF com WACC, EV/EBITDA e preço sobre receita | LIDO POR UM, literatura |
| Embedded value | Padrão para vida e previdência na literatura. Nenhuma companhia brasileira listada foi achada publicando | LIDO POR UM, com "não encontrei" |
| Sinistralidade e índice combinado | Fórmulas refeitas com os números do 4T25 da Porto. O índice combinado ampliado ficou 0,1 ponto diferente do publicado, sem explicação | LIDO POR UM |
| Onde ficam os dados | Relatório de resultados no padrão Susep; ITR e DFP no IFRS 17, onde não existe "prêmio ganho" | LIDO POR UM |
| IFRS 17 | A CVM adotou o CPC 50 em 2023. Até a DF de 2025 da BB Seguridade, a Susep não tinha adotado | LIDO POR UM para a frase da DF. CITADO E NÃO ABERTO para a Resolução CVM 42 e para os parágrafos do IFRS 17 |
| Saúde | Regulada pela ANS, com capital próprio (RN 569/2022) | CITADO E NÃO ABERTO |

## 5. Onde as leituras divergem

1. **Quantos atos alteram a 432.** A P1 listou quatro, a P3 cinco e a P2 seis. Vale a lista da P2, tirada do catálogo oficial.
2. **O que a 492/2026 mudou.** A P1 disse "dívida subordinada e cooperativas". A P2 leu o ato: a novidade é a dedução para cooperativas, e as alíneas da dívida subordinada só mudaram de pontuação.
3. **Capital base.** A P1 não achou os valores, porque a cópia que leu não trazia os anexos. A P2 leu os anexos e dá os valores.

Não há divergência de conteúdo nos artigos 2º, 56, 58 a 61 e 75.

## 6. O que isto sugere para a decisão do setor

Tudo aqui é INFERÊNCIA do chat de arquitetura. Não é decisão.

1. **As duas companhias pedem soma das partes.** A BB Seguridade é holding de participações, e a Porto tem quatro negócios sob quatro reguladores. A engine `sotp` está nos requisitos e não existe.
2. **A parte seguradora tem a mesma pergunta da A1 dos bancos.** O capital que limita o dividendo é o PLA, e não o patrimônio líquido do balanço.
3. **O art. 75 é candidato a regra dura.** O dividendo não pode deixar o PLA abaixo do CMR.
4. **Há um limite que não se modela.** A medida preventiva da Resolução 444 depende de decisão da Susep, caso a caso.
5. **A base contábil importa.** O teste de capital roda no padrão Susep, e a companhia aberta publica o societário em IFRS 17.

## 7. O que falta antes da decisão

- Conferir em documento da companhia onde a Porto e as investidas da BB Seguridade publicam o PLA e o CMR.
- Conferir os números da seção 3 nos documentos, com página.
- Decidir se a engine da parte seguradora é a `ddm` generalizada ou uma variante.
- Decidir o que fazer com as partes fora da Susep: saúde, banco e serviços.
- Registrar que o desenho de holding citado na D-105 não foi localizado.
