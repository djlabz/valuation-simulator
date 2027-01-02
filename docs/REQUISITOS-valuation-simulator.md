# valuation-simulator
## Documento de Requisitos Funcionais

**Versão:** 2.12.5
**Data:** 2 de janeiro de 2027
**Status:** Escopo fechado para v1.

**Alterações desde 2.12.4:** o filtro de probabilidade de desfecho (RP-007) passa a valer também para a `justificativa` da nota de ativo (RF-109), para o `aviso` da faixa de referência (RF-113) e para o `aviso_obrigatorio` do modo de granularidade reduzida (RF-105) (D-153).

**Alterações desde 2.12.3:** a RF-106 passa a dizer quando a `fonte` da heurística de leitura é preenchida: quando o `o_que_verificar` ou o `por_que_importa` afirma fato de uma companhia determinada ou disposição de norma. Texto que diz em termos gerais o que um tipo de documento publica fica sem `fonte`, venha a redação de material de autor ou da conferência em documento (D-152, com o segundo acréscimo). O aceite da Etapa do Conhecimento, na seção 8, passa a dizer a procedência por tipo de item: nota de ativo e evento declaram a `fonte`, heurística de leitura a declara nos casos da RF-106, e o endereço conferido em documento tem o registro da conferência fora do item. Patch pelo critério da D-078: texto de requisito, sem campo novo e sem mudança de estrutura. Nenhum item de conhecimento muda.

**Alterações desde 2.12.2:** `commodities-b3` vai para 0.6.0: o input `capex_manutencao` ganha `ajuda`, texto aprovado pelo curador (D-150). A base ganha três mecanismos de cálculo ligados a `commodities-b3`, M-037, M-039 e M-040. Patch pelo critério da D-078: texto de `ajuda` dentro do playbook, sem estrutura nova de input nem de premissa.

**Alterações desde 2.12.1:** `bancos-b3` vai para 0.11.1, com dois textos aprovados pelo curador depois dos testes de uso com Banco do Brasil e Bradesco (D-148). O `onde_encontrar` de `exigencia_capital_principal` passa a dizer onde cada um dos três bancos conferidos publica o total ou o adicional, e a `ajuda` de `acoes_ex_tesouraria` ganha, no começo, a frase da quantidade de ações que corresponde ao patrimônio líquido informado. Patch pelo critério da D-078: texto de campo dentro do escopo, sem tipo novo de item, sem estrutura nova de input nem de premissa. Nenhum requisito muda de texto, e nenhum código de produção muda.

**Alterações desde 2.12.0:** `bancos-b3` vai para 0.11.0, com textos aprovados pelo curador depois do teste de uso com o Itaú (D-146). `patrimonio_liquido_inicial` ganha `ajuda`, que diz que o campo é o patrimônio líquido dos controladores, no balanço consolidado pelas normas do Banco Central, e uma frase no `onde_encontrar`. `roe_projetado_por_ano` e `roe_sustentavel_projetado` ganham `ajuda`. `roe_historico_3a` e `indice_basileia_atual` passam a declarar `uso`, dizendo que não entram no cálculo, e um teste confere o `uso` de cada input de `bancos-b3` contra o que o comando consome. O `onde_encontrar` de `capital_principal_atual`, `rwa_atual` e `roe_historico_3a` é revisto. Patch pelo critério da D-078: conteúdo de playbook dentro do escopo, sem alteração de estrutura. Nenhum requisito muda de texto, e nenhum código de produção muda.

**Alterações desde 2.11.0:** em `bancos-b3`, a retenção passa a ser medida pelo capital principal, e não pelo patrimônio líquido (D-145). O playbook vai para 0.10.0, com dois inputs novos, `capital_principal_atual` e `exigencia_capital_principal`, com `indice_capital_principal_projetado` no lugar de `basileia_alvo`, e com o grupo do capital disponível declarado no mapa `campos_da_engine`. A tabela de validadores ganha a R-105, índice projetado de pelo menos a exigência em todo ano, e a R-106, capital principal depois do dividendo de pelo menos a exigência vezes o RWA. O resultado de bancos passa a trazer três limites declarados (RF-509). A engine `ddm` fica em 0.3.0. Minor pelo critério da D-078: muda a estrutura de input e de premissa e nasce regra dura. Nenhum requisito muda de texto.

**Alterações desde 2.10.0:** entra o playbook `seguradoras-b3`, 0.1.0, para seguro, previdência complementar aberta e capitalização, na seção 9.4, e os exemplos de nota de ativo e de evento passam para a 9.5 (D-133, D-140, D-142). O RF-102 ganha o grupo opcional de papéis do mapa `campos_da_engine`, que entra inteiro ou não entra, e passa a aceitar a declaração de ausência temporária dos múltiplos bloqueados. Nasce o RF-509: condição de regra dura que o cálculo não confere sai junto do resultado, como limite declarado. A tabela de validadores ganha R-301 a R-306, de `seguradoras-b3`. A engine `ddm` vai para 0.3.0, e `bancos-b3` fica em 0.9.0. O comando de cálculo continua só com `bancos-b3` (D-123). Minor pelo critério da D-078: muda a estrutura do playbook e nasce requisito. As seções 2.1 e 8 não mudam nesta versão.

**Alterações desde 2.9.0:** a engine `ddm` passa a chamar a base da exigência de capital e o alvo de capital pelo papel, e o playbook declara, no bloco `campos_da_engine`, qual campo seu faz cada papel da engine e com que nome cada papel da saída aparece no resultado (D-140, D-141). O RF-102 ganha a frase do mapa, e a seção 9.2 ganha o bloco: `bancos-b3` vai para 0.9.0, sem mudar o nome de nenhum campo. O resultado do comando de cálculo continua com os nomes do playbook. Minor pelo critério da D-078: muda a estrutura do playbook. Nenhum outro item de conhecimento muda.

**Alterações desde 2.8.0:** o resultado do cálculo passa a dizer o que cada camada de conhecimento trouxe, pelo RF-126, novo, e o arquivo de entrada do comando pode informar o `ativo` (D-139). O RF-203 ganha o texto da D-136: ativo sem playbook continua sem cálculo e recebe o levantamento geral, que tem comando próprio. O RF-102 passa a exigir que o `conceito` declarado em premissa de playbook seja apontado por pelo menos um item de escopo geral. Minor pelo critério da D-078: requisito novo e mudança na estrutura da entrada e do resultado do comando. Os playbooks e os demais itens de conhecimento não mudam de conteúdo.

**Alterações desde 2.7.2:** o conhecimento ganha a camada geral acima do playbook (D-135). Mecanismo de cálculo e heurística em arquivo próprio declaram `playbooks` ou `escopo: geral`, um dos dois; item de escopo geral aponta premissa por `conceito_relacionado`, e não pelo nome do campo, e a premissa do playbook pode declarar o `conceito` que representa, em no máximo uma premissa por playbook. Os três playbooks declaram os conceitos da D-138: `bancos-b3` vai para 0.8.0, `commodities-b3` para 0.5.0 e `transmissao-energia-b3` para 0.10.0, e 14 mecanismos passam a escopo geral, sem mudança de texto. Muda a seção 1.4, a 2.1, o RF-102, o RF-106, o RF-107 e o RF-125. Minor pelo critério da D-078: muda a estrutura de premissa e de item de conhecimento. O RF-203 e o aviso do que cada camada trouxe ficam para a etapa seguinte.

**Alterações desde 2.7.1:** o validador da pasta `conhecimento/` passa a exigir, em mecanismo e em heurística de arquivo próprio, nome de arquivo igual ao `id` e `id` sem repetição na pasta (D-132). Patch pelo critério da D-078: regra de validação, sem campo novo.

**Alterações desde 2.7.0:** `bancos-b3` vai para 0.7.0 com a `ajuda` dos inputs `acoes_ex_tesouraria` e `npl_90_e_cobertura`, aprovadas pelo curador pela D-131. Patch: conteúdo de playbook dentro do escopo, sem alteração de estrutura.

**Alterações desde 2.6.6:** material de autor volta a ter caminho até a heurística de leitura, que em arquivo próprio passa a declarar `playbooks`, e todo input obrigatório pode declarar `ajuda`, com as restrições da `ajuda` de premissa (D-131). Minor pelo critério da D-078: muda a estrutura de input e de item de conhecimento. Os playbooks não mudam de conteúdo.

**Alterações desde 2.6.5:** o `onde_encontrar` de `patrimonio_liquido_inicial`, `indice_basileia_atual`, `rwa_atual` e `npl_90_e_cobertura` é revisto a partir da conferência documental do Itaú no 3T26, com texto aprovado pelo curador, e `bancos-b3` vai para 0.6.2 (D-130). Patch pelo critério da D-078: texto de campo dentro do escopo, sem tipo novo de item, sem estrutura nova de input nem de premissa.

**Alterações desde 2.6.4:** o `onde_encontrar` de `patrimonio_liquido_inicial`, `roe_historico_3a`, `indice_basileia_atual`, `rwa_atual` e `npl_90_e_cobertura` é reescrito a partir da conferência documental de Banco do Brasil e Bradesco no 3T26, com texto aprovado pelo curador, e `bancos-b3` vai para 0.6.1 (D-129). Patch pelo critério da D-078: texto de campo dentro do escopo, sem tipo novo de item, sem estrutura nova de input nem de premissa.

**Alterações desde 2.6.3:** o RNF-007 passa a citar o guia de uso, para quem clona o repositório, com os atalhos do `package.json` mantidos iguais ao guia por teste (D-128). Patch pelo critério da D-078: documentação de uso, sem tipo novo de item, sem modo novo e sem alteração de escopo. Sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.6.2:** o filtro de probabilidade de desfecho (RP-007) passa a valer também para todo campo de texto do mecanismo de cálculo (RF-125), para `o_que_verificar` e `por_que_importa` da heurística (RF-106) e para a `ajuda` de premissa do playbook (RF-112), e não só para o evento (D-125). `bancos-b3` vai para 0.6.0, com a `ajuda` de `custo_capital_proprio_ke` e a de `crescimento_perpetuidade`, textos aprovados pelo curador (D-112), e a base ganha os primeiros mecanismos de cálculo, em `conhecimento/mecanismos/`. O RF-125 passa a dizer que o mecanismo explica também do que uma premissa é composta ou o que usá-la supõe, e que os mecanismos se leem em conjunto (D-127). Patch pelo critério da D-078: não há tipo novo de item nem estrutura nova, e muda o que a validação recusa e o texto de ajuda de dois campos. Sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.6.1:** o RF-1001 passa a dizer o conjunto que a marcação do modo repositório vigia: além de `packages/` e `conhecimento/`, `tools/`, `package.json`, `bun.lock`, `tsconfig.base.json`, `bunfig.toml`, `.gitignore` e os arquivos de premissas de interpretação, com arquivo escondido do índice e commit sem branch remota também marcados, e integridade não verificável fora de repositório git (D-122). Patch pelo critério da D-078: o modo repositório já está no escopo da v1, e muda o que a marcação dele confere. Sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.6.0:** a sonda da `ddm` entra com o modelo de retenção da D-114 e a projeção por ano da D-116. `bancos-b3` vai para 0.5.0, com `acoes_ex_tesouraria`, `base_nominal_ou_real`, `roe_projetado_por_ano`, `crescimento_perpetuidade`, `crescimento_rwa` e `basileia_alvo` por ano, o R-104 novo e o R-103 valendo para as duas engines de bancos. O RF-507 passa a ter validador de entrada e guarda de saída (D-121), o RF-115 passa a exigir faixa nos mesmos termos do cálculo (D-114), e o RF-422 registra a projeção por ano (D-116). Patch pelo critério da D-078: mudança de input, de premissa e de regra dura dentro do escopo, como na D-084.

**Alterações desde 2.5.0:** a base de conhecimento ganha o tipo mecanismo de cálculo, que explica o efeito de uma premissa ou de uma parte do modelo no resultado, sem número, sem severidade e sem alerta, e mora em `conhecimento/mecanismos/` (RF-125, D-120). A seção 2.1 passa a citar o tipo, e a RNF-013 passa a incluir o texto proposto de mecanismo entre os que não levam número de premissa nem forma imperativa. Minor porque a base ganha um tipo de item, o que é alteração de escopo pela D-078. O arquivo passa a ter nome fixo, sem versão, e a versão fica só neste cabeçalho (D-119); a 2.5.0 já saiu com esse nome, sem mudança de conteúdo. Sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.4.7:** o modo repositório entra como primeiro dos três modos de uso (seção 1.5), o agente externo passa a operar também o repositório clonado (seção 3), o RF-1001 passa a dizer o canal de escrita do modo repositório, e o RNF-007 ganha o guia do agente operador (D-118). Minor porque acrescenta modo de uso à v1, o que é alteração de escopo pela D-078. Sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.4.6:** a RNF-013 ganha exceção declarada: o agente propõe a redação de item de conhecimento a partir da fala de um autor escolhido pelo curador, com a fala de origem ao lado, e só entra o que o curador aprovar item por item (D-112). A Etapa do Conhecimento passa a ter duas metades, estudo e autoria desde já, e exercício no app depois da Fase 7 (D-112). A RF-113 passa a dizer o que é faixa agregada, como se contam as observações, em que unidade e em que termos, nominais ou reais, a faixa está; a RF-419 deixa de proibir faixa de referência para o horizonte de bancos (D-112, D-115). Sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.4.5:** a RF-116 passa a exigir a procedência do primeiro bloco do alerta também quando o que foi identificado é disposição de norma, e não só fato de documento da companhia (D-110). A RF-106 passa a registrar as restrições numéricas da D-111 para textos de heurística. Sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.4.4:** o campo `fonte` da heurística de leitura passa a opcional, e o aceite da Etapa do Conhecimento deixa de exigir procedência de item que vem de transcrição (D-108). Dado da companhia continua com procedência obrigatória (RF-304). Sem alteração de estrutura de input nem de premissa. A RF-116 passa a dizer que a procedência do primeiro bloco do alerta é a do fato identificado no documento da companhia, e não a fonte da heurística.

**Alterações desde 2.4.3:** a ressalva do `onde_encontrar` de `concessoes`, em Transmissão, deixou de ser verdadeira e foi corrigida. Ela dizia que a tabela de projeção de RAP do DCR não tinha sido lida; a página foi lida em rodada posterior e a tabela **não reconcilia** com a tabela de RAP do mesmo documento (D-088). O motivo da ressalva muda de "não lida" para "lida e divergente", e a ressalva continua. `transmissao-energia-b3` vai para 0.9.0. Correção factual, sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.4.2:** os `onde_encontrar` de `concessoes` e de `deducoes_sobre_rap`, em Transmissão, passam a apontar as Demonstrações Contábeis Regulatórias, que é a fonte com a estrutura que os inputs pedem, conferida contra documento da TAESA (D-085). `transmissao-energia-b3` vai para 0.8.0. Correção factual de localização de dado, sem alteração de estrutura de input nem de premissa.

**Alterações desde 2.4.1:** a premissa `inflacao_projetada_longo_prazo` de Transmissão vira `inflacao_projetada_por_indice`, um valor por índice presente na carteira, porque `concessoes.indice_reajuste` era declarado por concessão e a projeção aplicava um número único à carteira inteira (D-084). `transmissao-energia-b3` vai para 0.7.0. Mudança de estrutura de premissa, sem conteúdo analítico novo.

**Alterações desde 2.4.0:** o subcampo `fator` de `reducao_contratual`, em Transmissão, passa a `percentual_reducao`, e o comentário do playbook deixa de ser a única coisa a dizer a direção do número (D-078). `transmissao-energia-b3` vai para 0.6.0. O nome do arquivo continua em `v2.4` porque ele acompanha a linha minor, e esta é correção de campo dentro da seção 9, não alteração de escopo.

**Alterações desde 2.3.0:** expurgo do conhecimento analítico não autorado dos três playbooks, que passa a ser trabalho da Etapa do Conhecimento, com a fronteira do que fica declarada no critério de imutabilidade (D-067); toda entrada de múltiplo bloqueado com severidade `alerta` sai, inclusive a que passa no critério, porque a classificação é que é calibragem (D-068); nova RNF-013, conteúdo analítico não é escrito por agente (D-069); Etapa do Conhecimento entra na seção 8 entre a Fase 7 e a Fase 8, com nome e sem número, para não corromper citação de fase em arquivo append only (D-070); `modos`, `heuristicas_de_leitura` e `horizonte_projecao` voltam a opcionais, emendando a D-060 (D-071); `vida_util_reserva` vira subcampo da lista `ativos_produtivos` em Commodities, e R-204 passa a validar por ativo (D-072). RF-102 e RF-419 emendados em consequência.

**Alterações desde 2.2.0:** taxa em arquivo de conhecimento passa a texto entre aspas, porque YAML sem aspas entrega float (D-058); ausência deliberada de campo opcional se escreve com `null` explícito (D-059); `modos` passa a obrigatório no playbook, com setor de modo único declarando um modo, e `bancos-b3` e `commodities-b3` ganham o seu (D-060); conteúdo de conhecimento exibido ao usuário passa por filtro de RP-004, com quatro ocorrências valorativas corrigidas nos playbooks (D-061, D-062); campo `alertas` removido do playbook e conteúdo redistribuído entre heurística e múltiplo bloqueado (D-063). A seção 10 deixa de ser o log corrente, ver a nota no início dela.

**Alterações desde 2.1.0:** eliminação de flags booleanas de premissa, substituídas por derivação a partir da presença do valor (RF-421, D-040); coloração por sinal aritmético permitida, hierarquia visual por atratividade proibida (RF-911, D-041); ajuste de label em `modos` do playbook de Transmissão.

**Alterações desde 2.0.0:** esclarecimento de que ordenação solicitada pelo usuário é permitida (RF-907); obrigação de justificativa em toda implementação (RNF-010); inspeção adversarial de conformidade (RNF-011); autoridade de contestação do agente (RNF-012).

**Alterações desde 1.3.0:** composição de premissas por engine (CAPM) e tabela de sensibilidade; cenários nomeados até cinco, com ponderação de probabilidade definida pelo usuário; horizonte de projeção derivado de fato por setor; alertas de preço configuráveis; ingestão de conhecimento confirmada na v1 com área de anexo; correção da stack (Bun workspaces, sem pnpm); consolidação e renumeração dos requisitos.

> **Nota de renumeração:** os requisitos foram reagrupados e renumerados nesta versão. Referências a numeração anterior devem ser reconferidas. A partir daqui a numeração é estável.

---

## 1. Visão do Produto

O `valuation-simulator` é uma aplicação desktop que executa cálculos de valuation de ações de forma determinística e auditável, aplicando a metodologia correta para cada setor, empresa e circunstância, sob premissas escolhidas integralmente pelo usuário.

O sistema não recomenda investimentos. Ele faz o levantamento: identifica o que existe nos documentos, explica por que aquilo afeta o cálculo, mostra escala de referência, decompõe premissas em partes observáveis e calcula cenários alternativos. A escolha das premissas e a leitura do resultado permanecem com o usuário.

### 1.1. A tese central da arquitetura

O agente de IA nunca calcula e nunca escolhe premissa por julgamento.

| Camada | Responsável | Faz | Não faz |
|---|---|---|---|
| Classificação | Agente e playbooks | Identifica setor e modelo de negócio | Ignora restrições do playbook |
| Seleção de modelo | Agente, com confirmação | Propõe modelo da lista habilitada, com justificativa | Escolhe fora da lista |
| Extração | Agente | Lê documentos, devolve dado com procedência | Produz número sem fonte |
| Orientação | Heurísticas, notas, eventos | Alerta, contextualiza, oferece cenário | Escolhe valor de premissa |
| Composição | Engines auxiliares | Deriva premissa de fatos mais escolhas do usuário | Escolhe as partes pelo usuário |
| Cálculo | Engines | Executa matemática determinística | Interpreta contexto |
| Apresentação | Electron | Exibe resultado, cenários e auditoria | Ordena por atratividade |

### 1.2. A linha que define o produto

O sistema faz o levantamento completo e para antes da conclusão.

| Ação | Permitido |
|---|---|
| "Existe provisão de R$ X registrada nas notas, item 24" | Sim. Fato com procedência |
| "Provisão reduz o fluxo projetado; se revertida, o efeito não se materializa" | Sim. Explicação de mecanismo |
| "Faixa observada entre analistas do setor: 9% a 14%" | Sim. Observação agregada |
| "A NTN-B 2035 paga 10,8% ao ano nesta data" | Sim. Fato de mercado |
| "Com taxa de 11% o preço teto é R$ 41,80; com 13%, R$ 37,50" | Sim. Aritmética repetida |
| "Você atribuiu 70% de chance ao cenário B; valor ponderado R$ 41,69" | Sim. Peso definido pelo usuário |
| "Considere adotar 5% em vez de 12%" | Não. Análise de valor mobiliário |
| "O cenário mais provável é o B" | Não. Juízo sobre desfecho futuro |

A distinção operante não é entre exibir ou não exibir número. É entre **derivar número de fato e de escolha do usuário** e **escolher número por julgamento próprio**. A primeira o sistema faz o quanto for útil. A segunda não faz nunca.

### 1.3. A tríade do conhecimento

| Bloco | O que é | Origem | Auto-preenche |
|---|---|---|---|
| Fatos | Números da companhia e do mercado | Documentos, providers | Sim, sempre com procedência |
| Contexto | Onde olhar, o que existe, o que mudou | Material ingerido, análise própria | Sim, vira alerta ou cenário |
| Premissas | Escolhas de projeção e de risco | Exclusivamente o usuário | Nunca por julgamento do sistema |

### 1.4. Camadas de conhecimento

Do geral ao específico, com precedência crescente:

```
Geral                   ->  vale em todo setor            (valor presente de fluxo futuro)
  └─ Playbook setorial  ->  metodologia do setor          (transmissao-energia-b3)
       └─ Nota de ativo ->  característica estrutural     (companhia verticalizada)
            └─ Evento   ->  circunstância temporária      (passivo em discussão)
```

As camadas somam: num cálculo valem os itens gerais, os do playbook do setor e as notas e eventos vigentes do ativo, e o resultado diz o que cada uma trouxe (RF-126). Camada mais específica restringe a mais geral. Nenhuma contraria regras duras. A camada geral não tem arquivo próprio: é o mecanismo de cálculo ou a heurística em arquivo próprio que declara `escopo: geral` no lugar da lista de playbooks, e se liga à premissa pelo conceito que cada playbook declara (RF-125, D-135).

### 1.5. Modelo de distribuição

Três modos de uso, com o mesmo core e as mesmas restrições (D-118). Modo repositório: quem clona o repositório recebe engines, playbooks e conhecimento e opera com o agente que já usa, seguindo o guia do agente operador; o cálculo é feito por um comando do projeto, e o agente escreve só numa pasta de análise fora do versionamento. Modo app: aplicação Electron rodando localmente, sem LLM embutido e sem chave de API, com servidor MCP ao qual o usuário conecta o agente que já possui (Claude Code, Codex, Antigravity ou equivalente). Modo site: futuro, fora do escopo da v1. Público da v1: desenvolvedor. Endpoint de LLM configurável fica para v2, com core idêntico.

---

## 2. Escopo

### 2.1. Dentro do escopo da v1

Mercado B3, moeda BRL, setores de Transmissão, Bancos e Commodities. Busca automática com fallback manual guiado. Cotação viva durante o pregão, com variação do dia e DY. Servidor MCP. Base de conhecimento em quatro camadas, do geral ao específico (geral, playbook, nota de ativo, evento, seção 1.4), com heurística de leitura e mecanismo de cálculo de escopo geral ou ligados a playbooks (RF-106, RF-125, D-120, D-135), com pipeline de ingestão e área de anexo. Composição de premissas por CAPM e tabela de sensibilidade. Até cinco cenários nomeados, com ponderação opcional. Alertas de preço configuráveis. Snapshot de auditoria imutável. Persistência em SQLite.

### 2.2. Fora do escopo da v1

Mercados internacionais. Multimoeda na interface. Hospedagem web e multiusuário. Chat embutido e endpoint de LLM configurável (v2). Criação de playbooks e heurísticas pela interface (permanece via ingestão e commit). Mais de cinco cenários por ativo. Demais setores do guia: Saneamento, Imobiliário e REITs, Varejo, Saúde, Logística.

### 2.3. Restrições permanentes

| ID | Restrição |
|---|---|
| RP-001 | Nenhuma recomendação de compra, venda ou manutenção |
| RP-002 | Nenhum ranking proprietário nem ordenação padrão por atratividade |
| RP-003 | Nenhuma premissa com valor default preenchido pelo sistema |
| RP-004 | Nenhuma linguagem valorativa sobre ativo ou decisão ("barato", "oportunidade", "injusto") |
| RP-005 | Todo número exibido é rastreável a fato com procedência, a escolha do usuário, ou a aritmética sobre ambos |
| RP-006 | Nenhum componente sugere valor de premissa para ativo específico |
| RP-007 | Nenhum cenário é qualificado como mais provável pelo sistema |
| RP-008 | A base de conhecimento não se altera em tempo de execução |

Estas restrições são referenciadas ao longo do documento em vez de repetidas. Um requisito que cite RP-006, por exemplo, herda a proibição integral.

---

## 3. Atores

| Ator | Papel |
|---|---|
| Usuário | Opera o app e fornece todas as premissas |
| Agente externo | LLM do usuário, via MCP ou operando o repositório clonado (D-118). Classifica, propõe modelo, extrai, contextualiza |
| Curador | O usuário em papel distinto: revisa e aprova conhecimento ingerido |
| Core | Processo Bun, dono exclusivo do SQLite. Executa engines e valida regras |
| Providers | brapi (cotação, proventos, série histórica), BCB (PTAX), Tesouro (curva de juros), CVM/RAD (documentos) |

---

## 4. Arquitetura

```
Bun core (processo único, dono exclusivo do SQLite)
├── Elysia HTTP  --Eden-->  Electron renderer (React + TanStack Query)
├── MCP server    <-------  Agente do usuário
├── Engines        (funções puras, decimal.js, sem I/O)
│   ├── Valuation  (fcff_por_concessao, ddm, excess_return, fcff_normalizado, sotp)
│   └── Auxiliares (calcular_ke, calcular_beta, sensibilidade, ponderar_cenarios)
├── Validadores    (regras duras executáveis)
├── Conhecimento   (YAML no repo, carregado no boot)
│   ├── Playbooks setoriais
│   ├── Heurísticas de leitura e faixas de referência
│   ├── Notas de ativo
│   └── Registro de eventos
├── Cache externo  (SQLite com TTL)
├── Vigia          (alertas de preço configurados pelo usuário)
└── Providers      (atrás de interface, substituíveis)

/ingest  ---- pipeline offline, fora do runtime ----> proposta > revisão > commit
```

**Invariantes.** O renderer nunca acessa o SQLite diretamente. A ingestão nunca escreve conhecimento automaticamente. Verificação web sinaliza obsolescência e nunca altera dado usado em cálculo.

### 4.1. Stack

| Camada | Tecnologia |
|---|---|
| Monorepo | Bun workspaces (via `package.json`) |
| Frontend | React, TypeScript, Vite, TanStack Query |
| Backend | Elysia sobre Bun, Eden para tipagem end-to-end |
| Desktop | Electron |
| Banco | SQLite (`bun:sqlite`) via Drizzle, schema portável para Postgres |
| Precisão numérica | `decimal.js`, obrigatório (RNF-001) |
| Validação | Zod, para engines e arquivos de conhecimento |
| Testes | Vitest com mutation testing |

---

## 5. Requisitos Funcionais

### 5.1. Base de Conhecimento

O conhecimento vive em YAML versionado no repositório e é carregado no boot. Os schemas completos estão nos exemplos desta seção e na seção 9; os requisitos abaixo tratam de comportamento, não de campos.

| ID | Requisito |
|---|---|
| RF-101 | Todo conhecimento é carregado e validado no boot. Arquivo malformado impede a inicialização com erro explícito |
| RF-102 | Playbook setorial define detecção, múltiplos bloqueados, modelos habilitados, regras duras, inputs obrigatórios e premissas. Premissa pode declarar o `conceito` que representa, como taxa de desconto ou crescimento na perpetuidade, e um conceito aparece em no máximo uma premissa do playbook (D-135, D-138). Conceito declarado tem que ser apontado por pelo menos um mecanismo de cálculo ou heurística de escopo geral, em `conceito_relacionado` (D-139). Horizonte de projeção é declarado quando o setor o deriva de fato. Para modelo cuja engine nomeia campos pelo papel, o playbook declara, em `campos_da_engine`, qual campo seu faz cada papel da engine e com que nome cada papel da saída aparece no resultado (D-140, D-141). A engine pode ter um grupo opcional de papéis, que o playbook declara inteiro ou não declara: na `ddm`, o capital disponível inicial na entrada, e o ajuste aplicado e o capital disponível do fim no resultado (D-142). Os múltiplos bloqueados podem ser declarados como ausência temporária, com `null`, quando não há conteúdo de curador; lista vazia não é aceita (D-142). Modos de granularidade e heurísticas de leitura são opcionais e são autorados na Etapa do Conhecimento (D-071) |
| RF-103 | Todo input obrigatório declara `onde_encontrar`, com instrução de localização na documentação da companhia. Pode declarar `ajuda`, que diz o que o campo é, com as restrições da `ajuda` de premissa (RF-112, D-131) |
| RF-104 | Múltiplo bloqueado declara severidade (`bloqueio_total` ou `alerta`) e motivo exibível. Múltiplo bloqueado não é exibido; em seu lugar aparece o motivo |
| RF-105 | Modo de granularidade reduzida exige aviso obrigatório exibido antes da seleção. O aviso não qualifica probabilidade de desfecho (RP-007, D-153) |
| RF-106 | Heurística de leitura declara onde olhar, o que verificar, por que importa, severidade (`informativo` ou `bloqueia_ate_ciente`) e confiança (`alta`, `media`, `baixa`). `fonte` é opcional. É preenchida quando o `o_que_verificar` ou o `por_que_importa` afirma fato de uma companhia determinada ou disposição de norma (D-108, D-152). Texto que diz, em termos gerais, o que um tipo de documento publica e como isso pesa no cálculo não afirma nenhum dos dois, venha a redação de material de autor ou da conferência em documento da companhia, e a heurística fica sem `fonte` (D-131): o registro da conferência fica na decisão que aprovou o item ou em registro de conferência em `docs/pesquisa/`. Percentual, número decimal e valor em reais em `o_que_verificar` e em `por_que_importa` só são aceitos quando a heurística tem `fonte`; em `onde_olhar`, percentual e valor em reais não são aceitos, e número decimal é (D-111). `o_que_verificar` e `por_que_importa` não qualificam probabilidade de desfecho (RP-007, D-125). Heurística em arquivo próprio declara `playbooks`, lista com pelo menos um id de playbook existente, ou `escopo: geral`, um dos dois (D-131, D-135). Com `playbooks`, `campo_relacionado`, quando declarado, tem que ser premissa do usuário em todos os playbooks da lista. Com `escopo: geral`, `campo_relacionado` não é aceito, e `conceito_relacionado`, quando declarado, tem que ser o `conceito` de premissa de pelo menos um playbook. O nome do arquivo em pasta própria é o `id`, e o `id` não se repete na pasta (D-132) |
| RF-107 | Heurística pode vincular-se a uma premissa por `campo_relacionado`, e então o alerta aparece junto ao campo no momento do preenchimento. Heurística de escopo geral se vincula por `conceito_relacionado`, e o alerta aparece junto à premissa que declara esse conceito em cada playbook (D-135) |
| RF-108 | Heurísticas com `divergencia: true` apresentam as visões conflitantes lado a lado, sem que o sistema escolha uma |
| RF-109 | Nota de ativo registra característica estrutural de uma empresa. Pode restringir modelos habilitados e adicionar heurísticas. Não pode ampliar a lista de modelos, alterar regras duras ou múltiplos bloqueados. A `justificativa` não qualifica probabilidade de desfecho (RP-007, D-153) |
| RF-110 | Evento registra circunstância temporária e exige `validade_ate` e `revisar_em`. Evento sem prazo é rejeitado na ingestão. Evento vencido é ocultado automaticamente |
| RF-111 | Evento descreve fato e mecanismo. Não qualifica probabilidade de desfecho (RP-007) |
| RF-112 | Nenhum item de conhecimento contém valor de premissa (RP-006). A `ajuda` de premissa e a de input do playbook também não qualificam probabilidade de desfecho (RP-007, D-125, D-131) |
| RF-113 | Faixa de referência declara mínimo e máximo, na unidade da premissa, número de observações, base, confiança e data, e, quando a premissa é taxa ou crescimento, se está em termos nominais ou reais. É sempre setorial e agregada, nunca por ativo individual, e entra no playbook do setor em que a fonte usou o valor. Agregada quer dizer observações de pelo menos duas fontes independentes; o número de observações conta uma por fonte, e a atribuição que uma fonte faz a terceiro não conta como fonte. A `base` descreve o tipo de fonte, sem nome de autor (D-108). Valor que a fonte calibrou dentro do próprio método não entra como observação (D-112, D-115). O `aviso` da faixa não qualifica probabilidade de desfecho (RP-007, D-153) |
| RF-114 | Faixa com data superior a 12 meses é exibida marcada como desatualizada |
| RF-115 | Valor digitado fora da faixa gera indicação informativa e não impede o prosseguimento. Quando a premissa é taxa ou crescimento, a indicação só é gerada se a faixa estiver nos mesmos termos, nominais ou reais, do cálculo (D-114) |

> **Por que RF-113 proíbe faixa por ativo.** Faixa para um ativo específico é indistinguível de recomendação de premissa para aquele ativo. A agregação setorial preserva o caráter de observação.

> **Por que RF-109 proíbe bypass de regra dura.** Se uma nota puder desligar uma regra dura, toda proteção do sistema torna-se opcional, bastando redigir a nota. Caso um caso real exija exceção, a regra dura está mal formulada e deve ser corrigida no playbook.

> **Por que RF-110 exige prazo.** Conhecimento sem data de expiração apodrece em silêncio. Se não é possível dizer quando o fato deixa de valer, provavelmente não é evento e sim característica estrutural, cujo lugar é a nota de ativo.

#### Formato do alerta contextual

Todo alerta gerado por heurística, nota ou evento segue quatro blocos. A estrutura existe para que o alerta informe sem concluir.

| ID | Requisito |
|---|---|
| RF-116 | O alerta contém, nesta ordem: o que foi identificado (obrigatório; quando é fato de documento da companhia ou disposição de norma, com a procedência completa, RF-304); por que afeta o cálculo (mecanismo, obrigatório); contexto de escala (faixa, quando existir); ação disponível (oferta de cenário, quando aplicável). A `fonte` da heurística, quando preenchida, é exibida junto (D-108) |
| RF-117 | Nenhum bloco contém valor numérico sugerido de premissa (RP-006) nem adjetivo valorativo (RP-004) |

**Exemplo conforme:**

> **Passivo contingente identificado.** Provisão de R$ X registrada no 3T26 (Notas Explicativas, item 24, pág. 47). A companhia classifica o risco de perda como *possível*; o processo está em discussão administrativa.
>
> **Por que afeta o cálculo.** A provisão reduz o fluxo de caixa projetado. Caso a discussão seja revertida, o efeito não se materializa.
>
> **Faixa observada no setor.** Taxa de desconto entre 9% e 14% (7 observações, atualizado 08/2026).
>
> Calcular nos dois cenários: com provisão mantida e com reversão.

#### Ingestão e obsolescência

| ID | Requisito |
|---|---|
| RF-118 | A interface oferece área de anexo para ingestão, aceitando PDF, texto, markdown e imagem |
| RF-119 | Conteúdo anexado é depositado em `/ingest`, fora do runtime, e tratado como de procedência confiável |
| RF-120 | O agente produz proposta estruturada de heurísticas, notas, eventos, conflitos e lacunas |
| RF-121 | A proposta nunca é aplicada automaticamente. Exige revisão do curador, incremento de versão e commit (RP-008) |
| RF-122 | Proposta que contenha valor sugerido de premissa é rejeitada automaticamente na validação (RP-006) |
| RF-123 | Conflito entre fontes é resolvido pelo curador: uma prevalece, ou ambas coexistem com `divergencia: true` |
| RF-124 | O agente pode consultar a web para verificar se nota ou evento permanece válido, quando `revisar_em` está vencido. A verificação sinaliza e nunca altera conhecimento ou dado de cálculo |

> **Por que a verificação não atualiza.** Se resultado de busca alterasse o cálculo automaticamente, o mesmo valuation produziria números distintos em dias distintos sem alteração de premissa, invalidando a reprodutibilidade (RF-801).

#### Mecanismo de cálculo

| ID | Requisito |
|---|---|
| RF-125 | Mecanismo de cálculo explica o efeito de uma premissa ou de uma parte do modelo no resultado, do que uma premissa é composta, ou o que usar uma premissa supõe. Os mecanismos se leem em conjunto, e cada um não precisa dizer, sozinho, o efeito no resultado (D-127). Declara `id`, `texto` e `playbooks` ou `escopo: geral`, um dos dois (D-135). Com `playbooks`, lista com pelo menos um id, cada um tem que existir; pode declarar `modelo`, que precisa estar entre os modelos habilitados de todos os playbooks da lista, e `campo_relacionado`, que precisa ser premissa do usuário em todos eles. Com `escopo: geral`, `campo_relacionado` não é aceito; pode declarar `conceito_relacionado` e `modelo`, e se aplica a todo playbook que tem premissa com aquele `conceito` e habilita aquele modelo, e a todo playbook quando não declara nenhum dos dois. Item de escopo geral tem que valer em pelo menos um playbook: algum playbook tem premissa com o conceito, algum habilita o modelo, e, declarados os dois, o mesmo playbook tem os dois (D-135, D-138). Item que depende de dois conceitos ao mesmo tempo não cabe no escopo geral e continua com lista (D-138). Vários mecanismos podem apontar o mesmo campo, e um mecanismo pode não apontar campo nenhum. Não aponta documento, não tem severidade e não gera alerta (RF-106, RF-116). Nenhum campo de texto contém percentual, número decimal ou valor em reais (RF-112) nem vocabulário valorativo (RP-004), nem qualificação de probabilidade de desfecho (RP-007, D-125). Não liga característica de empresa a ponta de faixa de referência nem marca ponto dentro dela (D-120). O nome do arquivo em pasta própria é o `id`, e o `id` não se repete na pasta (D-132) |

> **Por que mecanismo não é heurística.** A heurística diz onde ler no documento e do que desconfiar, e por isso aponta documento e gera alerta. O mecanismo diz o que o valor faz na conta, e não depende de documento nenhum. Forçar um no formato do outro obrigaria a preencher campo com conteúdo que ninguém pediu (RNF-013).

#### Cobertura por camada

| ID | Requisito |
|---|---|
| RF-126 | O resultado de um cálculo diz o que cada camada de conhecimento trouxe, na ordem da seção 1.4: geral, playbook, nota de ativo e evento. Cada item sai com o tipo, o `id` e o campo a que se liga, sem texto livre da base, e `id` e campo copiados passam pelos filtros de vocabulário valorativo, de valor de premissa e de probabilidade. Camada sem item aparece dizendo, por extenso, que veio vazia, e a frase descreve a base, e não a empresa. As camadas de nota de ativo e de evento são consultadas pelo ativo informado na entrada; sem ele, saem como não consultadas, o que é diferente de vazias. Nota de ativo entra quando não declara `playbook` ou declara o do cálculo, e a que restringe os modelos e não inclui o modelo pedido faz o cálculo ser recusado (RF-109, RF-206). Evento entra quando está vigente na data do cálculo, no horário de Brasília, gravada no resultado (RF-110). A base inteira é validada antes, e nada é calculado se algo reprova. Nota ou evento cujo `ativo` difere do ticker pedido só por caixa ou por separador também faz o cálculo parar, em vez de a camada sair vazia (RF-101, D-135, D-139) |

### 5.2. Classificação e Seleção de Modelo

| ID | Requisito |
|---|---|
| RF-201 | O agente classifica o ativo pelos critérios de detecção dos playbooks e retorna sugestão com justificativa |
| RF-202 | O usuário confirma ou sobrescreve a classificação antes de qualquer cálculo |
| RF-203 | Ativo sem playbook correspondente não tem cálculo. No lugar de só rejeitar, a ferramenta entrega o levantamento geral: os itens de escopo geral, os playbooks que existem e a informação de que nenhum cobre o ativo, sem número (D-136). No modo repositório o levantamento tem comando próprio, que não classifica o ativo: a falta de playbook é declarada por quem pede, e o comando recusa o ativo que a base liga a um playbook (D-139) |
| RF-204 | Playbooks declaram `nao_confundir_com`, exibido na confirmação |
| RF-205 | O agente propõe qual modelo utilizar dentro da lista habilitada, com justificativa escrita, sujeita a confirmação do usuário |
| RF-206 | O agente não propõe modelo fora da lista habilitada pelo playbook ou restringida por nota de ativo |

### 5.3. Dados e Procedência

| ID | Requisito |
|---|---|
| RF-301 | O sistema tenta busca automática dos inputs obrigatórios nas fontes configuradas |
| RF-302 | Dado não localizado gera pendência acompanhada do texto `onde_encontrar` |
| RF-303 | O usuário resolve pendência por upload de documento ou digitação direta |
| RF-304 | Todo dado extraído carrega procedência (`documento`, `pagina`, `trecho_original`). Dado sem procedência é rejeitado pelo core, qualquer que seja a origem |
| RF-305 | O usuário revisa e confirma os dados extraídos antes da execução |
| RF-306 | Dado pode carregar ressalva vinculada a heurística, exibida na conferência |
| RF-307 | Quando heurística identifica valor ajustado além do reportado, ambos são gravados e o usuário escolhe qual usar |
| RF-308 | Documentos enviados são armazenados localmente e reutilizados em cálculos futuros |

### 5.4. Premissas

| ID | Requisito |
|---|---|
| RF-401 | Toda premissa inicia vazia (RP-003). O cálculo é bloqueado enquanto houver premissa obrigatória não preenchida |
| RF-402 | Nenhum componente do sistema propõe valor de premissa para ativo específico (RP-006) |
| RF-403 | Premissas podem ser salvas como preset nomeado e reaplicadas. Presets de terceiros são rotulados como externos, editáveis e nunca pré-selecionados |
| RF-404 | O sistema exibe, como contexto: série histórica quando disponível, faixa setorial quando existir, e tabela de sensibilidade |

#### Composição de premissa

Premissa composta é derivada de fatos e de escolhas do usuário por engine determinística. O número resultante não é julgamento do sistema, e sim aritmética sobre partes identificadas.

| ID | Requisito |
|---|---|
| RF-405 | Premissa pode declarar `composicao_disponivel`, oferecendo ao usuário montá-la por partes em vez de digitar o valor final |
| RF-406 | A composição de custo de capital próprio segue CAPM: `Ke = Rf + (beta × ERP) + premio_adicional` |
| RF-407 | `Rf` é fato: taxa de título público de prazo compatível, buscada com data e fonte |
| RF-408 | `beta` é fato: calculado pela engine `calcular_beta` sobre série histórica de preços, com janela declarada |
| RF-409 | `ERP` e `premio_adicional` são escolhas do usuário, exibidas com faixa histórica quando disponível |
| RF-410 | O valor composto é exibido com a decomposição visível, e cada parte é rastreável (RP-005) |
| RF-411 | A composição é opcional. O usuário pode digitar o valor final diretamente |
| RF-412 | Engines de composição obedecem às mesmas regras das engines de valuation (RF-501) |

**Exemplo de decomposição exibida:**

```
Taxa de desconto (Ke)
├── Taxa livre de risco        10,8%   fato: NTN-B 2035, 24/08/2026
├── Beta (janela 60 meses)      0,72   fato: calculado
├── Prêmio de risco de mercado     ?   escolha sua (faixa histórica: 4% a 7%)
└── Prêmio adicional               ?   escolha sua
                                ─────
Ke resultante                       ?
```

#### Sensibilidade

| ID | Requisito |
|---|---|
| RF-413 | O sistema oferece tabela de sensibilidade antes da definição da premissa, repetindo o cálculo em pontos de uma grade |
| RF-414 | A grade é aritmética sobre a premissa variada, sem indicação de ponto preferencial (RP-006) |
| RF-415 | Sensibilidade é ferramenta de exploração e não gera snapshot |

#### Horizonte de projeção

| ID | Requisito |
|---|---|
| RF-416 | O horizonte é derivado de fato sempre que o setor permitir, e não constitui premissa do usuário nesses casos |
| RF-417 | Transmissão: horizonte de cada concessão é a respectiva data de vencimento contratual |
| RF-418 | Commodities: horizonte é limitado pela vida útil de reserva declarada pela companhia |
| RF-419 | Bancos: o horizonte não é derivado de fato, porque não há contrato nem reserva definindo prazo, e portanto é premissa do usuário (RF-416), obrigatória e sem default. Faixa de referência de horizonte, quando existir, segue a RF-113 e é exibida separada do campo, sem horizonte pré-selecionado (D-112) |
| RF-420 | Horizonte que exceda o fato derivado é bloqueado por regra dura do playbook correspondente |
| RF-421 | Flag booleana de premissa é proibida. A inclusão ou exclusão de um efeito é derivada da presença do valor correspondente informado pelo usuário |
| RF-422 | Premissa de projeção, a que descreve um ano do caminho explícito, entra como lista com um valor por ano do horizonte. Ficam escalares o horizonte, os termos nominais ou reais, o custo de capital próprio e as premissas da perpetuidade. Valor único, duas fases e convergência são atalhos de preenchimento, aplicados por ação explícita e nenhum pré-selecionado (D-116) |

### 5.5. Engines e Regras Duras

| ID | Requisito |
|---|---|
| RF-501 | Engines são funções puras: sem I/O, sem rede, sem relógio, sem aleatoriedade |
| RF-502 | Cada engine declara schema Zod de entrada e de saída |
| RF-503 | Toda aritmética monetária usa `decimal.js`. `number` é proibido para valores financeiros (RNF-001) |
| RF-504 | Engine retorna resultado desagregado por etapa, não apenas o valor final |
| RF-505 | Toda engine tem cobertura validada por mutation testing. Alteração exige incremento de versão |
| RF-506 | Cada regra dura de playbook referencia um validador TypeScript executável, com teste próprio cobrindo aprovação e rejeição |
| RF-507 | Validadores de entrada executam antes da engine. Regra dura que a engine cumpre por construção tem guarda de saída, executada sobre o resultado desagregado antes de ele ser devolvido. Falha em qualquer dos dois aborta o cálculo com erro estruturado contendo id da regra, mensagem e motivo metodológico (D-121) |
| RF-508 | Regra dura não é contornável por instrução do agente, configuração do usuário, nota de ativo ou evento |
| RF-509 | Condição de regra dura que o cálculo não confere, ou que o modelo não representa, sai junto do resultado como limite declarado, com identificador e texto fixos, que não dependem da entrada. O limite declarado diz o que não foi conferido, e não substitui validador: o que o cálculo consegue conferir continua sendo regra dura (D-140, D-142) |

**Engines de valuation:** `fcff_por_concessao`, `ddm`, `excess_return`, `fcff_normalizado`, `sotp`.
**Engines auxiliares:** `calcular_ke`, `calcular_beta`, `sensibilidade`, `ponderar_cenarios`.

**Validadores da v1:**

| ID | Validador | Playbook |
|---|---|---|
| R-001 | `validarPerpetuidadeZero` | Transmissão |
| R-002 | `validarFimDeFluxoNaConcessao` | Transmissão |
| R-003 | `validarValorResidual` | Transmissão |
| R-101 | `validarSemEnterpriseValue` | Bancos |
| R-102 | `validarRetencaoRegulatoria` | Bancos |
| R-103 | `validarSpreadROEKe` | Bancos |
| R-104 | `validarCrescimentoMenorQueKe` | Bancos |
| R-105 | `validarExigenciaCapitalPrincipal` | Bancos |
| R-106 | `validarCapitalPrincipalDepoisDoDividendo` | Bancos |
| R-201 | `validarPrecoNormalizadoInformado` | Commodities |
| R-202 | `validarCambioNormalizado` | Commodities |
| R-203 | `validarBreakeven` | Commodities |
| R-204 | `validarHorizonteVsReserva` | Commodities |
| R-301 | `validarSolvenciaMinima` | Seguradoras |
| R-302 | `validarCoberturaDasProvisoes` | Seguradoras |
| R-303 | `validarCapitalDepoisDoDividendo` | Seguradoras |
| R-304 | `validarCrescimentoMenorQueKe` | Seguradoras |
| R-305 | `validarSpreadROEKe` | Seguradoras |
| R-306 | `validarRetencaoRegulatoria` | Seguradoras |

### 5.6. Cenários

Cenário é o mecanismo que substitui sugestão de premissa. Onde caberia uma dica de valor, há resultados calculados lado a lado.

| ID | Requisito |
|---|---|
| RF-601 | Um ativo comporta até cinco cenários salvos, nomeados livremente pelo usuário |
| RF-602 | Cenário difere de outro por premissa ou por tratamento de evento. Todos compartilham os mesmos fatos extraídos |
| RF-603 | O sistema não indica qual cenário é mais provável nem atribui probabilidade por conta própria (RP-007) |
| RF-604 | A interface exibe diferença absoluta e percentual entre cenários, atribuída à premissa ou evento que a originou |
| RF-605 | O usuário pode atribuir peso de probabilidade a cada cenário; a engine `ponderar_cenarios` calcula o valor ponderado |
| RF-606 | Os pesos são identificados como definidos pelo usuário sempre que o valor ponderado é exibido |
| RF-607 | Ponderação é opcional. Sem pesos, os cenários são exibidos sem valor consolidado |
| RF-608 | Evento com `apresenta_cenarios` oferece automaticamente cenário adicional |
| RF-609 | Todos os cenários de um cálculo integram um único snapshot |

**Exemplo de ponderação:**

```
Cenário A (provisão mantida)    R$ 38,40    peso 30%   definido por você
Cenário B (reversão)            R$ 43,10    peso 70%   definido por você
                                ─────────
Valor ponderado                 R$ 41,69
```

### 5.7. Mercado, Proventos e Vigia

| ID | Requisito |
|---|---|
| RF-701 | Toda leitura externa passa pelo cache com TTL. Nenhum consumidor chama provider diretamente |
| RF-702 | TTL por classe: cotação 60s, proventos 24h, curva de juros 24h, documentos permanente |
| RF-703 | Atualização automática ocorre apenas durante pregão e apenas para ativos em watchlist ou visíveis em tela |
| RF-704 | O sistema mantém calendário de feriados B3, distinto do calendário nacional |
| RF-705 | Fora do pregão, exibe o último fechamento com indicação de mercado fechado. Nunca exibe variação zero |
| RF-706 | Falha de provider aplica backoff. Três falhas consecutivas suspendem a chave por cinco minutos |
| RF-707 | Falha de rede nunca produz tela de erro: exibe o último valor conhecido com a idade do dado |
| RF-708 | Providers ficam atrás de interface e são substituíveis sem alteração do restante |
| RF-709 | Providers da v1 cobrem cotação, proventos, série histórica de preços, PTAX e curva de juros |
| RF-710 | DY padrão: proventos com data-com nos últimos 365 dias divididos pela cotação atual. Definições alternativas selecionáveis em configurações |
| RF-711 | A definição de DY vigente é exibida junto ao número, sempre |
| RF-712 | O sistema calcula e armazena DY bruto e líquido para pessoa física, alternáveis na exibição. JCP e dividendo são armazenados segregadamente |
| RF-713 | DY é bloqueado como métrica decisória no playbook de Commodities |

#### Alertas de preço

| ID | Requisito |
|---|---|
| RF-714 | O usuário configura alertas por preço absoluto, por upside percentual sobre o preço teto que ele calculou, ou por DY acima de um patamar |
| RF-715 | O texto do alerta é factual e informa o gatilho e a data em que foi definido pelo usuário. Não contém linguagem valorativa (RP-004) |
| RF-716 | Alertas disparam com o app aberto e como catch-up no boot. A interface informa essa limitação ao configurar |
| RF-717 | Alerta vinculado a preço teto referencia o snapshot que o originou |

### 5.8. Auditoria

| ID | Requisito |
|---|---|
| RF-801 | Todo cálculo gera snapshot imutável e reprodutível: mesmos inputs e versões produzem resultado idêntico |
| RF-802 | O snapshot registra: fatos com procedência; premissas do usuário e sua composição, quando houver; versões de playbook, engine e base de conhecimento; modelo selecionado com justificativa; modo de granularidade; horizonte e sua origem; heurísticas, notas e eventos acionados; faixas exibidas; cenários e pesos; verificações de obsolescência realizadas; cotação congelada com timestamp e fonte; resultado desagregado |
| RF-803 | Engines nunca leem cache ao vivo. A cotação é congelada no instante da execução |
| RF-804 | Reexecução gera novo snapshot e nunca sobrescreve o anterior |
| RF-805 | O snapshot é exportável em formato legível |

> **Por que RF-802 é extenso.** Reprodutibilidade exige que tudo que influenciou o número esteja no registro, inclusive o contexto que o usuário viu ao decidir. Um snapshot que registre só os inputs não permite reconstruir por que aquela premissa foi escolhida.

### 5.9. Interface

| ID | Requisito |
|---|---|
| RF-901 | **Home e Busca.** Pesquisa de ativos B3, marcação de acompanhamento, atalho para cálculo |
| RF-902 | **Fundamentos.** Confirmação do modelo proposto, seleção de modo, conferência de dados com procedência, alertas contextuais, composição de premissas, faixas, sensibilidade e pendências |
| RF-903 | **Resultados.** Listagem com preço, variação do dia, DY, preço teto e upside. Ativos com múltiplos cenários exibem todos, com valor ponderado quando houver pesos |
| RF-904 | **Conhecimento.** Área de anexo para ingestão, lista de propostas pendentes de revisão e fila de itens com `revisar_em` vencido |
| RF-905 | **Configurações.** Definição de DY, bruto ou líquido, fontes de dados, alertas de preço e conexão MCP |
| RF-906 | Upside é exibido como resultado aritmético e descrito como aritmética |
| RF-907 | Ordenação padrão da listagem é alfabética (RP-002). Ordenação solicitada pelo usuário, por clique em cabeçalho de coluna, é permitida em qualquer coluna, inclusive upside e DY |
| RF-908 | Cada linha dá acesso ao snapshot correspondente |
| RF-909 | Alerta de severidade `bloqueia_ate_ciente` exige confirmação de leitura antes do cálculo |
| RF-910 | Nota ou evento vencido é ocultado e não aparece como vigente |
| RF-911 | Coloração por sinal aritmético é permitida e aplicada uniformemente a todo número com sinal. Hierarquia visual por atratividade é proibida: nenhum badge, ícone, realce de linha ou agrupamento destaca ativo por upside, DY ou métrica equivalente (RP-002) |

### 5.10. Servidor MCP

| Ferramenta | Função |
|---|---|
| `buscar_ativo` | Localiza ativo por ticker ou razão social |
| `classificar_setor` | Retorna playbook sugerido com justificativa |
| `obter_playbook` | Devolve o playbook completo |
| `obter_heuristicas` | Retorna heurísticas aplicáveis ao documento em análise |
| `obter_contexto_ativo` | Retorna notas e eventos vigentes para o ticker |
| `propor_modelo` | Registra proposta de modelo com justificativa, para confirmação |
| `listar_inputs_faltantes` | Retorna pendências com `onde_encontrar` |
| `registrar_dado_extraido` | Grava fato com procedência obrigatória |
| `registrar_ressalva` | Vincula heurística acionada a um dado extraído |
| `listar_premissas_pendentes` | Retorna premissas não preenchidas, com faixa e composição disponível |
| `calcular_sensibilidade` | Executa a grade de sensibilidade sobre uma premissa |
| `verificar_obsolescencia` | Sinaliza notas e eventos vencidos ou com indício de mudança |
| `executar_valuation` | Dispara validadores e engine, retorna snapshot |
| `obter_snapshot` | Recupera snapshot por id |
| `listar_resultados` | Lista cálculos realizados |

| ID | Requisito |
|---|---|
| RF-1001 | Ferramentas MCP são o único canal de escrita disponível ao agente no modo app. No modo repositório, o agente escreve só na pasta de análise fora do versionamento, e o cálculo passa pelo comando do projeto, que marca o resultado, com o hash do commit, quando há arquivo modificado em relação ao commit em `packages/`, `conhecimento/`, `tools/`, `package.json`, `bun.lock`, `tsconfig.base.json`, `bunfig.toml`, `.gitignore` ou `docs/premissas-de-interpretacao-*.md`, inclusive arquivo novo e arquivo escondido do índice, ou quando nenhuma branch remota contém o commit; fora de repositório git, o resultado sai com integridade não verificável (D-118, D-122) |
| RF-1002 | Nenhuma ferramenta aceita valor calculado pelo agente. Apenas fatos com procedência |
| RF-1003 | Nenhuma ferramenta permite gravar premissa em nome do usuário (RP-006), nem criar ou alterar playbook, heurística, nota, evento ou faixa (RP-008) |
| RF-1004 | Alterações de estado via MCP refletem no Electron sem recarga manual |

---

## 6. Requisitos Não Funcionais

| ID | Requisito |
|---|---|
| RNF-001 | **Precisão numérica.** Valores financeiros usam `decimal.js` em memória e string no armazenamento. `number` é proibido. Decisão irreversível na prática |
| RNF-002 | **Portabilidade de banco.** Schema Drizzle migra para Postgres sem reescrita de queries |
| RNF-003 | **Determinismo.** Nenhuma engine acessa relógio, rede ou aleatoriedade |
| RNF-004 | **Instalação.** Empacotamento Electron sem dependência de serviço externo |
| RNF-005 | **Verificação.** Suíte de testes executada com exit code verbatim, sem interpretação de saída |
| RNF-006 | **Rate limiting.** Consumo de providers respeita limites publicados e não dispara requisição por ativo fora de interesse |
| RNF-007 | **Governança.** `CLAUDE.md` e `AGENTS.md` como constituição do agente de desenvolvimento, `DECISOES.md` como log numerado; o guia do agente operador para quem opera o cálculo no modo repositório (D-118); e o guia de uso para quem clona o repositório, com os atalhos do `package.json` mantidos iguais por teste (D-128) |
| RNF-008 | **Imutabilidade em runtime.** Conhecimento carregado no boot permanece constante durante a sessão |
| RNF-009 | **Manutenção do conhecimento.** Notas e eventos crescem com a carteira acompanhada. A v1 limita cobertura aos ativos monitorados, e `revisar_em` funciona como fila de trabalho |
| RNF-010 | **Justificativa obrigatória.** Toda implementação é acompanhada de explicação do que foi feito, do requisito que atende e das alternativas descartadas. Código entregue sem justificativa é entrega incompleta |
| RNF-011 | **Inspeção adversarial de conformidade.** Ao fim de cada fase, código e textos de interface passam por revisão que simula leitura hostil, buscando ativamente a interpretação mais desfavorável de cada elemento. A revisão é conduzida por skill dedicada e produz relatório de brechas com severidade |
| RNF-012 | **Autoridade de contestação.** O agente contesta instrução que viole invariante, lei aplicável ou boa prática de engenharia, em vez de executá-la. A contestação é obrigatória, não opcional, e precede qualquer implementação |
| RNF-013 | **Conteúdo analítico não é escrito por agente.** Em nenhuma circunstância, nem como placeholder, nem para satisfazer campo obrigatório de schema. Se um campo obrigatório exige conteúdo analítico que não existe, o campo deixa de ser obrigatório ou a etapa para e pergunta ao curador. Teste de decisão: este texto afirma algo sobre o mundo que não se rastreia a documento da companhia, a norma vigente ou a operação aritmética? Duas exceções. Conteúdo sintético de fixture de teste, que não afirma sobre setor nem sobre empresa. E proposta de redação feita a partir da fala de um autor escolhido pelo curador (D-112): cada item proposto traz o trecho da fala de origem com a aula e o instante e não existe sem fala de origem, e o texto proposto de heurística, de mecanismo de cálculo, de `onde_encontrar` e de `ajuda` não leva número de premissa nem forma imperativa; só entra o que o curador aprovar ou editar, item por item, por commit (RF-121). Aula e instante ficam na proposta e não entram na base (D-108) |

---

## 7. Princípios de Conformidade

O usuário não é certificado pela CVM. A proteção é arquitetural, não declaratória. A tabela abaixo mapeia cada princípio ao requisito que o implementa, e existe para que a origem de cada restrição permaneça compreensível.

| ID | Princípio | Implementação |
|---|---|---|
| CR-001 | Nenhuma premissa preenchida por julgamento do sistema | RP-003, RP-006, RF-401, RF-402 |
| CR-002 | Número derivado é sempre decomponível em fato e escolha | RP-005, RF-410 |
| CR-003 | Ausência de ranking ou ordenação por atratividade | RF-907 |
| CR-004 | Ausência de linguagem valorativa | RP-004, RF-117, RF-715 |
| CR-005 | Autoria das premissas rastreável | RF-802 |
| CR-006 | Reprodutibilidade do resultado | RF-801, RF-803, RP-008 |
| CR-007 | Faixa é observação agregada, nunca por ativo | RF-113 |
| CR-008 | Alerta informa sem concluir | RF-116, RF-117 |
| CR-009 | Cenário sem ponderação atribuída pelo sistema | RP-007, RF-603, RF-606 |
| CR-010 | Verificação externa não altera cálculo | RF-124 |
| CR-011 | Preset de terceiro rotulado e editável | RF-403 |
| CR-012 | Verificação adversarial das próprias proteções | RNF-011 |

---

## 8. Fases de Entrega

| Fase | Conteúdo | Aceite |
|---|---|---|
| 1. Núcleo determinístico | Playbooks carregando, engines de valuation, validadores, snapshot | Três playbooks carregam; cinco engines calculam sobre fixtures; dez validadores rejeitam o caso inválido; snapshot reproduzível |
| 2. Dados externos | Cache com TTL, providers, calendário B3, loop, backoff | Cotação atualiza no pregão e congela fora dele; falha de provider não derruba consumidor; DY nas duas bases |
| 3. Conhecimento | Heurísticas, faixas, notas, eventos, formato de alerta, ingestão com área de anexo | Alerta vinculado a campo aparece no momento certo e segue os quatro blocos; nenhum componente escreve premissa; evento sem prazo é rejeitado; nota não altera regra dura; proposta com valor sugerido é rejeitada |
| 4. Premissas compostas | `calcular_ke`, `calcular_beta`, sensibilidade, horizonte derivado | Ke decomposto e rastreável; beta calculado sobre série real; horizonte derivado de contrato e de reserva; R-204 bloqueia excesso |
| 5. Cenários | Até cinco cenários nomeados, ponderação, atribuição de diferença | Evento gera cenário adicional; diferença atribuída à origem correta; nenhum cenário marcado como provável; ponderação identificada como do usuário |
| 6. MCP | Servidor com as quinze ferramentas | Agente classifica, propõe modelo, consulta contexto, registra fato e dispara cálculo; RF-1003 verificado |
| 7. Electron | Cinco telas, conferência, composição, alertas, cenários, vigia | Fluxo completo pela interface; nenhuma premissa com default; alerta bloqueante impede prosseguimento |
| Etapa do Conhecimento (sem número de fase, D-070, D-112) | Duas metades. Estudo e autoria, desde já e em paralelo às fases: estudo de material de autores escolhidos pelo curador, proposta de redação item por item e autoria de heurísticas, faixas, modos, notas, ajudas de campo e `onde_encontrar` conferido em documento da companhia, em YAML de `conhecimento/`, validado pelo CLI. Exercício no app, depois da Fase 7: o conhecimento autorado aparece nas telas e é revisado em uso | Todo item de conhecimento tem revisão registrada; nota de ativo e evento declaram a `fonte`, e heurística de leitura a declara nos casos da RF-106, que olha o `o_que_verificar` e o `por_que_importa`; o `aplica_em`, o `onde_olhar` e o `onde_encontrar` conferidos em documento da companhia têm o registro da conferência fora do item (D-108, D-131, D-137, D-152); nenhum item entrou sem aprovação do curador item por item, e nenhuma proposta de agente existiu sem fala de origem (RNF-013) |
| 8. Validação metodológica | Execução contra companhias reais e casos de referência | Resultados batem com cálculo manual independente dentro de tolerância |

**Casos de referência.** Caso construído a partir de cálculo público de terceiro só é admitido quando as premissas do autor são conhecidas e declaradas. O teste executa a engine com essas premissas e compara o resultado. Divergência indica defeito na engine ou no playbook, e nunca motiva alteração de premissa. Resultado sem premissas declaradas não constitui caso válido, porque o mesmo valor pode ser alcançado por caminhos metodologicamente incorretos.

---

## 9. Playbooks da v1

Conteúdo integral. Ao migrar para repositório, cada bloco torna-se um arquivo YAML em `conhecimento/playbooks/`.

### 9.1. `transmissao-energia-b3`

```yaml
id: transmissao-energia-b3
versao: 0.10.0
mercado: B3
nome_exibicao: "Transmissão de Energia Elétrica"

deteccao:
  sinais_fortes:
    - receita_predominante: RAP
    - regulador: ANEEL
    - modalidade: contrato_de_concessao_transmissao
  sinais_fracos: [CNAE 3512-3/00, "termo 'RAP' no release de resultados"]
  exemplos: [TAEE11, TRPL4, ALUP11]
  nao_confundir_com:
    - id: geracao-energia-b3
      criterio: "receita atrelada a PLD/GSF e volume gerado, não a disponibilidade"

multiplos_bloqueados:
  - metrica: "EV/EBITDA (contábil)"
    severidade: bloqueio_total
    motivo: "EBITDA IFRS inclui margem de construção sem contrapartida em caixa"
  - metrica: "P/L"
    severidade: bloqueio_total
    motivo: "lucro contábil carrega atualização financeira do ativo de concessão"

# a ordem é alfabética e não carrega preferência (D-067)
modelos_habilitados: [ddm, fcff_por_concessao]

horizonte_projecao:
  tipo: derivado_de_fato
  origem: "data_vencimento de cada concessão"
  ajustavel_pelo_usuario: false

regras_duras:
  - id: R-001
    validador: validarPerpetuidadeZero
    mensagem: "Concessão tem vencimento definido: g na perpetuidade deve ser 0"
  - id: R-002
    validador: validarFimDeFluxoNaConcessao
    mensagem: "O fluxo de cada concessão termina na sua data de vencimento"
  - id: R-003
    validador: validarValorResidual
    mensagem: "Valor residual deve ser 0, salvo indenização de RAB não amortizada informada"

# ausência temporária: conteúdo expurgado por D-067, volta na Etapa do Conhecimento
modos: null

inputs_obrigatorios:
  - campo: concessoes
    tipo: lista
    subcampos:
      - nome
      - rap_bruta_ciclo_atual
      - indice_reajuste          # IPCA | IGPM
      - data_vencimento
      - percentual_participacao
      # subcampos percentual_reducao e a_partir_de. percentual_reducao é o que
      # se corta: "0.3" é redução de 30% da RAP a partir da data (D-078)
      - reducao_contratual
    # a fonte com a estrutura que este input pede é a DCR, e não o release. A DCR
    # foi instituída pela Resolução Normativa ANEEL 396/2010, é de adoção obrigatória
    # por concessionárias e permissionárias de transmissão e distribuição, integra a
    # Prestação Anual de Contas e vai para o site da concessionária até 30 de abril
    # do ano subsequente. Conferido contra a TAESA em 31/08/2026 (D-085)
    onde_encontrar: |
      1. Demonstrações Contábeis Regulatórias (DCR) da concessionária, e o input
         exige juntar DUAS tabelas do mesmo documento:
         a) "Linhas de Transmissão em Operação, Características Financeiras", que
            traz por concessão o nome, a Propriedade que corresponde a
            percentual_participacao, a RAP, o Ano de degrau da RAP com mes e ano,
            o Mes Base Reajuste e o Indice de Correcao
         b) a tabela de características físicas, que traz "Início Operação
            Comercial" e "Venc. da Outorga"
      2. Resolução Homologatória anual da ANEEL, para a RAP do ciclo. O ato mais
         recente pode ser Despacho e não Resolução, então buscar só por REH deixa
         de fora o ciclo corrente
      3. Formulário de Referência, seção de contratos relevantes
      Ressalva conferida: o mesmo documento tem uma tabela de projeção de RAP que
      foi lida na página renderizada e NAO reconcilia com a tabela de RAP deste
      mesmo documento, em sete de catorze linhas, sem explicação. A tabela de
      características financeiras, que é a que este input usa, não é essa, e a
      ressalva fica registrada porque indicar a DCR como fonte sem indicar que
      duas tabelas dela não fecham vende confiança que não existe
    fallback_manual: true
  - campo: deducoes_sobre_rap
    descricao: "PIS/COFINS, P&D, TFSEE e encargos que separam RAP bruta de líquida"
    # a ponte de receita completa, com a ordem das deduções, foi conferida contra a
    # apresentação de resultados da TAESA em 31/08/2026. O release segue servindo,
    # e a DCR é a fonte com a estrutura por concessão (D-085)
    onde_encontrar: |
      1. Demonstrações Contábeis Regulatórias (DCR), demonstração de resultado
         regulatória, para a ponte entre receita bruta e líquida
      2. Release de resultados, conciliação de receita regulatória

premissas_do_usuario:
  - campo: taxa_desconto
    conceito: taxa_de_desconto
    obrigatorio: true
    default: null
    composicao_disponivel: capm
    # ausência temporária: faixa expurgada por D-067, volta na Etapa do Conhecimento
    faixa_referencia: null
  # um valor por índice, e a engine exige exatamente os índices que aparecem em
  # concessoes.indice_reajuste. O índice é parâmetro por contrato, não constante
  # do setor, e os subcampos abaixo são os índices possíveis, não valores (D-084)
  - campo: inflacao_projetada_por_indice
    obrigatorio: true
    default: null
    subcampos: [IPCA, IGPM]
  # Não existem flags booleanas de premissa. A inclusão de indenização ou de
  # renovação é derivada da presença dos valores abaixo (RF-421, D-040).
  - campo: indenizacao_rab_estimada
    obrigatorio: false
    default: null
    ajuda: >
      Valor estimado de indenização de RAB não amortizada. Deixar vazio mantém
      o valor residual em zero, conforme a regra dura R-003.
  - campo: termos_de_renovacao
    obrigatorio: false
    default: null
    subcampos: [nova_data_vencimento, nova_rap, investimento_exigido]
    ajuda: >
      Preencher apenas se você projeta renovação. Sem termos informados, o fluxo
      encerra no vencimento contratual, que é fato do contrato.

# ausência temporária: conteúdo expurgado por D-067, volta na Etapa do Conhecimento
heuristicas_de_leitura: null

fonte: "Guia de Valuation Setorial, seção 2"
```

### 9.2. `bancos-b3`

```yaml
id: bancos-b3
versao: 0.11.1
mercado: B3
nome_exibicao: "Bancos e Serviços Financeiros"

deteccao:
  sinais_fortes:
    - regulador: BACEN
    - demonstracao: "balanço em formato COSIF / IFRS bancário"
    - possui_indice_basileia: true
  sinais_fracos: [CNAE 6422, "termos 'PDD', 'NIM', 'carteira de crédito'"]
  exemplos: [ITUB4, BBAS3, BBDC4, SANB11]
  nao_confundir_com:
    - id: seguradoras-b3
      criterio: "receita de prêmios/corretagem, não de intermediação de crédito"

multiplos_bloqueados:
  - metrica: "EV/EBITDA"
    severidade: bloqueio_total
    motivo: "impossível segregar dívida líquida da matéria-prima operacional"
  - metrica: "EV/qualquer"
    severidade: bloqueio_total
    motivo: "conceito de Enterprise Value não se aplica a instituições financeiras"

# a ordem é alfabética e não carrega preferência (D-067)
modelos_habilitados: [ddm, excess_return]

# ausência temporária: bancos não deriva horizonte de fato, então o horizonte é
# premissa do usuário (RF-416, RF-419 emendado por D-067)
horizonte_projecao: null

regras_duras:
  - id: R-101
    validador: validarSemEnterpriseValue
    mensagem: "EV não é aplicável a instituições financeiras"
  - id: R-102
    validador: validarRetencaoRegulatoria
    mensagem: >
      Dividendo projetado não pode exceder o lucro menos a retenção exigida
      para sustentar o crescimento dos RWA
  - id: R-103
    validador: validarSpreadROEKe
    mensagem: "ROE e custo de capital próprio na mesma base, nominal ou real"
  - id: R-104
    validador: validarCrescimentoMenorQueKe
    mensagem: "Crescimento da perpetuidade precisa ser menor que o custo de capital próprio"
  # R-105 e R-106 conferem o capital principal contra o mínimo da Resolução CMN
  # 4.958/2021 mais os adicionais do banco (D-145 item 3)
  - id: R-105
    validador: validarExigenciaCapitalPrincipal
    mensagem: >
      Índice de capital principal projetado precisa ser de pelo menos a exigência em todo
      ano, e a exigência precisa ser de pelo menos 4,5% do RWA
  - id: R-106
    validador: validarCapitalPrincipalDepoisDoDividendo
    mensagem: >
      Capital principal depois do dividendo precisa ser de pelo menos a exigência vezes o
      RWA do fim em todo ano

# ausência temporária: conteúdo expurgado por D-067, volta na Etapa do Conhecimento
modos: null

inputs_obrigatorios:
  # texto do curador, conferido em documento da companhia (D-129, D-130), e revisto
  # depois do teste de uso com o Itaú (D-146). Input com `uso` que diz "não entra no
  # cálculo" é o que o comando não consome, e um teste confere isso (D-146 item 3)
  - campo: patrimonio_liquido_inicial
    onde_encontrar: >-
      Balanço patrimonial consolidado das demonstrações financeiras, grupo do patrimônio
      líquido. O balanço separa o patrimônio dos controladores da participação dos não
      controladores; alguns bancos imprimem a linha dos controladores e outros só o total e
      a linha dos não controladores. Um banco pode publicar um balanço pelas normas do Banco
      Central e outro em IFRS, e o patrimônio líquido muda entre os dois. O patrimônio
      líquido que aparece no quadro de capital regulatório pode ser de outra base. Quando
      o balanço imprime só o total e a linha dos não controladores, o dos controladores é o
      total menos essa linha.
    ajuda: "É o patrimônio líquido dos acionistas controladores, no balanço consolidado pelas normas do Banco Central. O total do patrimônio líquido inclui a participação dos não controladores, e é outro número."
  - campo: roe_historico_3a
    onde_encontrar: >-
      Relatório trimestral de resultados, quadro de destaques ou de informações
      selecionadas: linha de retorno sobre patrimônio líquido (o nome varia: RSPL no Banco
      do Brasil, ROAE no Bradesco, Retorno Recorrente Gerencial sobre o Patrimônio Líquido
      Médio no Itaú). Um relatório trimestral traz menos de três anos de série; os anos
      anteriores ficam nos relatórios dos exercícios anteriores. A base declarada pode ser
      patrimônio médio, lucro ajustado ou recorrente, trimestre ou acumulado no ano, e o
      mesmo banco pode publicar mais de um número para o mesmo período.
    uso: "leitura do histórico, não entra no cálculo"
  - campo: indice_basileia_atual
    onde_encontrar: >-
      Relatório trimestral de resultados, parte de capital ou Basileia, e a nota explicativa
      de gerenciamento de capital das demonstrações financeiras: quadro com Patrimônio de
      Referência, Capital Principal, Ativos Ponderados pelo Risco (RWA) e os índices, na
      data do balanço. O quadro é apurado no Conglomerado Prudencial, e o patrimônio líquido
      que aparece nele pode ser diferente do patrimônio líquido do balanço consolidado.
      Alguns bancos publicam também o relatório de gerenciamento de riscos e capital (Pilar
      3), com a composição do Patrimônio de Referência parcela a parcela e a conciliação com
      o balanço.
    uso: "leitura do quadro de capital, não entra no cálculo"
  - campo: rwa_atual
    onde_encontrar: >-
      Relatório trimestral de resultados, parte de capital ou Basileia, e a nota explicativa
      de gerenciamento de capital das demonstrações financeiras: quadro com Patrimônio de
      Referência, Capital Principal, Ativos Ponderados pelo Risco (RWA) e os índices, na
      data do balanço. O quadro é apurado no Conglomerado Prudencial, e o patrimônio líquido
      que aparece nele pode ser diferente do patrimônio líquido do balanço consolidado.
      Alguns bancos publicam também o relatório de gerenciamento de riscos e capital (Pilar
      3), com a composição do Patrimônio de Referência parcela a parcela e a conciliação com
      o balanço. No Pilar 3, o quadro pode trazer uma segunda linha de RWA, com uma dedução
      descrita na própria linha: a linha deste campo é a que não tem essa dedução.
  # textos do curador (D-145 item 7). A exigência não entra na engine: quem a consome são
  # a R-105 e a R-106
  - campo: capital_principal_atual
    onde_encontrar: >-
      Relatório trimestral de resultados, parte de capital ou Basileia, e a nota explicativa
      de gerenciamento de capital das demonstrações financeiras: linha de Capital Principal,
      em valor, no quadro com Patrimônio de Referência, Ativos Ponderados pelo Risco (RWA) e
      os índices, na data do balanço. O índice de Capital Principal, em percentual, é outro
      dado do mesmo quadro. No relatório de Pilar 3, o quadro pode trazer uma segunda linha
      de Capital Principal, que deduz o ajuste temporário da Resolução CMN 5.199/2024: a
      linha deste campo é a que não tem essa dedução.
  - campo: exigencia_capital_principal
    onde_encontrar: >-
      Nota explicativa de gerenciamento de capital das demonstrações financeiras ou relatório
      de gerenciamento de riscos e capital (Pilar 3): índice de Capital Principal exigido, com
      os adicionais incluídos. O Banco do Brasil publica esse total na coluna Regulatório do
      quadro de indicadores da nota explicativa. O Bradesco publica o adicional na linha ACP
      total da nota explicativa, e o total aparece em gráfico, na parte de Basileia do
      relatório trimestral. O Itaú publica o adicional, na linha do percentual do adicional
      de Capital Principal. Quando só o adicional é publicado, a exigência é o adicional
      somado ao mínimo de Capital Principal da Resolução CMN 4.958/2021, art. 6º.
  - campo: npl_90_e_cobertura
    onde_encontrar: >-
      Relatório trimestral de resultados da companhia (o nome varia: Análise do Desempenho
      no Banco do Brasil, Relatório de Análise Econômica e Financeira no Bradesco, Análise
      Gerencial da Operação no Itaú) e a apresentação de resultados, na parte de qualidade
      da carteira de crédito: índice de inadimplência acima de 90 dias e índice de
      cobertura. A cobertura pode ser calculada sobre a carteira vencida há mais de 90 dias
      ou por estágio de risco, e o glossário ou a nota da linha diz a base, que pode ser
      diferente de um banco para outro. Alguns bancos publicam também a inadimplência de 15
      a 90 dias, que é outro indicador.
    uso: "diagnóstico e alerta, não entra no cálculo"
    ajuda: "A inadimplência acima de 90 dias, também chamada de NPL, é a parte da carteira de crédito com atraso de mais de 90 dias."
  # texto do curador, escrito depois de conferir o quadro na página 1 de um ITR e de
  # um DFP reais (D-114, item 6)
  - campo: acoes_ex_tesouraria
    subcampos: [quantidade_total, quantidade_tesouraria, composicao_unit]
    onde_encontrar: |
      1. ITR ou DFP mais recente entregue à CVM, página 1, quadro Dados da Empresa /
         Composição do Capital: quantidade total no bloco Do Capital Integralizado e
         ações em tesouraria no bloco Em Tesouraria, linhas Ordinárias e
         Preferenciais. Conferir no cabeçalho do quadro se a quantidade está em
         unidades ou em mil; a data é a do encerramento do período.
      2. Para conferência: nota explicativa de Patrimônio Líquido, subitens Capital
         social e Ações em tesouraria.
      3. Composição da unit, quando a companhia tem unit: estatuto social, capítulo
         de emissão de units.
    ajuda: "A quantidade de ações é a que corresponde ao patrimônio líquido informado, na mesma data: ação cujo dinheiro já está nesse patrimônio conta, mesmo que ainda não apareça no quadro da CVM. O número de ações do cálculo exclui as ações em tesouraria, porque elas não recebem dividendos. A unit é um pacote com mais de uma ação, como preferenciais e ordinárias juntas. O cálculo é feito por ação, e o valor da unit é o valor por ação vezes o número de ações dentro dela."

premissas_do_usuario:
  - campo: base_nominal_ou_real
    obrigatorio: true
    tipo: escolha
    subcampos: [nominal, real]
    default: null
  - campo: roe_projetado_por_ano
    conceito: retorno_projetado
    obrigatorio: true
    tipo: lista_por_ano
    default: null
    ajuda: "O lucro de cada ano é este retorno aplicado ao patrimônio líquido do início do ano. O retorno que o relatório do banco publica pode ter outra base, como o patrimônio médio do período."
  - campo: roe_sustentavel_projetado
    obrigatorio: true
    default: null
    ajuda: "O retorno sobre o patrimônio líquido usado na perpetuidade: vale para todo ano depois do horizonte, para sempre."
  - campo: custo_capital_proprio_ke
    conceito: taxa_de_desconto
    obrigatorio: true
    default: null
    composicao_disponivel: capm
    ajuda: "O rendimento que quem calcula exige deste investimento. O juro livre de risco é o ponto de partida."
  - campo: crescimento_rwa
    obrigatorio: true
    tipo: lista_por_ano
    default: null
    ajuda: "Define quanto lucro fica retido para capital regulatório"
  - campo: indice_capital_principal_projetado
    obrigatorio: true
    tipo: lista_por_ano
    default: null
    ajuda: "É o índice de Capital Principal, e não o índice de Basileia. O índice de Basileia inclui também o Capital Complementar e o Nível II, que não entram nesta conta."
  - campo: horizonte_anos
    conceito: horizonte_de_projecao
    obrigatorio: true
    default: null
  - campo: crescimento_perpetuidade
    conceito: crescimento_na_perpetuidade
    obrigatorio: true
    default: null
    ajuda: "Quanto a empresa cresce na perpetuidade: uma taxa de crescimento aplicada todo ano, para sempre."

# ausência temporária: conteúdo expurgado por D-067, volta na Etapa do Conhecimento
heuristicas_de_leitura: null

# qual campo deste playbook faz cada papel da engine ddm, e com que nome cada papel
# da saída aparece no resultado (D-140, D-141). O grupo do capital disponível é o da
# D-142, e em bancos quem cobre a exigência é o capital principal (D-145)
campos_da_engine:
  ddm:
    entrada:
      base_exigencia_inicial: rwa_atual
      crescimento_base_exigencia: crescimento_rwa
      alvo_capital: indice_capital_principal_projetado
      capital_disponivel_inicial: capital_principal_atual
    resultado:
      base_exigencia_fim: rwa_fim
      crescimento_base_exigencia_aplicado: crescimento_rwa_aplicado
      alvo_capital_aplicado: indice_capital_principal_aplicado
      ajuste_capital_disponivel_aplicado: ajuste_capital_principal_aplicado
      capital_disponivel_fim: capital_principal_fim

fonte: "Guia de Valuation Setorial, seção 1"
```

### 9.3. `commodities-b3`

```yaml
id: commodities-b3
versao: 0.6.0
mercado: B3
nome_exibicao: "Produtoras de Commodities (price takers)"

deteccao:
  sinais_fortes:
    - receita_atrelada_a: cotacao_internacional
    - poder_de_precificacao: nenhum
  sinais_fracos: ["menção a Brent/Platts/curva de referência no release"]
  exemplos: [PETR4, VALE3, CSNA3, SUZB3]
  subtipos:
    - petroleo_e_gas: {referencia: Brent, custo_unitario: custo_extracao_boe}
    - minerio_de_ferro: {referencia: "índice 62% Fe", custo_unitario: custo_caixa_c1}
    - celulose: {referencia: BHKP, custo_unitario: custo_caixa_tonelada}

multiplos_bloqueados:
  - metrica: "P/L (spot)"
    severidade: bloqueio_total
    motivo: "P/L usa o lucro de um ponto no tempo, e receita de price taker varia com a cotação da commodity nesse ponto, então o múltiplo não representa média de longo prazo"
  - metrica: "DY (trailing)"
    severidade: bloqueio_total
    motivo: "DY trailing divide provento já pago pela cotação atual, e os dois se referem a pontos diferentes no tempo, então o número não projeta distribuição futura"

# a ordem é alfabética e não carrega preferência (D-067)
modelos_habilitados: [fcff_normalizado]

horizonte_projecao:
  tipo: derivado_de_fato
  origem: "vida_util_reserva de cada item de ativos_produtivos"
  ajustavel_pelo_usuario: false

regras_duras:
  - id: R-201
    validador: validarPrecoNormalizadoInformado
    mensagem: >
      Preço spot não pode ser projetado para a perpetuidade.
      Informe um preço normalizado de longo prazo.
  - id: R-202
    validador: validarCambioNormalizado
    mensagem: "Receita em USD exige premissa de câmbio de longo prazo, não a PTAX do dia"
  - id: R-203
    validador: validarBreakeven
    mensagem: "Preço normalizado abaixo do custo caixa da companhia invalida a projeção"
  - id: R-204
    validador: validarHorizonteVsReserva
    mensagem: "Horizonte de projeção não pode exceder a vida útil declarada da reserva do ativo, e a mensagem nomeia o ativo que excedeu"

# ausência temporária: conteúdo expurgado por D-067, volta na Etapa do Conhecimento
modos: null

inputs_obrigatorios:
  - campo: capex_manutencao
    onde_encontrar: "DFC, investimentos; segregar manutenção de expansão"
    ajuda: "O investimento de manutenção é o que a empresa gasta para manter funcionando o que ela já tem. O investimento em projeto novo é o que ela gasta para crescer: abrir fábrica, comprar terra ou equipamento novo. O de manutenção repõe o que o uso desgasta, e sem ele a produção de hoje não se mantém."
  - campo: divida_liquida
    onde_encontrar: "Balanço e notas de endividamento"
  - campo: ativos_produtivos
    tipo: lista
    subcampos:
      - nome
      - vida_util_reserva
      - volume_producao_anual
      - custo_caixa_unitario
      - percentual_participacao
    onde_encontrar: "Formulário de Referência, reservas provadas e vida útil estimada por ativo"
    fallback_manual: true

premissas_do_usuario:
  - campo: preco_normalizado_lp
    obrigatorio: true
    default: null
    # ausência PERMANENTE por D-014: em topo de ciclo os analistas convergem no mesmo
    # preço superestimado, e exibir consenso aqui reforçaria a armadilha que R-201 impede.
    # Não volta na Etapa do Conhecimento.
    faixa_referencia: null
    ajuda: |
      Preço médio de longo prazo da commodity, na moeda de referência.
      O app exibe a série histórica de 10 anos para contexto, mas
      a escolha do patamar é inteiramente sua.
  - campo: cambio_normalizado_lp
    obrigatorio: true
    default: null
  - campo: taxa_desconto
    conceito: taxa_de_desconto
    obrigatorio: true
    default: null
    composicao_disponivel: capm
  - campo: crescimento_perpetuidade
    conceito: crescimento_na_perpetuidade
    obrigatorio: true
    default: null
    ajuda: "Reserva finita pode justificar g igual ou abaixo de zero"

# ausência temporária: conteúdo expurgado por D-067, volta na Etapa do Conhecimento
heuristicas_de_leitura: null

fonte: "Elaboração própria a partir dos exemplos PETR4/VALE3"
```

> **Por que `preco_normalizado_lp` não tem faixa.** Em topo de ciclo, analistas convergem simultaneamente no mesmo preço superestimado. Exibir consenso nessa premissa reforçaria exatamente a armadilha que o validador R-201 existe para impedir.

### 9.4. `seguradoras-b3`

```yaml
id: seguradoras-b3
versao: 0.1.0
mercado: B3
nome_exibicao: "Seguradoras, Previdência Aberta e Capitalização"

# um playbook só para seguro, previdência complementar aberta e capitalização, as
# supervisionadas da Resolução CNSP 432/2021 (D-133, D-140 item 2). Sem exemplos:
# BBSE3 e PSSA3 são holdings e não são calculáveis por este playbook (D-133 item 5), e
# listá-las aqui faria o levantamento recusar os tickers (D-142 item 9)
deteccao:
  sinais_fortes:
    - regulador: SUSEP

# ausência temporária: não há conteúdo de curador para os múltiplos bloqueados de
# seguradoras, e agente não escreve métrica nem motivo (RNF-013, D-142 item 8). Volta
# na Etapa do Conhecimento. Enquanto for null, este playbook não bloqueia múltiplo
multiplos_bloqueados: null

modelos_habilitados: [ddm]

# o horizonte é premissa do usuário, como em bancos-b3 (RF-416, RF-419 emendado por
# D-067)
horizonte_projecao: null

# R-301, R-302 e R-303 são as três condições do art. 75 da Resolução CNSP 432/2021
# que a conta confere (D-133, D-140 item 5). R-304, R-305 e R-306 são as regras da
# conta da ddm, com a função das R-104, R-103 e R-102 de bancos-b3 (D-142 item 5)
regras_duras:
  - id: R-301
    validador: validarSolvenciaMinima
    mensagem: "Índice de solvência projetado precisa ser de pelo menos 1 em todo ano"
  - id: R-302
    validador: validarCoberturaDasProvisoes
    mensagem: "Cobertura das provisões técnicas na data-base precisa ser suficiente"
  - id: R-303
    validador: validarCapitalDepoisDoDividendo
    mensagem: >
      Patrimônio líquido ajustado depois do dividendo precisa ser de pelo menos
      o capital mínimo requerido em todo ano
  - id: R-304
    validador: validarCrescimentoMenorQueKe
    mensagem: "Crescimento da perpetuidade precisa ser menor que o custo de capital próprio"
  - id: R-305
    validador: validarSpreadROEKe
    mensagem: "ROE e custo de capital próprio na mesma base, nominal ou real"
  - id: R-306
    validador: validarRetencaoRegulatoria
    mensagem: >
      Dividendo projetado não pode exceder o lucro menos a retenção exigida
      para sustentar o crescimento do capital mínimo requerido

# ausência temporária: não há conteúdo de curador, volta na Etapa do Conhecimento
modos: null

inputs_obrigatorios:
  # os quatro primeiros onde_encontrar deste bloco foram redigidos a partir de dois
  # documentos da BB Seguridade do terceiro trimestre de 2026, conferidos em
  # 20/12/2026, e aprovados pelo curador um a um (D-142 item 9). Cada texto diz só o
  # que foi conferido. O de acoes_ex_tesouraria é o de bancos-b3, palavra por palavra,
  # com duas frases do curador no fim
  - campo: patrimonio_liquido_inicial
    onde_encontrar: >-
      Conferido só nos documentos da BB Seguridade do terceiro trimestre de 2026, para
      duas investidas. Nas demonstrações contábeis intermediárias da controladora, nota
      de investimentos em participações societárias, parte das informações financeiras
      resumidas, no subitem de cada investida: depois das informações patrimoniais, o
      quadro dos impactos do CPC 50 [IFRS 17] no patrimônio líquido traz a linha
      Patrimônio Líquido - SUSEPGAAP. A mesma nota, no quadro de descrição dos
      investimentos, dá SUSEPGAAP como a prática contábil original dessas investidas. A
      linha Patrimônio Líquido das informações patrimoniais, logo acima, é a que o quadro
      dos impactos chama de BRGAAP e IFRS, com outro valor. No relatório Análise do
      Desempenho, o balanço patrimonial da Brasilprev traz o valor da linha SUSEPGAAP da
      nota. O balanço patrimonial da Brasilseg, no mesmo relatório, traz o valor que a
      nota dá para o patrimônio líquido da BB MAPFRE Participações, e não o da Brasilseg
      Companhia de Seguros.
  - campo: pla_atual
    onde_encontrar: >-
      Conferido só no relatório Análise do Desempenho da BB Seguridade do terceiro
      trimestre de 2026, para duas investidas. Na parte de cada investida, o quadro
      Solvência traz a linha Patrimônio líquido ajustado (a), com nota de rodapé dizendo
      que as informações estão no padrão contábil adotado pela Susep. No quadro da
      Brasilseg há um bloco para a Brasilseg Companhia de Seguros, um para a Aliança do
      Brasil Seguros e um bloco Total Brasilseg; o valor de uma companhia é o do bloco
      dela.
    ajuda: "É o patrimônio líquido ajustado de uma companhia supervisionada pela Susep, uma só, como a Susep calcula. O total de um grupo ou o da holding não é este número."
  - campo: cmr_atual
    onde_encontrar: >-
      Conferido só no relatório Análise do Desempenho da BB Seguridade do terceiro
      trimestre de 2026, para duas investidas. Na parte de cada investida, o quadro
      Solvência traz a linha Capital mínimo requerido (b), logo abaixo do patrimônio
      líquido ajustado, com nota de rodapé dizendo que as informações estão no padrão
      contábil adotado pela Susep. No quadro da Brasilseg há um bloco para a Brasilseg
      Companhia de Seguros, um para a Aliança do Brasil Seguros e um bloco Total
      Brasilseg; o valor de uma companhia é o do bloco dela.
    ajuda: "É o capital mínimo requerido de uma companhia supervisionada pela Susep, uma só, como a Susep calcula. O total de um grupo ou o da holding não é este número."
  - campo: cobertura_provisoes_tecnicas
    onde_encontrar: >-
      Conferido só nas demonstrações contábeis intermediárias da BB Seguridade do terceiro
      trimestre de 2026. Nota de gerenciamento de riscos, item de gestão de capital,
      solvência e cobertura das provisões técnicas das sociedades investidas. No documento
      conferido, o último parágrafo do item diz que, na data-base, todas as empresas em
      que a controladora detém participação e que estão sujeitas à exigência de capital
      regulatório apresentavam suficiência de capital, solvência e cobertura de provisões
      técnicas. A frase vale para as investidas em conjunto, sem o nome de cada uma e sem
      número.
  - campo: acoes_ex_tesouraria
    subcampos: [quantidade_total, quantidade_tesouraria, composicao_unit]
    onde_encontrar: |
      1. ITR ou DFP mais recente entregue à CVM, página 1, quadro Dados da Empresa /
         Composição do Capital: quantidade total no bloco Do Capital Integralizado e
         ações em tesouraria no bloco Em Tesouraria, linhas Ordinárias e
         Preferenciais. Conferir no cabeçalho do quadro se a quantidade está em
         unidades ou em mil; a data é a do encerramento do período.
      2. Para conferência: nota explicativa de Patrimônio Líquido, subitens Capital
         social e Ações em tesouraria.
      3. Composição da unit, quando a companhia tem unit: estatuto social, capítulo
         de emissão de units.
      O quadro Composição do Capital foi conferido em ITR e DFP de banco, e não de
      seguradora. Investida de holding que não é companhia aberta não aparece com
      quantidade de ações nos documentos da controladora: nas demonstrações contábeis
      intermediárias da BB Seguridade do terceiro trimestre de 2026, a nota de
      investimentos traz só o percentual de participação em ações ON, em ações PN e no
      total.

premissas_do_usuario:
  - campo: base_nominal_ou_real
    obrigatorio: true
    tipo: escolha
    subcampos: [nominal, real]
    default: null
  - campo: roe_projetado_por_ano
    conceito: retorno_projetado
    obrigatorio: true
    tipo: lista_por_ano
    default: null
  - campo: roe_sustentavel_projetado
    obrigatorio: true
    default: null
  - campo: custo_capital_proprio_ke
    conceito: taxa_de_desconto
    obrigatorio: true
    default: null
  - campo: crescimento_cmr
    obrigatorio: true
    tipo: lista_por_ano
    default: null
  - campo: indice_solvencia_projetado
    obrigatorio: true
    tipo: lista_por_ano
    default: null
  - campo: horizonte_anos
    conceito: horizonte_de_projecao
    obrigatorio: true
    default: null
  - campo: crescimento_perpetuidade
    conceito: crescimento_na_perpetuidade
    obrigatorio: true
    default: null

# ausência temporária: não há conteúdo de curador, volta na Etapa do Conhecimento
heuristicas_de_leitura: null

# qual campo deste playbook faz cada papel da engine ddm, e com que nome cada papel
# da saída aparece no resultado (D-140, D-141). Os três últimos são o grupo opcional
# do capital disponível, que entra inteiro (D-142)
campos_da_engine:
  ddm:
    entrada:
      base_exigencia_inicial: cmr_atual
      crescimento_base_exigencia: crescimento_cmr
      alvo_capital: indice_solvencia_projetado
      capital_disponivel_inicial: pla_atual
    resultado:
      base_exigencia_fim: cmr_fim
      crescimento_base_exigencia_aplicado: crescimento_cmr_aplicado
      alvo_capital_aplicado: indice_solvencia_aplicado
      ajuste_capital_disponivel_aplicado: ajuste_pla_aplicado
      capital_disponivel_fim: pla_fim

fonte: "Resolução CNSP 432/2021; decisões D-133 e D-140 do projeto"
```

> **Por que `multiplos_bloqueados` é `null`.** Não há conteúdo de curador para os múltiplos bloqueados de seguradoras, e agente não escreve métrica nem motivo (RNF-013, D-142). Enquanto for `null`, este playbook não bloqueia múltiplo nenhum.

### 9.5. Exemplos de nota de ativo e de evento

Exemplos de **formato**, com valores placeholder. Não descrevem companhia real e não afirmam fato: dado sem procedência verificada é rejeitado por RF-304, e conteúdo analítico não é escrito por agente (RNF-013).

```yaml
# conhecimento/notas/TICKER.yaml
# Exemplo de formato. Os valores são placeholder e não descrevem companhia real.
id: NA-000
ativo: TICKER
playbook: commodities-b3
tipo: caracteristica_estrutural
sobreescreve:
  modelos_habilitados: [fcff_normalizado]
justificativa: >
  Motivo estrutural e permanente da restrição, escrito pelo curador,
  com a característica da companhia que a sustenta.
confianca: alta
fonte: "Documento da companhia, com seção e data"
```

```yaml
# conhecimento/eventos/TICKER-000.yaml
# Exemplo de formato. Os valores são placeholder e não descrevem companhia real.
id: EV-000
ativo: TICKER
tipo: passivo_contingente
descricao: "Fato registrado no documento, descrito sem qualificar desfecho (RF-111)"
acao: sinalizar_ao_usuario
campo_relacionado: taxa_desconto
apresenta_cenarios: [com_efeito_mantido, com_reversao]
validade_ate: 2027-06-30
revisar_em: 2026-12-31
confianca: media
fonte: "Documento da companhia, com seção e data"
```

---

## 10. Log de Decisões

> **Este log é registro de origem, não o log corrente.** D-001 a D-041 nasceram aqui e ficam
> aqui como histórico. A partir de D-042, o `DECISOES.md` do repositório é canônico, e as
> decisões novas não são replicadas nesta seção: duas cópias divergem e ninguém sabe qual vale.

| ID | Decisão | Motivo |
|---|---|---|
| D-001 | SQLite na fase local, schema portável | Instalação sem serviço externo |
| D-002 | `decimal.js` obrigatório | Erro de ponto flutuante acumula em DCF longo |
| D-003 | Sem LLM embutido, MCP na v1 | Público é dev; prompt de extração não vira responsabilidade do projeto |
| D-004 | Conhecimento em YAML no repositório | Versionamento em Git, revisão por commit |
| D-005 | Regras duras como validadores executáveis | Instrução em prosa é ignorável, código não é |
| D-006 | Nenhuma premissa com default | Escolher premissa por julgamento é emitir opinião |
| D-007 | Snapshot imutável por cálculo | Reprodutibilidade sustenta a arquitetura inteira |
| D-008 | Engine nunca lê cache ao vivo | Cotação congelada garante reprodutibilidade |
| D-009 | DY em 12 meses móveis, alternável | Definição ambígua precisa ser explícita |
| D-010 | Dois modos de granularidade por playbook | Rigor contra usabilidade, marcado no snapshot |
| D-011 | Ordem: Transmissão, Bancos, Commodities | Do mais determinístico ao mais dependente de premissa |
| D-012 | Conhecimento ingerido alimenta contexto, nunca premissa | Preserva a autoria da decisão no usuário |
| D-013 | Faixa de referência substitui default | Contexto sem opinião |
| D-014 | Faixa ausente em `preco_normalizado_lp` | Consenso em topo de ciclo reforça a armadilha do R-201 |
| D-015 | Ingestão offline com aprovação do curador | Base mutável em runtime destruiria reprodutibilidade |
| D-016 | Caso de referência exige premissas declaradas | Mesmo resultado pode vir de caminho incorreto |
| D-017 | Divergência entre fontes coexiste | Escolher lado seria emitir opinião |
| D-018 | Endpoint de LLM configurável postergado para v2 | Core é idêntico, adição é aditiva |
| D-019 | Três camadas: playbook, nota de ativo, evento | Empresas do mesmo setor têm dinâmicas distintas |
| D-020 | Nota restringe modelo, não altera regra dura | Bypass por ativo tornaria toda proteção opcional |
| D-021 | Evento exige `validade_ate` | Conhecimento sem expiração apodrece em silêncio |
| D-022 | Agente propõe modelo dentro da whitelist | Julgamento sobre estrutura de negócio é onde o agente agrega |
| D-023 | Cenário substitui sugestão de premissa | Informa mais que uma dica, sem escolher pelo usuário |
| D-024 | Faixa sempre setorial, nunca por ativo | Faixa por ativo é indistinguível de recomendação |
| D-025 | Formato fixo de alerta em quatro blocos | Estrutura garante que o alerta informe sem concluir |
| D-026 | Verificação web sinaliza, não atualiza | Atualização automática quebraria a reprodutibilidade |
| D-027 | Composição de premissa por CAPM | Resolve o campo vazio sem que o sistema escolha o número |
| D-028 | `Rf` e `beta` tratados como fato, `ERP` como escolha | A fronteira é o que é observável, não o que é numérico |
| D-029 | Tabela de sensibilidade antes da decisão | Mostra o peso da escolha sem indicar ponto preferencial |
| D-030 | Limite de cinco cenários nomeados | Legibilidade de tabela, não restrição de arquitetura |
| D-031 | Ponderação de probabilidade definida pelo usuário | Premissa não contém probabilidade; o usuário a fornece |
| D-032 | Horizonte derivado de fato onde o setor permite | Contrato e reserva definem prazo; não é premissa |
| D-033 | Alerta de preço configurado pelo usuário é admissível | O gatilho é dele; o sistema compara número com número |
| D-034 | Ingestão na v1, sem fase separada | É a essência do projeto, não um complemento |
| D-035 | Bun workspaces, sem pnpm | Bun já resolve workspaces; um gerenciador a menos |
| D-036 | Ordenação por clique do usuário é permitida | O usuário decidindo o que ver não é ranking do sistema |
| D-037 | Justificativa obrigatória em toda implementação | Decisão sem registro vira mecanismo inexplicável meses depois |
| D-038 | Inspeção adversarial por skill dedicada | Proteção que ninguém tenta furar não foi testada |
| D-039 | Agente tem autoridade para contestar o usuário | Concordância automática é o modo de falha mais provável de um agente |
| D-040 | Sem flag booleana de premissa; efeito derivado da presença do valor | `false` não é neutro, e a flag sozinha é incalculável: a premissa sempre foi o valor |
| D-041 | Cor por sinal aritmético sim, hierarquia visual por atratividade não | Sinal é convenção universal; destaque por upside é ranking codificado em CSS |

---

## 11. Riscos Conhecidos

| Risco | Impacto | Mitigação |
|---|---|---|
| Proventos inconsistentes entre fontes | DY incorreto | Segregar JCP e dividendo, exibir fonte, permitir correção |
| Rate limit ou fim de provider gratuito | Perda de cotação | Interface substituível, cache degrada com aviso |
| Erro de extração em DRE ou BP | Cálculo errado com aparência de correto | Procedência obrigatória, heurísticas, conferência do usuário |
| Beta instável em ativo de baixa liquidez | Ke composto sem significado | Janela declarada, número de observações exibido, composição opcional |
| Playbook de Commodities sem base bibliográfica | Metodologia questionável | O conteúdo analítico sem base foi removido para `docs/nao-autorado/` (D-067) e será autorado com material próprio na Etapa do Conhecimento; o que permanece é estrutura verificável, e a validação contra companhias reais segue na Fase 8 |
| Acúmulo de heurísticas de baixa qualidade | Ruído de alerta, usuário ignora tudo | Campo `confianca`, revisão do curador, poda periódica |
| Faixa envelhecendo em silêncio | Contexto enganoso | Data visível, marcação automática acima de 12 meses |
| Convergência de analistas por eco | Faixa reforça erro coletivo | Confiança explícita, ausência de faixa em commodity |
| Nota ou evento desatualizado orientando decisão | Alerta ativamente enganoso | Prazo obrigatório, ocultação automática, verificação de obsolescência |
| Manutenção de notas cresce com a carteira | Conhecimento desatualizado por falta de tempo | Cobertura limitada aos ativos monitorados, `revisar_em` como fila |
| Valor sugerido escapando na ingestão | Violação de RP-006 | Schema recusa premissa com valor e chave nova em premissa (RF-112), validação automática da proposta (RF-122) e revisão do curador |
| Linguagem valorativa dentro do conteúdo de conhecimento | Violação de RP-004 por um caminho que nenhuma proteção de cálculo inspeciona | Todo campo de texto livre filtrado por padrão, com exceção declarada (D-061, D-062); o filtro é rede e não prova, a revisão do curador continua sendo a prova |
| Cenários proliferando sem critério | Tela ilegível, análise diluída | Limite de cinco, nomeação obrigatória |
| Escopo expandindo antes da v1 fechar | Projeto não entrega | Restrição explícita na seção 2.2 |

---

*Fim do documento. Alterações de escopo exigem incremento de versão e registro em `DECISOES.md`.*
