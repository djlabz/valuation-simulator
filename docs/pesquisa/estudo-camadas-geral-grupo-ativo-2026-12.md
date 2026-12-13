# Estudo: conhecimento geral, de grupo e de ativo, Parte 1 (o que está no git)

> Ressalva de leitura. Estudo feito pelo chat de arquitetura em 13/12/2026, sobre a main `ea4ed6a`.
> Não é fonte de verdade, não é decisão e não é carregado pelo app. A classificação de cada item é
> leitura minha, para o curador conferir. Nenhum texto de conhecimento foi escrito nem alterado
> aqui (RNF-013): os resumos da coluna "Assunto" são meus, e o texto que vale é o do arquivo.
> As perguntas da seção 11 foram respondidas pelo curador em 13/12/2026, pelas recomendações, e
> viraram a D-135, a D-136 e a D-137. O que vale é o texto das decisões, e não este estudo (D-080).

## 0. O que foi lido e o que não foi

Lido por inteiro, num clone da main `ea4ed6a`:

- os três playbooks de `conhecimento/playbooks/`;
- os 20 mecanismos de `conhecimento/mecanismos/` e as 3 heurísticas de `conhecimento/heuristicas/`;
- o schema de mecanismo e de nota de ativo, e a parte da checagem cruzada em `validar.ts`;
- `docs/nao-autorado/EXPURGO-2026-08-27.md`;
- as seções 2 e 3 do caderno de estudo;
- os requisitos que tratam de camada, classificação e faixa (seção 1.4, RF-102 a RF-125, RF-201 a
  RF-206, RF-416 a RF-422) e as questões abertas do `AGENTS.md`.

Não lido: os inventários dos vídeos e das aulas, que ficam em `ingest/runs/`, fora do git. Isso é a
Parte 2. Também não reli as conferências documentais de `docs/pesquisa/` linha a linha.

Uma conversa de 11/12/2026 neste Project já tinha contado 16 mecanismos gerais em 20. Reconferi item
por item e a minha divisão é mais fina, com uma divergência (M-005), dita na seção 3.1.

## 1. Resposta curta

1. **Duas das três vertentes já existem nos requisitos.** Grupo é o playbook. Ativo é a nota de
   ativo e o evento (seção 1.4, RF-109, RF-110). O que não existe é a camada geral.
2. **O conhecimento geral existe, mas está preso em bancos.** Dos 20 mecanismos, 17 não são
   de banco (10 gerais, 5 gerais com condição e 2 por modelo), e os 20 declaram
   `playbooks: [bancos-b3]`. Commodities e transmissão
   recebem zero mecanismo e zero heurística.
3. **A camada de ativo está vazia.** `conhecimento/notas/` e `conhecimento/eventos/` não existem.
   O que o projeto sabe de cada empresa está em `docs/pesquisa/` e dentro do texto das heurísticas
   de setor.
4. **"Calcular qualquer ativo de forma geral" bate no RF-203**, que manda rejeitar ativo sem
   playbook, e nenhuma engine genérica existe nem está nos requisitos. É possível, com custo e com
   risco, e as opções estão na seção 6.
5. **Vale decidir a camada geral antes da sonda de seguradoras.** Se o playbook novo nascer com os
   mesmos nomes de campo de bancos, até 17 dos 20 mecanismos podem valer para ele.

## 2. O que o projeto tem de cada vertente

| Vertente | Onde mora hoje | Conteúdo real em 13/12/2026 |
|---|---|---|
| Geral | Não tem lugar. Mecanismo e heurística exigem lista de playbooks (RF-125, RF-106) | Nenhum item declarado como geral |
| Grupo (setor) | Playbook, com regras duras, inputs, premissas, ajudas e múltiplos bloqueados; mecanismo e heurística ligados ao playbook | 3 playbooks; 20 mecanismos e 3 heurísticas, todos em `bancos-b3` |
| Ativo, característica permanente | Nota de ativo (RF-109): restringe modelo e acrescenta heurística, não amplia modelo nem mexe em regra dura | Nenhuma nota |
| Ativo, circunstância com prazo | Evento (RF-110), com `validade_ate` e `revisar_em` | Nenhum evento |
| Ativo, número de premissa | Proibido no app (D-024, RP-006, RF-113). O registro de premissa por empresa fica no caderno de estudo, que o app não lê (D-115) | Caderno, seções 1, 1.1, 1.2 e 1.3 |

Os exemplos que você deu cabem no que já está previsto: Banco do Brasil com agro e Caixa com
imobiliário são característica estrutural da empresa, que é a definição de nota de ativo.

## 3. Classificação item por item

Classes usadas:

- **G, geral:** o texto vale para qualquer avaliação por fluxo descontado, sem citar grandeza de um
  setor.
- **GC, geral com condição:** vale onde o modelo tem a peça de que o texto fala (perpetuidade, ou
  horizonte escolhido pelo usuário), e é falso ou sem objeto onde não tem.
- **M, por modelo:** vale para os modelos que trabalham com lucro, dividendo e patrimônio, em
  qualquer setor que os use.
- **S, setor:** só faz sentido no grupo.
- **A, ativo:** fala de uma empresa.

### 3.1. Mecanismos (20)

| Id | Assunto (resumo meu) | Classe | Campo ligado | O que impede de valer fora de bancos hoje |
|---|---|---|---|---|
| M-001 | Valor é a soma dos fluxos futuros a valor presente | G | nenhum | Nada no schema; basta listar os playbooks |
| M-002 | Lucro vira dividendo ou fica na empresa e aumenta o patrimônio | G | nenhum | Nada no schema. Mais útil nos modelos de patrimônio |
| M-003 | Juro livre de risco e risco na taxa | G | `custo_capital_proprio_ke` | O campo se chama `taxa_desconto` nos outros dois playbooks |
| M-004 | Valor hoje vale mais que o mesmo valor no futuro | G | nenhum | Nada no schema |
| M-005 | Empresa não tem prazo para acabar, e o cálculo vai até o infinito | GC | nenhum | O schema aceitaria, mas em transmissão o texto contradiz a R-002 (o fluxo termina no vencimento), e em commodities esbarra na reserva finita (R-204) |
| M-006 | Projeção fica mais difícil quanto mais distante o ano | G | `horizonte_anos` | O horizonte só é premissa em bancos; nos outros é fato (RF-417, RF-418) |
| M-007 | Fluxo distante pesa pouco a valor presente | G | `horizonte_anos` | O mesmo do M-006 |
| M-008 | Perpetuidade é uma fórmula que substitui a soma sem fim | GC | `crescimento_perpetuidade` | Nada para commodities, que tem o campo com o mesmo nome. Transmissão não tem perpetuidade (R-001) |
| M-009 | Crescer para sempre acima da economia não fecha | GC | `crescimento_perpetuidade` | O mesmo do M-008 |
| M-010 | Na perpetuidade o crescimento vem do lucro retido vezes o retorno sobre o patrimônio | M | `crescimento_perpetuidade` | O schema aceitaria em commodities, mas o texto fala de dividendo e de patrimônio, que o fluxo de caixa da firma não projeta |
| M-011 | Cada pessoa escolhe uma taxa, e cada escolha muda o resultado | G | nenhum | Nada no schema |
| M-012 | Horizonte maior deixa mais anos de crescimento antes da perpetuidade | GC | `horizonte_anos` | Pede horizonte como premissa e perpetuidade, que hoje só bancos tem juntos |
| M-013 | Mais risco pede taxa maior | G | `custo_capital_proprio_ke` | Nome do campo |
| M-014 | A taxa acompanha o juro livre de risco | G | `custo_capital_proprio_ke` | Nome do campo |
| M-015 | Capital do banco, RWA e crescimento da carteira | S | `crescimento_rwa` | É de banco |
| M-016 | Capital abaixo do alvo e as saídas do banco | S | `basileia_alvo` | É de banco |
| M-017 | Taxa na perpetuidade supõe juro e prêmio para sempre | GC | `custo_capital_proprio_ke` | Nome do campo em commodities; sem objeto em transmissão |
| M-018 | Taxa menor dá valor presente maior, sem a empresa ter mudado | G | `custo_capital_proprio_ke` | Nome do campo |
| M-019 | Crescimento alto em banco grande e tomador de mais risco | S | `crescimento_rwa` | É de banco |
| M-020 | ROE baixo no começo supõe queda temporária do lucro | M | `roe_projetado_por_ano` | O texto não fala de banco. Vale onde a `ddm` projeta ROE por ano, que hoje é só bancos |

Contagem: 10 G (M-001, M-002, M-003, M-004, M-006, M-007, M-011, M-013, M-014, M-018), 5 GC (M-005,
M-008, M-009, M-012, M-017), 2 M (M-010, M-020) e 3 S (M-015, M-016, M-019).

Diferença para a contagem de 11/12: lá, M-005 cabia nos três playbooks e M-010 era geral. Aqui,
M-005 não cabe em transmissão, e M-010 depende do modelo.

O que caberia hoje sem mudar schema, só acrescentando ids em `playbooks`: M-001, M-002, M-004 e
M-011 nos três; M-008 e M-009 em commodities. M-005 em commodities é decisão do curador. Mexer em
`playbooks` de item aprovado muda onde o texto aparece, então passa por você, item por item (D-112).

### 3.2. Heurísticas de leitura (3)

| Id | Assunto | Classe | Observação |
|---|---|---|---|
| H-001 | Inadimplência acima de 90 dias e cobertura | S, bancos | O `onde_olhar` traz o nome do relatório de três bancos, que é conteúdo de ativo dentro de texto de setor |
| H-002 | Carteira de crédito e custo de crédito | S, bancos | O mesmo |
| H-003 | Margem financeira e custo de crédito | S, bancos | O mesmo |

Não existe heurística geral nem heurística de commodities ou de transmissão. As do expurgo (quatro
de transmissão, três de bancos, quatro de commodities) são todas de setor e não são autoradas.

### 3.3. Ajudas dos playbooks

| Playbook e campo | Classe | Observação |
|---|---|---|
| bancos, `custo_capital_proprio_ke` | G | O texto não fala de banco |
| bancos, `crescimento_perpetuidade` | GC | Vale onde há perpetuidade. Commodities tem ajuda própria no mesmo campo, sobre reserva finita, que é S |
| bancos, `acoes_ex_tesouraria` (ajuda e `onde_encontrar`) | G | Todo valor por ação precisa das ações fora da tesouraria, e o quadro citado é o da página 1 do ITR e do DFP. Só bancos declara esse input |
| bancos, `crescimento_rwa` | S | |
| bancos, `npl_90_e_cobertura` | S | |
| commodities, `preco_normalizado_lp` | S | |
| transmissão, `indenizacao_rab_estimada` e `termos_de_renovacao` | S | |

A ajuda mora dentro do campo do playbook. Para uma ajuda geral valer em outro playbook, hoje a única
saída é copiar o texto, e cópia diverge com o tempo (o mesmo motivo que levou o mecanismo a ter
lista de playbooks, D-120).

### 3.4. Regras duras (11)

| Regra | Classe | Observação |
|---|---|---|
| R-001, R-002, R-003 (transmissão) | S | O traço por trás é "fluxo com prazo contratual", que outros setores de concessão também têm |
| R-101 (sem Enterprise Value) | S | A mensagem diz "instituições financeiras" |
| R-102 (retenção regulatória) | S | Seguradoras ganham a análoga, R-3xx (D-133) |
| R-103 (ROE e custo de capital na mesma base) | princípio G | "Base única fora de bancos" já é questão aberta no `AGENTS.md` (D-114) |
| R-104 (crescimento menor que a taxa) | GC | Já é questão aberta para commodities (D-114) |
| R-201, R-203, R-204 (commodities) | S | |
| R-202 (câmbio de longo prazo para receita em dólar) | S hoje | O traço é "receita em moeda estrangeira", que exportadora de fora do playbook também tem |

### 3.5. Campos: mesmo conceito, nomes e papéis diferentes

| Conceito | Bancos | Commodities | Transmissão |
|---|---|---|---|
| Taxa de desconto | `custo_capital_proprio_ke`, premissa | `taxa_desconto`, premissa | `taxa_desconto`, premissa |
| Crescimento na perpetuidade | `crescimento_perpetuidade`, premissa | `crescimento_perpetuidade`, premissa | não existe (R-001) |
| Horizonte | `horizonte_anos`, premissa | fato, vida útil da reserva | fato, vencimento da concessão |
| Base nominal ou real | `base_nominal_ou_real`, premissa | não declara | não declara |
| Ações fora da tesouraria | `acoes_ex_tesouraria`, input | não declara | não declara |

Pergunta que fica: a taxa de bancos é custo de capital próprio, e a dos outros dois pode ser outra
taxa. Os mecanismos de taxa falam de taxa de desconto em geral, então valem para as duas, mas
renomear campo para igualar seria afirmar que são a mesma coisa.

### 3.6. Caderno de estudo

| Item | Classe | Observação |
|---|---|---|
| Seção 2, crescimento na perpetuidade | G | O autor diz como regra para empresa brasileira em geral e usa em banco e em seguradora. A RF-113 só aceita faixa setorial, então observação geral não tem para onde ir no app |
| Seção 2, horizonte de 3 ou 5 anos | G em parte | O critério de 5 anos é dito sem setor |
| Seção 2, capital principal e Basileia | S, bancos | |
| Seções 1 a 1.3, taxa, crescimento, yield e payout por empresa | A | É a vertente de ativo com número, que fica fora do app de propósito (D-115) |
| Seção 3, atribuições a Buffett, Damodaran e outros | G | Nenhuma conferida |

### 3.7. Conteúdo de ativo que já existe, fora da camada de ativo

- Conferências documentais em `docs/pesquisa/`: TAESA, Banco do Brasil e Bradesco, Itaú, BB
  Seguridade e Porto. Dizem onde cada companhia publica cada dado. Não são carregadas pelo app.
- Nome do relatório de cada banco, dentro do `onde_olhar` das três heurísticas e do
  `onde_encontrar` de bancos.
- `exemplos` de ticker na detecção de cada playbook.

## 4. As causas, em ordem de peso

1. **Não existe item geral.** Mecanismo e heurística pedem pelo menos um playbook, e cada playbook
   novo obriga a editar todo item geral.
2. **O vínculo é pelo nome do campo.** `campo_relacionado` tem que ser premissa em todos os
   playbooks listados. Oito mecanismos gerais ficam presos por isso (cinco de taxa, três de
   horizonte).
3. **A camada de ativo nunca recebeu conteúdo.** O fluxo de vídeo tem saída para mecanismo,
   heurística, ajuda, `onde_encontrar`, faixa e caderno. Não tem saída para nota de ativo.
4. **Faixa é sempre setorial** (RF-113, D-024). Observação que o autor dá como geral não entra.
5. **Ativo sem playbook é rejeitado** (RF-203), e nada avisa quais camadas um cálculo usou.

## 5. Opções para a camada geral

| Opção | O que é | A favor | Contra |
|---|---|---|---|
| E1. Listar playbooks um a um | Fica como está, e cada item geral ganha os ids de todos os playbooks | Não muda schema nem requisito | Cada playbook novo obriga a editar os itens; o nome do campo continua prendendo oito mecanismos; nada marca o item como geral |
| E2. Escopo geral por conceito | O item pode declarar escopo geral no lugar da lista. Quando aponta campo, aponta um conceito (taxa de desconto, horizonte, crescimento na perpetuidade), e cada playbook diz qual campo dele é aquele conceito | Resolve o nome do campo sem renomear nada. Os itens GC se resolvem sozinhos: onde o playbook não tem o conceito, o item não aparece. Playbook novo herda o que é geral | Muda schema, checagem cruzada, RF-106, RF-107 e RF-125. Pede decisão e teste |
| E3. Igualar os nomes dos campos | Renomear `custo_capital_proprio_ke` ou `taxa_desconto` | Simples de entender | Quebra engine, fixtures e a seção 9 dos requisitos, e afirma que as duas taxas são a mesma coisa, o que não foi conferido |

**Recomendo a E2.** A forma exata do schema fica para a decisão. A E1 serve de paliativo e a E3 eu
descarto.

## 6. Opções para o ativo sem playbook (RF-203)

| Opção | O que acontece com um ativo sem playbook | A favor | Contra |
|---|---|---|---|
| A. Manter | É rejeitado, com a lista dos setores suportados | Nenhum número sai sem metodologia de setor | O usuário fica sem nada |
| B. Cálculo geral | Um playbook genérico calcula, em modo de precisão reduzida, com aviso obrigatório (RF-105) e marcação no snapshot, e com lista de setores em que ele é proibido (financeiras, seguradoras, concessão com prazo, produtora de commodity) | É o que você descreveu | Pede engine nova, que não está nos requisitos: a `fcff_normalizado` é de commodities. Pede responder a B1, que está aberta (o que é o fluxo livre). É o caminho mais curto para número errado com cara de certo. A lista de proibidos exige classificar o ativo de todo jeito |
| C. Levantamento geral, sem cálculo | Não calcula, mas entrega o que é geral: os mecanismos gerais, os inputs gerais com onde achar, e diz qual playbook falta | Dá utilidade sem número sem metodologia. Não pede engine | Muda o RF-203 e pede uma saída nova no comando |

**Recomendo a C agora, e reavaliar a B quando a `fcff_normalizado` existir.** A B não é proibida
por lei nem por invariante: o risco dela é de qualidade do número, e o custo é uma engine inteira.

Sobre a Klabin: o `commodities-b3` já tem o subtipo celulose, preço normalizado e câmbio de longo
prazo, que são as duas coisas que você citou. Quem confirma a classificação é você (RF-202). Se ela
couber ali, o que faltou não foi camada geral: foi a engine `fcff_normalizado`, que não existe, e
conhecimento nesse playbook.

## 7. Como a ferramenta usaria as três vertentes

1. Classifica o grupo primeiro, com a sua confirmação (RF-201, RF-202). Isso já é requisito.
2. Carrega as três camadas juntas: geral, sempre; grupo, pelo playbook; ativo, pelas notas e eventos
   vigentes. Elas somam. A mais específica restringe a mais geral, e nenhuma contraria regra dura
   (seção 1.4).
3. Diz no resultado o que cada camada trouxe, e avisa quando uma veio vazia. É o aviso que você
   pediu em 11/12. Hoje nenhum requisito pede isso.

Não recomendo "começar pelo geral e depois ir para o grupo". O modelo certo depende do grupo, e um
banco calculado por fluxo de caixa genérico daria um número sem sentido antes de a ferramenta
perceber que é banco.

## 8. O que isso muda na sonda de seguradoras

A sonda cria o quarto playbook, `seguradoras-b3`, com a `ddm`. Se a camada geral for decidida antes,
o playbook nasce apontando os conceitos, e os mecanismos gerais valem para ele sem edição. Mesmo sem
a E2, usar os mesmos nomes de campo de bancos onde o conceito for o mesmo deixa até 17 mecanismos
aptos a listar o playbook novo (todos menos M-015, M-016 e M-019), a conferir quando ele existir.

## 9. O que mudaria nos documentos

- Requisitos: seção 1.4 (camadas) e 2.1 ("quatro níveis"); RF-106, RF-107 e RF-125 (escopo e
  conceito); RF-203, se for a opção B ou C; requisito novo para o aviso de cobertura por camada.
  RF-113 fica como está.
- Decisões: uma decisão nova para a camada geral, que estende a D-019, a D-120 e a D-131, e outra
  para o RF-203, se você mudar. D-020 e D-024 não mudam.
- Código: schema de mecanismo e de heurística, checagem cruzada, fixtures inválidas novas e testes.
  Os 20 mecanismos ganham o escopo novo, item por item, com a sua aprovação.

## 10. O que a Parte 2 procura nos inventários

Teste para chamar um item de geral, em três perguntas:

1. O texto continua verdadeiro sem citar grandeza que só existe num setor (RWA, RAP, reserva,
   prêmio de seguro)?
2. Ele continua verdadeiro em todo modelo habilitado hoje? Se uma regra dura de algum setor o
   contradiz, é geral com condição, e a condição é dita.
3. Se ele fala de um campo, o conceito desse campo existe fora do setor em que o autor falou?

Onde olhar primeiro: itens que caíram em "nada", em "sem forma de saída hoje" ou na fila. Exemplos
que eu já sei que existem: lucro recorrente contra lucro contábil (ensinado três vezes), anualização
do lucro, soma das partes, e o encadeamento de juro alto, economia e inadimplência. A Parte 2 também
separa o que é de ativo: fala sobre uma empresa que descreve característica permanente dela, que é
candidata a nota de ativo.

## 11. Perguntas para você decidir

| # | Pergunta | Recomendação |
|---|---|---|
| 1 | Camada geral: E1, E2 ou E3? | E2 |
| 2 | Ativo sem playbook: A, B ou C? | C agora; B reavaliada com a `fcff_normalizado` |
| 3 | O resultado diz o que cada camada trouxe e avisa camada vazia? | Sim |
| 4 | A decisão da camada geral vem antes da sonda de seguradoras? | Sim, e o playbook novo já nasce nela |
| 5 | Acrescentar já os playbooks em M-001, M-002, M-004, M-011, M-008 e M-009, sem esperar a E2? | Não, para não editar os mesmos itens duas vezes |
| 6 | M-005 em commodities, e `modelo` declarado em M-010 e M-020? | Decidir item por item depois da estrutura |
| 7 | Observação geral de faixa (crescimento na perpetuidade)? | Não mexer na RF-113 agora; continua no caderno |
| 8 | Nome de relatório por banco dentro de texto de setor? | Deixar até existir a primeira nota de ativo; vira questão aberta |
| 9 | Saída "nota de ativo" no fluxo de vídeo? | Sim, como forma de saída nova, decidida junto com a camada geral |
