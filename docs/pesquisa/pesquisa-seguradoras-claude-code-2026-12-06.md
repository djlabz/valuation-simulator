> # Ressalva de leitura, obrigatória antes de usar qualquer coisa daqui
>
> **O que este arquivo é.** Pesquisa feita por uma sessão do Claude Code em 06/12/2026, a pedido do
> curador, em resposta ao prompt neutro de oito perguntas sobre como se avalia companhia de seguros,
> previdência e capitalização listada no Brasil. É a leitura P1 de
> `consolidacao-seguradoras-2026-12.md`.
>
> **De onde veio este texto.** A sessão não salvou a resposta em arquivo. O texto abaixo é a
> resposta como o curador a colou no chat de arquitetura, copiada de lá em 08/12/2026. Nessa
> passagem as tabelas ficaram achatadas, com as colunas separadas por tabulação, e os links das
> fontes se perderam: a lista "Fontes" traz só os nomes.
>
> **O que foi conferido.** Só os artigos da Resolução CNSP 432 que a consolidação classifica como
> CONFERIDO foram lidos depois no texto oficial da Susep, por dois leitores: o art. 2º (I e V a
> VIII), o art. 56 (caput, inciso I, alíneas a a g, inciso II e inciso III), os arts. 58 a 61 e o art. 75. O
> resto do que ela diz da norma, os números das companhias, a literatura e o que a própria pesquisa
> marca como não verificado não foram conferidos por mais ninguém.
>
> **Como está.** Abaixo da linha, o texto vem como foi colado, sem edição, inclusive as linhas de
> andamento da sessão e a pergunta final dela. Versionado pela D-080.
>
> **Este arquivo não é fonte de verdade nem conhecimento.** Nada daqui entra em `conhecimento/` por
> cópia (RNF-013, D-112).

---

Lendo o texto da Resolução CNSP 432 (capital e dividendos). Continuo em seguida.

Executou 6 comandos
Lendo as demonstrações de 2025 da BB Seguridade (como a holding contabiliza as investidas e o IFRS 17). Depois vêm as normas contábeis e os indicadores.

Executou 4 comandos, pesquisou na web 7 vezes
Agora conferindo os indicadores (índice combinado, sinistralidade) no relatório de resultados da Porto do 4T25 e o fim da consulta pública de capital. Depois escrevo a resposta.

Executou 8 comandos
Avaliação de seguradoras, previdência e capitalização listadas na B3
Cada afirmação traz a sua origem, marcada assim:

[Norma]: texto normativo que eu li.
[Doc. cia]: documento publicado por companhia, lido na íntegra.
[Literatura]: livro ou artigo acadêmico.
[Prática]: prática de mercado.
[Opinião]: opinião.
[Não verificado]: lembro, mas não conferi nesta pesquisa.
Fontes que li inteiras: a Resolução CNSP 432/2021 consolidada (LegisWeb), as demonstrações de 2025 da BB Seguridade, o relatório do 4T25 da Porto, o capítulo 21 de Damodaran e o voto da Consulta Pública SUSEP 14/2026. O resto veio de busca e está marcado.

1. Modelos de avaliação
Modelo	Por que se usa	Fonte
Dividendos descontados, ou fluxo de caixa ao acionista (FCFE)	Em financeira, dívida é matéria-prima e não fonte de capital. O “capital” é só o patrimônio. O reinvestimento não é capex: é o aumento do capital regulatório que o crescimento exige. Então o caixa livre ao acionista é o lucro menos esse aumento	[Literatura] Damodaran, Investment Valuation, cap. 21: “debt is to a bank what steel is to General Motors” e a seção “Investments in Regulatory Capital”
Retorno em excesso	Valor = patrimônio contábil + valor presente de (ROE − Ke) × patrimônio	[Literatura] Damodaran, cap. 21 e slides de aula
P/VPA contra ROE, e P/L	Na financeira, o P/VPA se explica principalmente pelo ROE. O patrimônio contábil acompanha melhor o valor de mercado dos ativos do que numa empresa não financeira	[Literatura] Damodaran, cap. 21, “Price-to-Book Value Ratios”
Avaliação por ativos e embedded value (vida e previdência)	Valor das apólices em vigor, menos os sinistros esperados, menos outras dívidas. O padrão formal são os princípios EEV (CFO Forum, 2004) e MCEV (2008, revistos em 2016): EV = patrimônio ajustado + valor presente dos lucros futuros da carteira em vigor, com o valor do negócio novo à parte	[Literatura] Damodaran, cap. 21; [Prática] CFO Forum
Métodos que não se aplicam:

FCFF com WACC e EV/EBITDA não funcionam, porque não dá para separar a “dívida” da operação. Provisão técnica e float são o próprio negócio. [Literatura] Damodaran, cap. 21.
Preço sobre receita também não: Damodaran diz que essa razão “cannot be estimated or used” em financeiras.
Não encontrei nenhuma companhia brasileira listada que publique embedded value. Não sei se alguma publica.
Ligação com a regulação (inferência minha, sobre os itens 2 e 7). O caixa que pode ir ao acionista depende de o PLA ficar acima do CMR, e o PLA nasce do patrimônio no padrão contábil da SUSEP. Então o reinvestimento do modelo FCFE, no Brasil, é medido no padrão SUSEP, e não no IFRS 17.

2. Capital regulatório (CNSP e SUSEP)
Todos os artigos abaixo são da Resolução CNSP 432, de 12/11/2021, consolidada, salvo indicação. [Norma]

Capital mínimo requerido (CMR)

CMR = maior valor entre capital base e capital de risco (art. 2º, VIII).
O capital base é fixo e está nos Anexos XXIII a XXV. Os anexos não estão no texto da LegisWeb, então não sei os valores.
O capital de risco tem quatro parcelas: subscrição, crédito, operacional e mercado (art. 28).
Subscrição de seguradoras e entidades abertas de previdência (EAPCs): Anexos I a VII, com matriz de correlação no Anexo VIII (art. 31).
Subscrição de capitalização: Anexos IX a XIII (art. 35).
Crédito: art. 38. Operacional: art. 39. Mercado: art. 41.
Produto com garantia de excedente financeiro tem uma parcela de mercado adicional (art. 41, § 3º).
A fórmula que agrega as quatro parcelas está no Anexo XXVI, que não li.
Supervisionadas do segmento S4 podem usar modelo simplificado (arts. 29 e 30).
Patrimônio líquido ajustado (PLA)

É o patrimônio contábil ajustado por adições, exclusões e limites (art. 2º, V). Os ajustes estão no art. 56 e são de três tipos.
Ajustes contábeis (art. 56, I):
deduz intangível e crédito tributário de prejuízo fiscal;
deduz o crédito tributário de diferença temporária acima de 15% do CMR;
deduz imóveis urbanos acima de 14% do ativo total ajustado;
soma dívida subordinada até 15% do CMR. Essa regra tem redação dada pela Res. CNSP 492, de 04/05/2026, e a dívida precisa ter mais de 1 ano a vencer (§ 11).
Ajustes econômicos (art. 56, II): diferença entre valor justo e valor contábil dos títulos mantidos até o vencimento, e superávits do teste de adequação de passivos (TAP), cada um limitado ao efeito no CMR.
Qualidade da cobertura (art. 56, III): no mínimo 50% do CMR coberto por PLA de nível 1, no máximo 15% por nível 3, e no máximo 50% por nível 2 mais nível 3.
Os ajustes contábeis são mensais. Os econômicos são semestrais, ou trimestrais para quem está em plano de regularização (art. 56, § 5º).
Outras exigências

PLA ≥ CMR todo mês, e provisões técnicas cobertas por ativos garantidores a qualquer tempo (art. 58).
Limites de retenção (arts. 76 a 79).
Escala de insuficiência do PLA em relação ao CMR

Insuficiência	Consequência	Artigo
Até 50%	Plano de regularização de solvência (PRS), em até 45 dias, com até 18 meses para sanear	arts. 59, 64 e 65 § 1º
Mais de 50% até 70%	Direção fiscal	art. 60
Mais de 70%	Liquidação extrajudicial	art. 61
Provisões técnicas com cobertura insuficiente	Plano de regularização de cobertura (PRC), com 3 meses para sanear. Acima de 30% de insuficiência, direção fiscal	arts. 62, 63 e 65 § 2º
Limite a dividendos e JCP (art. 75, texto literal). Com PLA abaixo do CMR, ou provisões sem cobertura suficiente, “inclusive na hipótese de serem acarretadas por estes desembolsos”, a supervisionada fica proibida de “remunerar o capital próprio, inclusive sob a forma de antecipação, mesmo sob a forma de juros sobre o capital próprio”. Também não pode aumentar a remuneração de diretores.

Interpretação minha: a regra vale para a seguradora operacional, e não para a holding listada. Se ela bloqueia até o dividendo mínimo obrigatório, isso conversa com o art. 202, § 4º, da Lei 6.404 [Não verificado aqui]. Não encontrei decisão que resolva esse ponto.

Regra de liquidez sobre o capital de risco. Não está no texto vigente da 432. Não sei se ainda existe em outra norma.

O que mudou recentemente

Res. CNSP 448/2022, com efeito a partir de 2024: ajustes do PLA e do TAP.
Res. CNSP 479/2024, com efeito a partir de 01/01/2025: anexos de risco de subscrição.
Res. CNSP 481/2025: um anexo.
Res. CNSP 492/2026: dívida subordinada e cooperativas de seguro.
Consultas Públicas 14 e 15/2026: propõem ajustes no TAP, no cálculo do PLA e nas Letras de Risco de Seguro. Os comentários fecharam em 09/11/2026. Não achei norma final publicada.
Saúde. É regulada pela ANS, e não pela SUSEP. A RN ANS 569/2022 define o capital regulatório como o maior entre capital base e capital baseado em riscos, com subscrição, crédito, operacional, legal e mercado. Fonte só por busca, sem o texto consolidado.

3. Diferenças entre ramos
Ramo	Origem do lucro	Peso do resultado financeiro	Capital	Fonte
Danos (auto, patrimonial)	Subscrição	Menor. Na vertical seguro da Porto em 2025: resultado operacional de R$ 2,15 bi contra financeiro de R$ 0,98 bi	Subscrição pelos Anexos I a VII	[Doc. cia] Porto 4T25
Vida e pessoas	Subscrição	Intermediário	Mesmo bloco	[Prática]
Previdência aberta	Taxas e spread sobre o passivo	Alto, e exposto a indexador. O lucro da Brasilprev caiu 26,8% em 2025, e a deflação do IGP-M reduziu o custo do passivo	Risco de mercado, mais a parcela de excedente financeiro (art. 41 § 3º)	[Doc. cia] BB Seguridade 2025
Capitalização	Margem financeira	Dominante. Na Brasilcap, o ganho de 2025 veio “concentrado no resultado financeiro”	Anexos IX a XIII. Não está sujeita ao TAP	[Doc. cia] BB Seguridade; voto da CP 14/2026, item 12
Saúde	Sinistralidade médica	Baixo	ANS	RN 569/2022
Que modelo usar em cada ramo é prática, e não norma. A literatura liga embedded value a vida e previdência, e P/VPA contra ROE ou dividendos descontados a danos. Não achei fonte brasileira que fixe essa divisão.

4. Holding com seguradoras e corretora (caso BB Seguridade)
Tudo nesta seção é [Doc. cia], das demonstrações de 2025 da BB Seguridade, salvo indicação.

Estrutura

O lucro da holding “é composto pelo resultado de equivalência patrimonial”.
Só a BB Seguros e a BB Corretora são consolidadas, ambas com 100%.
As investidas são controladas em conjunto ou coligadas, pelo método de equivalência patrimonial, e não têm ações negociadas em bolsa (nota 7).
Participação total: 74,99% em Brasilseg, Brasilprev e Brasildental, e 66,77% na Brasilcap.
Equivalência contra dividendos

Na controladora, os dividendos recebidos foram de R$ 9,47 bi, contra R$ 8,96 bi de equivalência patrimonial.
O payout de 2025 foi de cerca de 97,4%.
Pelo CPC 18, dividendo recebido reduz o investimento e não entra no resultado [Não verificado aqui]. Por isso o caixa que a holding pode distribuir vem dos dividendos que recebe, e não da equivalência.
Duas bases de lucro

A equivalência é calculada pelo CPC 50 (IFRS 17).
O “lucro gerencial recorrente”, no padrão da SUSEP, foi de R$ 9,1 bi, contra R$ 9,0 bi no CPC 50.
A companhia diz que a harmonização com o CPC 50 não afeta “a distribuição de dividendos ou a gestão de capital” das investidas (nota 3.p).
Corretora. A receita é de comissão, pelo CPC 47. Não encontrei exigência de CMR da SUSEP para corretora, e não verifiquei se ela existe.

O que muda em relação à seguradora operacional [Prática]. A avaliação vira soma das partes: cada investida pelo seu modelo, vezes a participação, mais a corretora, menos o custo da holding. Desconto de holding é opinião de mercado, e não achei fonte nesta pesquisa.

Caixa Seguridade. Só achei percentuais de relatórios de anos diferentes, entre eles 60% na Caixa Vida e Previdência e 75% na Caixa Residencial. Não confirmei os números atuais.

5. Indicadores do setor
[Prática] Cada companhia define os seus indicadores no próprio relatório de resultados. Reconstruí as fórmulas com os números da DRE gerencial da vertical seguro da Porto no 4T25:

Indicador	Fórmula	Conferência com o 4T25 da Porto
Sinistralidade	sinistros retidos ÷ prêmio ganho	2.877,8 ÷ 5.593,6 = 51,4%, igual ao publicado
Índice combinado	(sinistros + comercialização + despesas operacionais + tributos + administrativas − outras receitas) ÷ prêmio ganho	5.008,6 ÷ 5.593,6 = 89,5%, igual ao publicado
Índice combinado ampliado	mesmo numerador ÷ (prêmio ganho + resultado financeiro)	5.008,6 ÷ 5.877,9 = 85,2%, contra 85,3% publicado. Falta algum item que não identifiquei
Onde cada dado aparece:

Relatório de resultados: DRE gerencial no padrão SUSEP (Porto e BB Seguridade).
Demonstrações individuais da seguradora operacional: padrão SUSEP, como as do IRB(Re).
ITR e DFP na CVM: no IFRS 17, onde não existe “prêmio ganho”.
Sistema de estatísticas da SUSEP (SES): existe, mas não abri.
Formulário de referência: não verifiquei se traz esses indicadores.
6. Múltiplos e métricas que distorcem
EV/EBITDA e preço sobre receita: não se aplicam (item 1).
P/L: carrega o resultado financeiro, que acompanha a Selic. O resultado financeiro da BB Seguridade subiu 61,3% “favorecido pela alta da taxa Selic”. Carrega também o efeito de indexador no passivo de previdência (IGP-M na Brasilprev). [Doc. cia]
P/VPA: o patrimônio no IFRS 17 traz efeitos do CPC 50 em outros resultados abrangentes. Na BB Seguridade foram R$ 819,9 milhões em 2025. Esse patrimônio difere do patrimônio SUSEP, que é a base do PLA. [Doc. cia]
Eventos pontuais: revisão de provisão, como a da provisão judicial de sinistros a liquidar da Brasilseg no 2T25, mexe no lucro do período. [Doc. cia]
Dividend yield de holding com payout perto de 100%: não diz nada sobre a necessidade de capital das investidas. [Opinião minha]
JCP muda o lucro por efeito fiscal: a Porto Saúde passou a pagar JCP à controladora no 4T25 e gerou R$ 123,2 milhões de benefício. [Doc. cia]
7. IFRS 17 e normas da SUSEP
CVM: a Resolução CVM 42, de 22/07/2021, aprovou o CPC 50 para companhias abertas, com vigência a partir de 01/01/2023. Em 2023 o Colegiado negou pedido de adiamento. Fonte só por busca.
SUSEP: até a DF de 2025 da BB Seguridade, aprovada em 06/02/2026, o CPC 50 “ainda não [tinha] sido recepcionado pela SUSEP e ANS”. As supervisionadas seguem a Circular SUSEP 648/2021, como mostram as DFs do IRB(Re). Não achei norma da SUSEP adotando o IFRS 17 até hoje.
Na prática há duas contabilidades:
o societário (CVM) em IFRS 17;
o gerencial e regulatório no padrão SUSEP, que segue o IFRS 4 e o CPC 11. A nota “(d)” do relatório da Porto diz exatamente isso.
O que muda nos números, pelos parágrafos do IFRS 17 que lembro [Não verificado aqui, conferir no CPC 50]:
“receita de seguro” substitui prêmio e exclui componente de investimento (§ 85);
o lucro esperado fica diferido na margem contratual de serviço, a CSM (§ 38);
resultado de serviço de seguro separado de receita e despesa financeira de seguro (§ 80);
opção de levar parte do efeito financeiro para outros resultados abrangentes (§ 88).
Comparação entre companhias: muda com a abordagem de transição (retrospectiva completa, modificada ou valor justo), a taxa de desconto, a escolha de outros resultados abrangentes e o modelo de mensuração (geral, alocação de prêmio ou taxa variável). [Não verificado aqui]
Comparação entre períodos: antes de 2023 é outro padrão. Mudanças de segmento também quebram a série: a previdência saiu da vertical seguro e foi para o Porto Bank no 1T25. [Doc. cia]
8. Grupo com seguradora, banco, cartão e consórcio (caso Porto)
[Doc. cia]

A Porto reporta quatro verticais (Seguro, Saúde, Bank e Serviço), cada uma com DRE e ROAE próprios.
O PLA consolidado segue SUSEP, BACEN, ANS e o Banco Central do Uruguai.
A própria companhia avisa que o capital regulatório exibido “não reflete, necessariamente, o capital regulatório das verticais”.
Como separar [Prática e Literatura]:

Soma das partes, cada parte no seu modelo e com o capital do seu regulador. Banco: P/VPA contra ROE ou dividendos, com capital BACEN. Consórcio: base de taxas. Seguradora: item 1.
Damodaran aponta que o método por ativos é difícil quando há vários negócios, porque cada um exige fluxo e taxa de desconto próprios.
Não pesquisei bancos com braço segurador, como Itaú e Bradesco.
Fica de fora da base de conhecimento. Nada disso entra em conhecimento/ sem curadoria. Pela RNF-013 e pela D-112, este texto é insumo para o curador, e não conteúdo para o agente gravar.

Sem confirmação: os valores do capital base e a fórmula de agregação do capital de risco (Anexos XXIII a XXVI), a regra de liquidez, as participações atuais da Caixa Seguridade e o cronograma da SUSEP para o IFRS 17.

Fontes:

Res. CNSP 432/2021 consolidada (LegisWeb)
Voto da CP SUSEP 14/2026
Notícia CPs 14 e 15/2026
BB Seguridade, DF 2025
Porto, release 4T25
Damodaran, cap. 21
Resolução CVM 42/2021
CPC 50
Decisão CVM 2023
IRB(Re), DF individual 2025
RN ANS 569/2022
Embedded value (resumo dos princípios CFO Forum)
Caixa Seguridade
Quer que eu salve esta pesquisa num arquivo do repositório? Sim ou não.

A pesquisa sobre avaliação de seguradoras, previdência e capitalização está pronta, com fonte em cada ponto. A Resolução CNSP 432, as demonstrações de 2025 da BB Seguridade, o relatório do 4T25 da Porto e o capítulo 21 de Damodaran foram lidos direto na fonte. Ficaram sem verificar: os anexos de capital, o cronograma da SUSEP para o IFRS 17 e as participações atuais da Caixa Seguridade.

Quer que eu salve a pesquisa num arquivo do repositório?
