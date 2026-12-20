# AGENTS.md

> **Porta de entrada (D-118).** Se a tarefa é **calcular um valuation** com este repositório, e não
> desenvolver o projeto, o guia é o `GUIA-AGENTE-OPERADOR.md`, e não este arquivo.

Continuidade entre sessões e entre agentes. Contém o que muda: estado, ordem de trabalho,
questões abertas. Regra permanente está em `CLAUDE.md` e não se repete aqui.

**Leia nesta ordem:** `CLAUDE.md`, depois `docs/REQUISITOS-valuation-simulator.md`,
depois este arquivo, depois `PROTOCOLO-ETAPA.md`.

---

## 1. Estado atual

**Data:** 20/12/2026
**Etapa concluída:** a PR B da sonda de seguradoras, os itens 2 a 6 e 8 da D-140 (D-142), requisitos 2.11.0. A `ddm` (0.3.0) ganhou uma segunda porta, `calcularDdmComCapitalDisponivel`, para o setor em que o capital que o regulador compara com a exigência não é o patrimônio líquido: a entrada traz `capital_disponivel_inicial`, o ajuste é o PL inicial menos ele, constante em reais no horizonte, a retenção é medida contra o capital disponível, o lucro continua sobre o PL, e PL do fim menor ou igual a zero é recusado. Ajuste negativo, que é PLA acima do PL, é aceito e tem teste. A porta de bancos, `calcularDdm`, não mudou: o resultado de bancos continua igual ao da main campo a campo, com a fixture de `tools/calcular/equivalencia/` intocada e a versão da engine afirmada em 0.3.0. O mapa `campos_da_engine` ganhou um grupo opcional de três papéis, `capital_disponivel_inicial` na entrada e `ajuste_capital_disponivel_aplicado` e `capital_disponivel_fim` no resultado, que entra inteiro ou não entra, no schema do playbook e na tradução do comando, e `multiplos_bloqueados` aceita `null` como ausência temporária. Nasceu o playbook `seguradoras-b3` 0.1.0, um só para seguro, previdência complementar aberta e capitalização, com a `ddm`, o mapa, cinco inputs e oito premissas, sem a palavra alvo em nome de campo (`indice_solvencia_projetado`, `crescimento_cmr`, `pla_atual`, `cmr_atual`), com `multiplos_bloqueados`, `modos` e `heuristicas_de_leitura` em `null`, e os cinco `onde_encontrar` aprovados pelo curador um a um, quatro redigidos a partir de dois documentos da BB Seguridade do 3T26 e o das ações igual ao de `bancos-b3` com duas frases do curador. As regras R-301 a R-306 têm validador com teste de aprovação e de rejeição: R-301, índice de solvência projetado de pelo menos 1 em todo ano; R-302, cobertura das provisões técnicas na data-base, com recusa quando insuficiente; R-303, PLA depois do dividendo de pelo menos o CMR em todo ano; e R-304, R-305 e R-306 com a função das R-104, R-103 e R-102 de bancos. O ponto único `executarDdmSeguradoras` roda as seis em lista fixa e devolve o resultado com três limites declarados (RF-509, novo): a cobertura depois do dividendo, a medida preventiva da Susep e a perpetuidade sem CMR projetado. `docs/premissas-de-interpretacao-ddm-seguradoras.md` traz S1 a S3 como CONVENÇÃO, os três limites, com a S4 entre eles, e as premissas da `ddm` que valem ali. Os testes usam a Brasilprev e a Brasilseg Companhia de Seguros em 30/09/2026, no padrão Susep, com a fonte de cada fato conferida nos dois PDFs, e as premissas marcadas como valores de teste; uma conta feita à mão reprova cada uma das 16 trocas de dois papéis do mapa de `seguradoras-b3`. M-005, M-010 e M-017 passaram a valer também em `seguradoras-b3`, sem mudar o texto. O comando `bun run calcular` continua recusando `seguradoras-b3` (D-123). Antes dela, a PR A da sonda de seguradoras, o item 1 da D-140 (D-141), requisitos 2.10.0. A `ddm` (0.2.0 naquela etapa) chama a base e o alvo do capital pelo papel, `base_exigencia_inicial`, `crescimento_base_exigencia` e `alvo_capital`, e devolve por ano `base_exigencia_fim`, `crescimento_base_exigencia_aplicado` e `alvo_capital_aplicado`. O playbook declara, em `campos_da_engine`, qual campo seu faz cada papel e com que nome cada papel sai no resultado; o schema recusa mapa incompleto, papel a mais, modelo fora da lista fechada ou fora de `modelos_habilitados`, entrada que aponta campo que o playbook não tem, o mesmo campo em dois papéis e o mesmo nome de resultado para dois papéis, e o nome passa pelos filtros de texto. `bancos-b3` 0.9.0 declara o mapa, sem mudar nome de campo. O comando de cálculo traduz pelo mapa, pelo campo e nunca por troca de texto, recusa playbook que habilita a `ddm` sem o mapa e mapa que daria um nome a duas chaves da engine, e o resultado de bancos sai igual ao da main campo a campo, menos `calculado_em`, `data_do_calculo` e `integridade`, com as três versões afirmadas, provado por teste contra o arquivo gravado pela main em `b459541` (`tools/calcular/equivalencia/`). As mensagens de erro de bancos saem iguais às da main, em onze variações. Nenhum item de conhecimento mudou de texto. Antes dela, o estudo de como uma seguradora funciona, em `docs/pesquisa/estudo-funcionamento-seguradoras-2026-12.md`, feito pelo chat de arquitetura e aprovado pelo curador em 17/12/2026, requisitos 2.9.0, sem código e sem decisão nova: o que é comum a qualquer supervisionada pela Susep, o que muda entre seguro, previdência, capitalização, resseguro e saúde, as provisões técnicas, as duas réguas contábeis e os indicadores da Susep, com cada afirmação marcada como da fonte ou como inferência. Não é carregado pelo app e nada dele entra em `conhecimento/` (RNF-013). Antes dele, o Stryker em `tools/calcular/` (D-139), requisitos 2.9.0, com uma só mudança de código de produção, a correção abaixo. O `mutate` passa a ter quatro áreas, e cada sobrevivente de `tools/calcular/` foi reaplicado à mão e classificado; os testes novos afirmam o descasamento entre engine e playbook, grupo de entrada que não é objeto, o arquivo de entrada antes do cabeçalho, a leitura do markdown das BLOQUEANTES, a data do cálculo com a máquina em outro fuso, a falha do git em cada passo, link simbólico no conjunto vigiado e o que o levantamento grava. A classificação achou um defeito em `bloqueantes.ts`, corrigido em commit próprio com aprovação do curador: linha `**Estado:**` antes de qualquer título `###` na seção BLOQUEANTE era ignorada em silêncio, e a premissa sumia da lista, e agora a leitura aborta dizendo a linha. Antes dela, a PR 2b da camada geral de conhecimento (D-139, que aplica a D-135 e a D-136 e revisa a D-123), requisitos 2.9.0. O arquivo de entrada do comando de cálculo ganha `ativo`, opcional, o ticker na forma da B3, e o resultado, agora no formato 2, ganha `ativo`, `data_do_calculo`, no horário de Brasília, e `cobertura_por_camada` (RF-126, novo): as quatro camadas da seção 1.4, cada uma com a situação por extenso e os itens, pelo tipo, pelo `id` e pelo campo, sem texto livre da base. Camada sem item sai dizendo que veio vazia, e a de nota de ativo e a de evento saem como não consultadas quando a entrada não informa o ativo. O comando valida `conhecimento/` inteira antes de calcular e não calcula se algo reprova, recusa o cálculo quando uma nota do ativo restringe os modelos e não inclui o modelo pedido, e passa `id` e nome de campo copiados pelos três filtros de texto. Para também quando nota ou evento traz o ticker pedido com outra caixa ou com separador, em vez de afirmar camada vazia. Pela revisão do PR #35, a validação da pasta entrega os documentos que leu, uma leitura por arquivo, e o comando usa esses, sem reler a base nem o playbook; pasta de tipo que não pode ser listada e link quebrado no lugar dela reprovam, em vez de contar como pasta vazia; a gravação do resultado escreve até o fim ou falha; e a cobertura é montada com o playbook que o cálculo escolheu pelo nome do arquivo, e não com o que a lista inteira traria pelo `id` de dentro. `itensQueSeAplicam` passou a ter consumidor. O levantamento geral para ativo sem playbook é comando próprio, `bun run levantamento <ticker>`, que não calcula, não classifica o ativo e recusa o ticker que a base liga a um playbook, e o RF-203 ganhou o texto da D-136. O validador passou a reprovar `conceito` de premissa de playbook que nenhum item de escopo geral aponta, na pasta e no modo arquivo (RF-102), com fixture própria. Nenhum playbook, mecanismo, heurística ou nota mudou de conteúdo. O Stryker em `tools/calcular/` não entrou, por decisão do curador, e tem PR própria marcada (seção 5). Antes dela, a PR 2a da camada geral de conhecimento (D-135, D-137, D-138), requisitos 2.8.0. Mecanismo de cálculo e heurística em arquivo próprio declaram `playbooks` ou `escopo: geral`, um dos dois, pela forma do schema com refine que roda mesmo com outro campo quebrado (`when`); item de escopo geral aponta premissa por `conceito_relacionado`, e a premissa do playbook declara o `conceito`, em no máximo uma premissa por playbook, regra que mora no schema do playbook e vale também no modo arquivo. A checagem cruzada exige que item geral valha em pelo menos um playbook, e `itensQueSeAplicam`, em `validar.ts`, diz o que se aplica a cada playbook e a qual campo, na época ainda sem consumidor. Os três playbooks declaram os quatro conceitos da D-138, `bancos-b3` 0.8.0, `commodities-b3` 0.5.0 e `transmissao-energia-b3` 0.10.0, e 14 mecanismos passam a escopo geral, sem mudança de texto, provado por script contra a main: `commodities-b3` passa a receber 10 mecanismos e `transmissao-energia-b3` 8, e `bancos-b3` continua com os 20 e as 3 heurísticas. Um teste afirma essa tabela contra o conhecimento real e reprova playbook que ela não cubra. A condição 2 da exceção 2 da RNF-013 passa a citar a nota de ativo (D-137), e o guia do agente operador cita o conceito e `conhecimento/notas/`. Antes dela, a primeira nota de ativo, NA-001, do Banco do Brasil (BBAS3), conteúdo aprovado pelo curador em 13/12/2026 pelo fluxo da D-112 e da D-137, a partir do vídeo msYa10d005E, requisitos 2.7.2: a nota em `conhecimento/notas/`, ligada a `bancos-b3`, com a fonte no documento da companhia, e a seção 5 de `docs/pesquisa/CONFERENCIA-bancos-carteira-e-custo-de-credito-3T26.md`, com a Tabela 43 da Análise do Desempenho do 3T26, sem conferência às cegas por outra IA. Nenhum playbook, schema ou regra muda, e não há decisão nova. Antes dela, a camada geral de conhecimento por decisão (D-135, D-136, D-137), requisitos 2.7.2, sem código: a D-135 cria a camada geral acima do playbook, com item de escopo geral ligado a conceito no lugar do nome do campo e com o resultado do cálculo dizendo o que cada camada trouxe; a D-136 mantém sem cálculo o ativo sem playbook e passa a entregar o levantamento geral, emendando o RF-203; a D-137 dá à fala de autor sobre característica permanente de empresa o destino de candidata a nota de ativo, conferida no documento da companhia; e o estudo que sustenta as três, em `docs/pesquisa/estudo-camadas-geral-grupo-ativo-2026-12.md`. Nada disso está implementado: requisitos, schema, playbooks e `conhecimento/` não mudam, e nenhum item mudou de escopo. Antes dela, a abertura do setor de seguradoras por decisão (D-133) e as subseções novas do caderno (D-134), requisitos 2.7.2, sem código: a D-133 abre o setor em etapas, primeiro a parte supervisionada pela Susep, pela `ddm` com a retenção vinda do capital mínimo requerido e do patrimônio líquido ajustado no lugar da Basileia, e a holding por soma das partes, com a `sotp`; BBSE3 e PSSA3 ficam não calculáveis na primeira etapa; o registro em `docs/pesquisa/CONFERENCIA-seguradoras-capital-3T26.md` de onde BB Seguridade e Porto publicam capital e solvência, sem conferência às cegas por outra IA; e o caderno de estudo com a linha do Banco ABC na seção 1, as falas repetidas da Porto nas linhas que já existiam, e as subseções 1.2, de dividend yield desejado, e 1.3, de payout, a partir dos vídeos a8kohRs8mgg, ACJ1n3kj6HQ, 4JShWApWNjI e njgRByIyhO4. Requisitos, playbooks, schema e `conhecimento/` não mudam. Antes dela, o M-020, a H-003 e o registro da conferência de margem financeira e custo de crédito no 3T26, conteúdo aprovado pelo curador em 08/12/2026 pelo fluxo da D-112, da D-117, da D-127 e da D-131, a partir do vídeo h-tLV98X8UI, requisitos 2.7.2: o M-020 em `conhecimento/mecanismos/`, ligado a `roe_projetado_por_ano`; a H-003 em `conhecimento/heuristicas/`, ligada a `roe_projetado_por_ano`; e o registro em `docs/pesquisa/CONFERENCIA-bancos-margem-financeira-e-custo-de-credito-3T26.md` de onde Banco do Brasil, Bradesco e Itaú publicam a margem financeira e o custo de crédito no 3T26, sem conferência às cegas por outra IA. A M-020 recusada em 06/12/2026 era outro texto e não entrou na base; o `id` foi usado agora pela primeira vez na pasta. Nenhum playbook, schema ou regra muda, e não há decisão nova. Antes dela, a H-002 e o registro da conferência de carteira e custo de crédito no 3T26, conteúdo aprovado pelo curador em 06/12/2026 pelo fluxo da D-112 e da D-131, requisitos 2.7.2: a H-002 em `conhecimento/heuristicas/`, ligada a `crescimento_rwa`; e o registro em `docs/pesquisa/CONFERENCIA-bancos-carteira-e-custo-de-credito-3T26.md` de onde Banco do Brasil, Bradesco e Itaú publicam o saldo da carteira de crédito e o custo de crédito no 3T26, com a conferência às cegas feita por outra IA nos mesmos PDFs. Nenhum playbook, schema ou regra muda, e não há decisão nova. Antes dela, nome de arquivo igual ao `id` e `id` sem repetição em mecanismo e em heurística de arquivo próprio (D-132), requisitos 2.7.2: a validação da pasta `conhecimento/` passa a conferir as duas coisas, sem valer no modo arquivo nem nas fixtures inválidas; RF-106 e RF-125 ganham a frase da regra. Nenhum arquivo de conhecimento muda. Antes dela, o conteúdo aprovado pelo curador em 06/12/2026 a partir da proposta pela D-131, requisitos 2.7.1: `bancos-b3` 0.7.0, com a `ajuda` dos inputs `acoes_ex_tesouraria` e `npl_90_e_cobertura`; a primeira heurística de leitura real, H-001, em `conhecimento/heuristicas/`, ligada a `roe_projetado_por_ano`; e o mecanismo M-019, ligado a `crescimento_rwa`. A H-002 ficou para depois e a M-020 foi recusada. Antes dela, o caminho de material de autor até a heurística de leitura e `ajuda` no input (D-131), requisitos 2.7.0: só regra, schema e requisitos, sem conteúdo novo em `conhecimento/`. A heurística em arquivo próprio, em `conhecimento/heuristicas/`, passa a declarar `playbooks` e é conferida contra eles como o mecanismo, com a checagem fraca contra a união de todos os playbooks valendo só para evento; todo input obrigatório pode declarar `ajuda`, com os filtros da `ajuda` de premissa; e o conflito 4 da D-112 ganha o destino da leitura de indicador publicado, com severidade sempre `informativo` e `por_que_importa` dizendo o efeito no cálculo. Os playbooks não mudam. Antes dela, a conferência documental do Itaú no 3T26 (D-130), requisitos 2.6.6: o registro em `docs/pesquisa/CONFERENCIA-itau-3T26.md`, que testa num terceiro banco os `onde_encontrar` da D-129; `bancos-b3` 0.6.2, com o `onde_encontrar` de `patrimonio_liquido_inicial`, `indice_basileia_atual`, `rwa_atual` e `npl_90_e_cobertura` revisto com texto aprovado pelo curador, e o de `roe_historico_3a` sem mudança; e a evidência do Itaú nas BLOQUEANTES A1 e A5 da `ddm`, sem mudança de estado. Antes dela, a conferência documental de bancos no 3T26 (D-129), requisitos 2.6.5: o registro da conferência de Banco do Brasil e Bradesco em `docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`; `bancos-b3` 0.6.1, com o `onde_encontrar` de `patrimonio_liquido_inicial`, `roe_historico_3a`, `indice_basileia_atual`, `rwa_atual` e `npl_90_e_cobertura` reescrito com texto aprovado pelo curador; a evidência da conferência nas BLOQUEANTES A1, A3, A4 e A5 da `ddm`, com A3, A4 e A5 passando de CITADA E NÃO ABERTA para ABERTA e nenhuma em CONFERIDA; e, no caderno, a aula 3 e os três vídeos de bancos contando como uma fonte só, e o método das linhas de vídeo não confirmado pelo curador. Antes dela, o guia de uso e acerto do README (D-128), requisitos 2.6.4: o `GUIA-DE-USO.md` na raiz, para quem clona o repositório, com os atalhos do `package.json` por assunto, o fluxo de um vídeo e o de um cálculo, a marcação de integridade em palavras simples e o que fica fora do git; o teste `tools/guia-de-uso.test.ts`, que mantém o guia e o `package.json` iguais nos dois sentidos; o RNF-007 citando o guia; e o README sem estado repetido, com a seção de como usar, o app e o MCP como objetivo e a stack separada em uso e planejada. A D-128 revisa o item 5 da D-110: a lista de atalhos mora no guia. Antes dela, o filtro de probabilidade e conhecimento de bancos aprovado pelo curador (D-125, D-126, D-127), requisitos 2.6.3: o filtro de probabilidade de desfecho (RP-007) passa a valer para mecanismo de cálculo, para `o_que_verificar` e `por_que_importa` da heurística e para a `ajuda` de premissa, com o padrão "é provável" corrigido, porque nunca casava; os primeiros 18 mecanismos de cálculo reais, em `conhecimento/mecanismos/`, da aula 3 e de dois vídeos de bancos, com o RF-125 dizendo que o mecanismo explica efeito, composição ou suposição de uma premissa (D-127); `bancos-b3` 0.6.0 com as ajudas de `custo_capital_proprio_ke` e `crescimento_perpetuidade`; e o caderno de estudo com as linhas dos vídeos de bancos e a subseção 1.1 de crescimento. Antes dela, a PR C, o modo repositório (D-118, D-122, D-123, D-124), requisitos 2.6.2: o comando `bun run calcular`, em `tools/calcular/`, que roda só a `ddm` de `bancos-b3` por `executarDdm`, exige procedência em todo fato, grava em `analises/` sem sobrescrever e marca o resultado quando o código ou o conhecimento mudou; o `GUIA-AGENTE-OPERADOR.md` e a porta de entrada no topo deste arquivo e do CLAUDE.md; a porta pública do `dominio` sem `calcularDdm` nem `calcularFcffPorConcessao`. A `fcff_por_concessao` ficou fora do comando (ver questões abertas). Antes dela, o Passo 3, segundo bloco, a `ddm` escrita como sonda (PR B, D-121), com validadores separados e o ponto único `executarDdm`; `bancos-b3` 0.5.0 e requisitos 2.6.1. Antes dela, o primeiro bloco: a `fcff_por_concessao`, escrita
como sonda deliberada (D-075). Depois dela, o rename de `reducao_contratual.fator` para
`percentual_reducao` (D-078), que fecha a ambiguidade de nome da B8 e não a premissa.
Desde então, sem etapa de engine nova: decisões D-085 a D-120, a manutenção de governança de 07/11/2026, as conferências da B2 e da B6 (09 e 11/11/2026) e a PR A do terreno da sonda da `ddm`, em 26/11/2026: o documento de requisitos com nome fixo (D-119) e o tipo mecanismo de cálculo em `conhecimento/mecanismos/`, com schema, checagem cruzada e fixtures, sem nenhum mecanismo real (D-120, RF-125).
**Etapa seguinte:** nenhuma etapa de engine está marcada. Com o playbook `seguradoras-b3` existindo, os itens de conhecimento aprovados na releitura dos vídeos de seguradoras podem virar proposta de redação, a partir da fala de origem, item por item (D-140 item 8, D-112), e as três notas de ativo da D-140 seguem pelo fluxo da NA-001. O comando de cálculo para `seguradoras-b3`, o resseguro, a saúde e a holding (`sotp`) são decisões posteriores do curador (D-140 item 7); a etapa que ligar o comando para seguradoras herda as questões abertas com prazo nela, na seção 5, e a tabela que liga o playbook ao ponto único dele, que o item 5 da D-142 deixou para ela. A conferência documental de Banco do Brasil e Bradesco da D-105 foi feita (D-129), a do Itaú também (D-130), e a A1 continua proposta como impeditiva da `excess_return`, à espera da declaração do curador. Em paralelo, a metade de estudo e autoria da Etapa do Conhecimento (D-112).

### O que existe, pacote por pacote

| Pacote | O que tem dentro |
|---|---|
| `packages/shared` | `@valuation/shared`. `decimal-config.ts`, o construtor de `decimal.js` clonado com precision 34 e ROUND_HALF_EVEN (D-046); `money.ts` com `Money<Moeda>`, moeda como tipo fantasma; `rate.ts` com `Rate` para toda grandeza adimensional e as conversões de bps; `index.ts` como porta pública, que não exporta o construtor cru nem, por tabela, o `toNumber` dele |
| `packages/conhecimento` | `@valuation/conhecimento`. Schema Zod dos cinco tipos de item, em `playbook.ts`, `heuristica.ts`, `nota.ts`, `evento.ts` e `mecanismo.ts`, com as peças compartilhadas e os três filtros de texto em `comum.ts`, o de probabilidade valendo em evento, mecanismo, nos blocos de alerta da heurística e na ajuda de premissa (D-125) e de input (D-131); `validar.ts` com a validação por pasta e as checagens cruzadas: RF-109 entre nota e playbook; RF-107 do `campo_relacionado`, da heurística embutida contra o seu playbook e do evento contra a união de todos; RF-125 do mecanismo, que confere cada playbook da lista e exige `modelo` e `campo_relacionado` válidos em todos eles (D-120); e a da heurística em arquivo próprio, que confere cada playbook de `playbooks` e exige `campo_relacionado` válido em todos (D-131); com `escopo: geral`, o item vale em pelo menos um playbook, pelo conceito, pelo modelo ou pelos dois no mesmo playbook (D-135); `itensQueSeAplicam`, que diz o que se aplica a um playbook e a qual campo (D-138); a checagem de que o `conceito` de premissa de playbook é apontado por algum item de escopo geral, a volta da anterior (D-139); e `cobertura.ts`, com as leituras puras que a cobertura por camada usa: os itens de escopo geral sem playbook na frente, as notas de um ativo e os eventos de um ativo vigentes numa data que vem por parâmetro (RF-126). O schema de mecanismo e de heurística em arquivo próprio recusa `playbooks` e `escopo` juntos ou nenhum dos dois, e o do playbook recusa conceito repetido em duas premissas, os dois por refine com `when`, que roda mesmo com outro campo quebrado. Na validação da pasta, mecanismo e heurística em arquivo próprio têm nome de arquivo igual ao `id` e `id` sem repetição (D-132). O input obrigatório aceita `ajuda`, com os três filtros da `ajuda` de premissa (D-131). Na heurística, percentual, decimal e valor em reais em `o_que_verificar` e `por_que_importa` só passam com `fonte` preenchida, e `onde_olhar` recusa percentual e valor em reais sempre (D-111); nota e evento não têm essa regra |
| `packages/dominio` | `@valuation/dominio`. `engines/fcff-por-concessao.ts` (0.4.1) e `engines/ddm.ts` (0.3.0, D-114, D-116, D-121, D-141, D-142, com os nomes pelo papel e duas portas, a de bancos e a com capital disponível, que a porta pública do pacote não exporta); `erros.ts`, com `ErroDePremissa` e `ErroDeRegraDura`, este com motivo obrigatório (RF-507); `validadores/`, com R-104 de entrada, R-102 e R-103 como guardas de saída e o ponto único `executarDdm` (D-121), e, para `seguradoras-b3`, R-301, R-302 e R-304 de entrada, R-303, R-306 e R-305 como guardas de saída e o ponto único `executarDdmSeguradoras`, que devolve o resultado e os três limites declarados (D-142, RF-509); `atalhos/convergencia.ts`, o atalho de preenchimento por convergência, que nada chama sozinho; `grades.ts`, as três grades temporais como tipos distintos, ciclo tarifário, competência mensal e exercício social (D-081); `datas.ts`, aritmética de data em texto sem o objeto `Date`; `pureza.test.ts`, que varre o pacote procurando relógio, rede, I/O e aleatoriedade e falha se achar |
| `tools/` | `calcular/`, o comando de cálculo do modo repositório (D-118, D-122, D-123), com a marcação de modificação em `integridade.ts`, a leitura das BLOQUEANTES em `bloqueantes.ts`, o arquivo de entrada em `entrada.ts`, o resultado em `resultado.ts`, a cobertura por camada em `cobertura.ts`, que valida `conhecimento/` inteira antes de qualquer leitura (RF-126, D-139), o levantamento geral para ativo sem playbook em `levantamento.ts`, por `bun run levantamento` (RF-203, D-136), e o exemplo sintético da `ddm`, testados pela suíte (o `vitest.config.ts` inclui `tools/calcular`); `guia-de-uso.test.ts`, que mantém o `GUIA-DE-USO.md` igual aos atalhos do `package.json` (D-128), também incluído no `vitest.config.ts`; `validar-conhecimento.ts`, CLI com exit code, varrendo `conhecimento/` por lista branca de pastas e reprovando o que não é tipo de conhecimento (D-102); `ingest/`, a ferramenta de vídeo, que é só `pyproject.toml` e `uv.lock` fixando a biblioteca transcript-normalizer em `v0.8.7` (D-109; era `v0.4.5` na D-102, `v0.6.4` desde 11/10/2026 e `v0.8.1` pela D-103), rodada por `bun run ingest:video <url ou arquivo>` e usada só para obter o texto bruto (D-102). Segue a última tag publicada, sempre fixada no lock, e sobe por `bun run ingest:update` e `bun run ingest:upgrade` (D-109) |

Fora dos pacotes: `conhecimento/playbooks/` com os quatro playbooks, só estrutura verificável
depois do expurgo, `seguradoras-b3` 0.1.0, com o mapa da `ddm` e o grupo opcional do capital disponível, duas ajudas de input aprovadas pelo curador e `multiplos_bloqueados` em `null` (D-142), e `bancos-b3` 0.9.0, com o mapa `campos_da_engine` da `ddm` (D-141) e quatro ajudas aprovadas pelo curador, duas de premissa e duas de input (D-131), e o `onde_encontrar` de cinco campos
conferido em documento de Banco do Brasil e Bradesco (D-129), quatro deles revistos a partir do Itaú (D-130); os quatro playbooks declaram o `conceito` de premissa da D-138, com `commodities-b3` em 0.5.0 e `transmissao-energia-b3` em 0.10.0;
`conhecimento/heuristicas/` com três heurísticas de leitura de bancos, H-001 a H-003 (D-131);
`conhecimento/mecanismos/` com 20 mecanismos de cálculo, M-001 a M-020, textos aprovados
pelo curador (D-112), 14 de escopo geral, 3 com lista só de `bancos-b3` e 3 com lista de `bancos-b3` e `seguradoras-b3`, que são M-005, M-010 e M-017 (D-138, D-142); `conhecimento/fixtures-invalidas/` com 56 fixtures, contadas em
20/12/2026, cada uma quebrando exatamente uma regra, 15 delas de mecanismo, 15 de heurística, 20 de playbook, 4 de evento e 2 de nota. A de conceito que nenhum item aponta passa no schema e reprova só na checagem da pasta e no modo arquivo (D-139), e a de conceito com valor ganha ali uma segunda mensagem, que é consequência da primeira. As duas de filtro do `conceito_relacionado` dão uma mensagem no schema e uma segunda na checagem da pasta, porque o conceito com valor também não existe em playbook nenhum; o comentário da fixture diz isso. `conhecimento/notas/` com a primeira nota de ativo, NA-001, do Banco do Brasil (D-137). A pasta
`conhecimento/eventos` não existe: nasce quando tiver conteúdo.

### Ingestão de vídeo, 22/11/2026

- **Versão.** transcript-normalizer `v0.8.7`, com o extra `[ingest]`, fixada no `tools/ingest/uv.lock` (D-109). A trava de regravação está ativa: mesma origem reaproveita e sai com 0, outra origem para e sai com 4 (D-109). As regras de uso da D-107 deixam de valer, menos o backup de `ingest/`.
- **Atalhos.** A lista, com o que cada um faz, se recebe argumento e o que grava, fica no `GUIA-DE-USO.md`, mantido igual ao `package.json` por teste (D-128). Atualizar o pacote é passo do curador.
- **Pacote de termos.** `financas-ptbr` 0.4.1 em `ingest/packs/`, marcado como `installed (yours)` pelo `ingest:pack-list` em 29/11/2026, o que quer dizer que o `ingest:pack-update` não o substitui. A camada aprendida mora ao lado, em `ingest/packs/financas-ptbr.learned.yaml`.
- **Runs.** `ingest/runs/aula1`, `aula2` e `aula3`, as aulas 1, 2 e 3 do Projeto Yield, transcritas de arquivo local na v0.8.4 com `medium` e `pt`, instantes reescritos pelo `restamp` da v0.8.6, trechos suspeitos ouvidos pelo curador (D-109). Para reaproveitar, `ingest:video` recebe o arquivo original, com o mesmo nome: reaproveita com 0. A trava só compara com o `legenda.txt` da pasta de destino, e o código 4 exige conflito ali. Arquivo renomeado vai para `runs/<nome novo>/` e link vai para `runs/<id do vídeo>/`; sem `legenda.txt` nessas pastas, nada é recusado e a transcrição começa do zero, o que no arquivo local é longo.
- **Procedência.** Conhecimento que vem de transcrição não carrega url, instante nem `trecho_original` (D-108). O `legenda.txt` é texto de trabalho. Dado da companhia continua com `documento`, `pagina` e `trecho_original` (RF-304).
- **Manual de comandos.** Não existe. O `docs/ingestao-comandos.md` da PR #10 entrou na main por engano e saiu com a D-110; a referência é `tn --help` e o README da biblioteca. Os atalhos do projeto ficam no `GUIA-DE-USO.md` (D-128), e as regras do projeto aqui e no `INGESTAO-video-transcricao.md`.
- **Instante.** Na legenda da plataforma e no `.srt` ou `.vtt` convertido, é o fim da fala; na transcrição local, o início. `m:ss` antes de 1 hora, `h:mm:ss` depois (D-109).

### Existem duas engines, e as outras três não foram escritas de propósito

`excess_return`, `fcff_normalizado` e `sotp` **não existem**, e nenhuma auxiliar
(`calcular_ke`, `calcular_beta`, `sensibilidade`, `ponderar_cenarios`) tampouco. Os validadores
de regra dura que existem são os da `ddm`: R-102, R-103 e R-104 em `bancos-b3`, e R-301 a R-306 em `seguradoras-b3` (D-142). Os de transmissão (R-001 a
R-003) continuam valendo dentro da engine, a R-002 por erro lançado e as outras por construção,
sem validador separado. O resultado da `ddm` não é confiável enquanto houver premissa BLOQUEANTE
aberta no arquivo dela, e em 05/12/2026 são quatro, A1, A3, A4 e A5 (D-105, D-129, D-130).

Isso não é trabalho pela metade. A engine foi escrita como sonda deliberada, e **o curador
mandou parar depois dela**, para as perguntas que ela gerasse serem respondidas antes de mais
quatro engines herdarem as mesmas premissas.

### A primeira conferência documental, 31/08/2026

`docs/pesquisa/CONFERENCIA-taesa-2026-08.md` é a primeira vez que alguém abriu documento primário
de companhia neste projeto. **Alcance de uma companhia e um trimestre**, TAESA no 2T26 mais o DCR
de 2025.

**Onze marcas de CONFERIDA no arquivo de premissas**, no estado que estava vazio desde que a
D-083 o criou, todas com alcance TAESA (2T26 e DCR 2025) e nenhuma setorial (a B2 tem também,
desde 09/11/2026, conferência no documento do regulador, Anexo I da REH 3.348/2024, ciclo
2024-2025, só para a escala; a B6 tem, desde 11/11/2026, conferência da composição no corpo da mesma REH): a escala da RAP
(B2), o mês base de reajuste, que é parte da B5 (a B5 em si segue ABERTA), e N18, N19, N22, N23,
N25 (só quanto às datas), N26, N27, N30 e N31. A D-085 fala em duas, e o bloco de topo do arquivo
de premissas também falava até 07/11/2026; a contagem acima é a do disco em 07/11/2026.

**Catorze premissas novas, N18 a N31**, nenhuma aplicada em código. As que mais mexem no desenho:
a RAP tem quatro eixos e não um valor; existe concessão com cronograma de faixas e não degrau; o
degrau é propriedade do ativo e não da concessão; a Parcela Variável tem teto contratual.

**Duas decisões aceitas e não implementadas:** `concessoes` vira lista de parcelas de RAP (D-086),
esperando o PRORET; e a lacuna de requisito sobre divergência entre fontes primárias de dado
extraído, que RF-123 não cobre (D-087).

**O que mudou no playbook:** só os `onde_encontrar`, que passam a apontar as Demonstrações
Contábeis Regulatórias (D-085). Nenhuma estrutura de input, nenhum schema.

### A pesquisa entrou, e o que ela mudou

A consolidação das quatro pesquisas está em `docs/pesquisa/consolidacao-valuation-b3.md`, com
cabeçalho de ressalva (D-080). Ela classifica cada afirmação em A, B ou C, descarta a `qwen.md`
como voto, e **declara de si mesma que nenhuma fonte primária foi aberta**.

O que ela resolveu em código: a B3, que estava errada. A projeção passou do ano civil ancorado na
data base para a grade do ciclo tarifário de julho a junho, e as três grades temporais viraram
tipos distintos (D-081). A B8 foi conferida contra o código e a engine já conformava na base da
redução. A B7 mudou de natureza e virou convenção declarada que contraria a regra formal (D-082),
sem alteração de código.

O que ela abriu: dezesseis premissas novas registradas, N1 a N16, entre grade temporal, os dez
itens que contradizem premissa do projeto, e a contradição da Lei 9.991/2000 sobre P&D.

### O segundo entregável da sonda, e o que bloqueia

`docs/premissas-de-interpretacao-fcff-por-concessao.md` lista as **quinze premissas de
interpretação** que a engine foi obrigada a assumir sobre a natureza dos números: dez
BLOQUEANTES, que se forem falsas mudam a engine, e cinco de ROBUSTEZ, que se forem falsas
produzem erro visível e não número errado silencioso. Cada uma diz o que a engine assume, onde
no código isso está materializado, o que acontece se for falsa, e qual fonte primária
responderia.

**O que foi pesquisado até 17/11/2026.** A B2 (escala) e a B6 (composição) foram conferidas no documento do regulador, e onze marcas têm alcance TAESA (ver acima). O resto segue no estado declarado em cada premissa. Resposta inferida por agente continua sendo o que a RNF-013 proíbe.

**A pesquisa de transmissão está encerrada por ora (D-105).** B5, B8, B9 e N29 seguem ABERTAS, e o número que a engine devolve hoje não é confiável. A tabela abaixo é o registro de 28/08/2026 de quais premissas travavam trabalho; pelo critério da D-105, hoje só a B1 impede uma engine, a `fcff_normalizado`, e é pesquisada quando essa engine for a próxima. A `ddm` já existe (PR B); a próxima de bancos é a `excess_return`, depois da PR C e da conferência da D-105.

| Premissa | O que a engine assume | Por que trava |
|---|---|---|
| **B1** | o fluxo livre é a RAP líquida atribuível, sem imposto, capex nem capital de giro | **bloqueia `fcff_normalizado`**, que tem a mesma pergunta sobre o que é o fluxo livre. Resolver depois de quatro engines existirem custa quatro engines |
| **B3** | os períodos são anuais ancorados na `data_base`, não no ciclo tarifário | se a RAP é publicada por ciclo de julho a junho, todo alinhamento fica deslocado, e o erro vale para todas as concessões ao mesmo tempo, então não se cancela |
| **B8** | a redução incide sobre a RAP já reajustada, e é um degrau só | **metade fechada por D-078**, que era ambiguidade de nome: o campo virou `percentual_reducao`, o que se corta. O que sobra é pergunta de contrato, original contra reajustada, e degrau único contra escalonado |

**Correção de rota registrada em 28/08/2026.** O estado anterior tratava a fila como três
premissas pendentes, e são dez. A pesquisa cobria as dez até a D-105.

### O que o expurgo tirou, para ninguém procurar o que não existe mais

Os playbooks ficaram só com estrutura verificável. Saíram as onze heurísticas, a única faixa de
referência, os quatro modos, o horizonte de bancos, as cinco entradas de múltiplo com
`severidade: alerta`, o `sotp` de commodities e a designação de `custo_chave`. Tudo está em
`docs/nao-autorado/EXPURGO-2026-08-27.md`, que não é fonte de verdade e não é carregado por
nada. Copiar item de lá de volta sem autoria viola a RNF-013.

**Itens que sumiram da fila do curador porque deixaram de existir:** H-004, H-044, os dois
modos mínimos, e o verbo "determina" que saiu junto com H-044.

### Documentos

- `docs/REQUISITOS-valuation-simulator.md`, fonte de verdade, versão 2.11.0 (D-142), com nome fixo e a versão só no
  cabeçalho (D-119); cópia com outro número no cabeçalho está desatualizada. 117 requisitos funcionais,
  13 não funcionais, e a seção 9 com os quatro playbooks byte a byte iguais aos de
  `conhecimento/playbooks/`, verificado por teste (D-065)
- `docs/premissas-de-interpretacao-ddm.md`, as premissas da sonda da `ddm`: quatro BLOQUEANTES
  abertas (A1, A3, A4, A5), com a evidência da conferência de Banco do Brasil e Bradesco (D-129) e a do Itaú em A1 e A5 (D-130), convenções C1 a C8, robustez A2, R1 a R3, e as hipóteses da D-105 que
  a sonda não tocou
- `docs/premissas-de-interpretacao-ddm-seguradoras.md`, as premissas da `ddm` em `seguradoras-b3`: três
  BLOQUEANTES em estado CONVENÇÃO (S1 a S3), os três limites declarados, com a S4 entre eles, e a
  tabela das premissas da `ddm` que valem ali também (D-140 item 4, D-142)
- `docs/premissas-de-interpretacao-fcff-por-concessao.md`, as quinze premissas da sonda, dez
  BLOQUEANTES e cinco de ROBUSTEZ
- `docs/nao-autorado/EXPURGO-2026-08-27.md`, o conteúdo expurgado, com ressalva no topo
- `docs/HANDOFF-planejamento-2026-08-24.md`, registro histórico de 24/08/2026, não é fonte de
  verdade, com as divergências no cabeçalho do próprio arquivo
- `docs/pesquisa/consolidacao-valuation-b3.md`, a consolidação das quatro pesquisas, com
  ressalva no topo (D-080)
- `docs/pesquisa/CONFERENCIA-taesa-2026-08.md`, a conferência documental da TAESA, com ressalva
  no topo (D-085, D-088)
- `docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`, a conferência documental de Banco do Brasil
  e Bradesco no 3T26, com ressalva no topo; registro datado, não carregado pelo app (D-129)
- `docs/pesquisa/CONFERENCIA-itau-3T26.md`, a conferência documental do Itaú no 3T26, com ressalva
  no topo; registro datado, não carregado pelo app (D-130)
- `docs/pesquisa/CONFERENCIA-bancos-carteira-e-custo-de-credito-3T26.md`, a conferência de onde Banco
  do Brasil, Bradesco e Itaú publicam a carteira de crédito e o custo de crédito no 3T26, com a
  conferência às cegas por outra IA nos mesmos PDFs, com ressalva no topo; registro datado, não
  carregado pelo app, base do `onde_olhar` da H-002 (D-131)
- `docs/pesquisa/CONFERENCIA-bancos-margem-financeira-e-custo-de-credito-3T26.md`, a conferência de
  onde Banco do Brasil, Bradesco e Itaú publicam a margem financeira e o custo de crédito no 3T26,
  sem conferência às cegas por outra IA, com ressalva no topo; registro datado, não carregado pelo
  app, base do `aplica_em` e do `onde_olhar` da H-003 (D-080, D-131)
- `docs/pesquisa/CONFERENCIA-seguradoras-capital-3T26.md`, a conferência de onde BB Seguridade e
  Porto publicam capital mínimo requerido, patrimônio líquido ajustado e solvência, sem conferência
  às cegas por outra IA, com ressalva no topo; registro datado, não carregado pelo app, insumo da
  D-133 (D-080)
- `docs/pesquisa/estudo-camadas-geral-grupo-ativo-2026-12.md`, o estudo de 13/12/2026 que classifica o
  conhecimento da main `ea4ed6a` em geral, de grupo e de ativo e traz as opções de estrutura, com
  ressalva no topo; insumo da D-135, da D-136 e da D-137, não é a decisão nem fonte de verdade (D-080)
- `docs/pesquisa/pesquisa-seguradoras-claude-code-2026-12-06.md`, a pesquisa de uma sessão do Claude
  Code sobre como se avalia seguradora no Brasil, leitura P1 da consolidação, como o curador a colou,
  com ressalva no topo; versionada pela D-080, não é fonte de verdade
- `docs/pesquisa/conferencia-externa-capital-solvencia-seguradoras-2026-12-08.md`, o relatório da
  conferência às cegas por outra IA da regra de capital e solvência de seguradoras, leitura P2 da
  consolidação, com ressalva no topo; versionado pela D-080, não é fonte de verdade
- `docs/pesquisa/consolidacao-seguradoras-2026-12.md`, a consolidação das três leituras sobre
  avaliação de seguradoras e regra de capital da Susep, aprovada pelo curador em 08/12/2026 como
  registro de pesquisa, com ressalva no topo; insumo da decisão que abre o setor, não é a decisão
  nem fonte de verdade (D-080)
- `docs/pesquisa/conferencia-externa-carteira-custo-credito-3T26.md`, o relatório da conferência às
  cegas por outra IA, com ressalva no topo; versionado pela D-080, não é fonte de verdade
- `docs/pesquisa/revisao-externa-h002.md`, a revisão adversarial do texto da H-002 pela mesma IA, com
  ressalva no topo; versionado pela D-080, não é fonte de verdade
- `docs/pesquisa/INGESTAO-video-transcricao.md`, a ingestão de vídeo e por que IA não
  transcreve, com nota de topo e ressalva (D-089 a D-092, D-102, D-103)
- `docs/pesquisa/consolidacao-normalizacao-transcricao.md`, consolidação de três pesquisas
  sobre normalização com dicionário de termos, 06/09/2026, **sem cabeçalho de ressalva**
- `docs/pesquisa/design-fluxo-de-documentos-2026-11.md`, pesquisa de design para o fluxo de pedido de documentos, com ressalva no topo (D-080)
- Caderno de estudo em `docs/pesquisa/caderno-de-estudo-premissas-de-autor.md`, decidido pela D-115. Estado atual: a aula 3 do Projeto Yield e os vídeos msYa10d005E, _7dBYc2d1e8, vwobczArASw, a8kohRs8mgg, ACJ1n3kj6HQ, 4JShWApWNjI e njgRByIyhO4, com a subseção 1.1 de crescimento (D-126), as subseções 1.2, de dividend yield desejado, e 1.3, de payout, e a repetição de premissa pelo mesmo autor na mesma linha (D-134), o método das linhas dos vídeos não confirmado pelo curador, e a aula 3 e os vídeos contando como uma fonte só, porque são do mesmo autor (D-129); as aulas 1 e 2 ainda não foram lidas para o caderno. Guarda premissas que autores usaram e que dependem do método deles, observações que esperam a segunda fonte da RF-113 e atribuições a terceiro a conferir. Nada no app o carrega, tem ressalva de topo que não é dispensável (o texto está na D-115) e nenhum filtro roda sobre ele
- `docs/DIFICULDADES-do-projeto.md`, registro dos problemas estruturais do projeto, matéria-prima
  para explicá-lo, **sem cabeçalho de ressalva**
- `README.md`, na raiz, sem estado repetido: aponta para este arquivo e para o guia de uso (D-128)
- `GUIA-DE-USO.md`, na raiz, o guia da pessoa que clona o repositório, com os atalhos mantidos iguais ao `package.json` por teste (D-128)
- `GUIA-AGENTE-OPERADOR.md`, na raiz, o guia do agente que opera o cálculo no modo repositório (D-118)

### Verificação

Nada desta lista roda sozinho: não há CI no repositório, e cada item roda quando alguém o chama.

- suíte Vitest com **1047 testes**, contados em 20/12/2026, por `bun run test`, e `tsc --noEmit`
  sobre os três pacotes e `tools`, por `bun run typecheck`
- CLI de conhecimento saindo zero contra `conhecimento/`, por `bun run validar-conhecimento`
- Stryker sobre **quatro** áreas, os três pacotes (D-077) e `tools/calcular/` (D-139), por
  `bun run mutation`, sem limiar, com a regra de classificar cada sobrevivente à mão. Scores
  medidos em 17/12/2026: `shared` 97,87%, `dominio` 74,65%, `conhecimento` 73,98% e
  `tools/calcular/` 83,86%, com 3 mutantes de `tools/calcular/` mortos por timeout, todos no laço
  de escrita de `resultado.ts`, que continuam em timeout com `--concurrency 4`. Os três pacotes
  não foram reclassificados nesta medida. Em `tools/calcular/` cada sobrevivente foi reaplicado à
  mão no arquivo e conferido com a suíte inteira pelo vitest, porque o Stryker dá sobrevivente
  falso ali: a `main()` roda por subprocesso, sem o mutante ativo, e o teste que compara com o
  repositório real se pula dentro do sandbox. A classificação está no corpo do PR desta etapa. Em
  20/12/2026, na PR B da sonda de seguradoras (D-142), o Stryker rodou só nos dez arquivos de produção
  mexidos, por `--mutate`, e não nas quatro áreas inteiras: 701 mortos, 198 sobreviventes e 2 sem
  cobertura, 77,80%, com `executar-ddm-seguradoras.ts` e `cobertura-das-provisoes.ts` em 100%. Com o
  `--mutate` restrito o Stryker roda só os testes ligados aos arquivos mutados, 750 dos 995 na rodada
  inicial. Dos 200 que não morreram, 186 estão em linha que a etapa não mexeu e não foram
  reclassificados, menos os 14 de comportamento fora de `playbook.ts`, reaplicados à mão contra a
  suíte inteira: 5 morrem, falso sobrevivente, e 9 ficam, que são 7 opções de mensagem de schema, 1
  equivalente e 1 em `mapa.ts`, todos de antes desta etapa. Os 14 em linha da etapa também foram
  reaplicados à mão: 2 morrem, falso sobrevivente, e 12 ficam, classificados na tabela abaixo. Os
  scores das quatro áreas inteiras não foram medidos de novo. Na revisão do PR 41, no mesmo dia, a
  R-303 mudou (D-142) e o Stryker rodou só em `capital-depois-do-dividendo.ts`: 62 mortos e 8
  sobreviventes em 70 mutantes, 88,57%, com os 8 reaplicados à mão contra a suíte inteira. Na
  mesma revisão as regras de entrada passaram a rodar antes da conversão dos decimais, e o Stryker
  rodou em `executar-ddm-seguradoras.ts`, 30 mortos em 30, e em `solvencia-minima.ts`, 16 mortos e
  1 sobrevivente em 17, 94,12%. As quatro listas de papéis da `ddm` e as duas do schema de playbook
  foram congeladas na mesma revisão, com teste, e o Stryker não rodou de novo em `ddm.ts` nem em
  `playbook.ts` por causa delas. Em
  30/08/2026 o `dominio` tinha saído de 64,57% para 75,38% em três etapas: os testes de direção da
  D-078, a grade temporal da D-081 (`grades.ts` em 100%) e três lacunas reais achadas na
  classificação de sobreviventes
- `.claude/skills/inspecao-conformidade/`, com a varredura de proteção sem exercício como
  passo obrigatório em etapa que mexa em validação (D-074)

### Lacunas de baixo valor registradas, que ficam como estão

Estas foram classificadas e deliberadamente não fechadas. Não são pendência esquecida.

| Lacuna | Por que fica |
|---|---|
| 231 sobreviventes de mutação `StringLiteral` em mensagem de erro, nos três pacotes | são mensagens não afirmadas por teste. Afirmei as que um curador leria; afirmar as 231 é ruído com custo de manutenção |
| 59 sobreviventes `Regex` nos gatilhos de RP-004 em `comum.ts` | cada variante de plural e gênero dos onze gatilhos seria um teste, e a D-061 já declara que o filtro é rede e não prova. Testar exaustivamente a rede não a transforma em prova |
| `conhecimento` em 73,98% de score de mutação, medido em 17/12/2026 (era 40,77% em 30/08/2026, sem reclassificação no meio) | o grosso eram as duas classes acima. O número baixo é medida da quantidade de texto no pacote, não da qualidade da proteção |
| 56 sobreviventes de mutação em texto de mensagem em `tools/calcular/`, medidos em 17/12/2026 | `name` de classe de erro, rótulo e caminho de problema de schema, separador de lista e segunda frase de marcação cuja primeira frase é afirmada. Afirmei as frases que dizem o que o arquivo é (`NATUREZA`, `NATUREZA_DO_LEVANTAMENTO`, `SEM_PLAYBOOK`) e a mensagem de cada recusa que o operador lê |
| 29 sobreviventes nas `main()` de `index.ts` e `levantamento.ts` | cola de terminal: ler argumento, imprimir e sair com o código. A lógica que ela chama é testada por função, e o CLI é testado por subprocesso, que o Stryker não enxerga |
| 17 sobreviventes de comportamento de baixo valor em `tools/calcular/` | ordem de listas que nenhum consumidor lê pela ordem (sempre fixa e nunca por mérito, RP-002), fechamento do descritor na falha de escrita, título de BLOQUEANTE com espaço no fim, e variantes de âncora de regex que deixam a leitura do markdown mais estrita ou deixam de abortar em linha que não carrega premissa |
| 12 sobreviventes de mutação nas linhas da PR B da sonda de seguradoras, reaplicados à mão em 20/12/2026 | 9 são rótulo de conversão que ninguém consegue ver, 8 em `capital-depois-do-dividendo.ts`, em que o texto do resultado da engine já passou pela conversão antes de a guarda ler, e 1 em `solvencia-minima.ts`, que é o rótulo da constante 1. O rótulo do índice de solvência, que era o outro de `solvencia-minima.ts`, passou a ser afirmado em teste quando a R-301 foi para antes da conversão. Dos 8, 6 são o rótulo de um campo do ano, 1 é o rótulo da meia unidade do limite de arredondamento, que entrou na revisão do PR 41, e 1 é a moeda do `Money`, que não aparece em nada que a guarda devolve. 2 são equivalentes: o separador de uma lista que só tem um item quando o erro sai (`ddm.ts`, `formaDoAnoPelos`) e uma chave `undefined` que nenhuma busca alcança (`mapa.ts`, papel opcional sem nome). 1 é o `code` do problema de schema do grupo opcional, que ninguém lê; a mensagem e o caminho são afirmados |
| RF-117, RF-416, RF-419, RF-503 e RF-902 saem na varredura de requisitos | todos triados como rótulo de âncora ou citação em comentário, nenhum é regra sem exercício |

## 2. Mapa de pastas alvo

Estrutura alvo. Existem hoje `packages/shared`, `packages/conhecimento`, `packages/dominio`,
`tools/`, `conhecimento/` e os arquivos de configuração da raiz. Faltam `packages/core` e
`packages/desktop`, e a pasta `eventos` de `conhecimento/`. Pacote e
pasta nascem quando têm conteúdo, e o glob `packages/*` do workspace já aceita os que vierem.

```
valuation-simulator/
├── package.json                 workspaces Bun (D-035)
├── CLAUDE.md                    constituição
├── AGENTS.md                    este arquivo
├── DECISOES.md                  log numerado
├── PROTOCOLO-ETAPA.md           ciclo de etapa
├── GUIA-AGENTE-OPERADOR.md      guia de quem calcula no modo repositório (D-118)
├── GUIA-DE-USO.md               guia da pessoa que clona o repositório (D-128)
├── analises/                    entrada e resultado do agente operador, fora do git (D-123)
├── docs/                        documento de requisitos e derivados
├── conhecimento/                YAML versionado, carregado no boot; outra entrada reprova (D-102)
│   ├── playbooks/
│   ├── heuristicas/             heurísticas de leitura de bancos, H-001 a H-003 (D-131)
│   ├── notas/                   notas de ativo, NA-001 (D-137)
│   ├── eventos/                 não existe ainda, nasce com conteúdo
│   └── mecanismos/              20 mecanismos de cálculo de bancos, M-001 a M-020 (D-120, D-127)
├── ingest/                      conteúdo bruto, fora do build e fora do git
│   └── runs/<id-do-vídeo>/      legenda.txt, legenda.vtt e meta.yaml de cada vídeo (D-102);
│                                de arquivo local, runs/<nome sem extensão>/, como runs/aula1 (D-109)
├── packages/
│   ├── shared/                  Money, Rate, construtor Decimal fixado (D-045 a D-047)
│   ├── conhecimento/            schema Zod e loader
│   ├── dominio/                 engines/ e validadores/, puro, sem I/O
│   ├── core/                    Elysia, SQLite, MCP, providers, vigia
│   └── desktop/                 Electron e React
└── tools/
    ├── calcular/                comando de cálculo do modo repositório (D-122, D-123)
    ├── validar-conhecimento.ts  CLI de validação com exit code
    ├── guia-de-uso.test.ts      guia de uso igual aos atalhos do package.json (D-128)
    └── ingest/                  pyproject.toml e uv.lock da ferramenta de vídeo (D-102)
```

`engines` e `validadores` moram no mesmo pacote `dominio` de propósito: compartilham os
tipos de dinheiro e sempre versionam juntos.

---

## 3. Ordem de trabalho

Os passos 0 a 4 antecedem a Fase 1 do documento de requisitos e existem para viabilizá-la.

| Passo | Conteúdo | Estado |
|---|---|---|
| 0 | Governança, git, documento em `docs/` | Concluído |
| 1 | Monorepo Bun, e o primeiro commit real sendo `packages/shared` com `Money`, `Rate` e helpers sobre `decimal.js`, com teste. Antes de schema, antes de engine | Concluído |
| 2 | Schema Zod do conhecimento e CLI `validar-conhecimento.ts` com exit code. Nasce também a skill `.claude/skills/inspecao-conformidade/` (RNF-011) | Concluído |
| 3 | Engines contra fixtures, depois auxiliares, depois validadores, depois snapshot | **Em andamento.** Existem `fcff_por_concessao` e `ddm`, as duas como sonda. A próxima de bancos é a `excess_return`, depois da conferência da D-105, e a `fcff_normalizado` espera a B1 |
| 4 | Loader lendo `conhecimento/` de verdade, engines contra playbook real. Encerra a Fase 1 | Pendente |

Depois seguem as fases 2 a 8 da seção 8 do documento de requisitos. A **Etapa do
Conhecimento**, sem número de fase (D-070), tem duas metades desde a D-112: estudo e autoria
começam agora, em paralelo às fases, com o agente propondo redação a partir da fala do autor e
o curador aprovando item por item; o exercício do conhecimento no app fica entre a Fase 7 e a
Fase 8. É nela que o curador autora o conteúdo que o expurgo tirou.


**Por que o Passo 2 vem antes de extrair conteúdo:** se a extração começar antes do schema
existir, dezenas de heurísticas nascem num formato que depois muda, e refaz tudo. A ordem é
forçada por dependência, não por preferência.

**Passo 3, ordem das engines.** `fcff_por_concessao` e `ddm` estão feitas. Faltam
`excess_return`, `fcff_normalizado` e `sotp`, depois as auxiliares `calcular_ke`,
`calcular_beta`, `sensibilidade` e `ponderar_cenarios`, depois os validadores, depois o
snapshot. **`fcff_normalizado` não começa antes de B1 ser respondida**, porque as duas
engines fazem a mesma pergunta sobre o que é o fluxo livre.

**A trilha B de conhecimento não existe mais no Passo 3.** Ela virou a Etapa do
Conhecimento, sem número de fase (D-070), cuja metade de estudo e autoria começou em paralelo
pela D-112. Os três playbooks já
foram transcritos e depois expurgados do conteúdo analítico, e o que restou de conhecimento a
autorar está em `docs/nao-autorado/EXPURGO-2026-08-27.md`. A skill
`.claude/skills/extrair-conhecimento/` nasce lá, não aqui.

---

## 4. Vocabulário do projeto

| Termo | Significado |
|---|---|
| Playbook | Metodologia de um setor, em YAML. Define modelos habilitados, múltiplos bloqueados, regras duras, inputs, horizonte |
| Nota de ativo | Característica estrutural e permanente de uma empresa. Pode restringir modelos, nunca ampliar |
| Evento | Circunstância temporária, com `validade_ate` e `revisar_em` obrigatórios |
| Heurística de leitura | Onde olhar e do que desconfiar num documento. Vira alerta, nunca valor |
| Faixa de referência | Intervalo observado entre analistas, sempre setorial e agregado |
| Regra dura | Restrição metodológica implementada como validador TypeScript executável |
| Cenário | Variação de premissa ou de tratamento de evento. Até cinco por ativo, nomeados |
| Snapshot | Registro imutável e reproduzível de um cálculo |
| Curador | O usuário em papel de revisor de conhecimento ingerido |
| Fato | Tem procedência, o sistema busca |
| Premissa | Escolha do usuário, o sistema nunca escolhe |
| Composição | Premissa derivada de fatos mais escolhas do usuário por engine determinística |

---

## 5. Questões abertas

**Nenhuma linha bloqueia o Passo 3 desde a D-105.** A primeira registra a pesquisa de transmissão, encerrada por ora.

| Questão | Quando resolve |
|---|---|
| **Pesquisa de transmissão, encerrada por ora (D-105).** Das quinze premissas da sonda (B1 a B10, R1 a R5), só a B2 (escala) e a B6 (composição) estão CONFERIDAS no documento do regulador (REH 3.348/2024: Anexo I para a B2, corpo da resolução para a B6). O mês base da B5 foi conferido só para a TAESA (ver seção 1). Classe A é fonte citada, não lida (D-083). B5, B8, B9 e N29 seguem ABERTAS, e o resultado da `fcff_por_concessao` não é confiável enquanto estiverem. A B1 impede a `fcff_normalizado` e é pesquisada quando ela for a próxima engine | Quando a engine seguinte depender delas, pelo teste da D-105 |
| Todo o conhecimento analítico dos playbooks está em `docs/nao-autorado/EXPURGO-2026-08-27.md` esperando autoria: heurísticas, faixa de referência, modos de granularidade e horizonte de bancos. Desde a D-112 a autoria recomeça do zero a partir de material de autor, e o horizonte de bancos ganha faixa só com duas fontes independentes (RF-113, RF-419); hoje há uma, a aula 3 do Projeto Yield | Etapa do Conhecimento, metade de estudo e autoria (D-112) |
| As duas entradas de múltiplo marcadas como conteúdo imutável com severidade a definir, P/VPA em bancos e comparação entre pares em transmissão. O texto se sustenta, falta decidir se voltam como alerta, como bloqueio total ou como heurística (D-068) | Etapa do Conhecimento |
| Como colapsar as vidas úteis de `ativos_produtivos` num horizonte único, e o `aviso_obrigatorio` que o modo agregado de commodities exigiria por RF-105 (D-072) | Etapa do Conhecimento |
| **Ferramenta que cria pasta dentro do repositório declara o que cria, e a regra de ignore nasce junto.** Já são **três ocorrências da mesma família**, e nas três a pasta só apareceu quando alguém olhou o `git status`: o **worktree do git** em `.claude/worktrees/<nome>`, deixado por ferramenta no Passo 1, que originou a D-050; o **ambiente virtual** `tools/.venv-ingest`, da ferramenta de vídeo, com 10607 arquivos (D-092); e o **bytecode** `__pycache__` da mesma ferramenta, que aparece quando alguém a importa como módulo em vez de rodar como script. Nas três a regra de ignore nasceu **depois do acidente**. **O que fazer, com gatilho:** na próxima vez que o `.gitignore` for tocado, a regra passa a ser que ferramenta nova rodando dentro do repositório **declara o que cria**, e a regra de ignore entra junto com a ferramenta. **Por que questão aberta e não decisão:** o `DECISOES.md` é append only, então nota gravada lá **nunca pode ser marcada como resolvida**, e isto é coisa a fazer com gatilho, que é o que esta tabela modela. E localização: quem for mexer no `.gitignore` não vai abrir uma decisão sobre resíduo de ferramenta para descobrir que existe regra a aplicar  **Gatilho aplicado na D-102**, que tocou o `.gitignore`: a troca para a biblioteca transcript-normalizer declarou o que ela cria, `tools/ingest/.venv/` e `runs/` e `packs/` no diretório corrente quando rodada sem `--out`, e as três regras de ignore entraram no mesmo commit da ferramenta, antes de qualquer acidente. **Falta** a regra geral virar texto em lugar permanente, que é o que esta linha pede e a D-102 não fez | Na próxima ferramenta nova que rode dentro do repositório |
| **OBSERVAÇÃO, não é decisão: input não é conhecimento setorial.** A lista de `inputs_obrigatorios` diz **o que a engine consome**, não o que é verdade sobre o setor. Dívida líquida é input de commodities e ninguém chamaria isso de sabedoria do setor. Logo input é derivado da **engine**, e hoje ele vive no playbook, que é conhecimento (RF-102 o lista entre o que o playbook declara). **A evidência de que o acoplamento produz defeito é dupla:** o `indice_reajuste` esteve declarado e não consumido por dois dias, atravessando duas etapas fechadas com inspeção (D-084); e a lista de inputs de transmissão está incompleta, faltando OPEX, imposto e capex, que é a premissa B1 e segue aberta. Nos dois casos o defeito é **descasamento entre engine e playbook**, e ele existe porque a mesma lista serve a dois donos. **Consequência a registrar sem resolver:** se input pertence à engine, a varredura de campo declarado contra campo consumido deixa de ser verificação de rotina e passa a ser **sintoma de um acoplamento mal desenhado** | Sem prazo. Nada muda por causa disto agora |
| **Material bruto de vídeo fora do versionamento, e a decisão é herdada.** O `legenda.vtt` bruto, o `legenda.txt` com timestamp e o `meta.yaml` de cada vídeo transcrito, que desde a D-108 são material de trabalho e não sustentam procedência de item de conhecimento, moram em `ingest/runs/<nome da run>/`, fora do git por D-042. Desde a D-102 o bruto só fica porque o atalho passa `--keep-raw`; sem ele, a biblioteca apaga o `.vtt` depois de converter. Consequência: **o material que permite conferir um timestamp meses depois não sobrevive a uma troca de máquina**, que é o mesmo efeito do arquivo perdido da D-080. A decisão de não versionar pode continuar valendo, mas hoje ela é **herdada de uma regra escrita para outro propósito**, quando `ingest/` era só depósito de PDF de terceiro, e merece ser tomada de propósito. Não foi decidida (D-089 a D-092), e a D-102 também não decide: troca a ferramenta e mantém o destino. **Desde a D-108** o conhecimento que vem de transcrição não carrega procedência, então o bruto deixa de sustentar citação de item de conhecimento; o que fica em jogo é perder o material de trabalho, e o backup de `ingest/` continua (D-109) | Antes da Etapa do Conhecimento, que é quando o volume de material bruto cresce |
| **Candidata a provider, achada na conferência de 31/08/2026.** A Central de Informações Econômico-Financeira do Setor Elétrico, no site da ANEEL, tem demonstrações societárias e regulatórias de todas as concessionárias a partir de 2011, e regulatórias completas com notas e auditoria a partir de 2015. É fonte única setorial no site do regulador. Cobre transmissão e distribuição, **não cobre geração nem commodities**. Nada foi implementado: provider é Fase 2 e RF-708 exige interface | Fase 2 |
| Provider de curva de juros para a taxa livre de risco: Tesouro ou BCB, não decidido | Fase 2, ou Passo 3 se `calcular_ke` precisar antes |
| Janela de cálculo do beta. RF-408 exige janela declarada mas não fixa o valor. Sessenta meses é convenção comum, decidir e registrar em `DECISOES.md` | Antes de `calcular_beta` |
| **Schema da RF-113 de 2.4.7.** A RF-113 passou a exigir unidade da premissa, termos nominais ou reais em taxa e crescimento, e duas fontes independentes, e o schema `FaixaReferencia` ainda não cobre nada disso: `minimo` e `maximo` só aceitam taxa, e `n_observacoes` aceita 1. **Nenhuma faixa entra em `conhecimento/` antes de o schema cobrir a RF-113** (D-112) | Antes da primeira faixa |
| Guidance da companhia como fato de contexto ao lado do campo de ROE | Etapa do Conhecimento |
| Série histórica do PIB (IBGE, variação real e valor nominal, cada uma rotulada) como fato de contexto ao lado do crescimento da perpetuidade, sem média calculada pelo app, e o provider dela | Fase 2 |
| A base, nominal ou real, do crescimento de 1 a 3% da aula 3, a conferir pelo curador contra a série do IBGE; sem base declarada a observação não entra (RF-113, D-113) | Antes de a observação virar faixa |
| Teste de propriedade em que `ddm` e `excess_return` dão o mesmo valor com premissas coerentes (D-113) | Quando as duas existirem |
| Selic como juro do dia ao lado do campo de taxa, no lugar do título de prazo compatível da RF-407 (D-115) | Antes da tela de premissas, Fase 7 |
| R-104 (crescimento da perpetuidade menor que o custo de capital) também em commodities, que tem crescimento na perpetuidade e taxa de desconto (D-114) | Quando a `fcff_normalizado` for escrita |
| Base única, nominal ou real, nas engines fora de bancos (D-114) | Quando cada engine for escrita ou tocada |
| Projeção por ano em commodities, e a inflação por índice e por ano na `fcff_por_concessao`, aceita e não implementada (D-116) | `fcff_normalizado`; próxima vez que a `fcff_por_concessao` for tocada |
| A RF-120 não lista faixa de referência nem proposta de entrada em playbook, e a D-112 abriu três exceções na D-096 (`onde_encontrar`, `ajuda`, `faixa_referencia`), e a D-131 uma quarta, a `ajuda` de input. O fluxo da D-112 é autoria em tempo de desenvolvimento e não passa pela RF-120 | Quando a ingestão do app for construída, Fase 3 |
| Os 10 anos de horizonte que a aula 3 atribui a Buffett: atribuição, fora da faixa, a conferir em texto do próprio Buffett; se conferidos, viram segunda fonte independente (D-112, D-115) | Quando o curador conferir em texto do próprio Buffett; registrada no caderno |
| **Filtro de probabilidade em mecanismo de cálculo.** O mecanismo (RF-125) passa pelo filtro valorativo e pelo de valor de premissa, e não pelo de probabilidade de desfecho (RF-111, RP-007), que hoje só roda em evento; a heurística também não tem. Medido em 26/11/2026: "O cenario de reversao e mais provavel" passa no schema `Mecanismo`. Aplicar o filtro como está pode barrar texto legítimo de mecanismo, porque um dos padrões é "tende a". Achado da inspeção da PR A, sem conteúdo real afetado | Resolvida pela D-125: o filtro vale para mecanismo, para `o_que_verificar` e `por_que_importa` da heurística e para a ajuda de premissa, com "tende a" mantido; medidos 652 textos em 29/11/2026, nenhum aprovado casou |
| **Um só `campo_relacionado` por mecanismo.** O schema do mecanismo aceita um campo, e o curador aprovou o P-10 da aula 3 para dois, `crescimento_perpetuidade` e `roe_sustentavel_projetado`. O M-010 foi gravado só com `crescimento_perpetuidade`, e `roe_sustentavel_projetado` fica sem esse texto | Decisão do curador; próxima vez que o schema do mecanismo for tocado |
| **ROAE dos bancos e ROE da `ddm`.** Os bancos reportam ROAE, sobre o patrimônio médio, e a `ddm` aplica o ROE do ano sobre o PL do início do ano (convenção C1 de `docs/premissas-de-interpretacao-ddm.md`). O autor do vídeo _7dBYc2d1e8 diz ROAE, e a ajuda de ROE desse vídeo foi retirada pelo curador em 29/11/2026 por isso | Antes da ajuda de `roe_projetado_por_ano` |
| **Banco com braço de seguros.** Nenhuma engine faz soma das partes, e `bancos-b3` trata o banco inteiro por `ddm` ou `excess_return`. O playbook `seguradoras-b3`, citado em `nao_confundir_com` de `bancos-b3`, existe desde a D-142 (0.1.0): é para uma companhia supervisionada pela Susep por vez, não trata a holding nem o braço de seguros dentro do banco, e o comando de cálculo ainda não o roda (D-123). O mesmo autor diz duas vezes que parte do lucro do Banco do Brasil vem da BB Seguridade e das outras participações (a8kohRs8mgg, I-074; h-tLV98X8UI, I-037), fato a conferir no documento da companhia. A D-133 põe a holding na soma das partes, com a `sotp`, que não existe; o banco com braço de seguros depende dela | Decisão futura do curador, depois da `sotp` (D-133) |
| **Dividendo por classe de ação.** No vídeo _7dBYc2d1e8, a fala diz que o dividendo da PN do Bradesco é maior que o da ON. Não foi conferido no estatuto social, e a `ddm` devolve um valor por ação, sem separar classe. No Itaú, ON e PN recebem o mesmo dividendo por ação, depois do prioritário mínimo (registro do Itaú, seção 7), e no Bradesco a PN recebe 10% a mais | Antes de calcular banco com classes de dividendo diferente |
| **Campos de texto exibidos sem o filtro de probabilidade.** `faixa_referencia.aviso`, `modos.aviso_obrigatorio` e `nota.justificativa` passam pelo filtro valorativo e não pelo de probabilidade de desfecho (RP-007, D-125). Medido na inspeção de 29/11/2026: uma faixa com `aviso: "A reversao e improvavel"` passa no schema `FaixaReferencia`. Hoje nenhuma faixa, nota ou modo com aviso existe em `conhecimento/` | Antes de a primeira faixa, nota ou modo com aviso entrar |
| **Regra de tradução da `fcff_por_concessao` para o comando de cálculo.** A engine pede `data_base` e `horizonte_maximo_ciclos`, que o playbook `transmissao-energia-b3` não declara, e o playbook declara `termos_de_renovacao`, que a engine recusa (R5). Falta decidir se `data_base` e o horizonte são fato, premissa do usuário ou parâmetro do comando, e o que acontece com a renovação. Falta também o ponto único da fcff, com validadores de R-001, R-002 e R-003 (hoje a R-002 mora dentro da engine e as outras duas não têm validador). Quando entrar, o resultado aponta `docs/premissas-de-interpretacao-fcff-por-concessao.md`, onde B5, B8, B9 e N29 seguem abertas. A seção BLOQUEANTE desse arquivo tem estados como "**CONFERIDA** para a escala" e "RESPONDIDA, CITADA E NÃO ABERTA": pelo critério da D-123 a primeira sai da lista de abertas e a segunda entra, e o curador precisa conferir se é isso que quer antes de ligar a fcff (D-123) | Antes de a fcff entrar no comando |
| **Dois limites da marcação do modo repositório.** Um ref remoto forjado com `git update-ref refs/remotes/...` faz commit local parecer empurrado, e há teste afirmando o limite; e o arquivo de resultado pode ser editado depois de gravado, inclusive para apagar a marcação. Fechar exige assinatura que o modo repositório não tem; no modo app o snapshot mora no SQLite do core (D-122) | Modo app, Fase 6 |
| **Procedência confere forma, e não verdade.** O comando aceita `pagina: "não se aplica"` porque é texto não vazio, e é o que o exemplo sintético usa, dizendo a verdade sobre si. Um operador pode usar a mesma forma em fato real. Candidata: o resultado marcar procedência sem página numérica ou sem documento identificável. Entra junto com a emenda de procedência (D-123) | Emenda de procedência |
| **R-101 em bancos, e R-001 e R-003 em transmissão, não têm validador escrito**, contra o RF-506. O comando lista no resultado só as regras que rodaram, e não diz "todas as regras". Achado na abertura da PR C, anterior a ela | R-001 e R-003 com a fcff no comando; R-101 com a `excess_return` ou com múltiplos |
| **Mutation testing fora de `tools/`.** O Stryker mutava só `shared`, `conhecimento` e `dominio` (D-077), e `tools/calcular/` tem lógica de proteção, a marcação de integridade (`integridade.ts`) e a leitura das BLOQUEANTES (`bloqueantes.ts`). Hoje o poder dos testes dela foi conferido só por sabotagem manual, na PR C e na PR 2b. Incluir `tools/calcular/` no `mutate` do `stryker.config.json` e classificar os sobreviventes à mão. A inclusão, que esta linha previa para a próxima etapa que mexesse nessa pasta, foi adiada pela PR 2b por decisão do curador em 15/12/2026, e o gatilho novo é uma PR própria logo depois da 2b e antes do código da sonda de seguradoras, porque a 2b aumenta a lógica de proteção dessa pasta (D-139) | Resolvida pela D-139 em 17/12/2026: `tools/calcular/` entrou no `mutate` do Stryker, com cada sobrevivente classificado à mão (seção de verificação) |
| Upside e comparação com a cotação no modo repositório. O comando não recebe cotação, e o guia proíbe o agente de fazer a conta por fora. Se entrar, a cotação entra congelada, com fonte e instante (RF-803), e a diferença sai do comando, nunca do agente (D-123) | Decisão futura do curador |
| Linha da marcação de modificação na tabela "Estado da verificação" do CLAUDE.md, seção 6: a marcação existe e roda a cada cálculo, com os limites da D-122. Não entrou nesta PR porque a abertura aprovou só o aviso no topo do CLAUDE.md | Próxima vez que a seção 6 for tocada, com aprovação |
| A1 da `ddm` (PL como capital regulatório) está proposta como impeditiva da `excess_return`, e N9 a N12 da fcff como transversais às engines de bancos. As duas propostas só valem quando o curador declarar (D-105) | Antes da `excess_return` |
| Escala da quantidade de ações (R3 da `ddm`): o quadro Composição do Capital vem em unidades ou em mil, e há caso de rótulo "(Mil)" com o número em unidades. Checagens candidatas: total igual à soma das classes, tesouraria menor que o total (já existe na entrada), e ordem de grandeza contra o capital social e o período anterior | Decisão futura do curador |
| Tolerância dos casos de referência da Fase 8, não definida | Fase 8 |
| Playbook de Commodities é elaboração própria, sem base bibliográfica consolidada. Validar contra VALE3 | Fase 8 |
| Beta em ativo de baixa liquidez pode produzir Ke sem significado. A composição CAPM é opcional justamente por isso, mas falta decidir se o app sinaliza número de observações insuficiente | Antes de `calcular_beta` |
| RF-2007, citado no handoff de planejamento, não existe no documento de requisitos: nem na v2.2 que o handoff citava, nem na v2.4.4 atual, conferido em 07/11/2026. A proibição de transcrever material de terceiro no repositório distribuído não é requisito hoje. `/ingest` está fora do git de todo jeito, por RF-119 e D-015 | Quando houver decisão de distribuição |
| **Onde a lista de termos mora.** A D-091 manda para `conhecimento/`, com schema próprio e preenchida pelo curador; a D-102 fala em pacote externo tratado como lista de ferramenta. É preciso escolher, e dizer o que acontece com a RNF-013 e a RP-008 em cada caso | Resolvida pela D-106: no repositório de pacotes, como ferramenta |
| **O tamanho da revisão do `financas-ptbr`.** A 0.4.0 tem 352 termos, dos quais 282 são empresas listadas, geradas por `tools/gerar_termos.py` do repositório Tatiwel/transcript-normalizer-packs a partir de `financas-ptbr/fontes/acoes.csv`, só as linhas com `status=conferido` e `usar_no_pack=sim`. Os tickers vieram da planilha inicial do autor e os 675 do `fontes/acoes.csv` foram todos cruzados com o cadastro público de instrumentos da B3 de 20/10/2026 (arquivo IN261020), conferido na sessão do transcript-normalizer e não nesta; os que só existiam no cadastro entraram como `revisado_manual` e ficam fora dos 282. O cruzamento confere o ticker; a origem do nome de cada termo está descrita abaixo. Pelo `fontes/LEIAME.md`, na versão da ponta da main daquele repositório em 07/11/2026 (commit `e3c2f39`; o arquivo entrou em `dae29f2`), `status=conferido` significa nome conferido em fonte, e a CVM Dados Abertos aparece como fonte de conferência dos nomes, não como origem da lista. Pelos scripts que montaram `fontes/acoes.csv`, conferido na sessão do transcript-normalizer e não nesta: o `status=conferido` foi atribuído por script. Dos 282 termos gerados, 214 têm nome vindo da planilha inicial do autor (montada com automação do Qwen), sem alteração e sem registro de conferência em fonte; 39 têm nome escrito por agente (Claude) a partir de conhecimento próprio; 29 combinam nome da planilha inicial com outra classe da mesma empresa. A validação por outro agente (Gemini) tocou só 6 tickers dessas linhas. O autor dirigiu o trabalho e aprovou o resultado, sem revisar entrada a entrada. A definição de `status=conferido` no `fontes/LEIAME.md` não descreve como nenhuma dessas linhas foi feita; a correção é do repositório de pacotes. Pela D-102, nada disso é a revisão entrada a entrada do curador. Os 282 estão configurados para casar só pelo nome exato. Das 299 companhias do pacote, 17 não são de casamento exato. Contagens conferidas em 07/11/2026 no arquivo que a v0.8.1 inclui: `0.4.0 352 282`, os 282 com `class: companhia`. Revisar gerado e curado com critério diferente é decisão a tomar, não fato. Continua aberta como gatilho do caminho B (D-106). | Na decisão que revisar a D-091, depois dos dois gatilhos da D-102 |
| **A camada aprendida.** É estado pessoal que muda com o uso. Na ingestão, ou fica vazia, ou é versionada de propósito | Resolvida pela D-106: em `ingest/`, local, fora do git e com backup por fora |
| O Stryker roda 181 testes na rodada inicial, e a suíte tem 191, medido em 07/11/2026. Em 17/12/2026, com as quatro áreas, rodou 734 de 753 na abertura e 768 de 787 na medida final; só com `tools/calcular/` no `--mutate`, 234 de 234, e só com `resultado.ts`, 185. Causa não investigada. Em `tools/calcular/` a dúvida foi neutralizada pela confirmação de cada sobrevivente à mão com a suíte inteira; nos três pacotes ela continua, e se algum dos testes de fora mata mutante, os scores deles contam sobreviventes falsos (D-052) Em 20/12/2026, na PR A da sonda de seguradoras (D-141), apareceu uma causa com evidência: o `node_modules/@valuation/*` são links relativos para `packages/`, e a sandbox do Stryker usa o `node_modules` daqui, então teste que importa `@valuation/dominio` ou `@valuation/conhecimento` roda o código sem mutante. Das 80 sobreviventes em linha mudada, 34 morreram reaplicadas à mão com a suíte inteira, entre elas todas as `NoCoverage` de `esquemaDeEntradaDdm`, `chavesDoAnoDdm` e `conferirConversaoDaEntradaDdm`, que só o `tools/calcular/` chama pelo pacote. O mesmo link fazia uma cópia da main com `ln -s node_modules` rodar o `dominio` do checkout; o comando de reprodução da equivalência usa `cp -a`. Não mexi na configuração do Stryker | Decisão do curador sobre a configuração (por exemplo, `symlinkNodeModules: false` ou outro jeito de a sandbox ver os pacotes mutados), antes da próxima classificação de sobreviventes nos três pacotes |
| **O teste de `core.fsmonitor` em `integridade.test.ts` reprova às vezes**: 1 vez em 40 rodado sozinho, e 11 vezes em 2000 numa reprodução fora do vitest com oito processos em paralelo, em 17/12/2026. Nas 11, a reescrita do arquivo caiu no mesmo segundo da data guardada no índice, com o mesmo tamanho, e o `git status` com o hook regravou o índice confiando nele; o `git status` com o fsmonitor desligado, que é o que `integridade.ts` roda, não listou o arquivo. Nos 11 casos o resultado saiu marcado como modificado do mesmo jeito, pela comparação sem filtro, com o arquivo em `arquivos_com_conteudo_diferente_do_commit`; o teste afirma `arquivos_modificados`, que depende desse relógio. Nada corrigido. Foi esse teste que deu como morto o mutante 3343 na medida final do Stryker. À parte, a suíte inteira reprovou 1 vez com o mutante 3178 aplicado, sem reproduzir em dez rodadas, causa não investigada | Antes da próxima classificação de sobreviventes |
| **Como os documentos de RAP chegam ao app, e como garantir que venham de fonte regulatória e não do release.** A receita do release não é a RAP (N5). Ideia registrada em 09/11/2026, sem decisão: o app lista de início tudo o que vai pedir, com o motivo em uma linha; tenta obter por script o que é público e padronizado, como o anexo da REH; se houver agente conectado pelo MCP, o agente tenta o resto com as ferramentas dele; todo arquivo passa pela mesma validação, venha de onde vier (documento certo, ciclo certo, concessão presente, soma das parcelas igual à RAP); se falhar, mensagem simples com detalhe expansível e passo a passo manual. Três ressalvas: o app não pergunta se o usuário já sabe analisar, porque autodeclaração não mede isso e não dispensa validação; o app não supõe escala, ou confere por aritmética ou mostra o trecho e o usuário confirma, com registro no snapshot (RP-005); sem o documento de conferência o cálculo segue marcado como não conferido, e sem o documento-fonte bloqueia. O app não tem LLM embutido (D-003), então não executa agente: expõe pelo MCP o que falta. Material de apoio para a redação e o desenho: `docs/pesquisa/design-fluxo-de-documentos-2026-11.md` | Fase 2 para o provider, Fase 3 para a extração, Fase 7 para a tela |
| **Emenda de procedência (RF-304 e RF-309).** Entra depois dos validadores e antes do snapshot (D-105). Precisa cobrir arquivo dentro de pacote, hash do arquivo e localizador por tipo de fonte; vídeo saiu da emenda pela D-108; o Anexo IX da REH 3.348/2024, só em planilha, é o caso que o modelo atual não comporta. Destrava também a D-091, a D-096 e o caminho B da D-102 | Depois dos validadores, antes do snapshot |
| **Subir a engine de ingestão para a versão que recusa regravar o `legenda.txt`.** Até lá valem as três regras de uso da D-107: não rodar `ingest:video` duas vezes na mesma url, não normalizar `.srt` nem `.vtt` pelo projeto, e manter o backup de `ingest/`. A proteção foi proposta para a 0.8.2 do transcript-normalizer | Resolvida pela D-109: subida para a v0.8.7, que tem a trava; fica só o backup de `ingest/` |
| **Seguradoras.** O setor abriu pela D-133 (09/12/2026), em etapas: primeiro a parte supervisionada pela Susep, pela `ddm` com a retenção vinda do CMR e do PLA. O playbook `seguradoras-b3` 0.1.0, as premissas S1 a S4, as regras R-301 a R-306 e os requisitos 2.11.0 entraram com a sonda (D-142). R-301, R-302 e R-303 são as três condições do art. 75 da Resolução CNSP 432/2021 que a conta confere; R-304, R-305 e R-306 são as regras da conta da `ddm`, com a função das R-104, R-103 e R-102 de `bancos-b3`. BBSE3 e PSSA3 ficam não calculáveis até a `sotp` existir. Os insumos dos vídeos ficam em `ingest/runs/`, fora do git, e os dois PDFs da BB Seguridade do 3T26 em `ingest/documentos-companhia/`, também fora do git | A sonda da `ddm` da parte Susep está feita: PR A (D-141) e PR B (D-142), com a Brasilprev e a Brasilseg Companhia de Seguros como investidas de teste. Faltam, por decisão do curador: o comando de cálculo para `seguradoras-b3` (D-140 item 7), os itens de conhecimento aprovados em 19/12/2026 e as três notas de ativo (D-140 item 8), o conteúdo de `multiplos_bloqueados`, `modos` e `heuristicas_de_leitura` (Etapa do Conhecimento), resseguro, saúde e a holding |
| **`transmissao-energia-b3` habilita a `ddm` sem campo para a base de exigência nem para o alvo de capital.** O playbook passa na validação sem o mapa `campos_da_engine`, porque o mapa é opcional no schema, e o comando de cálculo não roda a `ddm` de transmissão, porque não tem implementação para ela. Achado na abertura da PR A da sonda de seguradoras (D-141); registrado sem código, por decisão do curador em 20/12/2026 | Decisão do curador: tirar a `ddm` de `modelos_habilitados` de transmissão, ou dizer qual campo faz cada papel |
| **Mapa com dois papéis trocados passa na validação e muda o cálculo em silêncio.** Trocar `crescimento_base_exigencia` e `alvo_capital` na entrada do mapa, ou dois nomes do resultado, dá tipos iguais dos dois lados: `bun run validar-conhecimento` sai com 0 e o comando calcula com a lista errada ou grava o número com o nome de outro papel. Em `bancos-b3` o teste de equivalência com a main reprova a troca; em playbook novo nada reprova. Achado [MÉDIA] da inspeção da PR A (D-141) | Fechada para `seguradoras-b3` na PR B (D-142): `tools/calcular/seguradoras.test.ts` traz a conta feita à mão, e cada uma das 16 trocas de dois papéis do YAML o reprova, provado trocando o YAML uma troca por vez. Continua valendo para playbook novo com mapa: o schema não pega a troca, e cada playbook precisa do seu teste de conta à mão. Responsável: quem criar o playbook |
| **Janela entre a leitura e a verificação de integridade.** O comando de cálculo lê o playbook, o arquivo de premissas e o código antes de verificar a integridade, que roda depois do cálculo. Uma edição desfeita entre a leitura e a verificação deixa o resultado gravado sob um commit limpo, sem marcação, calculado com o conteúdo editado. A janela não está nos limites escritos da D-122 e vale para tudo o que o comando lê; o mapa `campos_da_engine` aumenta o estrago, porque o playbook passa a dar o nome de cada número do resultado, e dois nomes trocados levam o número com o nome de outro papel. Achado na revisão do PR #40 (D-141) | Decisão do curador, sem prazo. Fechar pede decisão nova mudando a D-122, com a integridade ligada ao conteúdo lido (por exemplo, o hash de cada arquivo lido contra o do commit), em PR próprio |
| **Camada geral, os limites que a PR 2b deixou declarados (D-139).** A PR 2b fechou o que faltava da PR 2a: a cobertura por camada no resultado (RF-126), o levantamento geral (RF-203, D-136) e a regra que pega erro de digitação no `conceito` de um playbook. Ficam três limites. O ticker da entrada confere forma, e não verdade: nada garante que ele é o da empresa dos documentos. Nota e evento se ligam a um ticker, e não à empresa: outra classe de ação da mesma companhia não recebe a nota. E omitir o `ativo` deixa de consultar as duas camadas e a restrição de modelo de uma nota, com marcação no resultado e sem trava. A conferência do levantamento contra playbook também é exata, pelos exemplos de detecção e pelas notas, e ticker vizinho de um exemplo passa | Antes do Electron, que vai precisar de identidade de empresa, e não só de ticker (Fase 2) |
| **Conceito de playbook novo precisa de item de escopo geral antes.** Pela regra da D-139, playbook não declara `conceito` que nenhum item geral aponta, e `retorno_projetado` hoje só tem o M-020. Retirar ou reclassificar um item geral pode reprovar um playbook. O teste da tabela da D-138 continua precisando de linha para cada playbook novo | `seguradoras-b3` entrou com os quatro conceitos apontados por item geral e com a linha dele na tabela da D-138 (D-142). A regra continua valendo para o próximo playbook |
| **Itens que ficam com lista e o `seguradoras-b3`.** A D-138 reclassificou 14 mecanismos. M-005, M-010 e M-017 continuam só em `bancos-b3` e entram na lista de `seguradoras-b3` quando esse playbook existir; o M-017 depende de dois conceitos ao mesmo tempo, que é limite da D-135. M-015, M-016, M-019 e as três heurísticas são de banco | Fechada pela D-142, item 12: M-005, M-010 e M-017 valem em `bancos-b3` e em `seguradoras-b3`, sem mudar o texto, aprovados pelo curador em 20/12/2026, um commit por mecanismo. M-015, M-016, M-019 e as três heurísticas continuam de banco, e o limite do M-017, que depende de dois conceitos, continua |
| **Nada liga o playbook ao ponto único dele.** `executarDdm`, de bancos, aceita os números de uma seguradora quando a entrada vem sem PLA e sem cobertura, com o CMR e o índice de solvência nos papéis da base e do alvo: calcula com a retenção medida contra o PL e sem R-301, R-302 e R-303. A entrada de seguradora inteira ele recusa, por chave desconhecida, e hoje o comando só roda `bancos-b3` (D-123). Achado [MÉDIA] da inspeção da PR B (D-142, RF-508) | Na etapa que ligar o comando para `seguradoras-b3` (D-140 item 7): o comando escolhe o ponto único pelo playbook, com teste que reprova números de seguradora no caminho de bancos. Responsável: quem abrir essa etapa |
| **Cobertura das provisões sem procedência no ponto único, e limites declarados sem destino.** `cobertura_provisoes_tecnicas` chega a `executarDdmSeguradoras` como `suficiente` ou `insuficiente`, sem `{documento, pagina, trecho_original}`; a procedência de fato é exigida por `tools/calcular/entrada.ts`, que ainda não aceita `seguradoras-b3`. Os três limites declarados saem do ponto único e nada os grava num resultado. Achados [MÉDIA] da inspeção da PR B (D-142, RF-304, RF-509) | Na mesma etapa: a cobertura entra como fato com procedência, e o resultado gravado leva os limites junto do dividendo, com teste. Responsável: quem abrir essa etapa |
| **R-303 com entrada fora de escala.** O limite de arredondamento da R-303 cresce com o tamanho dos números do ano, e nada na entrada limita esse tamanho. Reproduzido pelo `executarDdmSeguradoras` na revisão do PR 41: PL 1.000.000, PLA 500, CMR 500, crescimento do CMR 0,2, índice 1, um ano e ROE de 10^33. O dividendo arredonda a retenção de 100 para fora, o ano fecha com PLA do fim de 500 contra CMR do fim de 600, e nem a R-303 nem a R-306 recusam. Com ROE de 10^30 no mesmo caso o PLA do fim é 600, e com 10^34 a engine recusa por PL do fim zero. Só acontece com entrada fora de escala, que é a R1 da `ddm` (a escala das frações não é conferida, `docs/premissas-de-interpretacao-ddm.md`) levada ao extremo. Fechar pede um teto, que é número escolhido, e a engine não conhece a unidade dos valores. Registrado no acréscimo da D-142 (RF-506, RF-508) | Decisão do curador, junto com a R1, na etapa que ligar o comando para `seguradoras-b3` (D-123, D-140 item 7). O código da R-303 não mudou por causa dela |
| **Detecção de `seguradoras-b3`.** O sinal é `regulador: SUSEP`, sem exemplos e sem `nao_confundir_com`. O estudo de 12/2026, na seção 3, dá a Susep como regulador do ressegurador local, e o resseguro ficou fora da sonda (D-140 item 7); a holding não é calculável por este playbook (D-133 item 5). O texto do critério é conhecimento do curador. Achado [MÉDIA] da inspeção da PR B (D-142, RF-201, RF-204) | Decisão do curador, com o conteúdo do playbook na Etapa do Conhecimento e antes de o comando calcular seguradoras |
| **`seguradoras-b3` não bloqueia múltiplo.** `multiplos_bloqueados` é `null`, ausência temporária declarada no schema e no playbook (D-142 item 8), porque não há conteúdo de curador e agente não escreve métrica nem motivo. Nenhum código lê o campo hoje | Etapa do Conhecimento |
| **Quantidade de ações de investida de holding.** O `onde_encontrar` de `acoes_ex_tesouraria` de `seguradoras-b3` é o de `bancos-b3` com duas frases do curador. A quantidade de ações da Brasilprev e a da Brasilseg Companhia de Seguros não aparecem nos dois documentos conferidos da BB Seguridade do 3T26, e os testes usam 1 e 0, marcados como valor de teste. O quadro Composição do Capital não foi conferido em ITR ou DFP de seguradora | Decisão do curador, quando houver documento de uma supervisionada que seja companhia aberta, ou outra fonte da quantidade |
| **Requisitos, seções 2.1 e 8.** A 2.1 lista Transmissão, Bancos e Commodities como setores da v1, e o aceite da fase 1, na seção 8, fala em três playbooks. A PR B mexeu só no que estava aprovado: RF-102, RF-509, a tabela de validadores e a seção 9 (D-142) | Decisão do curador sobre o texto, com versão nova dos requisitos |
| **Ajuda geral, input geral e observação geral.** A `ajuda` mora dentro do campo do playbook, e a de `custo_capital_proprio_ke` e a de `acoes_ex_tesouraria` não falam de banco. Só `bancos-b3` declara as ações fora da tesouraria como input. A observação de crescimento na perpetuidade, que o autor dá como geral, não tem para onde ir no app, porque faixa é setorial (RF-113) | Decisão futura do curador (D-135) |
| **Conteúdo de ativo dentro de texto de setor.** O nome do relatório de cada banco está no `onde_olhar` de H-001, H-002 e H-003 e no `onde_encontrar` de `bancos-b3`. A primeira nota de ativo entrou em 13/12/2026 (NA-001), e os nomes de relatório continuam nos textos de setor (D-137) | Decisão futura do curador |
| **Convenções da nota de ativo.** A NA-001 usa o `id` no padrão `NA-NNN` das fixtures e `tipo: concentracao_de_carteira`. O campo `tipo` é texto livre e não tem vocabulário, e por isso a cobertura por camada não o copia para o resultado (D-139). O `id` de nota, de evento e de heurística só tem o filtro valorativo no schema, e o comando aborta se um deles não passar pelos três filtros na hora de ir para o resultado: o lugar certo dessa recusa é o schema do item. O `GUIA-AGENTE-OPERADOR.md` passou a citar `conhecimento/notas/` na PR 2a. As outras pistas de nota de ativo estão no relatório da Parte 2 do estudo da camada geral, em `ingest/runs/_estudo-camada-geral-2026-12-13/`, fora do git | Antes da segunda nota de ativo |
| **Cálculo por engine genérica para ativo sem playbook.** Recusado por ora pela D-136. Volta a ser avaliado quando a `fcff_normalizado` estiver escrita e a B1 respondida | Quando a `fcff_normalizado` existir (D-136) |
| **Lucro recorrente.** O mesmo autor ensina três vezes a projetar com o lucro recorrente, e não com o contábil, porque o efeito não recorrente "falseia" a projeção (h-tLV98X8UI, I-043; vwobczArASw, I-026; ACJ1n3kj6HQ, I-062 a I-064). O app não tem fato de lucro recorrente no snapshot, e nenhum campo recebe isso hoje; pediria um fato com procedência (RF-304) ao lado do contábil e uma heurística que compare os dois | Decisão futura do curador (D-133) |
| **Perguntas abertas da conferência de Banco do Brasil e Bradesco.** Estão na seção 10 de `docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`, e a lista não se copia aqui (D-129) | Decisão do curador, pergunta a pergunta |
| **O que continua aberto da conferência do Itaú.** Está na seção 9 de `docs/pesquisa/CONFERENCIA-itau-3T26.md`, e a lista não se copia aqui (D-130) | Decisão do curador, item a item |

---

## 6. Erros recorrentes neste projeto

Lista curta de armadilhas verificadas em planejamento. O detalhamento e o teste de decisão
de cada uma estão na seção 2 do `CLAUDE.md`.

1. `number` para dinheiro. O erro mais caro e o mais fácil de cometer, porque corrigir
   depois que existem schema, engines e fixtures significa mexer em tudo
2. Default em formulário de premissa, inclusive `placeholder` com número
3. String de interface valorativa, principalmente em mensagem de validação
4. Confundir ordenação padrão com ordenação pedida, e desabilitar a segunda por zelo
5. Engine lendo cotação ao vivo
6. Verificação web atualizando conhecimento automaticamente
7. Bypass de regra dura por nota de ativo
8. Flag booleana de premissa
9. Confundir cor por sinal com hierarquia visual por atratividade
10. Aceitar dado sem procedência, inclusive dado que o agente "sabe"
11. Faixa de referência por ativo em vez de setorial
12. Tratar ingestão como automação
13. Filtro de texto que olha só a primeira ocorrência: no `checarValorativo` a primeira, liberada por antecedente, deixava as seguintes passarem e furava o RP-004 em todo texto da base; achado pelo CodeRabbit na PR #17 e corrigido em 76f05ce
14. Commit de revisão empurrado para a branch de uma PR já mergeada: o commit fica na branch, não entra na main e nada avisa. Aconteceu na PR #19, com o 5fac5e6, que entrou depois por PR própria. Antes de empurrar correção de revisão, conferir o estado da PR; se já foi mergeada, a correção vai em PR nova. Antes de apagar branch, conferir que `git diff --quiet origin/main <branch>` sai com 0
