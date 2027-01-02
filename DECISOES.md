# DECISOES.md

Log numerado de decisões do `valuation-simulator`. Append only: decisão não é editada nem
apagada, é revogada por decisão posterior que a referencia.

**Regra.** Decisão nova tomada em conversa entra aqui antes de virar código, com ID,
decisão e motivo. Decisão que só existe no chat desaparece quando a conversa fecha, e o
mesmo debate volta em três semanas.

**Origem.** D-001 a D-041 vêm da seção 10 do documento de requisitos v2.2.0 e são
transcritas, não recriadas. A partir de D-042 as decisões nascem em sessão de trabalho e
registram a sessão de origem.

**Seções.** Cabeçalho de sessão é por data, aberto quando a data virar, nunca por passo.
Passo rende decisão fora dele, o rótulo apodrece, e o passo já aparece no texto de cada
decisão quando importa. Renomear rótulo de seção não fere o append only: nenhuma decisão é
alterada nem removida.

---

## Transcritas do documento de requisitos v2.2.0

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

## Sessão de 25/08/2026

### D-042. `/ingest` fora do versionamento, com `.gitkeep`

**Decisão.** A pasta `ingest/` entra no `.gitignore`, com um `.gitkeep` rastreado para a
pasta existir no clone. Nada do conteúdo bruto de ingestão é versionado.

**Motivo.** RF-119 define `/ingest` como depósito fora do runtime, e D-015 define a
ingestão como pipeline offline cujo produto versionado é a proposta revisada, não a
matéria-prima. Versionar a matéria-prima colocaria material bruto de terceiro no
repositório distribuído e inflaria o histórico com PDF e imagem que nada no build consome.

**Ressalva registrada.** O handoff de planejamento justificava esta decisão por "RF-2007",
que não existe no documento v2.2. A decisão se sustenta por RF-119 e D-015. Se a proibição
de transcrição literal de material de terceiro deve ser requisito, ela precisa nascer
numerada no documento de requisitos.

### D-043. Invariante documentada em cinco campos, não em prosa

**Decisão.** No `CLAUDE.md`, cada uma das oito invariantes é registrada com proibido,
gatilhos de código, teste de decisão binário, alternativa conforme e requisitos ligados.

**Motivo.** Princípio em prosa não é decidível na hora de escrever a linha, e o modo de
falha observado é o agente concordar com o princípio e violar na prática. O campo
"alternativa conforme" existe para um segundo modo de falha, oposto: o agente resolver a
proibição desabilitando funcionalidade legítima, como tirar a ordenação clicável que
RF-907 e D-036 permitem de propósito.

**Descartado.** Lista simples de proibições, que é o formato do documento de requisitos e
funciona lá porque o documento explica o porquê em prosa ao redor. Numa constituição de
agente, o que falta não é o porquê, é o gatilho.

### D-044. Nome de arquivo do documento de requisitos com ponto na versão

**Decisão.** O documento vive em `docs/REQUISITOS-valuation-simulator-v2.2.md`, com ponto,
e não com underscore. Cópia byte a byte, sem edição de conteúdo.

**Motivo.** As referências cruzadas do handoff e dos documentos de governança usam o ponto.
Duas grafias circulando quebram toda referência futura, e a divergência não é detectável a
olho em revisão de diff.

### D-048. Handoff de planejamento no repositório como registro histórico, com ressalva

**Decisão.** O handoff da sessão de planejamento entra em
`docs/HANDOFF-planejamento-2026-08-24.md` como registro histórico, não como fonte de
verdade. O arquivo recebe cabeçalho de ressalva no topo, com as divergências verificadas
contra a v2.2, e o `AGENTS.md` registra a existência do arquivo na seção de estado.

**Motivo.** O handoff foi escrito contra uma versão anterior do documento de requisitos e
diverge da v2.2 em pontos verificados: declara a v2.1 como fonte de verdade, conta 111
requisitos funcionais e 39 decisões onde a v2.2 tem 113 e 41, manda semear o `DECISOES.md`
com 35 decisões, e descreve a exigência de RF-110 só com `validade_ate`, quando a v2.2
exige `validade_ate` e `revisar_em`. Sem ressalva, um agente futuro encontra dois
documentos com aparência equivalente de autoridade em `docs/` e reproduz o erro. O valor do
arquivo é o porquê das decisões, que o documento de requisitos não conta, e isso justifica
preservar em vez de descartar.

**Nota de método.** A versão anterior desta tarefa ditava as divergências como fato, e duas
delas não estavam no arquivo: tinham sido inferidas a partir da v2.2, não verificadas
contra o handoff. A tarefa foi interrompida e reescrita para que o levantamento fosse feito
sobre o arquivo, com evidência. Regra 5 da governança: explicação inferida sem verificação
não entra em documento como fato. Vale para prompt de tarefa também, não só para relatório.

**Nota de numeração.** O ID é posterior a D-045 a D-047 porque aqueles foram reservados em
conversa. `DECISOES.md` é append only por ordem de registro, não por ordem de execução.

### D-045. Valor financeiro é `Decimal` com guardrails, string no armazenamento

**Decisão.** Toda grandeza numérica do domínio é representada por uma instância de `Decimal`
(`decimal.js`) em memória e por string decimal em texto plano no armazenamento e na
serialização. `number` é proibido para dinheiro, taxa, percentual, razão, fator e peso,
inclusive em fixture e em teste. Confirma e detalha RNF-001 e D-002, sem emendá-los.

**Motivo.** O produto é uma calculadora com um banco anexo, não o contrário: dinheiro aqui é
resultado de projeção descontada, não saldo transacional. Metade do domínio não é dinheiro
(taxa de desconto, Rf, beta, ERP, g, ROE, Basileia, DY, peso de cenário), e boa parte dessas
grandezas se multiplica com dinheiro ou entre si, o que uma representação inteira de dinheiro
não cobre sem uma segunda e uma terceira representação e conversões entre elas. Na precisão,
DCF é feito de divisão, e divisão é onde o inteiro obriga a arredondar: arredondar por período
acumula erro ao longo de trinta períodos e esse erro entra no denominador pequeno de (Ke - g)
no valor terminal.

**Descartado, centavo inteiro em `number`.** Aceita qualquer operação sem reclamar. `valor * 1.1`
compila e roda, somar centavo com real devolve resultado plausível. Erro de unidade difuso por
todo lugar onde dinheiro é tocado.

**Descartado, centavo inteiro em `bigint`.** Divisão de `bigint` trunca em vez de arredondar.
Truncamento tem sinal, então o erro não se cancela ao longo de trinta períodos, acumula numa
direção e depois entra no denominador pequeno do valor terminal. Este foi o argumento decisivo.

**Descartado, ponto fixo artesanal em `bigint` com escala 1e-8.** Ganha nada sobre a opção
adotada, custa uma biblioteca própria que ninguém mais saberá manter, e reintroduz o problema de
arredondamento na divisão.

**Custo aceito.** Coluna TEXT no SQLite, sem `SUM()` nem `ORDER BY` numérico de dinheiro no banco.
Toda agregação e ordenação sobem para o core, que já é dono exclusivo do SQLite e opera sobre
volume de watchlist. A perda é de conveniência de diagnóstico, não de arquitetura. Na migração
para Postgres (RNF-002), a coluna permanece TEXT: trocar para NUMERIC criaria duas semânticas
diferentes entre ambientes, com ordenação no core num lado e no SQL no outro, o que é pior que a
limitação original.

**Contrapartida reconhecida.** Esta opção também erra em silêncio, em três pontos:
`new Decimal(0.1)` importa erro de float sem avisar, `d1 === d2` compila e é sempre falso entre
instâncias distintas, e `toString()` de valor pequeno vira notação exponencial. A diferença é que
são três pontos nomeáveis e fecháveis na construção, tratados em D-046 e D-047, e não um erro
difuso de unidade.

### D-046. Configuração do `decimal.js` fixada em construtor clonado

**Decisão.** O projeto não importa `decimal.js` diretamente em nenhum lugar.
`packages/shared` exporta um construtor clonado com `Decimal.clone()` e configuração fixa, e todo
o resto do código usa apenas esse construtor. A configuração é: `precision` 34, `rounding`
`ROUND_HALF_EVEN`, `toExpNeg` -9e15, `toExpPos` 9e15.

**Motivo de cada valor.** `precision` 34 é o número de dígitos significativos do decimal128 do
IEEE 754, valor de referência em vez de arbitrário, e dá folga de mais de vinte dígitos sobre os
cerca de doze necessários para reais na casa dos bilhões, o que absorve a amplificação de erro do
denominador pequeno em (Ke - g). `ROUND_HALF_EVEN` não tem viés sistemático, enquanto
`ROUND_HALF_UP` empurra sempre para cima e num fluxo com centenas de arredondamentos o viés é
direcional. `toExpNeg` e `toExpPos` nos extremos desligam a notação exponencial na serialização,
fechando o buraco de 1e-9 chegar ao banco como "1e-9" e quebrar leitura e ordenação lexicográfica.

**Motivo do clone em vez de `Decimal.set`.** `Decimal.set` altera o construtor global do módulo.
Qualquer dependência transitiva que também use `decimal.js` e chame `set` sobrescreve a
configuração do projeto em silêncio, e o efeito aparece como resultado numérico levemente
diferente, sem erro. Com `clone`, a configuração pertence ao projeto e é imune.

**Verificação.** Um teste afirma os quatro valores no construtor exportado, e outro prova o round
trip de string em valor pequeno e grande sem notação exponencial. Configuração sem teste é
configuração que alguém remove por engano.

**Aberto e datado.** O valor 34 será reavaliado na Fase 8, comparando resultado das engines contra
cálculo manual independente. Se a tolerância exigir mais, sobe com decisão nova.

### D-047. `Money<Moeda>` e `Rate`, com Bps apenas como formato de borda

**Decisão.** Dois tipos nominais sobre o construtor de D-046. `Money<C>`, com C sendo a moeda como
parâmetro de tipo fantasma, sem custo em runtime, e a v1 usando `'BRL'` e `'USD'`. `Rate`, para
toda grandeza adimensional: taxa, percentual, razão, fator de desconto, beta, multiplicador e peso
de cenário. Bps não é tipo de armazenamento, é formato de entrada e de exibição, ou seja, funções
de conversão de e para `Rate`.

**Álgebra permitida, imposta pelo tipo.** `Money<C>` mais ou menos `Money<C>` devolve `Money<C>`,
com mesma moeda obrigatória. `Money<C>` vezes `Rate` devolve `Money<C>`. `Money<C>` dividido por
`Money<C>` devolve `Rate`. `Rate` com `Rate` em soma, subtração, multiplicação ou divisão devolve
`Rate`. `Money<C>` vezes `Money<C>` é proibido no tipo, porque real vezes real não tem
significado. `Money<'BRL'>` mais `Money<'USD'>` é proibido no tipo. Conversão de moeda é função
dedicada que exige um `Rate` de câmbio informado, nunca implícita.

**Motivo do Bps não ser tipo.** O handoff previa Bps como inteiro de basis points, carryover de
outro projeto. Não serve aqui: beta 0,72 não é taxa e não tem representação em bps, e o fator de
desconto 1/(1+r)^n é um número de muitas casas, não uma taxa. Manter Bps como tipo obrigaria
conversão de escala e arredondamento intermediário dentro do CAPM, e arredondar o Ke antes de
descontar trinta anos contamina o resultado inteiro.

**Motivo da moeda no tipo.** A interface da v1 é BRL, mas o playbook de Commodities tem
`preco_normalizado_lp` na moeda de referência da commodity, `cambio_normalizado_lp` como premissa
obrigatória e R-202 exigindo câmbio de longo prazo. Existe um caminho real onde USD e BRL se
encontram. Somar os dois compila e devolve número plausível, que é a categoria "cálculo errado com
aparência de correto" da tabela de riscos. Custo agora é uma linha de tipo e um teste; custo
depois é toda engine, toda fixture e o schema do snapshot.

**Descartado, separar `Rate` de `Ratio`.** Distinguir taxa de razão adimensional pura foi
considerado. Álgebra idêntica, ganho semântico pequeno, e a conversão constante entre os dois
seria fricção sem proteção nova. Um tipo só, documentado como grandeza adimensional.

**Descartado, `Money` sem moeda com verificação em runtime.** Erro que aparece em runtime só
aparece se aquele caminho for executado, e o caminho de commodities só existe a partir da Fase 8.
Verificação no tipo aparece na compilação.

### D-049. Stryker com runner de Vitest, ligado desde o Passo 1

**Decisão.** O mutation testing (RF-505) fica ligado desde já, com Stryker 10.0.0 e
`@stryker-mutator/vitest-runner`, configurado em `stryker.config.json` na raiz e rodando
sobre `packages/shared`. A configuração que funcionou:

```json
{
  "packageManager": "npm",
  "testRunner": "vitest",
  "reporters": ["progress", "clear-text"],
  "coverageAnalysis": "all",
  "mutate": ["packages/shared/src/**/*.ts", "!packages/shared/src/**/*.test.ts"],
  "vitest": { "configFile": "vitest.config.ts" }
}
```

Fechou na primeira tentativa, dentro do timebox, sem workaround. `packageManager` fica em
`npm` porque o Stryker roda em Node e usa esse campo só para instalar plugin quando falta,
o que não acontece aqui: as dependências já vêm do `bun install`, e o Bun continua sendo o
gerenciador do projeto (D-035).

**Score.** Três rodadas na mesma sessão, com a suíte crescendo entre elas: 63,96% na
primeira, 95,43% depois dos testes que os sobreviventes pediram, 97,87% na terceira, com
`money.ts` em 100%. Sobraram quatro mutantes vivos, todos classificados abaixo.

**O que os sobreviventes acharam, e que teste nenhum tinha achado.** Três coisas reais.
Os predicados de sinal (`ehZero`, `ehPositivo`, `ehNegativo`) não tinham teste nenhum, e
`return true` passava batido nos dois tipos. A guarda de overflow existia e nenhum teste
chegava nela, então o rótulo da operação em `garantirFinito` podia sumir sem quebrar nada.
E dois trechos eram código morto: o ramo `if (valor === undefined)` em `descrever` e em
`nomeDoTipo`, redundante porque `typeof undefined` já devolve `'undefined'`, mais o
`Money[INTERNO]()`, que não tinha um único chamador porque `Money.converter` lê o campo
privado direto. Os dois foram removidos, não testados.

**Os quatro sobreviventes restantes.** Três são rótulo de campo em caminho de erro
inalcançável: em `rateDeBps` e `bpsDeRate` o operando é a constante `'10000'`, que nunca
falha na leitura e nunca é zero na divisão, então a mensagem que nomeia o campo não tem
como ser exercitada. São equivalentes, não lacuna. O quarto é falso positivo verificado na
mão: trocar `toExpNeg: -9e15` por `+9e15` faz o `Decimal.clone` estourar na carga do
módulo, os três arquivos de teste falham e a suíte sai com exit code 1, ou seja, o mutante
morre. O Stryker não contabiliza isso porque a falha acontece no import e nenhum teste
chega a rodar.

**Mudança de `coverageAnalysis`.** Começou em `perTest` e passou para `all`. Com `perTest`,
mutante em código de módulo, que roda uma vez na carga, aparece como sobrevivente sem ser.
Com `all` a diferença foi de 95,43% para 97,87% sem uma linha de teste nova, o que mede o
erro de medição, não o código. Custo de 12 segundos numa base deste tamanho, irrelevante.

**Aberto e datado.** Não existe limiar de score configurado, de propósito: limiar antes de
existir engine vira número escolhido no escuro. O limiar nasce no Passo 3, junto com a
primeira engine, que é onde RF-505 realmente morde.

### D-050. Resíduo de ferramenta fora do versionamento, com exceção para skills

**Decisão.** O `.gitignore` exclui o conteúdo de `.claude` com o padrão `/.claude/*` e
reinclui `.claude/skills` com `!/.claude/skills/`. Também exclui `.stryker-tmp` e `reports`.

**Motivo.** No Passo 1 apareceu um worktree do git em `.claude/worktrees/<nome>`, criado por
ferramenta. Worktree é uma cópia do repositório dentro do repositório, e com apenas o
`settings.local.json` ignorado bastava um `git add -A` distraído para engolir a árvore
inteira duplicada.

**Por que o conteúdo e não a pasta.** Ignorar `.claude` inteira colide com a governança do
próprio projeto: a skill de inspeção adversarial nasce em
`.claude/skills/inspecao-conformidade/`, é exigida por RNF-011 e por D-038, e o
`PROTOCOLO-ETAPA.md` manda a inspeção ser conduzida por ela. Se o padrão excluir o diretório,
o git não desce nele e a negação `!/.claude/skills/` não tem efeito, então a skill seria
commitada e simplesmente não apareceria no clone. Falha silenciosa: nada quebra, o arquivo só
não existe. Excluir o conteúdo preserva a negação, e é a mesma técnica que `/ingest/*` mais
`!/ingest/.gitkeep` já usa desde o Passo 0.

**Consequência aceita.** `git check-ignore -v .claude` devolve exit 1, porque o diretório nu
não casa com o padrão. Isso é esperado e não é falha: o git versiona arquivo, não diretório. A
verificação correta é `git add -A --dry-run`, que simula o acidente e mostra o que de fato
entraria.

**Descartado.** `.claude/` inteira com `git add -f` manual para a skill. Proteção que depende
de alguém lembrar de um `-f` no momento certo não é proteção.

### D-051. Lockfile versionado

**Decisão.** O `bun.lock` entra no repositório e é tratado como parte da fonte, não como
artefato de build.

**Motivo.** Reprodutibilidade é o eixo deste produto, e o RF-801 exige que os mesmos inputs e
as mesmas versões produzam resultado idêntico. Sem lockfile, a faixa `"decimal.js": "^10.6.0"`
deixa outra máquina resolver uma versão diferente, e o mesmo snapshot pode devolver outro
número sem que nenhuma premissa tenha mudado. O lockfile é o que transforma "mesmas versões"
de intenção em fato verificável: ele prende `decimal.js` em 10.6.0 com hash de integridade.

**Alcance.** Vale para toda dependência que influencie cálculo ou verificação, o que neste
projeto é praticamente todas: `decimal.js`, TypeScript, Vitest, Stryker, Prettier e o linter
quando entrar. Vale também para ferramenta que altera arquivo versionado, mesmo quando ela não
toca em cálculo nem em verificação pela letra. O caso é o formatador: versão diferente de
Prettier reformata arquivo inteiro e transforma o diff da etapa seguinte em ruído. Num projeto
onde conformidade é conferida lendo diff, formatador solto destrói a ferramenta de revisão.

### D-052. Integridade da verificação: saída de sucesso precisa carregar prova de execução

**Decisão.** Exit code zero, sozinho, não é prova de execução neste projeto. Toda saída
reportada como sucesso precisa conter algo que não existiria se o comando não tivesse rodado
de verdade: número de versão, hash, contagem, nome de arquivo, número de linha. Ferramenta que
reporta resultado agregado, como score de mutação, não é oráculo, e resultado suspeito é
verificado à mão.

**Primeiro caso, wrapper fabricando sucesso.** O wrapper `rtk` devolve texto de sucesso para o
binário `tsc`, que não existe no PATH desta máquina. Reproduzido nesta sessão, duas vezes
seguidas, com saída literal:

```
$ command -v tsc
$ echo $?
1
$ which -a tsc
$ echo $?
1
$ rtk tsc --version
TypeScript: No errors found
[full output: ~/.local/share/rtk/tee/1787701364_tsc.log]
$ echo $?
1
$ cat ~/.local/share/rtk/tee/1787701364_tsc.log
                This is not the tsc command you are looking for

To get access to the TypeScript compiler, tsc, from the command line either:

- Use npm install typescript to first add TypeScript to your project before using npx
- Use yarn to avoid accidentally running code from un-installed packages
```

O log do próprio wrapper mostra que o comando real falhou, e o que ele imprimiu na tela foi
"No errors found". Duas ressalvas de honestidade: nesta reprodução o exit code veio 1, ou
seja, o que foi fabricado foi o texto, não o código; e a saída literal do caso original,
observado em outra sessão e relatado com exit 0, não foi reconstituída, porque aquele
transcript não está disponível aqui. O que está gravado acima é o que foi executado nesta
sessão.

**Por que isso é grave.** Ataca a RNF-005 na raiz. A regra de exit code verbatim existe para
eliminar a camada interpretativa entre o comando e o leitor, e um wrapper que sintetiza
sucesso reintroduz essa camada, invisível e mais convincente que prosa. Uma afirmação em prosa
desperta desconfiança. Um "No errors found" não.

**Segundo caso, ferramenta reportando falso negativo.** No Passo 1, o Stryker classificou como
sobrevivente um mutante em `toExpNeg` que a suíte de fato mata. A verificação à mão mostrou
que o mutante quebra na carga do módulo, os três arquivos de teste falham e o exit é 1. O
Stryker não contabiliza porque nenhum teste chega a rodar. O sobrevivente era falso, e só
apareceu porque alguém desconfiou do resultado em vez de aceitar o score.

**Consequência.** A regra vira gate no `PROTOCOLO-ETAPA.md`, seções 3 e 6.

**Descartado.** Trocar de wrapper ou de runner. O problema não é de ferramenta específica, é
de confiar em sinal agregado, e trocar a ferramenta só troca o formato da mentira.

### D-053. Linter: oxlint com type-aware, Prettier, `tsc` separado

**Decisão.** oxlint como linter, com type-aware habilitado a partir do Passo 2. Prettier como
formatador. `tsc --noEmit` mantido como passo de verificação separado. A versão do oxlint e do
oxlint-tsgolint fica travada no lockfile (D-051).

**Por que oxlint, e o motivo mudou depois da verificação.** A razão inicial era custo em
monorepo Bun, sem dependência de plugin do ecossistema ESLint que justificasse ESLint. A
verificação achou uma razão mais forte: neste workspace, o pacote npm `typescript` é uma casca
do typescript-go, e `require('typescript')` devolve apenas `version` e `versionMajorMinor`.
`createProgram` não existe. Qualquer linter type-aware que precise da API JS do compilador não
funciona aqui, o que exclui typescript-eslint com type-aware por impossibilidade técnica, não
por preferência. O oxlint-tsgolint embute o próprio typescript-go e não depende dessa API.

**Por que type-aware só no Passo 2.** As regras que importam neste projeto atacam dado externo
entrando como `any` e exaustividade de discriminação, e nenhuma das duas tem onde morder em
`packages/shared`, que não tem async, não tem `any` e não tem `switch`. O lugar onde elas valem
é o loader de conhecimento do Passo 2, que lê YAML antes do Zod, e depois o core com providers
e queries. As regras nomeadas como prioritárias: `no-unsafe-assignment` e `no-unsafe-argument`
primeiro, porque o caminho de contaminação real é dado de provider e de documento extraído
pelo agente; depois `switch-exhaustiveness-check`, porque a v1 tem três setores e o escopo
declarado prevê seis, e setor novo sem branch precisa quebrar em CI e não em runtime; depois
`no-floating-promises`, `no-misused-promises` e `await-thenable`, que só têm objeto quando o
core existir.

**Por que `tsc --noEmit` continua separado.** O oxlint aceita `--type-check` e compartilharia o
programa, mas neste projeto o type-check é garantia estrutural, não conveniência de linter.
Mantendo separado, o gate continua de pé se o linter quebrar ou for trocado. Consolidação só
depois de ver as duas ferramentas concordando por algumas etapas, e com decisão nova.

**Por que travar a versão.** O oxlint-tsgolint versiona junto com o TypeScript que embute, no
formato `<versao-do-typescript>.<patch>`, então travar o pacote trava também a semântica de
tipos aplicada pelo lint. Consequência: atualizar o oxlint passa a ser decisão consciente, com
verificação de que a versão embutida continua batendo com a do compilador do projeto, e nunca
efeito colateral de um update distraído.

**Divergência de versão, risco residual.** Existem duas cópias do typescript-go no projeto, a
do workspace travada pelo lockfile e a embutida no binário do linter. Não são semânticas
diferentes, são a mesma implementação em versões que podem derivar. O risco é detectável
comparando as duas versões, e a comparação entra como verificação quando o linter for
configurado.

**Relação com a aritmética de dinheiro, para ninguém assumir proteção que não existe.** Nenhuma
regra do linter impede somar dois valores monetários. Isso não é problema aqui porque a D-045 e
a D-047 fizeram `Money` ser wrapper de `Decimal` com tipo nominal, e o operador aritmético
nativo entre dois `Money` já não compila: quem barra é o compilador, não o lint. O que o tipo
não fecha é a fronteira de coerção, template string, `Number()`, `parseFloat` e `valueOf`. Se
em algum momento uma regra custom for escrita, é para essas coerções. A regra
`restrict-template-expressions` do type-aware cobre parte disso e é a mais relevante para o
`Money`, mais que as nomeadas acima.

### D-054. TypeScript 7 como versão do projeto, com compatibilidade a verificar

**Decisão.** O projeto fica em TypeScript 7, faixa `^7.0.2`, travada pelo lockfile (D-051).

**Como isso aconteceu.** Não foi escolha deliberada de migração. O Passo 1 declarou
`typescript` sem fixar major, e 7.0.2 era o latest do registry no momento, então o workspace
resolveu para lá e o `tsc --noEmit` do Passo 1 rodou nessa versão. A decisão aqui é manter, com
verificação, e não adotar do zero.

**Por que manter.** É a versão estável publicada, é a que o oxlint-tsgolint acompanha, e todo o
`packages/shared` já compila nela com exit 0. Voltar para 5.x agora custaria reconferir os
testes de tipo do Passo 1, que dependem de `@ts-expect-error` e de tipo nominal, sem ganho
identificado.

**O que ainda não foi verificado, e é a pendência real.** O TypeScript 7 é o port em Go, e o
pacote npm virou casca: `require('typescript')` não entrega API de compilador. Três
dependências centrais da stack ainda não foram testadas nessa versão e nenhuma delas está
instalada hoje:

- Drizzle, que gera tipos a partir de schema. Verificar no Passo 2, quando entrar
- Elysia com Eden, que faz tipagem end to end entre backend e renderer. Verificar na Fase 2
- Electron e o toolchain de build do renderer. Verificar na Fase 7

Se alguma delas não funcionar em TS 7, a decisão volta à mesa e a alternativa é fixar 5.x, com
o custo de perder o type-aware do oxlint pelo mesmo motivo técnico da D-053. Registrar isso
agora existe para que a descoberta não chegue como surpresa no meio de uma fase.

---

## Sessão de 26/08/2026

### D-055. Governança fica acoplada ao Claude Code na v1

**Decisão.** Nenhum adaptador de instrução para outro agente. `CLAUDE.md`, `AGENTS.md`,
`DECISOES.md` e `PROTOCOLO-ETAPA.md` permanecem como estão, e a skill de inspeção continua em
`.claude/skills/`, em formato do Claude Code.

**Motivo.** A separação em arquivo canônico mais adaptadores curtos por ferramenta foi
desenhada e aprovada, e recusada antes de executar. Adaptador sem consumidor envelhece errado,
como o handoff de planejamento envelheceu, e renomear `AGENTS.md` para `ESTADO.md` mexeria em
referência em cinco ou seis arquivos, inclusive na skill recém criada, sem entregar nada a
ninguém.

**O que dispara a reconsideração.** A entrada de um segundo agente de fato. O desenho aprovado
fica registrado aqui para o debate não recomeçar do zero: `CLAUDE.md` permanece canônico,
porque carrega automaticamente em toda sessão e as oito invariantes não podem depender de
alguém abrir outro arquivo; adaptadores curtos apontam para ele sem copiar conteúdo normativo;
`AGENTS.md` cede o nome ao padrão emergente e o estado migra para `ESTADO.md`.

**Pendência independente desta decisão.** O método de inspeção adversarial vive só na skill,
invisível para outro agente. A extração para arquivo neutro acontece depois que ela rodar pelo
menos uma vez, ou seja, a partir do fechamento deste Passo 2.

### D-056. Linter entra junto com o loader, não neste passo

**Decisão.** Nenhum linter é instalado ou configurado no Passo 2. A D-053 fica de pé, e a
entrada do oxlint com type-aware passa para o passo em que o loader de conhecimento existir.

**Motivo.** Os gatilhos que a seção 2 do `CLAUDE.md` manda procurar (`defaultValue`,
`placeholder` com número, `sortBy`, `ORDER BY` por métrica) vivem em código de interface, que só
existe na Fase 7. Rodar o linter agora devolve zero ocorrências e passa verde, o que é pior que
não ter linter, porque cria confiança falsa numa proteção que não teve como atuar. Mesma família
do wrapper que devolve texto de sucesso para binário ausente (D-052): o problema não é o
resultado errado, é o sinal verde sem substrato.

Os padrões de dinheiro que já se aplicam hoje estão cobertos pelos testes de `packages/shared`,
que é onde pertencem: o operador aritmético entre dois `Money` já não compila por causa do tipo
nominal (D-045, D-047), e a fronteira de coerção tem teste próprio. Não há lacuna que o linter
fecharia agora.

### D-057. Drizzle funciona sob TypeScript 7, e a pendência do Drizzle sai da D-054

**Decisão.** O Drizzle fica na stack. A pendência de compatibilidade do Drizzle registrada na
D-054 está resolvida e sai da lista. As de Elysia com Eden e de Electron permanecem abertas,
com os prazos que a D-054 já fixou.

**O que foi testado.** Projeto mínimo e descartável fora do repositório, com Bun 1.2.13,
`typescript@7.0.2` (a mesma versão que o `bun.lock` do projeto trava, conferida no lockfile),
`drizzle-orm@0.45.2`, `drizzle-kit@0.31.10` e `bun:sqlite`. Uma tabela com três colunas,
`integer` de chave, `text` de ticker e `text` de valor, que é o tipo que a D-045 fixa para
valor financeiro.

**Prova 1, compila limpo.**

```
$ npx tsc --version
Version 7.0.2
$ npx tsc --noEmit
$ echo $?
0
```

**Prova 2, o tipo inferido é o tipo certo e não `any`.** Esta era a prova que importava, porque
o risco real não é o Drizzle falhar alto, é a inferência degradar em silêncio. Um
`@ts-expect-error` sobre atribuição errada não basta sozinho, porque diretiva que passa não
distingue tipo correto de tipo ausente. Com a diretiva removida, o compilador diz qual é o tipo:

```
$ npx tsc --noEmit
src/tipos.ts(6,64): error TS2322: Type 'number' is not assignable to type 'string'.
$ echo $?
1
```

Coluna `text` inferida como `string`, com o `number` recusado na compilação. Se tivesse
degradado para `any`, a atribuição passaria e a diretiva restaurada reprovaria por TS2578. Com
a diretiva de volta, o exit volta a ser 0.

**Prova 3, a query roda e devolve o dado.**

```
$ bun run src/consulta.ts
linhas devolvidas: 1
ticker: TAEE11
valor lido do banco: 35.4200000001 | typeof: string
round trip preservou o texto? true
$ echo $?
0
```

O valor com doze dígitos significativos volta do SQLite idêntico e como `string`, que é o
comportamento de que a D-045 depende: dinheiro em coluna TEXT, sem passar por `number` no
caminho.

**O que isso significa para a D-054.** A alternativa cara não precisa ser avaliada. Voltar para
TypeScript 5.x derrubaria a D-053, porque o type-aware do oxlint depende do TS 7, e trocar de
ORM reabriria o RNF-002. Nenhum dos dois está na mesa por causa do Drizzle.

**Limite do que foi provado.** Uma tabela, três colunas, um insert e um select com `where`. Não
foram exercitados relação entre tabelas, migration gerada pelo `drizzle-kit`, tipo customizado
nem query builder complexo, que é onde a inferência do Drizzle costuma ser mais pesada. O spike
responde "a stack não está quebrada", não "tudo do Drizzle funciona". O spike foi apagado ao
fim, como combinado, e nada dele entrou no repositório.

### D-058. Taxa em arquivo de conhecimento é texto entre aspas

**Decisão.** Todo campo de grandeza financeira ou taxa em arquivo YAML de conhecimento se
escreve entre aspas, `minimo: "0.09"`. O schema recusa o valor sem aspas.

**Motivo.** YAML sem aspas entrega `0.09` como número de ponto flutuante, e float em taxa é
exatamente o que a D-045 fecha. Aceitar sem aspas e converter no schema esconderia o float que
já passou pelo parser, ou seja, a conversão daria a impressão de proteção depois de o dano já
ter acontecido. A D-045 diz "inclusive em fixture e em teste" e não abre exceção para arquivo
de dados.

**Achado que originou.** `transmissao-energia-b3` trazia `minimo: 0.09` e `maximo: 0.14` sem
aspas, transcritos fielmente da seção 9 do documento de requisitos. O CLI reprovou na primeira
execução contra o conhecimento real.

**Divergência com a fonte de verdade.** A seção 9 do
`docs/REQUISITOS-valuation-simulator-v2.2.md` ainda não reflete esta decisão: lá os valores
continuam sem aspas. A correção da fonte é tarefa própria, com incremento para 2.3.0 e diff
revisado.

### D-059. Ausência deliberada se escreve com `null` explícito

**Decisão.** Campo opcional cuja ausência é decisão registrada se escreve com `null` explícito,
e o schema aceita `null` como declaração de ausência, distinta de omissão.

**Motivo.** Omitir a chave é indistinguível de esquecer a chave. `null` com comentário ao lado
documenta a decisão dentro do próprio dado, que é o caso de `faixa_referencia` em
`preco_normalizado_lp`, ausente de propósito por D-014. É a mesma lógica da D-021: ausência
silenciosa apodrece, e quem chega depois não tem como saber se faltou ou se foi escolhido.

**Alcance.** Vale onde a ausência é decisão, não em todo campo opcional. Campo simplesmente não
aplicável continua sendo omitido.

### D-060. `modos` é obrigatório, e setor de modo único declara um modo

**Decisão.** `modos` passa a campo obrigatório do playbook. Setor que só tem um jeito de
calcular declara um modo, com `precisao: alta`.

**Motivo.** Com `modos` opcional, RF-105 não tem onde exigir o aviso de precisão reduzida, e um
playbook futuro pode introduzir modo reduzido sem aviso sem que nada reprove. RF-102 lista modos
de granularidade entre o que um playbook define, e requisito que virou sugestão é o começo do
fim das proteções.

**Descartado.** Tornar `modos` opcional para caber nos playbooks existentes, que é afrouxar o
schema para acomodar defeito da fonte.

**Achado que originou.** `bancos-b3` e `commodities-b3` não declaravam `modos`.

**Divergência com a fonte de verdade.** A seção 9 do documento de requisitos ainda não reflete
esta decisão: os dois playbooks continuam sem `modos` lá. Correção da fonte é tarefa própria,
com incremento para 2.3.0.

### D-061. Conteúdo de conhecimento exibido ao usuário passa por filtro de RP-004

**Decisão.** Todo campo de conhecimento cujo conteúdo é exibido ao usuário é declarado como
texto de interface no schema, e passa por filtro de vocabulário valorativo com gatilhos
derivados da seção 2 do `CLAUDE.md`. As três ocorrências de `commodities-b3` são corrigidas na
fonte.

**Motivo.** Metade das proteções do produto existe para o software informar sem recomendar, e
todas elas olham o caminho do cálculo. Texto valorativo não é número e não passa por engine,
então entrou por um caminho que nenhuma proteção inspecionava. A origem é a prova de que a
proteção é necessária: as três ocorrências foram escritas pelo autor do projeto, dentro do
documento que define RP-004.

**O filtro é rede, não prova.** Lista de gatilhos pega o vocabulário conhecido e não pega
paráfrase: "o desenlace favorável ao emissor é o cenário natural" passa limpo em qualquer lista.
A prova continua sendo a revisão do curador (RF-121), e o filtro existe para reduzir o que chega
até ela, não para substituí-la. Nenhuma proteção de RP-004 no conteúdo deve ser assumida como
completa.

**O que o filtro exige para funcionar.** A declaração de quais campos são texto de interface,
que hoje está implícita nos requisitos de exibição e precisa ficar explícita no schema. Campo
que vira tela sem essa marcação fica fora do filtro em silêncio.

**Campos marcados, com o requisito que sustenta cada um.** `motivo` de múltiplo bloqueado
(RF-104); `label` e `aviso_obrigatorio` de modo (RF-105); `mensagem` de regra dura (RF-507);
`onde_olhar`, `o_que_verificar`, `por_que_importa` e `fonte` de heurística (RF-116);
`visoes.fonte` e `visoes.posicao` (RF-108); `justificativa` e `fonte` de nota (preâmbulo de
RF-116); `descricao`, `mecanismo` e `fonte` de evento (RF-116); `aviso` de faixa (RF-116, bloco
de contexto de escala); `justificativa` de horizonte (RF-419, que diz "exibida"); `descricao` e
`onde_encontrar` de input obrigatório (RF-302, o texto acompanha a pendência exibida); `ajuda`
de premissa, que não tem requisito de exibição próprio e entrou porque RF-112 já a trata como
texto que chega ao usuário.

**O campo que ficou de fora, e por quê.** `alertas` do playbook não entrou. Nenhum requisito
define esse campo nem manda exibi-lo, e RF-102 não o lista entre o que um playbook declara. Ele
carrega hoje a frase que a D-061 mandou corrigir, e a correção vale só porque foi feita à mão:
nada impede a próxima. Decidir o que ele é, texto de interface, nota interna do curador ou
campo a remover, é questão aberta registrada no `AGENTS.md`.

**O modo de falha desta decisão apareceu na própria etapa.** A primeira marcação esqueceu três
campos exibidos, `visoes`, `justificativa` de horizonte e `onde_encontrar`, e a segunda rodada
da inspeção adversarial os achou. Marcação manual erra, inclusive de quem escreveu a decisão no
mesmo dia.

**Exceções que o filtro precisa carregar.** Dois gatilhos da seção 2 têm uso metodológico
legítimo e não podem ser recusados sozinhos: `descontado`, que aparece em fluxo de caixa
descontado, e `oportunidade`, que aparece em custo de oportunidade do capital. O filtro recusa
os dois, menos nessas colocações. Sem a exceção, a proteção seria removida na primeira vez que
alguém escrevesse metodologia correta e o CLI reprovasse.

**Divergência com a fonte de verdade.** A seção 9 do documento de requisitos ainda não reflete
esta decisão: as três strings valorativas continuam lá. Correção da fonte é tarefa própria, com
incremento para 2.3.0.

### D-062. O filtro de RP-004 inverte: filtrado por padrão, exceção declarada

**Decisão.** A lista de campos do filtro de RP-004 inverte de significado. Hoje ela declara
quais campos são filtrados; passa a declarar quais campos de texto livre são internos e ficam
FORA do filtro. Todo campo de texto livre não listado é filtrado por padrão.

**Motivo.** O modo de falha da decisão anterior era esquecer de marcar, e ele aconteceu em três
campos horas depois de a decisão ser escrita: `visoes`, `justificativa` de horizonte e
`onde_encontrar` de input. Lista de inclusão falha por omissão silenciosa, que não deixa rastro.
Lista de exclusão falha por comissão visível, que aparece no diff, e o diff é onde a
conformidade deste projeto é conferida. Um erro é invisível para a revisão, o outro passa por
ela. Quando o desenho pede o erro, muda o desenho.

**Custo aceito.** O filtro pode reprovar texto interno legítimo, e aí o campo precisa ser
listado como exceção, com justificativa. Exceção marcada aparece no diff; esquecimento não.

**Ampliação dos gatilhos.** Entram `subavaliação`, `sobreavaliação` e as variantes de mesma
família, `subavaliado`, `sobreavaliado`, `subprecificado`, `sobreprecificado`, `subvalorizado` e
`sobrevalorizado`. Ampliar a lista caso a caso é o modo de operação normal do filtro, não
conserto de defeito: a D-061 já declara que ele é rede e não prova, e rede se remenda quando um
peixe passa. O que seria defeito é assumir a lista como completa.

### D-063. O campo `alertas` sai do playbook, com o conteúdo redistribuído

**Decisão.** O campo `alertas` sai do schema de playbook e sai dos três arquivos YAML. O
conteúdo é redistribuído em três destinos, conforme o que cada item é de fato.

**Motivo.** O campo não é definido por nenhum requisito e RF-102 não o lista entre o que um
playbook declara. Ele é anterior ao bloco `heuristicas_de_leitura` e ficou pendurado desde a
v1.0. Sem requisito que o defina, ele não tem como ser exibido de forma conforme, não tem
estrutura obrigatória, e ficou fora do filtro de RP-004 justamente por não ter requisito de
exibição. Eliminar resolve os três de uma vez.

**Por que redistribuir em três destinos e não migrar tudo para heurística.** Dos seis itens,
dois são heurística de leitura de fato, dois são duplicata de heurística já existente, e dois
são regra de interpretação de múltiplo, que não tem `onde_olhar` em documento e pertence a
`multiplos_bloqueados`. Migrar duplicata ativaria um risco declarado na seção 11 do documento de
requisitos: acúmulo de heurística de baixa qualidade produz ruído de alerta e o usuário passa a
ignorar tudo.

**Os seis itens, conferidos um a um contra o conteúdo real das heurísticas.**

| Item | Destino | Conferência |
|---|---|---|
| Transmissão, ciclo RAP de julho a junho | heurística nova, H-004, informativo | H-001 trata de deduções de RAP bruta para líquida, assunto diferente |
| Commodities, posição na curva global de custos | heurística nova, H-044, informativo | H-042 trata de trajetória do custo em quatro trimestres, leitura diferente |
| Bancos, ROE inflado por reversão de PDD | deletado | H-022 já diz exatamente isso, com `por_que_importa` "ROE recente deixa de representar ROE sustentável" |
| Commodities, reservas finitas contra perpetuidade | deletado | H-043 já diz exatamente isso, com `por_que_importa` "Reserva finita contradiz crescimento perpétuo positivo" |
| Bancos, P/VPA junto com o spread ROE menos Ke | `multiplos_bloqueados`, alerta | P/VPA não estava na lista de bancos, é item novo |
| Transmissão, concessões próximas do vencimento | `multiplos_bloqueados`, alerta, reescrito | continha juízo de preço, ver abaixo |

**Achado adicional, a quarta ocorrência valorativa.** O alerta de Transmissão dizia que
concessões próximas do vencimento "aparentam subavaliação em múltiplos tradicionais". Isso é
juízo sobre preço e é a quarta ocorrência de RP-004 nos playbooks, não a terceira. E
`subavaliação` não estava nos gatilhos da seção 2 do `CLAUDE.md`, então passaria limpa mesmo com
o filtro invertido, o que é evidência empírica da linha "o filtro é rede, não prova" da D-061,
encontrada no mesmo dia em que a linha foi escrita. O gatilho entra pela D-062 e o texto é
reescrito pelo mecanismo: múltiplo tradicional não carrega a data de vencimento da concessão,
então não informa nada sobre o ativo.

**As duas heurísticas novas são proposta, não conhecimento autorado.** Elas exigem `aplica_em`,
`confianca` e `fonte`, campos que o alerta não tinha. A `fonte` registra a origem real, que é o
campo `alertas` da v1.0, e a `confianca` fica em `media`, porque o conteúdo é afirmação factual
específica sem referência bibliográfica. O curador revisa e sobe para `alta` se confirmar contra
a fonte primária, do mesmo jeito que os modos mínimos criados no Passo 2 esperam revisão.

### D-064. Documento de requisitos em 2.3.0, e a divergência com `conhecimento/` está encerrada

**Decisão.** O documento de requisitos vai para 2.3.0 e passa a viver em
`docs/REQUISITOS-valuation-simulator-v2.3.md`. A seção 9 passa a ser byte a byte igual aos
arquivos de `conhecimento/playbooks/`, e a equivalência é verificada por comparação
programática, não por leitura.

**O que isso encerra.** As linhas de divergência de D-058, D-060 e D-061, que diziam "a fonte
de verdade ainda não reflete esta decisão", estão vencidas. Elas continuam no arquivo porque o
`DECISOES.md` é append only, e é esta decisão que as supera. Mesma coisa para a menção a
`v2.2.md` na D-044, cujo assunto era o ponto na versão do nome do arquivo, e isso não mudou.

**O que mudou no documento.** Cabeçalho com versão, data e bloco de alterações desde 2.2.0
citando D-058 a D-063. Seção 9 substituída pelo conteúdo real dos três arquivos. Seção 10 com
nota dizendo que ela é registro de origem, D-001 a D-041, e que o `DECISOES.md` é canônico a
partir de D-042, sem replicar decisão nova ali, pelo mesmo motivo que mantém as invariantes só
no `CLAUDE.md`. Seção 11 com o risco de valor sugerido na ingestão ganhando a proteção de
schema, e uma linha nova para linguagem valorativa dentro do conteúdo, que é risco
materializado quatro vezes e não estava na tabela.

**RF-102 não mudou.** A remoção do campo `alertas` não exigiu ajuste, porque RF-102 nunca o
listou entre o que um playbook declara. Foi essa ausência que sustentou a D-063.

**Como a equivalência é conferida.** Extraindo os três blocos ```yaml da seção 9 e comparando
com os arquivos, e depois rodando o CLI sobre os blocos extraídos do próprio documento. Os dois
resultados estão no relatório da etapa. Quem duvidar refaz em dois comandos, que é o ponto de
usar comparação e não leitura.

**Aberto.** Nada impede a seção 9 e `conhecimento/` divergirem de novo amanhã. Um teste que
falhe quando divergirem é candidato natural, e não entrou nesta tarefa porque exige decidir se
o documento passa a ser lido por código, o que é decisão de arquitetura e não de conveniência.

### D-065. A equivalência entre o documento e `conhecimento/` vira teste da suíte

**Decisão.** O documento de requisitos passa a ser lido por código. Um teste da suíte compara
a seção 9 de `docs/REQUISITOS-valuation-simulator-v2.3.md` com os arquivos de
`conhecimento/playbooks/` e falha quando divergirem.

**Motivo.** A D-064 provou os dois lados iguais num dia e declarou que nada os mantinha iguais
no dia seguinte. A divergência anterior nasceu exatamente assim e levou dois passos para
alguém notar, o que é longo demais para um arquivo que serve de fonte de metodologia.

**Como o teste acha os blocos, que é a parte que importa.** Por conteúdo, não por posição nem
por título. Cada bloco de cerca ```yaml do documento é parseado, e vale como playbook o que
tiver `id` e `modelos_habilitados` no topo. O casamento com o arquivo é pelo `id`, e a
comparação é byte a byte.

**Descartado, extração por posição de linha ou por título de seção.** Quebraria quando alguém
inserisse seção antes da 9 ou renomeasse o título, e quebraria pelo motivo errado, que é pior
que não ter teste, porque ensina a ignorar o vermelho.

**Descartado, acrescentar marcador ao documento.** Chegou a ser considerado e não foi preciso:
o `id` dentro do próprio bloco já é marcador estável, e ele não pode mudar sem que isso seja
uma divergência de verdade. O documento não foi editado por causa deste teste, então não houve
incremento de versão.

**O que ele sobrevive, medido.** Inserir seção antes da 9, renumerar o título da seção,
renomear o título da subseção e acrescentar outros blocos YAML, como os exemplos de nota e de
evento da 9.4. Os três primeiros foram exercitados na mão e o teste seguiu verde.

**O que ele não sobrevive, de propósito.** Trocar a cerca ```yaml por outra coisa, tirar o
bloco do documento, e mudar o `id` dentro do bloco. Os três são divergência real.

**Custo aceito, e é comportamento pretendido.** Mexer na estrutura da seção 9 passa a quebrar
o teste. Quem editar o documento vai ter que editar `conhecimento/` junto, ou vice versa, e é
exatamente isso que se quer: os dois andam juntos ou o CI reclama.

**Detalhe de resistência.** O caminho do documento é achado por glob de
`REQUISITOS-valuation-simulator-v*.md`, com exigência de haver exatamente um. Assim o próximo
incremento de versão não quebra o teste por causa do nome do arquivo, que seria outra quebra
pelo motivo errado.

### D-066. A chave do `z.record` em `ValorDeSinal` fica fora do filtro, com medição

**Decisão.** A chave dos registros de sinal de detecção não passa pelo filtro de RP-004. Não é
pendência, é decisão de não fazer.

**Motivo, medido e não estimado.** Filtrar a chave funciona tecnicamente, o Zod aceita schema
de chave em `z.record`. Só que a chave é `snake_case` por convenção do formato, e os gatilhos
do filtro exigem fronteira de palavra, então `parece_barato` não casa de jeito nenhum, porque
`_` é caractere de palavra e não abre fronteira. O que casaria é chave com espaço, tipo
`papel barato`, e nesse caso a mensagem que o Zod devolve é "Invalid key in record", sem o
requisito citado. Cobertura real ganha zero, diagnóstico piora.

**Por que registrar em vez de deixar na lista de brechas abertas.** Brecha aberta é convite
para alguém refazer a mesma medição daqui a três meses e chegar na mesma conclusão. Decisão
com a medição dentro fecha o assunto e deixa o caminho de volta aberto: se um dia a mensagem
de chave do Zod passar a ser customizável, ou se a convenção de chave deixar de ser
`snake_case`, a medição muda e a decisão se revisita.

---

## Sessão de 27/08/2026

### D-067. Expurgo do conhecimento analítico, e a fronteira que separa o que fica

**Decisão.** Todo conhecimento de análise de ativos sai dos playbooks e do documento de
requisitos, e vai para uma fase dedicada, a Etapa do Conhecimento. O que permanece é estrutura
verificável.

**Critério da fronteira, único.** Um item é imutável quando é verdadeiro por força de contrato,
de norma contábil, de regulação vigente ou de aritmética, independentemente de cenário
macroeconômico, de desempenho da companhia e de opinião de analista. Se a resposta muda conforme
o ano, o ciclo, a taxa de juros ou quem analisa, é mutável. **Critério subordinado:** se o item
exige conhecimento setorial que não está em nenhum documento da companhia, é mutável, mesmo que
pareça consensual.

**Motivo.** Os playbooks foram populados com conhecimento que nunca foi autorado: as heurísticas
saíram de um PDF numa conversa de planejamento, a faixa de 9% a 14% foi inventada e o
`n_observacoes: 7` afirma sete observações que não existem, e nas últimas três etapas agente
escreveu dois modos, duas heurísticas e três reescritas de metodologia. A causa não é
indisciplina de execução: duas fases foram misturadas, estrutura verificável e conhecimento
analítico entrando no mesmo lugar ao mesmo tempo.

**O que o expurgo não faz.** Não remove capacidade de schema e não remove requisito. Os campos
continuam existindo e viram opcionais, o conteúdo vira `null` explícito com comentário (D-059),
e as fixtures que testam RF-113 e RF-105 continuam valendo porque testam proteção, não dado.
Requisito sem dado é requisito à espera.

**Nota que sustenta a viabilidade.** A D-006 nomeia três mecanismos que resolvem o campo vazio
de premissa sem opinar: faixa de referência, composição por CAPM e tabela de sensibilidade. Dois
sobrevivem intactos, porque a composição depende da NTN-B, que é fato de mercado, e a
sensibilidade é aritmética repetida. Só a faixa depende de conhecimento autorado, e era o mais
frágil dos três.

### D-068. Severidade `alerta` sai inteira, inclusive o conteúdo que passa no critério

**Decisão.** Toda entrada de `multiplos_bloqueados` com `severidade: alerta` sai, inclusive as
duas cujo conteúdo passa no critério de imutabilidade. Vão para `docs/nao-autorado/` marcadas
como conteúdo imutável com severidade a definir.

**Motivo, e não é a origem do texto.** As duas entradas em questão têm conteúdo imutável de
fato: o motivo do P/VPA de bancos é identidade aritmética entre preço sobre patrimônio e retorno
versus custo de capital, e o da comparação entre pares em transmissão segue do contrato, porque
múltiplo sobre resultado corrente não contém prazo contratual. Se fosse só o texto, ficariam.

**O que decide é a classificação.** `severidade: alerta` significa "distorce mas ainda é
utilizável com cuidado", e isso é calibragem. `bloqueio_total` significa "esta operação é
inválida", que é binário e verificável. Entre os dois existe uma escala, e escolher onde na
escala o item cai é juízo sobre quanta distorção importa. Não é o texto que é mutável, é a
classificação, e ela não se separa do item.

**Descartado, promover as duas a `bloqueio_total`.** Decidir que P/VPA é inutilizável em banco,
e não apenas exige leitura conjunta com o spread, é decisão metodológica de peso, e o lugar dela
é a Etapa. Na Etapa o curador decide se voltam como alerta, como bloqueio, ou como heurística.

### D-069. RNF-013, conteúdo analítico não é escrito por agente

**Decisão.** Nova exigência não funcional: conteúdo de conhecimento analítico não é escrito por
agente, em nenhuma circunstância, nem como placeholder, nem para satisfazer campo obrigatório de
schema. Se um campo obrigatório exige conteúdo analítico que não existe, o campo deixa de ser
obrigatório ou a etapa para e pergunta ao curador.

**Teste de decisão.** Este texto afirma algo sobre o mundo que eu não posso rastrear a um
documento da companhia, a uma norma vigente, ou a uma operação aritmética? Se sim, é
conhecimento analítico e não é meu para escrever.

**Gatilho.** Estar preenchendo campo obrigatório de schema com conteúdo que ninguém pediu. Foi
exatamente assim que os dois modos mínimos nasceram no Passo 2.

**Exceção única, fixture de teste.** Conteúdo sintético em `conhecimento/fixtures-invalidas/`
não é afirmação sobre o mundo, é estímulo para exercitar validação. Não sai da pasta, não é
referenciado por playbook, e existe para provar que a proteção reprova. **Critério de teste para
separar sintético de afirmação:** se o texto da fixture fosse lido por um usuário do app, ele
afirmaria algo sobre um setor ou uma empresa? Se sim, não é sintético. Um modo com `precisao`
reduzida e sem aviso é estímulo. Um modo com label "Por concessão (maior precisão)" já é
afirmação.

**Por que RNF e não RP.** As restrições permanentes RP-001 a RP-008 são sobre o que o produto
faz quando roda. Esta é sobre como o projeto é desenvolvido, que é a família de RNF-010, RNF-011
e RNF-012, todas conduta de agente. E classificar como RP-009 obrigaria a trocar "oito
invariantes" em cinco arquivos, incluindo a skill de inspeção, e uma skill dizendo oito num
projeto de nove restrições é proteção que não cobre a última.

**Onde ela vive.** A RNF-013 entra na tabela de requisitos não funcionais do documento e ganha
entrada na seção 5 do `CLAUDE.md`, que é onde a conduta vive. A contagem de invariantes da seção
2 continua sendo oito.

### D-070. A Etapa do Conhecimento entra sem número de fase

**Decisão.** A Etapa do Conhecimento entra no roteiro entre a Fase 7 e a Fase 8, com nome e sem
número. As fases 1 a 8 mantêm a numeração.

**Motivo.** Renumerar corromperia citações em arquivo append only. A D-046 manda reavaliar o
valor 34 de `precision` na Fase 8, comparando engines contra cálculo manual independente; se a
Etapa fosse a nova Fase 8, aquele texto passaria a mandar reavaliar precisão numérica na etapa
errada, e o `DECISOES.md` não pode ser editado. O levantamento confirmou sete citações de Fase 8
no repositório, duas delas em `DECISOES.md`.

**Custo aceito.** A tabela de fases passa a ter uma linha sem número. Esquisito de ler e correto
ganha de elegante e errado.

**Posição no roteiro, e o motivo dela.** A Etapa vem depois do app funcional, porque autorar
conhecimento exige o app para exercitá-lo, e antes da validação metodológica, porque não se
valida metodologia que ainda não foi autorada.

### D-071. Emenda da D-060: `modos` e `heuristicas_de_leitura` voltam a opcionais

**Decisão.** `modos` volta a ser campo opcional do playbook, e `heuristicas_de_leitura` também.
A D-060, que tornou `modos` obrigatório, é superada nesta parte e permanece no log.

**Motivo, e a premissa da D-060 estava errada.** Ela justificava a obrigatoriedade dizendo que
com `modos` opcional, RF-105 não teria onde exigir o aviso de precisão reduzida. Isso não se
sustenta: a proteção de RF-105 é condicional à presença de um modo com `precisao: reduzida`, não
à existência do campo `modos`, e a fixture `modo-reduzido-sem-aviso.yaml` testa exatamente essa
condicional. Com `modos` ausente não existe modo reduzido, logo não existe aviso a exigir, e a
proteção continua de pé para o dia em que um modo reduzido for declarado.

**Consequência.** A fixture `sem-modos.yaml` e o teste que a acompanha saem, porque a regra que
eles testam deixa de existir. Fixture que testa regra inexistente falha, e alguém conserta
reintroduzindo a regra.

**Terceiro campo, achado no levantamento e não previsto.** `horizonte_projecao` também vira
opcional, porque bancos perde o bloco por D-067 e por RF-419 emendado.

### D-072. `ativos_produtivos` como lista em commodities

**Decisão.** `vida_util_reserva` deixa de ser escalar e passa a ser subcampo de uma lista
`ativos_produtivos` em commodities, no formato de `concessoes` em transmissão. R-204 passa a
validar o horizonte de cada ativo contra a vida útil daquele ativo, e a mensagem de erro nomeia
o ativo que estourou.

**Motivo.** Que uma mineradora tenha várias minas com vidas úteis diferentes é fato do mundo, e
estrutura que não comporta fato do mundo é defeito de arquitetura, não pendência de metodologia.
Hoje o usuário é obrigado a colapsar em um número, nenhum lugar do repositório diz como
colapsar, e as três formas plausíveis, menor, maior e média ponderada por reserva, dão
horizontes diferentes e portanto valores diferentes. Com `ajustavel_pelo_usuario: false`, esse
agregado sem regra alimenta o horizonte inteiro do cálculo, e R-204 valida contra ele sem saber
que é agregado. Isso é RP-005: o número não é fato, porque a companhia declara vidas por ativo,
e não é premissa, porque o campo é declarado não ajustável.

**Por que agora e não na Etapa.** Se a lista esperar, o Passo 3 escreve fixtures de fluxo
descontado com escalar e as engines consomem escalar, e refazer fixture de DCF mais assinatura
de engine é caro.

**Consequência aceita.** Commodities fica só com o modo detalhado até a Etapa, exigindo ativo
por ativo. É mais restritivo e mais correto: quem quiser calcular uma mineradora informa mina
por mina, que é o que o rigor manda de qualquer forma. O modo agregado é conveniência, e
conveniência que afirma direção de viés precisa de conhecimento setorial, porque o
`aviso_obrigatorio` de RF-105 teria que dizer que uma vida útil única mascara ativos se
exaurindo antes, e a direção do viés nos três subtipos não é dedutível do arquivo. Como colapsar
em horizonte único vai para a Etapa, junto com os modos.

### D-073. Quatro proteções nunca exercitadas, e a prova B como exigência de fixture nova

**Decisão.** RF-106, RF-107, RF-108 e RF-111 ganham fixture e teste. Toda fixture inválida nova
passa a exigir duas provas, não uma: a reprovação específica e a prova de que corrigir a única
violação faz a fixture passar.

**A lacuna era pré-existente e não foi causada pelo expurgo.** As pastas
`conhecimento/heuristicas`, `conhecimento/notas` e `conhecimento/eventos` sempre estiveram
vazias, e nenhuma das doze fixtures criadas no Passo 2 cobria os quatro requisitos. O expurgo
tirou heurística de dentro dos playbooks, e heurística dentro de playbook nunca exercitou
`divergencia` nem `campo_relacionado` porque nenhuma das onze tinha esses campos. É o argumento
da D-038 encontrado dentro do projeto que criou a D-038: proteção que ninguém tenta furar não
foi testada.

**Por que a prova B.** Fixture inválida boa não é a que fica vermelha, é a que fica vermelha
pelo motivo certo. A prova A mostra que o CLI reprovou citando o requisito; ela não mostra que a
reprovação veio daquela regra e não de outro defeito na mesma fixture. A prova B corrige a única
violação numa cópia temporária e mostra que a fixture passa, o que prova que nada mais nela era
inválido. As quatro novas têm as duas provas. As onze antigas têm só a A, e isso fica declarado.

**O modo de falha da prova A não é teórico, foi medido.** Em `Heuristica`, o `superRefine` de
RF-108 roda depois do parse do objeto, então **ele não roda quando outro campo está quebrado**.
Uma heurística com `divergencia: true`, sem `visoes` e sem `confianca` é reprovada só por
`confianca`, e a mensagem de RF-108 não aparece. Um teste que afirmasse apenas "reprovou" ficaria
verde com a proteção de RF-108 ainda sem exercício. Há teste dedicado a esse comportamento.

**O que a etapa 1 achou em cada proteção.**

RF-106: dispara na ausência de qualquer um dos seis campos, mas quatro deles, `onde_olhar`,
`o_que_verificar`, `por_que_importa` e `fonte`, citavam apenas RF-116 na mensagem, porque a
âncora tinha sido escolhida pelo filtro de RP-004. Teste que afirmasse "reprovou por RF-106" não
tinha como passar. As quatro mensagens passaram a citar `RF-106, RF-116`, que é o que elas são:
exigidas por RF-106 e exibidas por RF-116.

RF-107: **a proteção não checa nada além de tipo e não vazio.** `campo_relacionado` apontando
para premissa que não existe em playbook nenhum passa limpo, medido em runtime. A fixture testa
o que existe, que é a recusa do vazio, e há teste afirmando o limite, para a lacuna não sumir de
vista. Fechar de verdade exige checagem cruzada contra `premissas_do_usuario` do playbook, no
mesmo formato da que já existe para RF-109 entre nota e playbook, e isso é decisão de escopo, não
conserto de mensagem.

RF-108: dispara nos três casos, `divergencia: true` sem `visoes`, com uma visão só, e `visoes`
sem `divergencia`, que é a condição invertida. O que a faz não disparar está acima.

RF-111: dispara em `descricao` e em `mecanismo`, que são os dois campos que o filtro inspeciona.
**Não dispara em `tipo`**, medido: um evento com `tipo: "processo com chance de reversao"` passa,
porque `tipo` usa o helper padrão, que filtra vocabulário valorativo e não probabilidade. Há
teste afirmando esse limite.

**Duas outras proteções sem exercício, achadas na varredura e não fechadas aqui.** RF-103, input
obrigatório sem `onde_encontrar`, e RF-507, regra dura sem `mensagem`. As duas disparam, medido
em runtime, e nenhuma tem fixture. Ficam registradas em vez de corrigidas porque esta etapa tinha
escopo de quatro, e emendar escopo no meio é como as quatro viraram lacuna. A varredura que as
achou compara requisito citado no schema com requisito afirmado em teste, e vale repetir a cada
etapa que mexer no schema.

**Detalhe de mensagem que a varredura expôs.** O `onde_encontrar` do input obrigatório é exigido
por RF-103 e a mensagem cita RF-302, que é onde o texto aparece na tela. Mesmo caso das quatro de
RF-106, e não corrigido aqui pelo mesmo motivo de escopo.

---

## Sessão de 28/08/2026

### D-074. A varredura vira procedimento, e a categoria de proteção sem exercício fecha

**Decisão.** A varredura de proteção sem exercício passa a ser passo obrigatório da inspeção
em toda etapa que mexer em validação, registrada na skill `.claude/skills/inspecao-conformidade/`
com os comandos, e citada na seção 3 do `PROTOCOLO-ETAPA.md` junto da prova de execução.

**O que ela faz.** Compara o conjunto de requisitos citados no schema com o conjunto afirmado
em teste. A diferença é a lista de proteções que existem no código e nunca reprovaram nada.
Dois comandos.

**Por que virou procedimento.** Até esta rodada a D-038, proteção que ninguém tenta furar não
foi testada, dependia de alguém lembrar dela durante a inspeção: era princípio, não
procedimento. A varredura achou quatro lacunas numa rodada e mais duas na seguinte, o que
nenhuma leitura atenta tinha achado em duas etapas.

**Ressalva que precisa sobreviver a qualquer refatoração do texto: não é gate automático.** A
saída exige triagem manual, uma linha por vez, com a pergunta "este ID é regra de verdade ou
rótulo de âncora num campo de texto?", respondida em runtime. Na rodada em que ela nasceu, oito
IDs apareceram e **seis eram rótulo de âncora**. Automatizar como gate faria a etapa reprovar
por rótulo, a varredura viraria ruído e seria desligada, que é como proteção morre.

**A varredura pegou o próprio autor nesta rodada.** Criei as fixtures de RF-103 e RF-507, rodei
as duas provas em cada uma, e esqueci de escrever os testes. A suíte ficou verde e a varredura
final continuou listando os dois IDs. Sem ela, a etapa fecharia com duas fixtures que nada
afirma.

**Padrão de citação de requisito em mensagem de erro.** Campo exigido por um requisito e exibido
por outro cita os dois. A tentação é citar só o de exibição, porque o filtro de texto é o que
está na frente na hora de escrever, e num projeto onde o teste afirma o requisito isso quebra o
teste antes de ele existir. Os dois casos reais foram RF-106 citando só RF-116 e RF-103 citando
só RF-302, os dois corrigidos. A varredura das 57 âncoras não achou um terceiro. Virou caso de
fronteira na seção 3 do `CLAUDE.md`.

**Checagem cruzada de RF-107, e o que ela passou a validar.** `campo_relacionado` deixou de ser
checado só por tipo e não vazio. Agora se verifica que ele aponta para uma premissa que existe,
porque o requisito diz que o alerta aparece junto ao campo, e vínculo com campo inexistente não
tem onde aparecer. Vale para heurística e para evento: só RF-107 declara a semântica e ele fala
de heurística, mas o campo existe nos dois e o modo de falha é idêntico. Heurística embutida em
playbook é conferida contra as premissas daquele playbook; item em arquivo próprio não declara a
que playbook pertence, então sobra a checagem fraca contra a união das premissas de todos, que é
a mesma gradação da checagem de RF-109. Valor vazio é ignorado pela checagem cruzada de
propósito, porque o schema já o recusa e reportar duas vezes faria a fixture deixar de apontar
uma regra só.

**O teste de limite não falhou, e isso é informação.** O teste que afirmava "apontar para
premissa inexistente passa" continuou verde depois da checagem entrar, porque ele afirma o
**schema**, e a checagem cruzada é outra camada. Foi reescrito para afirmar as duas coisas:
que o schema sozinho deixa passar, e que a checagem recusa. Teste de limite precisa dizer em
qual camada o limite está, senão ele não cai quando o limite cai.

**O que a varredura final mostra, e é a evidência de fechamento.** Sobram cinco IDs citados no
schema e não afirmados em teste, todos triados: RF-117, RF-416 e RF-902 aparecem só em
comentário; RF-419 é âncora de um campo opcional, cuja única regra é não ser vazio se presente;
RF-116 é âncora de dois campos, e um deles, `fonte` de evento, é obrigatório. **Este último é
lacuna pequena e real**, do mesmo formato da fixture de RF-106, e fica registrado em vez de
corrigido, porque o escopo desta tarefa eram três e emendar escopo no meio foi como as quatro
anteriores viraram lacuna. Fora ele, a categoria está fechada.

### D-075. Formato de saída da engine, pensado para virar snapshot sem conhecer o snapshot

**Decisão.** O resultado da engine é um objeto onde toda grandeza financeira é texto decimal,
cada etapa do cálculo tem nome próprio, e cada item de lista carrega o identificador que o
distingue. `number` aparece só em contagem de período e em componente de data.

**Motivo.** RF-501 proíbe a engine conhecer o snapshot, e RF-504 exige resultado desagregado
por etapa. O snapshot é passo próprio e vem depois. Se o formato não servir para gravação, é o
passo do snapshot que descobre, e aí as engines são refeitas. Então a saída foi modelada para
sobreviver a serialização e a leitura anos depois, sem a engine saber nada sobre gravação.

**O que isso significa em concreto.** Round trip por JSON devolve estrutura idêntica, com
teste. Nenhum `number` fora das contagens declaradas, com teste que varre a saída inteira.
Cada concessão se acha por `nome` e cada período por `periodo`, então embaralhar a ordem dos
arrays não perde informação, com teste. E a perpetuidade sai como `'0'` explícito, para R-001
ficar auditável no snapshot em vez de auditável por ausência.

**Descartado, devolver `Money` e `Rate` na saída.** Seria mais bonito no tipo e impossível de
serializar sem a engine saber como. `Money` tem campo privado e `toString` que levanta erro de
propósito, então JSON.stringify dele depende do `toJSON`, e amarrar o formato do snapshot ao
formato interno de um tipo do `shared` é acoplamento que ninguém pediu.

**Descartado, desagregar por índice de array.** Etapa identificada por posição quebra em
silêncio quando alguém insere um passo no meio, e o snapshot é lido anos depois por quem não
viu o código.

**Descartado, versionar o formato do snapshot aqui.** É decisão do passo do snapshot. A engine
declara `versao_engine`, que RF-505 exige, e não declara versão de formato.

### D-076. Fixture de engine é sintética, e dado real fica para o caso de referência

**Decisão.** Fixture de engine não contém dado de companhia real, nem número observado, nem
procedência de documento. Números são inventados e redondos, e o arquivo se declara sintético
no topo.

**Motivo.** Dado real com procedência é caso de referência da Fase 8, que a D-016 governa e que
exige premissas declaradas do autor original. Fixture com dado real seria indistinguível de nota
de ativo, num projeto que acabou de expurgar conteúdo não autorado por não ter procedência
(D-067, RNF-013). E número redondo tem uma vantagem que o número real não tem: o valor esperado
de cada etapa é conferível na mão por quem lê o teste.

**Sintético não é trivial.** A carteira principal tem a forma da estrutura real: três concessões
com vencimentos escalonados, uma com redução contratual e uma com participação parcial. Isso
exercita a estrutura sem afirmar fato sobre empresa.

### D-077. Stryker cobre os três pacotes, e a regra é classificação e não limiar

**Decisão.** O alvo do `stryker.config.json` passa a incluir `packages/conhecimento` e
`packages/dominio`, além de `packages/shared`. Arquivos de teste e de fixture ficam de fora da
mutação. Nenhum limiar numérico é configurado.

**Motivo do alcance.** O schema inteiro e as dezenove fixtures nunca tinham passado por mutação,
que é lacuna do mesmo tipo que a varredura de requisitos acabou de fechar: proteção que ninguém
tentou furar.

**Motivo de não ter limiar.** O valor do mutation testing neste projeto veio inteiramente da
classificação e não do número. O falso sobrevivente do `toExpNeg` no Passo 1 só apareceu porque
alguém desconfiou do relatório, e um limiar de 90 estaria satisfeito com ele lá. A regra é
classificar cada sobrevivente em equivalente, inalcançável, falso sobrevivente ou lacuna real.
Lacuna real vira teste, os outros três viram registro com motivo.

**Custo medido.** 58 segundos para os três pacotes, contra 9 do alcance anterior. Fica como
está: acelerar mexendo em `coverageAnalysis` foi justamente o que produziu falso sobrevivente
no Passo 1.

**Efeito da primeira rodada.** Seis lacunas reais na engine viraram teste, e o score de
`packages/dominio` foi de 62,33% para 64,57%. O ganho pequeno no número esconde o que importa:
duas das seis eram erro de comportamento que nenhum teste pegaria, o período da indenização
usando a última concessão em vez da mais longa, e a redução contratual quebrando quando o campo
é omitido em vez de nulo.

### D-078. `reducao_contratual.fator` vira `percentual_reducao`, e o erro que sobra é o detectável

**Decisão.** O subcampo `fator` de `reducao_contratual`, na engine `fcff_por_concessao` e no
playbook `transmissao-energia-b3`, passa a se chamar `percentual_reducao`, e carrega o que se
CORTA. A engine multiplica a RAP por `1 - percentual_reducao`, e recusa valor fora da faixa de
0 a 1. O campo correspondente da saída passa a `fator_remanescente_aplicado`.

**Motivo, e é escolha entre dois erros e não entre dois nomes.** `fator: "0.5"` não dizia se
0,5 era o que sobra ou o que se corta, e o comentário do playbook dizia `-50%`, com sinal
negativo, sugerindo o contrário do que o código fazia. Os dois nomes candidatos matam a
ambiguidade de direção. O que os separa é o erro que sobra depois:

| Nome | Erro residual | Detectável |
|---|---|---|
| `fator_remanescente` | escrever o corte onde se pede o remanescente | não. `0.5` é válido nas duas leituras |
| `percentual_reducao` | escrever `50` em vez de `0.5` | sim, faixa de 0 a 1 no código, com mensagem |

É a D-062 aplicada de novo: entre um erro invisível e um erro visível, o desenho escolhe o
visível. A faixa não é conveniência, é o que sustenta a escolha do nome, e por isso entrou
junto e não depois.

**Motivo secundário, transcrição sem inversão.** O contrato diz "redução de 50%". Com
`percentual_reducao` o valor do campo é o valor do documento. Com `fator_remanescente` alguém
calcula `1 - 0.5` entre a fonte e o dado, e essa conta não aparece em lugar nenhum. Num projeto
onde RF-304 exige `trecho_original`, campo cujo valor não bate com o próprio trecho é
procedência que não confere. Soma-se a isso `percentual_participacao`, que já é fração no mesmo
bloco `concessoes`: duas convenções de escala lado a lado seria pior que uma.

**Por que a saída tem nome diferente da entrada.** A entrada fala a língua do contrato, que é
percentual cortado. A saída fala a língua da aritmética, e o número que importa lá é o que
multiplica a linha, para `rap_apos_reducao = rap_liquida_reajustada × fator_remanescente_aplicado`
ser conferível com uma calculadora por quem lê o snapshot anos depois, sem o código na frente
(D-075). Manter `fator_reducao_contratual` na saída deixaria na tela do auditor exatamente a
ambiguidade que se removeu do campo do curador.

**Descartado, gravar os dois números na saída.** Redundância que diverge na primeira vez que
alguém mexer num dos dois.

**Achado no caminho, e é o mais importante desta decisão.** A fixture usava `0.5`, que é o
próprio complemento: `1 - 0.5 = 0.5`. Ou seja, o teste da redução contratual ficava verde nas
duas convenções e nunca exercitou a direção. A fixture passou a `0.3`, com remanescente `0.7`,
e agora inverter a convenção quebra o teste. É a categoria da D-073 outra vez, proteção que
ninguém tentou furar, achada dentro do próprio commit que arruma o nome.

**O que esta decisão NÃO resolve, e precisa continuar visível.** A B8 segue em aberto. O nome
fecha a direção do número; continua sem resposta se a redução incide sobre a RAP original ou
sobre a já reajustada, que hoje é a reajustada, e se existe mais de um degrau, que hoje a
estrutura não comporta. As duas perguntas estão no arquivo de premissas e esperam o contrato.

**Versões.** `VERSAO_ENGINE` de `fcff_por_concessao` vai a 0.2.0, porque o contrato de entrada
e o de saída mudaram (RF-505). O playbook `transmissao-energia-b3` vai a 0.6.0. O documento de
requisitos vai a 2.4.1, com o nome do arquivo mantido em `v2.4`, porque o nome acompanha a
linha minor e esta é correção de campo dentro da seção 9, não alteração de escopo. Tudo no
mesmo commit por causa do teste de equivalência da D-065.

**Registrado e não feito.** `percentual_participacao` e `deducoes_sobre_rap` também são frações
sem checagem de faixa, e o mesmo erro de escala cabe nos dois. Fica fora daqui de propósito:
emendar escopo no meio foi como as quatro lacunas da D-073 nasceram.

## Sessão de 30/08/2026

### D-079. Valor de fixture não pode ser invariante sob a ambiguidade que ele exercita

**Decisão.** Duas regras de método, irmãs, entram no repositório. A primeira, na seção 2 do
`PROTOCOLO-ETAPA.md`: correção que invalida expectativa de teste refaz fixture e teste no mesmo
commit, porque corrigir código e deixar teste antigo verde é pior que não corrigir, já que o
verde passa a afirmar o comportamento errado. A segunda, na skill de inspeção: se duas
interpretações plausíveis de um campo produzem o mesmo resultado com o valor escolhido para a
fixture, o valor não testa nada, e o teste de decisão é perguntar se existe outra leitura
plausível e exigir que o valor produza resultado diferente nas duas.

**Motivo, e é a mesma causa nas três vezes.** A fixture foi escrita pela cabeça que escreveu o
código e herdou o ponto cego dela. O teste veio da mesma cabeça, então ficou verde. Não é
descuido de execução, é limite estrutural de quem escreve os dois lados.

**Os três casos, todos deste repositório.** `fator: "0.5"` na redução contratual, onde
`1 - 0,5 = 0,5` fazia o valor ser o próprio complemento e o teste ficar verde nas duas
convenções (D-078). `maiorPeriodo` com todas as concessões em ordem crescente, onde devolver o
último dá o mesmo que devolver o maior. E `reducao_contratual` sempre com `null` explícito,
deixando o caminho do campo omitido sem exercício. Os dois últimos foram achados pelo Stryker
(D-077).

**Por que a varredura de proteção sem exercício não pega esta classe, e por isso ela é regra
nova e não emenda da D-074.** A varredura compara requisito citado no schema com requisito
afirmado em teste. Nos três casos o requisito ESTÁ afirmado em teste, então o ID aparece dos
dois lados e some da saída. O que falha não é a existência do teste, é o poder discriminatório
dele. Uma mede cobertura de requisito, a outra mede se o teste separa duas hipóteses.

**O que o Stryker cobre e o que não cobre.** Ele achou dois dos três, e é a ferramenta certa
para a classe, porque troca o comportamento e pergunta se alguém reclama. Não achou o `0.5`:
inverter uma convenção de leitura não é mutação de operador, é outro significado do mesmo
número, e nenhum mutante o produz. Esse apareceu porque alguém foi conferir a direção à mão.
Stryker reduz a classe e não a fecha, e a pergunta do teste de decisão continua manual.

**Descartado, virar gate automático.** Não existe jeito mecânico de enumerar "as leituras
plausíveis de um campo", que é justamente o julgamento que a regra pede. É a mesma razão pela
qual a D-074 deixou a varredura como procedimento com triagem manual, e não como gate.

### D-080. Material de pesquisa entra versionado, e o arquivo antigo sai sem histórico

**Decisão.** A consolidação das quatro pesquisas entra em `docs/pesquisa/consolidacao-valuation-b3.md`,
com cabeçalho de ressalva no topo. O arquivo anterior, `pesquisa-metodologia/pesquisa_valuation_setores.md`,
de 93 linhas, foi removido pelo curador, e a pasta vazia sai junto. **Regra que decorre:
material de pesquisa entra versionado desde o primeiro dia.**

**O que este registro NÃO afirma.** O arquivo removido nunca esteve versionado, então o
repositório **não tem como provar o que ele dizia**, e esta decisão não afirma o conteúdo dele.
Não há histórico e não há recuperação.

**O que tem lastro.** Uma observação feita e citada literalmente enquanto o arquivo existia, na
sessão de 30/08/2026: ele afirmava que "a participação societária da holding (ex: proporção de
25%) incide economicamente sobre a RAP (e o fluxo de caixa) na proporção da sua fatia na SPE".
Isso é o oposto do veredito da seção 5 da consolidação nova, que é classe A e diz que
formalmente a participação não incide sobre a RAP.

**Por que a remoção é correta.** Dois documentos de pesquisa no repositório com vereditos opostos
sobre o mesmo ponto, um deles sem atribuição de fonte e sem classificação, é a doença do handoff
de planejamento em outra forma: dois arquivos com aparência equivalente de autoridade, e quem
chega depois escolhe o errado. A D-048 resolveu aquele caso com cabeçalho de ressalva porque o
handoff tinha valor histórico próprio. Aqui não tem: o arquivo era rodada anterior da mesma
pergunta, superada por uma consolidação que classifica fonte.

**O custo aceito, e é ele que gera a regra.** Remoção sem histórico é perda definitiva. Se o
arquivo estivesse versionado, ele seria **superado** por commit, com o diff mostrando o que
mudou de entendimento, em vez de **apagado**. Documento não versionado não pode ser superado, só
apagado. Por isso material de pesquisa entra versionado desde o primeiro dia, mesmo bruto, mesmo
provisório, mesmo sabendo que vai ser descartado.

**Nota de método, e ela não é sobre este arquivo.** A tarefa anterior descreveu o conteúdo de um
arquivo que não estava no disco, e a etapa parou. Três regras saíram disso, e valem daqui em
diante: item zero de tarefa que dependa de arquivo é **verificação e não instrução**, com parada
se o conteúdo não bater; prompt que descreve conteúdo de arquivo diz **de onde a descrição veio**;
e arquivo que aparece em upload de conversa **não está no disco por padrão**.

### D-081. Período vira conceito de primeira classe, com as três grades temporais separadas

**Decisão.** Nasce `packages/dominio/src/grades.ts`, com `CicloTarifario`, `CompetenciaMensal` e
`ExercicioSocial` como tipos distintos, discriminados pelo campo `grade`. A projeção de
`fcff_por_concessao` passa a correr na grade do **ciclo tarifário**, de 1º de julho a 30 de
junho. `somarAnos` e `periodosAnuaisInteiros` saem de `datas.ts`. `horizonte_maximo_anos` vira
`horizonte_maximo_ciclos`, e o resultado passa a declarar `grade_de_projecao`,
`primeiro_ciclo_projetado`, `trecho_inicial_nao_projetado` e `trecho_final_nao_projetado`.
`VERSAO_ENGINE` vai a 0.3.0 (RF-505).

**Motivo.** A seção 2 da consolidação é classe A: o ciclo tarifário não é o ano civil. A engine
projetava ano civil ancorado na `data_base` e chamava aquilo de período da RAP, o que é a
premissa B3 e ela era falsa.

**Por que não bastou trocar o parâmetro, que era a saída barata.** Existem **três** grades no
mesmo módulo e elas não são conversíveis por constante: ciclo tarifário, base da RAP homologada;
competência mensal, porque a RAP é faturada em duodécimos e confundir anual com mensal é erro de
12x; e exercício social civil, base de imposto e de demonstração contábil. Com um parâmetro só,
a grade fica implícita, e grade implícita é o que deixou a B3 passar despercebida por uma etapa
inteira. O campo `grade` existe para o compilador recusar a troca, e há teste com
`@ts-expect-error` provando que ele recusa.

**Dois relógios, e só um é modelado.** Reajuste anual, que cai na virada do ciclo em 1º de julho,
está implementado. Revisão tarifária periódica, a cada quatro ou cinco anos conforme contrato,
**não está**, e `grades.ts` declara a ausência em vez de deixá-la implícita. Um parâmetro só para
os dois é o bug de modelagem que a consolidação aponta.

**Descartado, ratear o ciclo parcial por duodécimos.** Seria a saída elegante para a data base
que não cai na virada. Exigiria a convenção de harmonização temporal que a consolidação
classifica como plausível e **sem fonte** (seção 7), e escrever convenção sem fonte é RNF-013.
Em vez disso, o trecho não projetado sai declarado no resultado, e virou a premissa N1.

**Descartado, ancorar a projeção no ciclo que contém a data base.** Traria caixa já passado para
dentro de uma projeção que olha para frente.

**Descartado, descontar por tempo decorrido de verdade.** Exige convenção de contagem de dias,
que também não tem fonte. O desconto continua usando a posição do ciclo, e a defasagem virou a
premissa N3.

**O que NÃO encostou na B1, e por isso a etapa não parou.** A grade mensal existe como tipo e
nenhuma aritmética de dinheiro passa por ela. Nada na engine consome valor mensal, porque
imposto e OPEX dependem da B1, que segue aberta. Se algum dia a engine somar ou subtrair em base
mensal, aí a B1 entra antes.

**Efeito colateral que fecha uma premissa de graça.** A R3, sobre 29 de fevereiro em `somarAnos`,
dissolveu: todo limite de período agora é 1º de julho ou 30 de junho, datas fixas.

### D-082. `percentual_participacao` é reclassificada de aritmética para convenção declarada

**Decisão.** A premissa B7 deixa de ser assunção sobre aritmética e passa a **CONVENÇÃO DECLARADA
QUE CONTRARIA A REGRA FORMAL**, citando CPC 18/R2. **O código não muda.**

**Motivo.** A seção 5 da consolidação é classe A para a regra contábil e diz que formalmente a
participação **não incide sobre a RAP**: a RAP é receita integral da SPE, a participação da
holding incide sobre patrimônio e resultado da SPE por equivalência patrimonial quando não há
consolidação integral, e o caixa que chega à investidora é o dividendo efetivamente pago, sujeito
a covenants e índices de cobertura dos contratos de financiamento da própria SPE.

**Por que não mudar o código.** A própria consolidação registra que ponderar a RAP pelo percentual
é defensável **como convenção declarada**, e a alternativa exigiria modelar dívida da SPE,
covenants e política de distribuição, que não têm campo no playbook. Trocar uma convenção
declarada por uma modelagem que o playbook não sustenta seria inventar estrutura.

**A consequência, registrada em vez de escondida.** `%` × RAP e `%` × dividendo distribuível não
são a mesma grandeza e podem divergir muito. Uma holding com participação minoritária em SPEs
alavancadas pode ter `%` × RAP muito acima do que recebe de fato.

**Interação com a D-078, e a ordem entre os dois problemas.** A D-078 registrou que
`percentual_participacao` não tem checagem de faixa, na mesma família do erro de escala que ela
fechou. **O problema desta decisão é anterior.** Faixa garante que o número está entre 0 e 1; não
garante que ele mede a coisa certa. Faixa correta em campo que mede a grandeza errada valida um
número que responde à pergunta errada, e ainda dá a sensação de que o campo foi endurecido.

**Consequência para quando houver interface.** Este número precisa chegar ao usuário identificado
como convenção e não como regra. Enquanto não há interface, o registro vive no arquivo de
premissas.

### D-083. Premissa tem quatro estados, e o estado CONFERIDA nasce vazio

**Decisão.** O arquivo de premissas passa a registrar estado por premissa, em quatro valores:
**CONFERIDA**, alguém abriu o documento primário e leu; **CITADA E NÃO ABERTA**, existe
identificação suficiente para abrir e ninguém abriu; **CONVENÇÃO**, convergência de prática sem
norma que a defina; e **ABERTA**, sem resposta. O arquivo declara em texto que **nenhuma das
dezesseis está em CONFERIDA**.

**Motivo, e são quatro e não três de propósito.** A consolidação define a própria classe A como
"existe fonte primária citada com identificação suficiente para você abrir", e diz explicitamente
que isso não significa que alguém abriu. Sem um estado separado para leitura de fato, "classe A"
e "conferido" viram sinônimos, e a regra deste projeto é que explicação inferida sem verificação
não entra em documento como fato. Fonte citada e fonte lida são coisas diferentes.

**Por que declarar o vazio em texto, e não só deixar a coluna sem marca.** Ausência silenciosa
apodrece, que é o argumento da D-021 e da D-059. Um leitor daqui a três meses que veja dez
premissas classe A e nenhuma marca de conferência conclui que a conferência é implícita. A frase
"nenhuma das dezesseis está em CONFERIDA" não deixa essa leitura de pé.

**Descartado, três estados com CONFERIDA e CITADA juntos.** Era a proposta natural e é
exatamente o colapso que a decisão existe para impedir.

### D-084. A engine passa a ler `indice_reajuste`, e a inflação vira um valor por índice

**Decisão.** A premissa `inflacao_projetada_longo_prazo` de Transmissão vira
`inflacao_projetada_por_indice`, um mapa de índice para valor. A engine reajusta cada concessão
pelo índice declarado nela. O conjunto de chaves do mapa tem que ser **exatamente** o conjunto de
índices presentes nas concessões: chave faltando bloqueia o cálculo (RF-401), chave sobrando é
recusada. O campo `indice_reajuste` **não sai** do playbook. `VERSAO_ENGINE` vai a 0.4.0,
`transmissao-energia-b3` a 0.7.0, e o documento de requisitos a 2.4.2.

**O defeito, e ele não era premissa em aberto.** `indice_reajuste` era declarado por concessão,
validado como enum e **nunca lido no cálculo**. A projeção aplicava um `inflacao_projetada_longo_prazo`
único para a carteira inteira. Uma carteira com concessões em IGP-M e em IPCA era projetada como
se todas seguissem o mesmo índice. Campo declarado e ignorado é pior que campo ausente: quem
preenche acha que informou algo que muda o resultado, e não muda.

**Por quanto tempo esteve assim, determinado pelo git.** O campo entrou no playbook em
`207b20c`, de 26/08/2026, no Passo 2. A engine passou a declará-lo sem ler em `2de5a85`, de
28/08/2026, o primeiro bloco do Passo 3. Ficou declarado e não lido por dois dias de trabalho,
atravessando duas etapas fechadas com inspeção adversarial. Nenhuma das duas pegou, e o que
pegou foi a conferência de uma instrução da consolidação contra o código, na sessão de
30/08/2026.

**Saída escolhida, o mapa.** O conjunto de campos que o usuário vê é **derivado de um fato**, o
índice de cada concessão. Todo campo exibido afeta o resultado, e valor para índice que ninguém
usa é erro em vez de campo inerte.

**Descartado, uma premissa por índice suportado com obrigatoriedade condicional.** Duas razões.
Primeira, e é a que decide: uma carteira só de IPCA passaria a exibir uma premissa de IGP-M que
não muda o resultado, o que é **a mesma doença que esta decisão cura**, em forma mais fraca.
Segunda, obrigatoriedade condicional exige vocabulário novo no schema de playbook, onde
`obrigatorio` é booleano hoje, e é máquina nova em `conhecimento` para um caso só.

**Descartado, a engine recusar carteira com índices misturados.** Trocaria número errado por
recusa de funcionalidade que a estrutura prevê: o playbook declara `indice_reajuste` como enum de
dois valores por concessão justamente porque carteira mista é o caso normal.

**Descartado, inflação por concessão em vez de por índice.** IPCA é IPCA. Permitir valores
diferentes para o mesmo índice em concessões diferentes seria incoerente e multiplicaria campos.

**O que a proteção do schema de conhecimento ensinou no meio do caminho.** A primeira tentativa
acrescentou `tipo: mapa` e `chaves:` à premissa no playbook, e o CLI reprovou: a lista de chaves
de premissa é fechada por RF-112, RP-006 e D-006, porque chave a mais é onde um valor de premissa
entraria com nome novo. A proteção estava certa e o schema **não foi afrouxado**. A estrutura foi
expressa com `subcampos`, que já existe e já é usado por `termos_de_renovacao`, listando os
índices possíveis. Nenhum valor, só nomes de chave.

**O que continua aberto.** Qual valor de inflação cada índice recebe é pesquisa, e é a premissa
B4. Esta decisão não a responde: nenhum índice ganha default, nenhum ganha valor sugerido, e a
engine não deriva o valor de um índice a partir do outro (RP-003, RP-006). O mapa nasce vazio e o
cálculo bloqueia.

**Rastreabilidade no resultado.** Cada concessão passa a sair com `indice_reajuste` e
`inflacao_aplicada`, porque duas concessões com números diferentes precisam dizer por quê
(RF-504, RP-005).

**Achado da inspeção, corrigido dentro da etapa.** `termos_de_renovacao` é o outro campo do
playbook que a engine não consome, e a premissa R5 afirmava que `strictObject` o recusa. Nenhum
teste afirmava isso. É a mesma família invertida: o `indice_reajuste` era aceito e ignorado, a
recusa de `termos_de_renovacao` era alegada e não exercitada. Provado em runtime nesta sessão,
`unrecognized_keys`, e agora tem teste.

## Sessão de 31/08/2026

### D-085. A primeira conferência documental entra, e os `onde_encontrar` passam a apontar a DCR

**Decisão.** O relatório da conferência da TAESA entra em
`docs/pesquisa/CONFERENCIA-taesa-2026-08.md`, com cabeçalho de ressalva. Os `onde_encontrar` de
`concessoes` e de `deducoes_sobre_rap`, no playbook de Transmissão, passam a apontar as
**Demonstrações Contábeis Regulatórias**. `transmissao-energia-b3` vai a 0.8.0 e o documento de
requisitos a 2.4.3. **Nenhuma estrutura de input muda**, e nenhum schema é tocado.

**Por que a DCR e não o release.** O `onde_encontrar` mandava procurar no release de resultados,
e o release não tem a estrutura que o input `concessoes` pede. A DCR tem: a tabela "Linhas de
Transmissão em Operação, Características Financeiras" traz por concessão o nome, a Propriedade
que corresponde a `percentual_participacao`, a RAP, o Ano de degrau da RAP com mês e ano, o Mês
Base Reajuste e o Índice de Correção. O input exige juntar **duas** tabelas do mesmo documento,
porque `data_vencimento` e a data de início de operação comercial estão na de características
físicas.

**A fonte não é peculiaridade da companhia.** A DCR foi instituída pela Resolução Normativa ANEEL
nº 396/2010, é de adoção obrigatória por concessionárias e permissionárias de transmissão e
distribuição, integra a Prestação Anual de Contas e vai para o site da concessionária até 30 de
abril do ano subsequente.

**A ressalva que entrou junto, e ela é parte da decisão.** O mesmo documento tem uma tabela de
projeção de RAP que a conferência **não conseguiu ler**, por desalinhamento de colunas na
extração. Indicar fonte sem indicar o que nela não foi lido vende confiança que não existe, e a
ressalva está no próprio `onde_encontrar`, não só aqui. A tabela que o input usa não é essa.

**O que este registro NÃO autoriza.** Alcance de uma companhia e um trimestre. O que a conferência
confirma vale para a TAESA e é indício forte para o setor, não prova setorial. Dois pontos
chegaram ao estado CONFERIDA da D-083, a escala da RAP e o mês base de reajuste, e o segundo vem
com a marca explícita de não generalizar.

**Efeito colateral de método, e ele importa mais que os campos.** A conferência achou nove coisas
que nenhuma das quatro pesquisas tinha visto, entre elas ISS, ICMS, CDE, PROINFA, o teto da
Parcela Variável e o cronograma de faixas da SIT. Abrir um documento de uma companhia rendeu mais
que quatro agentes pesquisando o setor. Isso não desqualifica a pesquisa, que serviu para saber o
que procurar, mas fixa a ordem: pesquisa orienta, documento decide.

### D-086. `concessoes` vira lista de parcelas de RAP, aceita e não implementada

**Decisão.** `concessoes` passa a ser lista de **parcelas de RAP**, cada uma com data de entrada,
perfil temporal próprio e vencimento próprio. **Aceita e NÃO implementada nesta etapa.**

**Motivo, e são dois achados que são o mesmo problema.** A concessão SIT tem cronograma de
**faixas** e não degrau: 72,24% do 1º ao 5º ano, 100% do 6º ao 15º, 53,61% do 16º ao 30º, com a
primeira faixa **abaixo** de 100% (N22). E o degrau é propriedade do **ativo**, não da concessão:
reforços posteriores a 2008 em linhas antigas não têm decréscimo no 16º ano, então uma concessão
antiga com reforço tem duas parcelas com comportamentos diferentes (N23). `percentual_reducao`
com um ano de corte não expressa nenhum dos dois.

**Como a estrutura resolve os dois de uma vez.** A SIT vira uma parcela com três faixas. O reforço
pós-2008 vira uma parcela com faixa única de 100%. O degrau clássico vira uma parcela com duas
faixas, 100% e 50%. O caso de hoje passa a ser o caso particular.

**Custo aceito, declarado.** A granularidade da entrada sobe e **"por concessão" deixa de ser a
unidade**. E a companhia publica na unidade concessão: a própria projeção de RAP do DCR é por
linha de transmissão, não por parcela (N31). Quem preencher parcela vai ter que **decompor à
mão**, e isso precisa estar no `onde_encontrar` quando a mudança for feita.

**Por que não agora.** Depende do PRORET, que segue aberto quanto à dupla contagem de
reinvestimento, e de decisões do curador sobre a B1. Mudar a estrutura de input antes disso é
refazer duas vezes.

**Registrado como aceito e não implementado, de propósito.** Decisão aceita que fica só no chat
desaparece, e decisão implementada antes da hora custa retrabalho. Esta fica no log com o custo
declarado, esperando o PRORET.

### D-087. Divergência entre fontes primárias de dado extraído é lacuna de requisito

**Decisão.** Registrar como **lacuna do documento de requisitos**, não como premissa de engine e
não como defeito de código. Nada é implementado.

**O caso.** Dois documentos primários da mesma companhia dizem coisas diferentes sobre o mesmo
campo. O Excel do release traz "Concessão de Categoria II com ajuste pelo IPCA"; o DCR marca as
concessões de IPCA como "Categoria III" e informa reajustes de 7,0% para Categoria II e 5,3% para
Categoria III. Como 7,03% é IGP-M e 5,32% é IPCA, o DCR é internamente consistente e o Excel não.
Um dos dois está errado, e os dois são primários.

**Por que RF-123 não cobre.** RF-123 diz que conflito entre fontes é resolvido pelo curador, com
uma prevalecendo ou as duas coexistindo com `divergencia: true`. Ele está na seção de **ingestão
de conhecimento**, e trata de heurística, nota e evento. **Dado extraído não tem equivalente.**
RF-304 exige procedência de todo dado, e RF-305 exige confirmação do usuário, mas nenhum dos dois
diz o que acontece quando duas procedências válidas se contradizem.

**Por que não resolver aqui.** Criar requisito novo é alteração da fonte de verdade, e o
`CLAUDE.md` manda parar e perguntar. Além disso a forma da solução não é óbvia: pode ser estender
`divergencia` para dado extraído, pode ser um campo de fonte preferida por playbook, pode ser
recusa com pendência para o usuário. Escolher sem o curador seria decidir arquitetura por
conveniência de fechamento de etapa.

**Proposta de texto, para quem aprovar escolher o número.** Requisito novo na seção 5.3: dado
extraído de duas fontes com procedência válida e valores conflitantes é apresentado ao usuário
com as duas procedências, sem que o sistema escolha uma, e o cálculo fica bloqueado até a escolha.
Justificativa: escolher a fonte por conta própria é a mesma família de RP-005, porque o número
exibido deixa de ser rastreável a um documento e passa a ser rastreável a uma preferência do
sistema que ninguém declarou.

### D-088. Leitura feita depois do documento volta para o documento

**Decisão.** O relatório de conferência é substituído pela versão com a seção 9, que registra a
leitura da página renderizada. A contagem da não reconciliação é corrigida para o que a tabela
nominal da seção 9.2 mostra. E fica a regra: **leitura feita depois de o documento ser escrito
volta para o documento, em commit, antes de virar insumo de qualquer tarefa.**

**O que aconteceu, na ordem.** O relatório foi commitado em `72eb2cf` dizendo que a tabela de
projeção não tinha sido conferida, por suspeita de desalinhamento na extração. O curador leu a
página renderizada depois, escreveu a seção 9 e **não commitou**. A tarefa seguinte descreveu a
seção 9 como se ela estivesse no repositório. O agente leu o arquivo commitado, não achou os
números, e recusou registrá-los.

**A recusa estava certa por dois motivos, e o segundo é o que importa.** O primeiro é óbvio: não
dava para ver o que não estava no disco. O segundo apareceu depois: **a contagem agregada que o
prompt trazia estava errada**. Ele dizia oito linhas reconciliando e seis divergindo; a tabela da
seção 9.2 tem catorze linhas, **sete batendo e sete divergindo**, contadas sobre a tabela nesta
sessão. Se o agente tivesse aceitado a descrição, o repositório teria registrado contagem
incorreta **como fato conferido**, que é a pior categoria de erro deste projeto: número errado com
carimbo de verificado.

**A regra, e por que ela é a mesma família da regra de decisão em chat.** O `DECISOES.md` abre
dizendo que decisão que só existe no chat desaparece quando a conversa fecha. Esta é a versão da
mesma doença para leitura: **documento desatualizado que convive com informação mais nova em
conversa produz duas versões da mesma conferência**, e quem escreve prompt junta as duas sem
perceber. Foi exatamente isso que aconteceu.

**Efeito colateral que também foi corrigido.** A sobrescrita do arquivo com a versão local do
curador removeu, sem intenção, o cabeçalho de ressalva escrito na etapa anterior. Ele foi
restaurado **a partir do commit `72eb2cf`**, e não reescrito de memória, com dois parágrafos
ajustados: o que dizia que a tabela não tinha sido conferida virou o registro das duas rodadas e
de qual vale, e o de documentos abertos passou a citar a leitura da página renderizada.

**O que mudou de estado por causa disso.** A N30 sai de "não foi lida" para **CONFERIDA**, com o
veredito de que as duas tabelas do mesmo documento não fecham. A suspeita de desalinhamento fica
registrada **como descartada**, porque suspeita descartada apagada do registro reaparece como
suspeita nova daqui a três meses. E a N28 passa a ter os dois casos no mesmo patamar: a segunda
metade, que estava como suspeita sem evidência, virou divergência estabelecida, o que reforça a
lacuna de requisito da D-087 sem resolvê-la.

**O `onde_encontrar` ficou falso e foi corrigido.** Ele dizia que a tabela de projeção não tinha
sido lida. A ressalva continua existindo, porque indicar a DCR como fonte sem dizer que duas
tabelas dela não fecham vende confiança que não existe. **O que mudou é o motivo**, de "não lida"
para "lida e divergente". Playbook a 0.9.0 e documento de requisitos a 2.4.4.

**Descartado, apagar a menção à suspeita de desalinhamento.** Seria mais limpo de ler e apagaria
a informação de que alguém já olhou e descartou. Registro de suspeita descartada é o que impede a
mesma suspeita de custar uma segunda rodada.

## Sessão de 04/09/2026

### D-089. Transcrição vem de legenda ou de reconhecimento de fala local, nunca de LLM

**Decisão.** Transcrição de vídeo para ingestão vem da **legenda que a plataforma publica**, ou de
**reconhecimento de fala local** quando não houver legenda em idioma útil. **Nunca de provedor de
LLM.**

**Leia a frase inteira antes de aplicar, porque a versão curta dela está errada.** "Nunca de IA"
proibiria o `--transcrever` que a própria ferramenta implementa, e alguém desligaria a
funcionalidade por conformidade. **Reconhecimento de fala local é explicitamente permitido**, e o
motivo é a distinção abaixo, não uma exceção de conveniência.

**A distinção que decide, e ela é sobre o que a ferramenta faz quando não sabe.** Um modelo de
reconhecimento de fala **mapeia áudio para texto**: ele não consulta conhecimento próprio, não
resume, e não completa lacuna com plausibilidade. O erro dele é **fonético e visível**, do mesmo
tipo que a legenda automática comete, e por isso conferível contra o áudio. Um LLM **completa**:
onde falta sinal, ele produz o texto mais provável, e o erro sai indistinguível do acerto.

**A medição que originou.** Três provedores receberam o mesmo pedido de transcrição do mesmo
vídeo. **Nenhum devolveu transcrição:** dois devolveram resumo e um recusou explicitamente, o que
foi o comportamento certo. Um deles, rodando sem acesso à fonte, produziu **quatro afirmações que
não existem no vídeo**, tiradas de conhecimento próprio e apresentadas como conteúdo da fonte.
Isso não se corrige com instrução melhor: instrução melhor não corrige ausência de acesso à fonte.

**Dependência declarada, e ela é o que sustenta a permissão.** Esta decisão **se apoia na D-090**.
Reconhecimento de fala é aceitável porque não inventa, e ele não inventa porque o filtro de
atividade de voz está ligado. **Se alguém desligar o filtro, esta decisão deixa de se sustentar**,
e a permissão ao `--transcrever` cai junto.

### D-090. Filtro de atividade de voz é obrigatório e não configurável

**Decisão.** O `vad_filter` do reconhecimento de fala fica **sempre ligado**, e o script **não o
expõe como opção**.

**Medido, não suposto.** Um arquivo com tom puro de 440 Hz, ou seja, som sem fala alguma, foi
transcrito nas duas configurações:

| Configuração | Resultado |
|---|---|
| Com detecção de atividade de voz | **zero segmentos** |
| Sem detecção de atividade de voz | uma frase curta e genérica, **inventada** |

Sem o filtro, vinheta de abertura, música de fundo e pausa longa produzem texto que ninguém
falou, dentro de um arquivo que se apresenta como transcrição.

**Por que decisão numerada e não comentário no código.** Comentário não protege, porque **quem
desliga o filtro mexe no código, e o comentário sai junto na mesma edição**. A proteção precisa
morar onde a edição não alcança.

**Ela reduz e não elimina.** O cabeçalho do arquivo gerado registra que frase curta e genérica
isolada, perto de vinheta ou de música, é suspeita.

**Candidato a teste executável, e NÃO implementado agora.** O caso do tom puro é controle
negativo no mesmo padrão que o projeto já usa: gerar o tom, transcrever nas duas configurações,
afirmar zero segmentos na primeira. Fica registrado como candidato porque a ferramenta é Python e
está fora da suíte por D-092, então o teste precisa decidir onde mora antes de existir.

### D-091. Glossário de termo de domínio: o mecanismo é ferramenta, a lista é conhecimento

**Decisão.** A normalização de termo de domínio se divide em duas metades com classificações
diferentes. **O mecanismo é ferramenta.** **A lista é conhecimento**, mora em `conhecimento/`, com
schema próprio, e passa pelo CLI de validação como os outros tipos.

**O problema.** Reconhecimento de fala e legenda automática erram exatamente o termo de domínio, e
sempre a mesma classe: sigla de indicador, nome de agência, nome de norma, nome de companhia.
Observado: WACC virou "WK", Basileia virou "basiled", Cemig virou "Semig", WEG virou "Veg", Bazin
virou "Bazinha". Sem lista de correção, a extração transcreve o erro para dentro do repositório.

**A fronteira, e ela é a da RNF-013.** Aplicar um mapa de erro fonético para termo correto é
código. Mas **o conteúdo da lista é vocabulário setorial**: decidir que "Veg" significa WEG exige
saber que WEG existe. Quem não conhece o setor não monta a lista. Então **a lista nasce vazia e é
preenchida pelo curador, uma entrada por vez**, conforme os erros aparecem, e **agente não escreve
entrada**.

**Por que em `conhecimento/` e não em `tools/`.** Ela **influencia dado extraído**, e dado extraído
alimenta cálculo. Entrada errada propaga até o número. O que influencia cálculo passa por
validação.

**A ressalva que vai junto, e é a parte mais importante desta decisão.** Correção automática de
termo é **a única operação desta ferramenta que altera o texto da fonte**; todo o resto preserva.
Então o texto normalizado **tem que marcar onde houve correção**. Sem a marca, a procedência
aponta para um timestamp cujo áudio diz outra coisa, e o RP-005 quebra num lugar onde ninguém
está olhando.

**DECIDIDO E NÃO IMPLEMENTADO, e isto contraria o relatório.** A seção 4.3 diz que o mecanismo
"nasce agora". O escopo foi revisto e **o mecanismo não nasce nesta tarefa**.

A razão que decide: **a marcação de correção faz parte da procedência, e a procedência está sendo
redefinida** na emenda proposta ao RF-304. Implementar antes é implementar contra um formato que
vai mudar. Duas razões secundárias: a lista nasce vazia, então o mecanismo entraria sem uma única
entrada exercitando; e sendo a única operação que altera a fonte, ela é a mais delicada das que a
ferramenta faz, e nasceria sem caso real para testar.

**Dois gatilhos para implementar:** a procedência definida no documento de requisitos, e a
primeira entrada real na lista.

### D-092. Python como segundo runtime, exceção justificada e não precedente

**Decisão.** `tools/baixar-legenda.py` roda em Python, com ambiente virtual próprio em
`tools/.venv-ingest`, que entra no `.gitignore`. **É exceção justificada, e ferramenta futura não
herda a permissão.**

**O que se perde, declarado.** O projeto é TypeScript sobre Bun, e `tools/validar-conhecimento.ts`
roda com bun. Esta ferramenta **nunca passa por `tsc --noEmit` nem pela suíte Vitest**. Não é
esquecimento nem pendência: é consequência direta da escolha, e precisa ser dita em toda
verificação de etapa que a envolva, para ninguém supor cobertura que não existe.

**Por que mesmo assim.** As duas ferramentas que fazem o trabalho, a de download e a de
reconhecimento de fala, **não têm equivalente em JavaScript**. Reimplementar qualquer uma das duas
seria trabalho de outra ordem de grandeza, para uma ferramenta de apoio que não entra no produto.

**O que a exceção NÃO autoriza.** Ferramenta nova em Python porque já existe um venv. A
justificativa é a ausência de equivalente, e ela se argumenta caso a caso. Segunda ferramenta
Python exige decisão nova.

**Fronteira do runtime, e ela é o que mantém a exceção contida.** O Python fica em `tools/`, não
produz artefato que entre em `packages/`, e o que ele grava vai para `ingest/`, fora do
versionamento. Nada do produto depende dele para rodar.

## Sessão de 05/09/2026

### D-093. Rebase and merge mata a branch local, e commit feito depois do PR precisa ser transplantado

**Decisão.** O `rebase and merge` continua sendo a estratégia de merge deste projeto, pelos
motivos já registrados: o `DECISOES.md` referencia commits, e squash quebraria essas referências
em bloco, enquanto merge commit registraria bifurcação num histórico que não divergiu. **O que se
acrescenta é a consequência operacional, que ninguém antecipou.**

**O que acontece depois do merge.** O rebase reescreve todos os commits do PR, com hashes novos.
A partir daí, **a branch local está morta**: ela deixa de ser ancestral da main e passa a ser uma
linha paralela com o mesmo conteúdo e identidades diferentes. Três efeitos observados no PR #1:

1. `git push` da branch **não é no-op**. Ele subiu 323 objetos e criou branch nova no remote,
   porque para o git aqueles commits não existiam lá.
2. `git log origin/main..branch` conta **todos** os commits do PR, e não zero. Quem ler essa
   contagem conclui que o merge não aconteceu. O comando que responde de verdade é
   `git cherry -v`, que compara por patch-id e mostra `-` para o que já está na main sob outro
   hash.
3. Commit feito na branch **depois** de abrir o PR não entra no merge e precisa ser transplantado
   por cherry-pick.

**A regra que sai disso.** Depois de abrir o PR, **não commitar na branch**. Se houver trabalho
novo, ele espera o merge e nasce em cima da main nova. Quem escolher commitar assim mesmo
**aceita o transplante como custo conhecido**, e o transplante tem uma conferência obrigatória
antes de qualquer limpeza: a árvore da ponta da branch tem que ser idêntica à da main depois do
cherry-pick. Sem essa conferência, um cherry-pick sobre main incompleta esconde a perda: o commit
novo entra, tudo parece certo, e o que o rebase deixou para trás some sem rastro.

**A segunda regra, sobre citação de hash.** **Citar hash em decisão só é estável para commit que
já está na main.** Commit que ainda vai passar por rebase muda de identidade, e a citação passa a
apontar para objeto que só existe numa branch que vai ser apagada. Duas citações da D-088 caíram
nesse caso, apontando para `72eb2cf`, cujo equivalente na main é `1760a55`. **Elas não são
corrigidas**, porque o `DECISOES.md` é append only, e porque as duas identificam o commit também
pelo assunto, o que as mantém legíveis. Fica esta decisão como o registro que explica por que
aquele hash não resolve.

**Uma terceira consequência, que o levantamento expôs e que não é sobre git.** A previsão de que
o rebase quebraria a citação da D-088 foi feita **antes** do merge e o merge seguiu assim mesmo,
o que foi decisão consciente. O que faltou não foi a previsão, foi **agir sobre ela**: bastaria,
antes do merge, trocar as duas citações por referência ao assunto do commit, e o problema não
existiria. A regra prática: **previsão registrada e não endereçada vira dano registrado**, e o
momento de agir sobre ela é enquanto o objeto ainda tem a identidade citada.

**Por que não se agiu, e o argumento que produziu a recusa estava errado.** A oferta de um commit
pequeno na branch, trocando as duas citações de hash por referência ao assunto, foi feita antes
do merge e **recusada**, com o argumento de que o commit do conserto também passaria pelo rebase
e portanto participaria do problema que resolve.

O argumento não se sustenta, e o motivo é o que torna a regra utilizável: o **hash** do commit de
conserto seria reescrito, sim, mas o **conteúdo** dele era remover a dependência de hash. Depois
do rebase as citações estariam por assunto, e não haveria hash morto. **O conserto funcionaria
justamente por não depender de identidade de commit.**

A generalização, e ela vale além do git: **conserto que remove uma dependência não é invalidado
por ser aplicado no mesmo meio de que a dependência depende.** Confundir as duas coisas é o que
produziu a recusa. O teste para não repetir: pergunte se o conserto **precisa** da propriedade
que vai ser destruída, ou se ele **elimina** a necessidade dela. No segundo caso, aplicar antes é
exatamente o certo.

**Descartado, mudar de estratégia de merge.** Squash resolveria o problema da branch morta,
porque não haveria o que transplantar, e criaria um pior: quebraria todas as citações de hash de
uma vez e fundiria assuntos distintos num commit só. Merge commit preservaria os hashes e
registraria bifurcação inexistente. O custo do rebase é conhecido e contornável; o das
alternativas, não.

## Sessão de 09/09/2026

### D-094. O conhecimento tem dois eixos, e o eixo da natureza tem três valores

**Decisão.** O conhecimento do projeto se classifica em **dois eixos independentes**.

**ALCANCE:** setorial ou por empresa. É a divisão que a seção 1.4 do documento de requisitos já
implementa, com playbook para o setor, nota de ativo para característica de empresa, e evento
para circunstância temporária.

**NATUREZA:** norma, aritmética, ou julgamento.

**O eixo da natureza tem três valores e não dois.** O critério da D-067 nomeia quatro origens
para o que é imutável: contrato, norma contábil, regulação vigente **e aritmética**. Aritmética
não é norma nem julgamento, e existem dois casos no repositório que provam isso. A R-103, que
exige ROE e Ke na mesma base, não sai de resolução nenhuma: comparar nominal com real é **erro de
unidade**. A R-203, que invalida projeção com preço normalizado abaixo do custo caixa, é
**contradição** e não regra: nenhum órgão precisa proibir, o modelo já não fecha.

**Motivo de registrar isto agora.** O expurgo da D-067 foi executado corretamente e a razão dele
não estava explícita: **ele cortou pelo eixo da NATUREZA, mantendo norma e aritmética e removendo
julgamento, e não pelo eixo do ALCANCE.** Sem esse registro, quem ler que conteúdo setorial saiu
conclui que a divisão é por alcance, e a conclusão é falsa.

**A evidência de que os dois eixos são independentes.** Basileia ficou e "ROE inflado por
reversão de PDD não é sustentável" saiu. As duas afirmações são **setoriais**, ou seja, têm o
mesmo alcance. O que as separa é a natureza: a primeira é norma, a segunda é julgamento de
analista. Um eixo só não explica esse par.

**Consequência.** Toda decisão sobre onde um item de conhecimento mora precisa responder as duas
perguntas, e não uma. Responder só o alcance coloca julgamento setorial dentro do playbook, que é
exatamente o que o expurgo removeu.

### D-095. Regra de consistência aritmética não é ingerível

**Decisão.** Regra de consistência aritmética é **o único tipo de conhecimento do projeto que não
pode ser proposto por nenhum caminho de ingestão**. A via de descoberta dela é escrever a engine.

**Motivo.** Os outros tipos têm fonte. Norma vem de documento normativo, fato sobre empresa vem
de documento da companhia, heurística vem de material de terceiro. **Aritmética não vem de lugar
nenhum:** ela é derivada de o modelo fazer sentido, e quem a percebe é quem está modelando e vê a
contradição aparecer.

**Evidência retroativa, e ela é forte.** A sonda do `fcff_por_concessao` produziu **dezesseis
premissas de interpretação, e nenhuma delas veio de documento**. Todas nasceram de escrever o
loop e ver o que o loop era obrigado a assumir. A R-103 e a R-203 nasceram do mesmo jeito.

**Consequência para a ordem de trabalho, e ela é uma justificativa retroativa.** Isto sustenta,
por um motivo melhor, a decisão de escrever a engine antes de pesquisar. Na hora ela foi tomada
porque pesquisa sem foco não sabe quais perguntas importam. O motivo mais forte é este: **parte do
conhecimento necessário só existe depois de a engine existir, e nenhuma quantidade de pesquisa a
produz.**

**Consequência para a D-096.** Regra aritmética não tem tipo de fonte para declarar, então ela
fica fora do roteamento **por construção, e não por lacuna**. Quem for implementar o roteamento
não precisa abrir exceção para ela: ela nunca chega lá.

### D-096. Proposta de ingestão é roteada por TIPO DE FONTE, não por conteúdo

**Decisão.** Proposta de ingestão é roteada pelo **tipo da fonte que a sustenta**, e não por
classificação automática do conteúdo. O destino candidato por tipo:

| Tipo de fonte | Destino candidato |
|---|---|
| norma, resolução ou contrato | candidato a playbook |
| documento da companhia sobre ela mesma | candidato a nota de ativo ou evento |
| material de analista, sobre onde olhar | candidato a heurística de leitura |
| material de analista, juízo de preço | **nunca entra** |

**Motivo de rotear por fonte e não por conteúdo.** Classificar conteúdo automaticamente não
funciona: o código não tem como saber que "todo banco precisa ver Basileia" é norma e não
preferência de analista. **Quem sabe isso sabe que a Res. CMN 4.958/2021 existe**, e isso é
conhecimento de domínio, não propriedade do texto.

**A proibição cruzada, e ela NÃO é simétrica.** A primeira metade é direta: **material de
analista nunca propõe entrada em playbook**, porque isso é julgamento entrando como norma.

A recíproca, na forma "norma nunca propõe entrada em heurística", **está errada e proíbe coisa
legítima**. O contraexemplo já está no repositório: a Res. CMN 4.958/2021, art. 9º §4º, sustenta
a R-102 como regra dura, e ao mesmo tempo a consolidação de pesquisa registra que **a norma define
pisos e travas enquanto o teto de payout é derivado e não normativo**. "Confira se o payout
projetado cabe na folga de capital" é heurística de leitura cuja origem é norma, e é legítima.

**A formulação que resiste:** norma nunca propõe entrada em heurística **cujo conteúdo a norma não
afirma**. A restrição é sobre o que a fonte sustenta, não sobre o tipo dela.

**Dependência declarada.** O discriminador do roteamento é o **tipo de fonte da procedência**, que
está sendo formalizado na emenda do RF-304 e no RF-309, e que **ainda é proposta não gravada**:
conferido nesta sessão, `RF-309` não existe no documento e a versão segue 2.4.4. Metade do
mecanismo foi construída sem este uso em vista: a procedência passou a declarar o tipo por causa
de vídeo e planilha, e **o tipo agora vira o discriminador do roteamento de ingestão**.

**Lacuna de requisito, registrada e não resolvida.** O RF-120 enumera o que o agente propõe:
heurísticas, notas, eventos, conflitos e lacunas. **Playbook não está na lista.** A primeira rota
desta decisão cria um destino que o documento não enumera. Não é contradição, porque o RF-120 não
diz "e nada mais", e porque o RF-121 continua exigindo revisão do curador, incremento de versão e
commit para qualquer proposta. Mas é lacuna, e ela toca o artefato mais protegido do projeto, que
é o que carrega regra dura e `modelos_habilitados`. **Fica registrada aqui em vez de virar
requisito por conta própria**, no mesmo formato da D-087.

**DECIDIDA E NÃO IMPLEMENTADA.** O gatilho é a emenda de procedência estar gravada.

### D-097. Metodologia de terceiro pode virar quatro coisas, e nunca modelo novo

**Decisão.** Método de valuation de terceiro pode virar **preset de premissas**, **heurística de
leitura**, **variante de modelo que já existe**, ou **caso de referência da Fase 8**. **Nunca
modelo novo.**

**Motivo do limite.** O `modelos_habilitados` do playbook referencia engines que existem em
código, com teste e mutation testing. Proposta que escreva método novo ali faz o playbook
**referenciar modelo que não existe**, e a checagem cruzada do CLI não pega isso hoje: ela confere
nota contra playbook, e **não playbook contra engines disponíveis**. Reforça o RF-206, que já
proíbe o agente de propor modelo fora da lista habilitada.

**A quarta saída, e ela é a mais valiosa quando existe.** Caso de referência da Fase 8 é
exatamente o que a D-016 admite, e é o **único** uso que ela admite: caso construído a partir de
cálculo público de terceiro só é válido quando **as premissas do autor são conhecidas e
declaradas**. Ela é a mais fácil de confundir com "adotar a metodologia", e a diferença é que
**caso de referência testa a engine contra número de terceiro, e adotar metodologia mudaria a
engine**.

**Constatação do caso concreto, que mostra por que a quarta saída é rara.** O material que motivou
esta decisão diz que usa lucro líquido regulatório e que ajustou a taxa de desconto **sem dizer
para quanto**, e fala de taxas de crescimento **sem declarar quais**. Dá heurística boa e **não dá
método nem caso de referência**, porque premissa não declarada não permite reproduzir o número.

### D-098. O app não exibe preço teto calculado por terceiro

**Decisão.** O app **não exibe, não compara e não ordena** preço teto calculado por terceiro. O
que existe é **campo de anotação livre**, onde o usuário digita o que quiser.

**Isto é recuo de uma posição anterior**, e o registro existe para o debate não recomeçar.

**Quatro razões, e a quarta é a que não depende de intenção nem de credenciamento.**

**Primeira.** O disclaimer do autor terceiro se apoia em credenciamento que o autor deste projeto
não tem. O mesmo texto neste app **não faz o mesmo trabalho**.

**Segunda.** O que importa não é a legalidade do ato do terceiro, é **o que este app faz**. Exibir
preço teto de terceiro ao lado do resultado do usuário é fornecer preço-alvo para ativo
específico, o que é **pior que fornecer premissa, porque é o resultado**.

**Terceira.** O número **não é reproduzível**, porque as premissas não foram declaradas, o que
contradiz a D-016.

**Quarta, e é a que fecha.** Preço teto de terceiro ao lado do resultado do usuário **cria
comparação, e comparação de dois elementos é ranking**. O RP-002 proíbe ranking proprietário e
ordenação por atratividade. Exibir dois preços lado a lado é o sistema informando que existe uma
diferença, e **a diferença é a única informação que aquele par produz**.

**O cuidado que vai na decisão, e não só no entendimento.** O campo de anotação livre **não pode
ser indexado, comparado, ordenado, nem exibido junto ao resultado na listagem**. Se a anotação
aparecer ao lado do preço teto, **a comparação voltou por outro caminho**. Usuário digita, pode;
app fornece, exibe, compara ou ordena, não pode.

**Precedente que sustenta a fronteira.** É a mesma lógica da D-033, onde o alerta de preço
configurado pelo usuário é admissível porque o gatilho é dele e o sistema só compara número com
número. E não colide com o RF-403: aquele requisito governa **preset de premissa**, que é entrada,
enquanto isto é **resultado**.

### D-099. Nenhuma decisão da v1 assume curador único de forma que impeça camada pessoal depois

**Decisão.** Esta **não** é o requisito de N curadores. É a **restrição que o precede**: nenhuma
decisão da v1 pode assumir curador único de forma que impeça uma camada pessoal de conhecimento
depois.

**Motivo.** O pipeline de ingestão foi desenhado assumindo **um** curador, com revisão e commit.
Se o produto ganhar usuário final que também ingere e aprova, passam a existir **N curadores**, a
base diverge entre eles, e **não há commit**, porque usuário de aplicação não faz commit. A forma
que resolve tem precedente: base curada versionada, mais camada pessoal que **nunca escreve na
base**, com contribuição voltando por **submissão revisada** em vez de escrita direta.

**Por que restrição e não requisito agora.** O requisito depende de uma decisão que não foi
tomada, que é **se o produto vai ter usuário final além do autor**. A v1 é local e single-user, e N
curadores só existe se houver versão hospedada. **Migrar dado de usuário que não existe é grátis**,
e hoje não existe usuário. A restrição custa nada, é verificável quando alguma decisão a violar, e
não obriga a desenhar produto que não foi decidido.

**O que o requisito exigiria, quando for a hora, registrado para não recomeçar do zero:** emenda
em RF-101 e RP-008, porque a base passa a ter duas camadas; emenda em RF-802, porque o snapshot
precisa registrar a versão da camada pessoal; e requisito novo para a contribuição por submissão
revisada.

**Por que isto não colide com RP-008 e RF-101 hoje.** A restrição não cria camada nenhuma. E na
forma prevista ela continua compatível: a camada pessoal também seria **carregada e validada no
boot** e **constante durante a sessão**, então o teste de decisão do RP-008, rodar o mesmo cálculo
amanhã sem commit no meio e obter o mesmo número, continua valendo.

**Precedente que já existe e que ajuda.** A arquitetura de duas camadas já está prevista para
**preset**, não para conhecimento: o RF-403 diz que presets podem ser salvos e reaplicados, e que
preset de terceiro é rotulado como externo, editável e nunca pré-selecionado. **Ele já resolveu a
parte difícil**, que é rótulo de origem e proibição de pré-seleção. Conhecimento pessoal segue o
mesmo desenho.

**Consequência aceita, e não problema resolvido.** A camada pessoal cria um efeito que o preset
não cria. Preset é premissa, e premissa entra no snapshot **como valor**. Conhecimento pessoal é
heurística e nota, que aparecem **como alerta acionado** e vão para o snapshot por RF-802. Então
dois usuários com camadas pessoais diferentes, mesmas premissas e mesmos fatos, **produzem
snapshots diferentes**: o número é o mesmo, o registro do que foi visto ao decidir não é.

**E o efeito mais forte.** A versão da camada pessoal é a **única entrada do snapshot que não é
reproduzível por terceiro**. Todas as outras versões são de artefato versionado em git, então quem
tem o repositório reconstrói. Camada pessoal mora na máquina do usuário, e **um snapshot que a
referencia é auditável por ele e por mais ninguém**.

Isso **tensiona o CR-006 sem quebrá-lo**: o número continua reproduzível, o contexto de decisão
não. Fica registrado como consequência declarada, e fica registrado que **o snapshot precisa dizer
isso na cara** em vez de referenciar a camada pessoal em silêncio. Não é motivo para não fazer.

## Sessão de 10/09/2026

### D-100. Prompt declara o estado do trabalho descrito, e verificação descrita não é verificação executada

**Decisão.** Duas regras, uma de cada lado da conversa. Elas **estendem a nota de método da
D-080**, que cobre de onde a descrição veio, e não a revogam: são perguntas diferentes.

**PRIMEIRA METADE, do lado de quem especifica.** Prompt que descreve trabalho já feito declara o
**estado** desse trabalho, em três valores:

| Valor | Significa |
|---|---|
| existe no disco do repositório | o agente confere e usa |
| existe fora do disco e vai ser posto lá antes da tarefa rodar | o agente confere e para se não estiver |
| **não existe**, e precisa ser implementado a partir desta especificação | o agente implementa |

**SEGUNDA METADE, do lado de quem implementa, e é a que importa mais.**

> **Verificação descrita em prompt não é verificação executada.**

Quem implementa **escreve a própria bateria**, independente do que a especificação afirme ter
sido testado, e **declara no relatório que a verificação é sua**. Sem essa declaração o leitor não
tem como distinguir bateria própria de bateria herdada, e as duas se parecem no relatório.

**Por que a D-080 não bastava.** A regra dela cobre a **origem** da descrição. Esta cobre se o que
está descrito **existe**. No caso que motivou, a origem era "quem escreveu o prompt escreveu", o
que era verdade, **e mesmo assim o trabalho não existia**. Origem correta e existência falsa.

**A assimetria, e ela é o motivo de a segunda metade ser a que segura.** A primeira depende de
quem escreve o prompt **lembrar**. A segunda **não depende de ninguém lembrar nada**, porque é
comportamento de quem executa. Regra que depende de memória de terceiro protege enquanto a
memória funciona; regra que é comportamento próprio protege sempre.

**O caso que originou, e por que a natureza dele é outra.** Um prompt descreveu mudança na
ferramenta de legenda como já desenvolvida e testada, com cinco casos de limpeza de nome e três
cenários de colisão passando. O arquivo estava **idêntico ao commit**: não havia mudança nenhuma.
O agente conferiu antes de agir, implementou do zero a partir da especificação, declarou que
**não herdava a verificação descrita**, e escreveu a própria bateria, com cinco casos e cinco
cenários.

**É a quarta ocorrência de descrição que não bate com o disco, e a única desta natureza.** As três
anteriores foram **conteúdo descrito de outra versão**: existia arquivo em algum lugar, só não o
que o agente tinha. Esta foi **trabalho descrito como entregue sem entrega**: não existia arquivo
nenhum.

**E o modo de falha é pior, que é o que justifica regra própria.** Nas três anteriores o pior caso
era registrar conteúdo errado, que é recuperável: o texto fica no repositório e alguém corrige
depois, como a D-088 corrigiu. Aqui o pior caso é **a verificação não acontecer e o relatório
dizer que aconteceu**. Isso não se corrige depois porque não deixa rastro: um relatório que herda
bateria alheia é indistinguível de um que executou a própria.

**Onde a regra operante mora.** A segunda metade entra na seção 3 do `PROTOCOLO-ETAPA.md`, ao lado
da linha que já diz que verificação não executada nesta sessão não vale como executada. É o mesmo
padrão da D-052, cuja regra virou gate no protocolo em vez de ficar só aqui: decisão explica o
porquê, protocolo diz o que fazer, e é o protocolo que alguém lê na hora de fechar etapa.

### D-101. Relatório de fechamento declara versão e caminho do documento de requisitos

**Decisão.** Sempre que uma tarefa alterar o documento de requisitos, o relatório de fechamento
diz a **versão corrente** e o **caminho exato** do arquivo depois da alteração.

**Motivo.** Quem escreve os prompts trabalha com uma cópia do documento que fica defasada, e a
divergência já produziu efeito duas vezes: emenda montada a partir de uma versão e conferida
contra outra, e levantamento mostrando que o estado real divergia do descrito. **Hoje a
divergência só é descoberta por acidente.** Com o reporte, ela vira rotina.

**O caso concreto como evidência.** Numa tarefa recente o agente conferiu que **o RF-309 não
existia e que a versão seguia 2.4.4**, quando o prompt tratava a emenda de procedência como se ela
pudesse já estar gravada. Foi **conferência do agente, não reporte de rotina**: se ele não tivesse
conferido por conta própria, a decisão que depende da emenda teria sido gravada com dependência
falsa.

**Por que o caminho e não só a versão.** Porque os dois se movem juntos e por regra diferente. A
D-078 fixou que o nome do arquivo acompanha a **linha minor**: patch mantém o nome, minor
renomeia. Então "2.5.0" e `v2.4.md` é um estado inconsistente que só aparece se as duas
informações forem ditas juntas.

**Onde a regra operante mora.** Seção 5 do `PROTOCOLO-ETAPA.md`, que é o fechamento de etapa, e
não aqui. Quem fecha etapa lê o protocolo; ninguém abre o log de decisões para descobrir o que o
relatório precisa dizer. Mesmo padrão da D-052 e da D-079.

## Sessão de 07/10/2026

### D-102. A ingestão de vídeo passa a usar a biblioteca transcript-normalizer, e `tools/baixar-legenda.py` sai

**Decisão.** `tools/baixar-legenda.py` e o ambiente `tools/.venv-ingest` saem. A ingestão de
vídeo passa a usar a biblioteca transcript-normalizer, licença MIT, mantida pelo autor deste
projeto, fixada em `v0.4.5` por `tools/ingest/pyproject.toml` e `tools/ingest/uv.lock`, com o
extra `[ingest]`. A saída continua sendo **material bruto de ingestão** em `ingest/`, fora do
versionamento (D-042), e **nunca conhecimento autorado** (RNF-013). Os arquivos que a biblioteca
grava, inclusive `normalized.txt` e `annotations.json` se alguém rodar `normalize`, têm o mesmo
estatuto do `.srt` de antes: matéria-prima, não item de conhecimento.

**Caminho A, e só ele.** A biblioteca entra **só para obter o texto bruto**, pelo subcomando
`fetch`. A ingestão não roda `normalize`, não há camada aprendida, e o `trecho_original` de
qualquer afirmação extraída de vídeo sai **sempre do `legenda.txt`**, nunca do `normalized.txt`.
A D-091 fica como está, esperando os gatilhos dela.

**O caminho B exige decisão própria que revise a D-091, dizendo isso.** O caminho B é a
normalização de termo alimentando a extração, com o pacote externo e a camada pessoal tratados
como lista de ferramenta aplicada a material bruto. Ele não se abre por uso, por conveniência ou
por esta decisão. Os gatilhos que a decisão de revisão precisa ter cumprido:

- **A procedência no documento de requisitos.** A emenda que define procedência de fonte em
  vídeo, prevista como RF-309, tem que estar gravada. Conferido hoje: o RF-309 não existe e o
  documento segue em 2.4.4.
- **A autoria do pacote de termos.** O pacote `financas-ptbr` não nasceu vazio, e parte das
  entradas foi escrita ou editada por agente, sob instrução do autor, na sessão da biblioteca. A
  D-091 exige lista preenchida pelo curador. Então o pacote só vale como lista deste projeto
  depois que o curador o **assumir após revisão entrada a entrada**. Gabarito conferido à mão não
  é a mesma coisa: ele confere o resultado da normalização, não a autoria de cada entrada.

O motivo de fundo: o `normalized.txt` não marca no próprio texto o que foi corrigido. Quem extrair
dele cita um trecho que o áudio não diz, que é exatamente o caso que a D-091 quer impedir. O
stand-off da biblioteca resolve o medo de alterar a fonte sem marca dentro dela, não fora.

**Motivo, fonte única.** O script e a biblioteca faziam a mesma coisa em dois lugares, e a
biblioteca já corrigiu coisas que o script não tem. Escolher a faixa original quando a `pt` é
tradução automática (D-045 do transcript-normalizer). Rodar o yt-dlp no mesmo processo.
Recomeçar do zero o download interrompido (D-059 de lá). Manter os dois é copiar cada correção à
mão, e a cópia esquecida é a que vira procedência errada.

**Motivo, a biblioteca é testada e o script não era.** A D-092 registrou que a ferramenta Python
nunca passa por suíte. A biblioteca tem suíte própria, rodando em três sistemas operacionais a
cada push, e um teste de regressão contra **quatro vídeos com gabarito conferido à mão**, mais um
teste de silêncio fora do domínio. O alcance declarado: os quatro vídeos são de finanças, em
pt-BR, de dois canais. A ferramenta continua fora do `tsc` e do Vitest deste repositório; a
cobertura dela mora no repositório dela.

**O que continua valendo.** D-089, sem LLM em ponto nenhum, e a biblioteca não tem nenhum. D-090,
o `vad_filter` fixo no código da biblioteca, sem opção, com teste dela afirmando o valor, e
reconferido aqui pelo controle negativo abaixo. A fronteira da D-092: o Python fica em `tools/`,
não produz artefato em `packages/`, e grava em `ingest/`. A exceção da D-092 passa a cobrir a
biblioteca no lugar do script, e **segue não abrindo precedente**.

**A pasta por vídeo é `ingest/runs/<id-do-vídeo>/`.** Desfaz o nome por título do commit
`bf68908`; o título volta pelo `transcript-normalizer list`. O autor aprovou `ingest/<id>/` na
proposta, e a implementação mediu que a biblioteca não faz isso: o `--out DIR` grava **direto em
`DIR`**, sem subpasta do id, e o `list` só lê `runs/` do diretório corrente, sem opção de outra
raiz. Com `--out ingest`, o `legenda.txt` cairia solto em `ingest/` e o vídeo seguinte
sobrescreveria. Foi levado de volta ao autor, que escolheu rodar de dentro de `ingest/` sem
`--out`. O atalho é `bun run ingest:video <url>`, que roda
`cd ingest && uv run --locked --project ../tools/ingest transcript-normalizer fetch --keep-raw <url>`.

**O que muda de comportamento, declarado.**

- A faixa `pt-orig` passa à frente da manual, e a manual à automática. O script preferia manual.
- Sem legenda na plataforma, o `fetch` **cai sozinho** no reconhecimento de fala local. O script
  exigia `--transcrever`. `--caption-only` impede a queda.
- Fala e legenda gravam o mesmo `legenda.txt`, com a origem no cabeçalho.
- A legenda bruta só fica com `--keep-raw`, que o atalho sempre passa, porque ela é parte da
  procedência.
- O `--locked` no atalho mantém a política do script, que não se atualizava sozinho para a mesma
  url não passar por versões diferentes. Subir de versão é deliberado, por
  `uv lock --upgrade-package transcript-normalizer` e commit.

**O que a ferramenta cria, declarado junto com a regra de ignore** (questão aberta do
`AGENTS.md`): `tools/ingest/.venv/`; e `runs/` e `packs/` no diretório corrente se alguém rodar
fora de `ingest/`. As três entram no `.gitignore` nesta mesma troca. Rodando pelo atalho, tudo
cai em `ingest/`, que já estava fora.

**O validador passa a reprovar o que não é item de conhecimento.** Até aqui ele ignorava em
silêncio: qualquer entrada da raiz de `conhecimento/` fora da lista branca, e qualquer arquivo
não YAML dentro das pastas de tipo. Então `conhecimento/ingest/legenda.txt`, ou um
`normalized.txt` copiado para `notas/`, passava com exit 0. Agora as duas coisas reprovam com
RF-101, apontando que material bruto fica em `ingest/` (D-042, RNF-013). A exceção é declarada,
uma só: `fixtures-invalidas`. É aumento de proteção, com teste de aprovação e de rejeição.

**Descartado.** Manter o script e portar as correções: são dois lugares para a mesma regra.
Copiar o código da biblioteca para dentro de `tools/`: é a mesma duplicação, sem a suíte.
Instalar sem lock: é o que pareou versões incompatíveis no build da própria biblioteca (D-058 de
lá). Um wrapper que extrai o id da url e passa `--out ingest/<id>`: código novo para manter uma
convenção, e o `list` nativo não enxergaria essas pastas. `--out ingest/<id>` digitado à mão:
id errado sobrescreve outro vídeo, e o `list` também não funciona.

**Verificação, executada em 07/10/2026, saída literal no relatório da sessão.**

- **Equivalência, só na contagem.** No vídeo de referência `FR9RRXVpg9I`, 810 linhas de conteúdo
  no `legenda.txt`, zero textos repetidos, e 810 linhas de texto distintas no `.vtt` bruto. É o
  mesmo 810 do script na seção 3.7 da INGESTAO. O texto linha a linha **não** foi comparado,
  porque a saída do script não existe mais em disco, e a faixa agora é `pt-orig`. Continua no
  bloco de pendências da INGESTAO.
- **Controle negativo da D-090.** Tom puro de 440 Hz, 10 s, modelo `medium`: zero segmentos.
  Só a metade com detecção de voz foi rodada; a metade sem ela não é exercitável pela CLI, que
  não tem opção para desligar.
- **Nada entra no git.** `git add -A --dry-run` depois da ingestão real não lista nada de
  `ingest/`, `runs/` nem `packs/`, e `git check-ignore` confirma as quatro regras.
- **Suíte, typecheck e validação** verdes no estado atual, e o CLI de validação reprovando com
  exit 1 uma `conhecimento/ingest/` colocada de propósito e removida depois.

## Sessão de 06/11/2026

### D-103. A ingestão de vídeo sobe para transcript-normalizer v0.8.1, com o áudio guardado

**Decisão.** A biblioteca transcript-normalizer fica fixada em `v0.8.1` por
`tools/ingest/pyproject.toml` e `tools/ingest/uv.lock`, com o extra `[ingest]`. O atalho
`ingest:video` passa a levar `--keep-audio`. A subida segue o caminho que a D-102 prevê:
`uv lock --upgrade-package transcript-normalizer` e commit.

**Registro de fato, sem reescrever a D-102.** A D-102 fixou `v0.4.5`. A subida para `v0.6.4`,
no commit `1248182` (assunto "Ingestao de video sobe para transcript-normalizer v0.6.4 (D-102)"),
não teve decisão própria: o motivo ficou só na linha de `tools/` do `AGENTS.md`. Esta decisão é
a primeira subida de versão registrada aqui.

**O que muda de comportamento entre 0.6.5 e 0.8.1, conferido no CHANGELOG da biblioteca na tag
`v0.8.1`, e o efeito em cada caso sobre a ingestão deste projeto:**

- **Ordem das faixas, 0.6.5 (D-081 de lá, provisória, emendando a D-045 de lá).** No idioma
  original do vídeo, a legenda escrita pelo canal passa à frente da automática do áudio original.
  A ordem fica: a do canal no idioma original, a automática do áudio original, as do canal em
  outros idiomas, e por último dublagens e traduções automáticas. **A D-102 descreve a ordem da
  0.4.5 a 0.6.4, `pt-orig` antes da manual, e essa descrição deixa de valer a partir daqui.** Para
  a procedência isso importa porque a linha "Origem da legenda" do cabeçalho do `legenda.txt` pode
  mudar para o mesmo vídeo, e o `trecho_original` tem que citar a faixa que de fato foi baixada.
  Vídeo sem faixa manual não muda.
- **Idioma, 0.6.5 (D-080 de lá).** Sem `--lang`, o `fetch` pega o idioma do vídeo como o site
  informa, e não mais sempre `pt`. O atalho não passa `--lang`. Efeito: vídeo em português segue
  igual; vídeo em outro idioma passa a vir no idioma original em vez de cair numa tradução
  automática para `pt`. Isso aproxima o texto da fonte, e por isso o atalho continua sem `--lang`.
- **Áudio, 0.6.5.** O áudio baixado para reconhecimento de fala passa a ser apagado depois que a
  transcrição é gravada, a menos que se passe `--keep-audio`, que o guarda na pasta do vídeo como
  `<id-do-vídeo>.<ext>`. Até a 0.6.4 ele ficava como `audio.<ext>`. Só afeta vídeo sem legenda,
  que cai no reconhecimento de fala.
- **Login, 0.6.5 (D-078 de lá).** Site que pede login sai com código 3 e mensagem dizendo qual
  site pediu. O atalho repassa o código. Efeito pequeno: muda a mensagem e o código de saída
  quando a ingestão falha por login, não muda o que é gravado quando dá certo.
- **0.7.0 e 0.8.0.** Mexem em pacote de termos, contexto de variante, `min_engine`, `match: exact`
  e no `TRANSCRIPT_NORMALIZER_HOME` levando o `config.toml`. Nada disso é exercido pelo `fetch` do
  atalho, que não usa pacote nem a variável.
- **0.8.1.** Entra o `--version`. As correções de segurança de filelock e certifi valem, pelo
  próprio CHANGELOG, para os executáveis que a biblioteca publica: "`pip install` resolves its own
  versions". Então elas não chegam a este projeto pela troca de tag, e o que este lock resolveu
  para os dois pacotes está na verificação abaixo.

**Por que `--keep-audio` no atalho.** Para vídeo transcrito por reconhecimento de fala, o áudio é
a única coisa contra a qual a transcrição pode ser conferida, e a D-089 se sustenta exatamente no
erro de fala ser "conferível contra o áudio". A partir da 0.6.5 ele seria apagado antes de qualquer
conferência. A INGESTAO, seção 3.7, diz que o áudio "pode ser apagado" **depois** da conferência
da transcrição, então guardar por padrão é o que deixa essa ordem possível; apagar continua sendo
gesto de quem conferiu. O áudio fica em `ingest/runs/<id-do-vídeo>/`, fora do versionamento
(D-042), como o resto.

**O que continua valendo.** Caminho A da D-102, e só ele: o atalho roda só `fetch`, sem
`normalize`, sem `--pack`, sem camada aprendida, e o `trecho_original` sai do `legenda.txt`. A
D-091 não é revista. D-089, D-090 e D-092 seguem intactas, e a exceção de runtime da D-092 segue
sem abrir precedente.

**Descartado.** Fixar `--lang pt` no atalho para manter o comportamento antigo: traria tradução
automática para vídeo em outro idioma, que é texto que ninguém falou. Deixar o áudio ser apagado
e baixar de novo quando precisar conferir: o vídeo pode sair do ar, e o áudio baixado de novo não
é garantidamente o mesmo que gerou a transcrição.

**Verificação, executada em 06/11/2026, saída literal no relatório da sessão.**

- **Versão.** `uv run --locked --project tools/ingest transcript-normalizer --version` imprime
  `0.8.1`, exit 0.
- **O lock trocou um pacote só.** Comparando nome e versão de todos os pacotes do `uv.lock` antes
  e depois, a única diferença é `transcript-normalizer: 0.6.4 → 0.8.1`, commit
  `4e88cf67f4a5d970358ef9b76e5716b0f624192d`. `faster-whisper` 1.2.1 e `ctranslate2` 4.8.2 não
  mudaram, então o controle negativo da D-090 não foi rodado de novo. O `--upgrade-package` da
  biblioteca deixou `certifi` em `2026.7.22` e `filelock` em `4.0.12`, as versões que os alertas
  apontam, e por isso entra o item seguinte.
- **certifi e filelock sobem no lock da ingestão**, por `uv lock --upgrade-package certifi
  --upgrade-package filelock`, porque são dependências só desta ferramenta e as versões fixadas
  eram as dos alertas que motivaram a 0.8.1: `certifi: 2026.7.22 → 2026.10.23` e
  `filelock: 4.0.12 → 4.2.9`, sem nenhum outro pacote mudando.
- **Mesmo texto no vídeo de referência.** `fetch --keep-raw --keep-audio` de `FR9RRXVpg9I` numa
  pasta temporária fora do repositório: faixa `pt-orig (automatica original)` nas duas versões,
  810 linhas de conteúdo nas duas, `diff` do corpo sem diferença; no cabeçalho só muda a data de
  download. O vídeo não tem faixa escrita pelo canal, então a ordem nova de faixas não foi
  exercida por ele. O `fetch` não gravou `normalized.txt` nem nada além de `legenda.txt`,
  `legenda.vtt` e `meta.yaml`. O `--keep-audio` também não foi exercido, porque o vídeo tem
  legenda e não houve áudio baixado.
- **Nada entra no git.** `git add -A --dry-run` não lista nada de `ingest/`, `runs/` nem `packs/`.
- **Suíte, typecheck e validação** verdes, com 191 testes.

## Sessão de 07/11/2026

### D-104. O Stryker ignora o venv da ingestão e `ingest/`, com padrão ancorado na raiz

**Decisão.** O `stryker.config.json` ganha `"ignorePatterns": ["/tools/ingest/.venv", "/ingest"]`,
os dois ancorados na raiz do repositório.

**Motivo.** Antes de rodar, o Stryker copia o repositório para uma pasta temporária. O venv da
ingestão (D-102) tem o atalho `lib64 -> lib`, e a cópia quebra nele com `EISDIR`, o que derruba a
rodada inteira antes do primeiro mutante. `ingest/` é material bruto fora do git (D-042) e não tem
código a mutar. A barra inicial ancora o padrão na raiz: sem ela, `ingest` casaria também
`tools/ingest/` inteiro, inclusive o `pyproject.toml` e o `uv.lock`.

**Verificação, executada em 07/11/2026, saída literal no relatório da sessão.** Os arquivos lidos
pelo Stryker caem de 4996 para 81, os mutados continuam os mesmos 15, e a rodada vai até o fim com
exit 0.

**Onde a decisão foi tomada.** Na sessão do transcript-normalizer, e entrou aqui antes do merge da
branch que a aplicou.

**Relação com a questão aberta "ferramenta que cria pasta dentro do repositório declara o que
cria".** A D-102 declarou o venv e a regra de ignore do git, mas não o efeito sobre ferramentas que
copiam o repositório. É a mesma família, com um efeito novo, e esta decisão não resolve a questão:
só registra que declarar para o git não basta.

**Por que a configuração no disco difere da gravada na D-049.** O `DECISOES.md` é append only, e a
D-049 não é editada. Esta decisão é o que explica a diferença.

## Sessão de 17/11/2026

### D-105. A parada dura sai para bancos, e o critério de pesquisa fica fixado antes de cada engine

**Decisão.** A parada dura do Passo 3, registrada no `AGENTS.md` depois da sonda
`fcff_por_concessao` (D-075), deixa de valer para as engines de bancos. O Passo 3 segue com
`ddm` e depois `excess_return`. A pesquisa das premissas de transmissão fica encerrada por ora:
B5, B8, B9 e N29 continuam ABERTAS e registradas, e o resultado da `fcff_por_concessao`
continua não confiável enquanto estiverem.

**Duas propriedades distintas, com nome próprio cada.** BLOQUEANTE mantém o sentido que já tem
no arquivo de premissas: premissa que, se for falsa, muda a engine, e por isso deixa o
resultado não confiável enquanto estiver aberta. IMPEDE A ENGINE SEGUINTE é outra propriedade:
premissa cuja resposta a próxima engine teria que fixar para poder ser escrita. Uma premissa
pode ser BLOQUEANTE sem impedir a engine seguinte. B5, B8 e B9 são BLOQUEANTES e não impedem a
engine seguinte. A B1 é BLOQUEANTE e impede a `fcff_normalizado`.

**O critério, válido para toda engine daqui em diante.** Engine nova entra com as premissas de
interpretação declaradas no arquivo de premissas dela, e com o resultado marcado como não
confiável enquanto houver premissa BLOQUEANTE aberta. A pesquisa contra documento primário
acontece só para a premissa que impede a engine seguinte.

**Teste de decisão do critério.** Uma premissa aberta impede a engine seguinte quando essa
engine teria que fixar uma resposta para ela na estrutura de input ou na fórmula, e a resposta
errada obriga a reescrever a engine. Quando a resposta errada só muda o valor, com a mesma
estrutura, a premissa fica aberta e registrada, e a engine seguinte anda. Quando a dúvida de
estrutura se resolve aceitando a forma mais geral na entrada, como uma premissa por período em
vez de um valor único, ela se resolve pelo desenho e não pela pesquisa.

**Motivo.** A parada existia por duas razões, e nenhuma vale para bancos. A primeira era
evitar que mais engines herdassem as premissas da sonda antes de respondidas: `ddm` e
`excess_return` não consomem RAP, concessão, ciclo tarifário nem deduções sobre a RAP. A
segunda era não dividir o curador entre pesquisa e revisão de código: com a pesquisa de
transmissão encerrada, sobra uma frente só. E sem critério fixado de antemão, a `ddm`
produziria premissas abertas e uma parada igual à de transmissão, e o projeto andaria uma
engine por vez com pesquisa no meio, sem chegar ao app funcionando.

**O que continua travado.** `fcff_normalizado` não começa antes da B1, porque a B1 impede a
engine seguinte: as duas engines respondem o que é fluxo livre, e a resposta fixa estrutura de
input. A pesquisa da B1, no PRORET Submódulo 9.8, acontece quando a `fcff_normalizado` for a
próxima engine.

**Premissas transversais.** Nenhuma premissa é declarada transversal nesta decisão. Só o
curador declara uma premissa como transversal, no arquivo de premissas da engine nova, citando
a premissa de origem. Quem escreve a engine pode propor, e a proposta não vale até o curador
declarar. A premissa herdada mantém o estado e o alcance que tem na origem: herdar não promove
convenção a CONFERIDA, e CONFERIDA com alcance TAESA continua com alcance TAESA na engine nova.

**Onde fica a marca de não confiável.** Hoje, no arquivo de premissas de cada engine. Quando o
snapshot for escrito, ele carrega a lista de premissas abertas da engine que produziu o
número, porque o RF-802 exige registrar tudo que influenciou o resultado. Isso é exigência para
o passo do snapshot, não código agora.

**Ordem da emenda de procedência.** A emenda do RF-304, com o RF-309, entra depois dos
validadores e antes do snapshot. O RF-802 grava fatos com procedência no snapshot, e o RF-304
manda o core rejeitar dado sem procedência; os dois fixam o formato. Os validadores de regra
dura (RF-506, RF-507) operam sobre premissas e inputs e não carregam procedência. A emenda
precisa cobrir, além de vídeo: arquivo dentro de pacote, como o anexo da REH dentro do zip da
ANEEL; hash do arquivo, como o registrado para a Carta TAESA nº 179/2020; e localizador por
tipo de fonte, porque o Anexo IX da REH 3.348/2024 só existe em planilha e não tem página.

**Casos escolhidos para a conferência documental de bancos.** Banco do Brasil e Bradesco, no
papel que a TAESA teve em transmissão. A conferência vem depois da `ddm` escrita como sonda,
não antes, e segue o critério desta decisão: confere só as premissas declaradas pela sonda que impedem a engine seguinte, a `excess_return`. Se nenhuma impedir, a conferência não acontece agora, e as premissas ficam abertas e registradas. As duas hipóteses abaixo seguem a mesma regra. Dois pontos levantados pelo autor sem conferência em documento entram como
hipóteses no arquivo de premissas da `ddm`, se a sonda tocar neles: o controle da União sobre
a política de dividendos do Banco do Brasil, e a operação de seguros dentro do grupo Bradesco.
Nenhum dos dois é fato.

**Fora do escopo de bancos.** Itaúsa fica fora de bancos por ter participações em setores fora
da v1. A avaliação de holdings tem desenho fora do repositório, a ser trazido e registrado em
decisão própria.

**Descartado, manter a parada até fechar as premissas de transmissão.** Custo alto sem ganho
para bancos: nenhuma premissa aberta de transmissão muda uma linha da `ddm`.

**Descartado, levantar a parada sem critério.** É a sonda de transmissão de novo, com a mesma
parada na engine seguinte.

## Sessão de 19/11/2026

### D-106. A ingestão passa a normalizar, e a lista de termos é ferramenta, não conhecimento

**Decisão.** Revoga a parte da D-102 que diz que a ingestão não roda `normalize`. Fica
permitido rodar `normalize`, com revisão (`--review` e `--confirm`), sobre o material de
`ingest/`. A lista de termos é o pacote `financas-ptbr` do repositório de pacotes, tratado
como ferramenta, e não mora em `conhecimento/`: isto revoga a parte da D-091 que mandava a
lista para `conhecimento/` com schema próprio.

**Motivo.** Legenda automática e reconhecimento de fala erram termo de domínio, e ler o texto
cru para estudar ou separar candidatos a heurística é lento e induz a erro. A revisão grava o
que foi decidido na camada aprendida, e cada transcrição seguinte sai melhor. E o pacote
evolui no repositório de pacotes, onde pode ser publicado e receber contribuição de terceiros;
em `conhecimento/`, ele ficaria preso a este projeto.

**A regra que não muda, e por que.** O `trecho_original` de qualquer anotação, heurística ou
dado extraído de vídeo sai sempre do `legenda.txt`, nunca do `normalized.txt`. O texto
normalizado contém palavras que ninguém falou, e citá-lo aponta para um instante cujo áudio diz
outra coisa (RP-005, RF-304). O `normalized.txt` é para leitura; a citação se confere no
original, que a normalização sobre o `legenda.txt` não altera.

**Onde fica cada coisa.** A biblioteca roda com `TRANSCRIPT_NORMALIZER_HOME` apontando para
`ingest/`, para que tudo o que ela cria fique ali, fora do git (D-042): `runs/`, `packs/`, a
camada aprendida e o `config.toml`. Sem a variável, o `config.toml` iria para a pasta de
configurações do usuário e se misturaria com o uso pessoal da ferramenta. Sem `--pack`, a
normalização usa `ingest/packs/financas-ptbr.yaml` quando ele existe (criado ao escolher o
pacote no menu, por `pack install` ou `pack copy`, e substituído por `pack update`), e só sem
ele usa o incluído na engine travada pela D-103. O resultado, portanto, não é fixo: depende
desse arquivo e da camada aprendida. Cada anotação grava `pack_version`, que vem do campo
`version` do pacote: ele identifica um pacote publicado, mas não um rascunho local editado sem
mudar a versão, e o estado da camada aprendida não fica registrado. O `legenda.txt` que vem do
`fetch` não muda com a normalização. Quando o `normalize` recebe um `.srt` ou `.vtt`, ele
regrava o `legenda.txt` daquele id; por isso a normalização roda sobre o `legenda.txt` do
`fetch`. Os atalhos não barram `.srt` nem `.vtt`, e o risco de regravar um `legenda.txt`
existente fica aceito: só acontece quando o arquivo tem o mesmo nome do id de um vídeo já
baixado, e a legenda bruta guardada pelo `--keep-raw` continua na pasta. A proteção certa é a
ferramenta recusar a regravação, e ela fica pedida no repositório do transcript-normalizer. A
edição local em `ingest/packs/` é rascunho do autor; a publicação acontece no repositório de
pacotes, pelo processo de lá.

**A camada aprendida tem backup.** `ingest/packs/financas-ptbr.learned.yaml` é o trabalho
acumulado das revisões e não está no git. Ela entra no backup de `ingest/` feito por fora. De
tempos em tempos, o autor propõe o que ela ensinou ao repositório de pacotes, por
`pack propose --pack financas-ptbr`; a proposta é contribuição pública e não substitui o
backup.

**Depois da revisão.** As respostas da revisão vão para a camada aprendida e não regravam o
`normalized.txt` daquela execução. Para ele refletir o que foi decidido, roda-se o `normalize`
de novo sobre o mesmo `legenda.txt`.

**O que continua esperando.** O caminho B da D-102, em que a normalização alimenta
automaticamente a extração para o app, segue dependendo da emenda de procedência. Esta decisão
libera a normalização para o trabalho do autor, não para o app consumir texto normalizado.

**Questões abertas que esta decisão responde.** "Onde a lista de termos mora": no repositório
de pacotes, como ferramenta. "A camada aprendida": fica em `ingest/`, local, fora do git e com
backup por fora. A questão "o tamanho da revisão do `financas-ptbr`" continua aberta, como
gatilho do caminho B.

### D-107. Correção da D-106: três caminhos regravam o `legenda.txt`, e o uso tem três regras até a engine recusar

**Decisão.** Corrige a frase da D-106, seção "Onde fica cada coisa", que diz que a regravação
do `legenda.txt` "só acontece quando o arquivo tem o mesmo nome do id de um vídeo já baixado"
e que "a legenda bruta guardada pelo `--keep-raw` continua na pasta". Pela conferência feita
na sessão do transcript-normalizer em 19/11/2026, na v0.8.1 travada pela D-103 três caminhos
substituem um `legenda.txt` existente sem aviso: o `normalize` sobre `.srt` ou `.vtt`
(`cli.py:472-486`); o `fetch` repetido da mesma url (`fetch.py:1257`), que desde a 0.6.5 pode
trazer outra faixa; e o `fetch` de arquivo local (`fetch.py:893`). O `.vtt` guardado pelo
`--keep-raw`, se normalizado, vai para `runs/legenda/`, e não para a pasta do vídeo. E a
substituição deixa o `annotations.json` e o `normalized.txt` apontando para um texto que não
existe mais.

**Regras de uso até a engine recusar a regravação.** Não rodar `ingest:video` duas vezes na
mesma url; para conferir um vídeo antes de baixar, usar `ingest:info`, que não grava nada. Não
normalizar `.srt` nem `.vtt` pelo projeto. Manter o backup de `ingest/`.

**A proteção.** A sessão do transcript-normalizer propôs, em 19/11/2026, que a 0.8.2 não
substitua um `legenda.txt` existente sem pedido explícito: mesma origem e mesmo conteúdo,
reaproveita; origem diferente, recusa com código de saída diferente de zero e oferece `--out`
ou `--replace-caption`, que guarda o antigo e o que deriva dele numa subpasta datada. A frase
da D-106 que diz que a proteção "fica pedida no repositório do transcript-normalizer" se refere
a esse pedido, feito à sessão e não por issue. A subida para a versão que trouxer a proteção é
decisão própria, como a D-103, e só ela encerra as regras acima.

**Motivo.** A frase da D-106 foi escrita antes da resposta da sessão do transcript-normalizer
e subestima o risco: o caso mais provável, o `fetch` repetido, não aparece nela. O
`legenda.txt` é a fonte de procedência do projeto (RF-304, D-106), e regravá-lo em silêncio
rompe a ligação entre a citação e o que foi dito. Como o `DECISOES.md` só recebe acréscimos, a
correção vem como decisão nova.

## Sessão de 22/11/2026

### D-108. Conhecimento que vem de transcrição não carrega registro de origem

**Decisão.** Conhecimento extraído de transcrição de vídeo, áudio ou aula escolhidos pelo curador
entra na base sem registro de origem: sem url, instante, `trecho_original`, autor ou canal. A
confiabilidade da fonte é julgamento do curador, feito na escolha do material. O campo `fonte` da
heurística de leitura (RF-106) passa a opcional, e é preenchido quando a heurística se apoia em
documento da companhia ou em norma.

**O que muda em decisões anteriores.** Na D-105, a emenda de procedência deixa de cobrir vídeo. Na
D-106, deixa de valer a regra de que o `trecho_original` sai do `legenda.txt`; o `legenda.txt`
continua sendo o texto de trabalho da ingestão. Na D-096, o tipo de fonte deixa de ser critério de
roteamento para material de transcrição.

**O que não muda.** RF-304: dado da companhia (demonstrações, notas explicativas, releases,
documentos regulatórios) continua carregando `documento`, `pagina` e `trecho_original`, e o
snapshot continua registrando fatos com procedência (RF-802). RP-006 e RF-403: número de premissa
que o usuário não digitou continua aparecendo como preset, aplicado por ação explícita e nunca
pré-selecionado. A revisão do curador antes do commit (RF-121) continua.

**Motivo.** O registro de origem de um item de conhecimento não diz se a fonte é confiável; isso é
decidido pelo curador ao escolher o material. Manter url, instante e trecho em cada item exigia uma
emenda de requisito e um tipo de procedência só para vídeo, sem proteger nada que a escolha do
curador já não proteja. O registro continua onde ele protege o cálculo: no número da companhia que
entra na engine.

**Requisitos.** Versão 2.4.5: RF-106 com `fonte` opcional, RF-116 dizendo que a procedência do
primeiro bloco do alerta é a do fato no documento da companhia, e aceite da Etapa do Conhecimento
ajustado.

### D-109. A ingestão segue a última tag publicada do transcript-normalizer, sempre fixada no lock

**Decisão.** `tools/ingest/pyproject.toml` aponta para a última tag publicada do
transcript-normalizer, com o extra `[ingest]`, e o `tools/ingest/uv.lock` fixa o commit exato
dessa tag. O atalho `ingest:video` continua com `--locked`. Seguir a última tag é política, e não
dependência solta: entre uma subida e outra, a versão usada é sempre a do lock.

**Como se sobe.** `uv run --project tools/ingest tn update` mostra a versão instalada, a última
publicada e o trecho do CHANGELOG entre as duas, sem alterar nada. `uv run --project tools/ingest
tn upgrade` roda `uv add` com a tag nova, o que move o pin do `pyproject.toml` e o `uv.lock` de uma
vez e mantém o `[ingest]`. Os atalhos `bun run ingest:update` e `bun run ingest:upgrade` fazem o
mesmo, no molde dos outros atalhos de ingestão. Depois vem o commit. Subida de versão deixa de
exigir decisão própria a cada tag; isto revisa o que a D-103 e a D-107 diziam sobre subida ser
decisão própria.

**A primeira subida é à mão.** A v0.8.1 fixada pela D-103 não tem o comando `tn`. A subida para a
v0.8.7 é feita com `uv add --project tools/ingest "transcript-normalizer[ingest] @
git+https://github.com/Tatiwel/transcript-normalizer@v0.8.7"`. As seguintes saem pelo
`tn upgrade`. Até esta primeira subida, `bun run ingest:video` não roda nas aulas já transcritas,
porque a v0.8.1 não tem a trava e regravaria o `legenda.txt`. Depois dela, o atalho roda uma vez
sobre o arquivo de vídeo de uma das aulas, e o exit code colado tem que ser 0.

**Verificação a cada subida, com exit code colado.** A versão impressa por `tn --version` é a tag
nova. O vídeo de referência `FR9RRXVpg9I` é baixado numa pasta temporária fora do repositório e
comparado com o texto da versão anterior: se o texto mudou, a mudança tem que estar explicada no
CHANGELOG que o `tn update` mostrou, e diferença sem explicação no CHANGELOG para a subida. Suíte,
typecheck e validação verdes.

**A trava de regravação.** Antes de baixar ou transcrever, a biblioteca compara com o `legenda.txt`
que já existe na pasta da run. Mesma origem, reaproveita e sai com 0; outra origem, para e sai com
4. Mesma origem quer dizer: para link, mesmo vídeo, idioma e modo, com o mesmo modelo na transcrição
local ou a mesma faixa na legenda da plataforma; para `.srt` ou `.vtt` convertido pelo `normalize`,
as mesmas linhas; para arquivo local, mesmo nome de arquivo, mesmo sha256 e tamanho, gravados na
linha "# Impressao digital" do cabeçalho, mais modelo e idioma. `--keep-raw` e `--keep-audio` não
entram na comparação. Transcrição de arquivo local e link do mesmo vídeo são origens diferentes,
porque o texto de arquivo local não tem URL. O código 4 quer dizer que já existe outro texto na
pasta, e o atalho o repassa sem tratamento próprio. `--replace-caption` substitui e guarda o
anterior em `replaced-<data e hora>/`; `--out` grava em outra pasta e mantém os dois.

**O que encerra da D-107.** A trava cobre os três caminhos que a D-107 mapeou. Deixam de valer
"não rodar `ingest:video` duas vezes na mesma url" e "não normalizar `.srt` nem `.vtt` pelo
projeto", a partir da primeira subida. O backup de `ingest/` continua, porque protege contra perda
da máquina.

**Convenção do instante.** Na legenda da plataforma e no `.srt` ou `.vtt` convertido, o instante é
o fim da fala; na transcrição local, é o início. Antes de 1 hora o formato é `m:ss` (44:29); de 1
hora em diante, `h:mm:ss` (1:14:14), como o player mostra. Os leitores da biblioteca aceitam as
duas formas. `tn restamp` reescreve só os instantes e a linha do cabeçalho que descreve o formato;
nenhuma palavra da fala muda.

**Aviso de trecho repetido.** Depois de uma transcrição local, a biblioteca marca trecho de 15
palavras ou mais que repete o que foi dito até um minuto antes, e transcreve de novo o trecho em
volta para `needs-review/repeats/`. O recorte é ajuda para ouvir, não substitui o texto, e perda
que não gera repetição não é detectada.

**As runs das aulas 1, 2 e 3 do Projeto Yield.** Transcritas na v0.8.4, a partir dos arquivos de
vídeo locais, com modelo `medium` e idioma `pt`, registradas no `ingest/runs/run-all.log`, com os
instantes reescritos pelo `restamp` da v0.8.6 e o texto anterior em `replaced-<data e hora>/`. As
linhas de cabeçalho vindas de versões antigas são texto inerte. Os trechos marcados ou suspeitos
foram ouvidos pelo curador: aula 1 em 44:55 e 44:58, aula 1 de 1:14:14 a 1:14:40 e aula 3 em 35:11,
todos conferindo com o áudio. Sem `--out`, a pasta da run é `runs/<nome do arquivo sem extensão>`,
então `aula1.mp4` cai em `runs/aula1`. O atalho reaproveita o texto com código 0 quando recebe o
mesmo arquivo de vídeo, com o mesmo nome; sem `--lang` e sem `--model`, ele roda com `pt` e
`medium`, iguais aos das runs. Com o arquivo renomeado ou com o link do vídeo, a pasta da run é
outra (`runs/<nome novo>/` ou `runs/<id do vídeo>/`), a trava não encontra texto para comparar e a
transcrição começa do zero. O código 4 só aparece quando uma origem diferente tenta gravar na mesma
pasta.

**O pacote de termos é separado da biblioteca.** Subir a biblioteca não atualiza
`ingest/packs/financas-ptbr.yaml`. A versão se confere com `tn pack list`, e `tn pack update`
atualiza pacote instalado e não editado; cópia editada se junta pelo `pack merge`, sempre a pedido.

**Motivo.** A biblioteca é mantida pelo autor deste projeto e corrige defeitos que afetam
diretamente a ingestão, como a regravação silenciosa da D-107 e a fala perdida em arquivo longo
medida na aula 1. Uma decisão por versão custava uma rodada de conversa a cada tag sem proteger
mais do que a verificação acima protege. O lock com `--locked` mantém a garantia da D-051: o mesmo
comando usa a mesma versão até alguém subir de propósito.

**Descartado.** Dependência sem tag, que instalaria o que estivesse publicado no dia e quebraria a
D-051 e a D-103. Verificação de diferença zero no vídeo de referência, porque há versões que mudam
o texto de propósito, como a v0.8.6 com o formato dos instantes. Script em volta do atalho para
tratar o código 4, porque o bun já repassa o código e a mensagem.

### D-110. Correções da D-109 e da RF-116, achadas na revisão da PR #11

**Decisão.** Corrige três pontos da D-109 e a redação da RF-116, e registra a remoção do manual da
PR #10. A D-109 continua valendo no resto.

**1. O que a trava compara em arquivo local.** A D-109 diz que mesma origem, para arquivo local,
é "mesmo nome de arquivo, mesmo sha256 e tamanho". Lido no código da v0.8.7
(`caption_guard.py:206-211`): quando o `legenda.txt` existente e o arquivo novo têm impressão
digital, decide o conteúdo (sha256 e tamanho), mais modelo e idioma, e o nome do arquivo não entra.
O nome só é comparado quando o `legenda.txt` existente não tem a linha "# Impressao digital", o
que acontece em texto gravado antes da v0.8.3. Consequência: uma cópia renomeada do mesmo vídeo,
gravando na mesma pasta por `--out`, é a mesma origem e sai com 0. Este cenário foi lido no
código e não executado. Sem `--out` nada muda no que a D-109 descreve: a pasta da run vem do nome
do arquivo, então o arquivo renomeado cai em outra pasta e a transcrição começa do zero.

**2. `--locked` nos comandos de subida.** Onde a D-109 escreve `uv run --project tools/ingest tn
update` e `tn upgrade`, o comando é `uv run --locked --project tools/ingest tn update` e
`tn upgrade`, como nos atalhos `ingest:update` e `ingest:upgrade`.

**3. Ordem da verificação a cada subida.** A comparação do vídeo de referência precisa do texto
gerado pela versão anterior, e depois do `upgrade` essa versão já foi trocada. A ordem é:
`ingest:update` para ler o CHANGELOG; baixar o vídeo de referência numa pasta temporária fora do
repositório, ainda na versão instalada; `ingest:upgrade`; baixar o vídeo de referência de novo
em outra pasta temporária; comparar os dois textos contra o CHANGELOG; suíte, typecheck e
validação; commit.

**4. RF-116.** A redação da 2.4.5 exige a procedência do primeiro bloco do alerta só "quando é
fato de documento da companhia". A RF-106 manda preencher a `fonte` da heurística também quando
ela se apoia em norma, e a RF-116 não cobria esse caso. A redação passa a: "o que foi identificado
(obrigatório; quando é fato de documento da companhia ou disposição de norma, com a procedência
completa, RF-304)". O `fonte` de nota e de evento continua obrigatório no schema, e esta redação
não autoriza afrouxá-lo. Requisitos vão a 2.4.6.

**5. Manual de comandos.** A PR #10, com o manual dos comandos da ingestão escrito para a v0.8.1,
entrou na main por engano em 22/11/2026, no commit `a8efba4`, e o arquivo
`docs/ingestao-comandos.md` é removido junto com esta decisão. O projeto não mantém manual que
traduz o `--help` de uma versão da biblioteca: a D-109 manda seguir a última tag, e um manual
assim envelhece a cada subida. A referência dos comandos é `tn --help` e o README da biblioteca.
O que é específico do projeto (atalhos, flags usadas e as regras da D-108 e da D-109) fica no
`AGENTS.md` e no `INGESTAO-video-transcricao.md`.

**Motivo.** A D-109 foi escrita a partir de descrições do comportamento da biblioteca, e uma
revisão independente da PR #11, feita na main, leu o código e achou as diferenças. O ponto 3 é
falha de procedimento: quem seguisse a D-109 ao pé da letra não teria o texto da versão anterior
para comparar.

**Descartado.** Editar a D-109, porque ela já está na main e o arquivo só recebe acréscimo.

### D-111. Número em texto de heurística só entra com fonte

**Decisão.** Nos campos `o_que_verificar` e `por_que_importa` da heurística de leitura,
percentual, número decimal e valor em reais só são aceitos quando a heurística tem `fonte`
preenchida. Sem `fonte`, o texto com esses números é reprovado citando RF-112. No campo
`onde_olhar`, percentual e valor em reais são reprovados sempre, e número decimal é aceito, porque
referência de seção de documento é o que o campo existe para carregar. Nota e evento não mudam:
descrevem fato da companhia, têm `fonte` obrigatória, e o número faz parte do fato.

**Motivo.** O RF-112 diz que nenhum item de conhecimento contém valor de premissa (RP-006). A
revisão da PR #11 mediu, na main, que uma heurística com "Use taxa de desconto de 12%" passava no
schema e no validador completo. A lacuna é anterior à PR #11 e não vazou, porque `conhecimento/`
ainda não tem heurística. O filtro de valor de premissa que já existe não serve aqui como está:
medido em 22/11/2026, ele barra "Nota 24.1 do ITR", "Basileia mínimo regulatório de 10,5%
(Resolução CMN 4.958)" e "multa de R$ 2,3 bilhões reportada no ITR", que são texto legítimo. A
regra separa pelo que a D-108 já separa: número com origem em documento da companhia ou em norma
é fato; número sem origem é valor solto, e é esse que chegaria à tela como orientação do app.

**O filtro é rede, não prova.** `fonte` preenchida não prova que o número veio dela, e o filtro
não pega número inteiro nem número por extenso, como "5 anos" ou "doze por cento". A prova
continua sendo a revisão do curador (RF-121), como na D-061.

**Descartado.** Aplicar o filtro existente aos três campos: barra texto legítimo. Estender a
regra a nota e evento: reprovaria fato da companhia com número. Filtro por vocabulário, como
"use" ou "adote" seguido de nome de premissa: não pega paráfrase e exige manter lista.

**Requisitos.** Versão 2.4.6: a RF-106 passa a registrar esta regra.

## Sessão de 23/11/2026

### D-112. Recomeço do conhecimento a partir de material de autor, e os quatro conflitos que ele abria

**Decisão.** O conhecimento é refeito do zero a partir de material de autores escolhidos pelo
curador, sem esperar o app ficar pronto. O agente estuda cada material, classifica a forma de
saída de cada item e propõe a redação a partir da fala do autor. O curador aprova, edita ou recusa
item por item, e o texto aprovado entra por commit, nunca direto (RF-121, RP-008). Os quatro
conflitos que o handoff de 22/11/2026 registrou se resolvem assim.

**Conflito 1, inventário contra seleção.** O inventário completo, em ordem, nos termos do autor e
com instante, vale dentro do trecho que o curador indicar como de interesse, ou da transcrição
inteira quando ele não indicar. Fora desse trecho, uma lista curta do que havia ali. O agente
classifica cada item pela forma de saída e não seleciona o que entra.

**Conflito 2, RNF-013 contra o agente propor redação.** O agente propõe a redação de cada item a
partir da fala do autor, como exceção declarada da RNF-013, com cinco condições:

1. a proposta traz, ao lado do texto, o trecho da fala de origem com a aula e o instante, para o
   curador ouvir;
2. o texto proposto de heurística, de `onde_encontrar` e de `ajuda` não leva número de premissa
   nem forma imperativa;
3. o agente não propõe item sem fala de origem, nem completa com o que sabe do assunto;
4. só entra o que o curador aprovar ou editar, item por item, e o que ele recusar não entra;
5. aula e instante ficam na proposta e não entram na base (D-108).

Formato da proposta, um bloco por item: item; forma de saída; texto proposto; fala de origem, com
aula e instante; o que ficou de fora da fala e por quê. A proposta não é conhecimento, não entra em
`conhecimento/` e nada a carrega.

**Conflito 3, D-070 contra não esperar o app.** A Etapa do Conhecimento passa a ter duas metades.
Estudo e autoria começam agora, em YAML de `conhecimento/`, validados pelo CLI que já existe. O
exercício do conhecimento no app continua depois da Fase 7, e a validação metodológica continua na
Fase 8. A linha da Etapa na seção 8 dos requisitos ganha essa divisão, sem número de fase, como a
D-070 manda. Heurística entra pelo filtro de número da D-111, que já está no schema. Faixa de
referência só entra depois que o schema cobrir a RF-113 da 2.4.7.

**Conflito 4, destino do material de autor.** Material que vem de transcrição roteia pela natureza
de cada item (D-094), e não pelo tipo de fonte, que a D-108 já tirou desse material:

- mecanismo vira heurística de leitura sem número;
- instrução de localização vira `onde_encontrar` de input, só depois de o curador conferir no
  documento da companhia;
- explicação de campo vira `ajuda` de premissa, sem número, pelo filtro de texto que já existe;
- coerência aritmética vira validador, que nasce ao escrever a engine (D-095), e o material só
  aponta a pergunta;
- valor de premissa que não depende do método do autor vira observação para faixa de referência
  setorial (RF-113, RF-114, RF-115), pelo critério da D-115;
- valor de premissa calibrado dentro do método do autor, preço teto e recomendação não entram.
  Premissa calibrada vai, no máximo, para o caderno de estudo em `docs/pesquisa/` (D-115).

**Observação para faixa.** A faixa aparece ao lado do campo com mínimo, máximo, número de fontes,
base, termos nominais ou reais quando a premissa é taxa ou crescimento, confiança e data. O campo
continua vazio. O mecanismo que explica o que empurra o valor para cada ponta entra como heurística
sem número, ao lado, descrevendo o efeito no cálculo. O app não escolhe a ponta para a empresa:
nenhuma heurística liga característica de empresa a uma ponta, e nenhum elemento marca ponto dentro
da faixa. Continua proibido: número em texto de heurística, forma imperativa, faixa por ativo e
valor pré-preenchido. A observação conta uma vez por fonte independente, e a atribuição que a fonte
faz a terceiro não é fonte. Com menos de duas fontes, a faixa não entra em `conhecimento/`, e a
observação espera no caderno de estudo (D-115).

**Horizonte.** O horizonte de bancos continua escolha do usuário, obrigatória e sem default
(RF-419). Ao lado do campo fica a faixa dos horizontes observados nos autores estudados, pelo
critério acima, com o número de fontes à vista e nenhum pré-selecionado. Na aula 3 do Projeto
Yield, 3 e 5 anos são observação do autor. Os 10 anos são atribuição que ele faz a Buffett: não
contam como fonte, não entram na faixa e vão para o caderno de estudo como atribuição a conferir.
Com uma fonte hoje, a faixa de horizonte ainda não entra.

**Motivo.** O handoff de 22/11/2026 registrou o recomeço como direção do curador, sem decisão
gravada e com quatro conflitos contra decisões e instruções em vigor. Enquanto eles ficarem
abertos, cada sessão resolve do seu jeito, e o mesmo debate volta. A exceção da RNF-013 se sustenta
porque o risco que ela cobre é texto de agente entrando como conhecimento sem origem e sem autor. A
fala ao lado de cada proposta dá a origem, e a aprovação item por item, com commit, dá o autor. A
proposta sem fala de origem continua proibida, porque é exatamente o agente escrevendo do que sabe.

**Descartado.** Só classificar, sem propor redação (rascunho de 22/11/2026): deixa o curador
escrevendo cada item do zero e não protege mais, porque a fala ao lado já fecha o risco que a
RNF-013 cobre. Inventário completo de tudo, sempre: gasta a leitura do curador com trecho que ele
já disse não interessar. Manter a D-070 e acumular o estudo só em `docs/pesquisa/`: adia a autoria
sem ganho, porque o CLI já valida o YAML. Roteamento por tipo de fonte, com proibição total de
entrada em playbook vinda de autor: barraria `onde_encontrar`, `ajuda` e faixa, e a faixa de
referência é, desde a v2.2, observação de analista (seção 1.2 dos requisitos).

**O que muda em decisões anteriores.** D-069 e RNF-013: ganham a exceção do conflito 2; o teste de
decisão continua, e o agente continua sem escrever conteúdo analítico próprio. D-070: passa a ter
as duas metades acima. D-096: deixa de rotear material de transcrição por tipo de fonte, o que a
D-108 já tinha começado, e a proibição de material de analista propor entrada em playbook passa a
ter três exceções: `onde_encontrar` conferido no documento da companhia, `ajuda` de premissa e
`faixa_referencia`. Regra dura, modelo habilitado, múltiplo bloqueado, detecção e input continuam
fora. D-097 e D-108: não mudam; a origem fica na proposta e no caderno. CLAUDE.md, seção 5.2: ganha
a mesma exceção, com as mesmas cinco condições.

**Requisitos.** Versão 2.4.7: RNF-013, linha da Etapa do Conhecimento na seção 8, RF-113 e RF-419.

### D-113. O app ensina o raciocínio do autor, e não reproduz o método nem o preço teto de terceiro

**Decisão.** Quando um material de autor ensina um método de valuation, o app absorve o
raciocínio: onde achar o dado, como anualizar, de onde sai o crescimento, horizonte curto mais
perpetuidade, e quais escolhas mandam no resultado. Absorve dentro das engines que já existem ou
estão previstas. O app não reproduz o método do autor, não o oferece como modo, variante ou engine,
e não exibe nem compara o preço teto calculado por ele. A D-097 fica como está.

Ficam fora junto:

- **A premissa implícita na cotação.** O app não calcula nem exibe o valor de premissa (por
  exemplo, o ROE sustentável) que iguala o resultado à cotação. Esse número chega ao usuário já
  associado a um ticker sem que ele o tenha digitado, que é o RP-006, e é o ponto preferencial que
  o RF-414 proíbe marcar. A grade de sensibilidade sobre a mesma premissa continua permitida
  (RF-413, RF-414).
- **Número de terceiro como teste ou fixture.** Resultado calculado por autor não vira valor
  esperado em teste nem fixture enquanto nenhuma engine do app implementar o mesmo método. Sem
  isso, ele não é caso de referência no sentido da seção 8, porque não testa engine nenhuma. E
  guardaria preço-alvo de terceiro por ticker no repositório distribuído, que é a segunda razão da
  D-098.

**Motivo.** A aula 3 do Projeto Yield, conferida no centavo contra a tela da ferramenta do autor,
desconta o lucro inteiro como fluxo, enquanto o crescimento sai da parte retida desse mesmo lucro.
Isso conta duas vezes o lucro retido. E a aula traz a perpetuidade a valor presente a 10% fixos,
independentemente da taxa de desconto. São duas inflações. Corrigidas, os mesmos números caem
22,8% na BR Partners e no Itaú, e 50,1% no BB a 14%. Em bancos, o método nem roda, porque o R-102
bloqueia descontar o lucro sem a retenção exigida. Reproduzi-lo exigiria afrouxar regra dura
(seção 5.6 do CLAUDE.md) e faria o app imprimir o preço teto do terceiro por outro caminho (D-098).
Fica registrada uma hipótese, que não é fato: a base, nominal ou real, do crescimento de 3% que o
autor usa na perpetuidade não foi declarada por ele nem conferida. Se for real, a conta dele
mistura crescimento real com taxas nominais, o que é uma terceira inconsistência, de sinal
contrário às duas medidas, e os percentuais acima não a corrigem.

**Descartado.** Um modo da `ddm` que reproduz o método: exigiria revisar o R-102 ou o R-001, e a
D-097. Uma engine nova de lucro descontado: mesmo alcance, mais uma engine para manter, sem setor
onde rodar. Usar os números da tela como caso de referência fora do app: não testa engine nenhuma,
e a prova de que o método foi entendido já existe na sessão de 22/11/2026, com exit 0.

**O que muda em decisões anteriores.** Nenhuma é revogada. Esta decisão aplica a D-097 e a D-098 ao
caso de método de autor. Fica como questão aberta, e não como decisão, o teste de propriedade em
que `ddm` e `excess_return` dão o mesmo valor com premissas coerentes, para quando as duas
existirem.

### D-114. Modelo de retenção em bancos: payout derivado, ROE, RWA e Basileia por ano, base única, validadores de coerência e ações por unit

**Decisão.** As engines de bancos (`ddm` e `excess_return`) passam a trabalhar com o modelo de
retenção abaixo.

**1. Payout derivado, sem campo livre.** A cada ano do horizonte:

- lucro = ROE do ano × PL do início do ano;
- capital exigido = Basileia alvo do ano × RWA do fim do ano;
- retenção = capital exigido − PL do início do ano;
- dividendo = lucro − retenção;
- o payout é a consequência, dividendo / lucro, e sai na decomposição.

Na perpetuidade, o lucro do primeiro ano depois do horizonte é o ROE da perpetuidade × PL do fim
do horizonte. A retenção é o crescimento da perpetuidade × esse PL, e o dividendo cresce à taxa da
perpetuidade. Com a Basileia no alvo, o payout que sai é 1 − crescimento / ROE, conferido em
22/11/2026 em caso sintético com exit 0.

**2. ROE por ano, a forma mais geral na entrada (D-105, D-116).** A engine recebe um ROE para cada
ano do horizonte mais um ROE para a perpetuidade. ROE único, duas fases e convergência são formas
de preencher essa lista. Os atalhos de preenchimento ficam para a tela, na Fase 7, e nenhum vem
pré-selecionado. O ROE de partida da convergência é digitado pelo usuário, com o ROE histórico só
exibido ao lado (RF-404). Nada do histórico entra no campo nem no caminho.

Convenção do ano zero da convergência: o ROE de partida é o ano zero e não é aplicado a ano nenhum.
Com partida P, ROE sustentável S e prazo N, o ROE do ano t, de 1 a N, é P + (S − P) × t / N. O
primeiro ano projetado já anda um passo, e o ano N chega em S. No exemplo de 22/11/2026, com P de
8%, S de 16% e N de 5, os anos ficam em 9,6%, 11,2%, 12,8%, 14,4% e 16%.

**3. Crescimento dos RWA e Basileia alvo por ano.** `crescimento_rwa` e `basileia_alvo` viram
listas, um valor por ano do horizonte, pelo critério da D-116. O atalho "um valor para todos os
anos" fica na tela. Com a Basileia por ano, a forma como um banco fora do alvo chega a ele, de uma
vez no ano 1 ou aos poucos, é escolha do usuário na entrada, e não convenção da engine.

**4. Base única por cálculo.** O usuário escolhe uma vez, no começo, se o cálculo é em termos
nominais ou reais, sem default. Todas as premissas de taxa e de crescimento seguem essa escolha, e
nenhuma premissa declara base própria. Os fatos exibidos ao lado dos campos aparecem rotulados com
a base de cada um, e o app não os converte, porque converter exige uma inflação, que é premissa. A
escolha não é flag de inclusão de efeito (RF-421): é a unidade do cálculo, com dois valores e sem
default. O alcance é o das engines de bancos; estender a base única às outras engines fica como
questão aberta.

**5. Validadores de coerência.**

- R-104, novo, nas duas engines: o crescimento da perpetuidade tem que ser menor que o custo de
  capital próprio. Se não for, bloqueia, porque a fórmula da perpetuidade não fecha.
- R-103 passa a valer para as duas engines, e não só para a `excess_return`. Com a base única, ele
  vale por construção e fica como guarda contra defeito da engine.
- O R-102 continua, também como guarda: com o dividendo derivado, ele vale por construção.
- Lista de ROE, de crescimento dos RWA ou de Basileia alvo com tamanho diferente do horizonte é
  erro de estrutura de entrada, recusado pela engine. Não é regra dura.

**6. Ações ex-tesouraria e composição da unit.** Input novo, sem o qual não existe valor por ação.
Subcampos: quantidade total, quantidade em tesouraria e composição da unit (quantas ações de cada
classe). O `onde_encontrar` é escrito pelo curador, depois de conferir em documento da companhia.

**O que muda na seção 9, playbook `bancos-b3`:**

- `inputs_obrigatorios`: entra `acoes_ex_tesouraria`, com os subcampos acima.
- `premissas_do_usuario`: entram `base_nominal_ou_real` (obrigatória, sem default, nominal ou
  real), `roe_projetado_por_ano` (lista, um valor por ano de `horizonte_anos`, obrigatória, sem
  default) e `crescimento_perpetuidade` (obrigatória, sem default); `roe_sustentavel_projetado`
  continua e passa a ser o ROE da perpetuidade; `crescimento_rwa` e `basileia_alvo` viram lista por
  ano; `custo_capital_proprio_ke` e `horizonte_anos` continuam iguais.
- `regras_duras`: entra o R-104, e o R-103 muda de alcance e de mensagem.
- Na seção 5.5, a tabela de validadores ganha o R-104.
- O RF-115 passa a gerar a indicação de fora da faixa só quando a faixa está nos mesmos termos,
  nominais ou reais, do cálculo.
- O schema de premissa em `packages/conhecimento` passa a aceitar premissa em forma de lista por
  ano e premissa de escolha entre valores nomeados. É vocabulário novo, e a lista fechada de chaves
  do RF-112 continua valendo.

**Quando entra.** A decisão é gravada agora. A mudança de playbook, de requisitos e de schema entra
junto com a sonda da `ddm`, como na D-086, tudo no mesmo commit, por causa do teste de equivalência
da D-065. `bancos-b3` vai de 0.4.0 para 0.5.0. O documento de requisitos vai para o patch seguinte
ao que estiver em vigor nesse momento, com o nome do arquivo mantido em v2.4 pela regra da D-078,
porque é mudança de input, de premissa e de regra dura dentro do escopo, como na D-084. Se o
curador entender que validador novo é alteração de escopo, a versão é 2.5.0 e o arquivo muda de
nome.

**Motivo.** O método da aula 3 calcula o crescimento por (1 − payout) × ROE com um payout escolhido
à mão, e é aí que o leigo erra de forma incoerente. Em banco, quem determina quanto fica retido é o
capital exigido para os RWA crescerem, e o playbook já tem `crescimento_rwa` e `basileia_alvo` como
premissas. Derivar o payout desses dois tira do usuário a premissa que ele mais erra e faz o R-102
valer por construção. A lista de ROE por ano resolve o caso de banco com resultado fraco hoje. No
exemplo sintético, um ROE único obriga a escolher entre 39,22 e 120,26, e separar o ROE da
perpetuidade explica a maior parte dessa distância. A base única faz a mistura de nominal com real
ser impossível na entrada, em vez de ser pega depois pelo R-103.

**Descartado.** Payout como campo livre: é a premissa incoerente que esta decisão tira. ROE único:
o dilema "ruim para sempre ou bom desde já". Convergência com o ROE histórico como partida
automática: o caminho nasceria de histórico do próprio ticker, o gatilho do RP-003. Uma engine
auxiliar para a derivação: a derivação vive dentro da engine e sai desagregada (RF-504). Base
declarada por premissa (rascunho de 22/11/2026): multiplica a escolha e deixa a mistura possível.
`crescimento_rwa` e `basileia_alvo` escalares: se depois precisarem variar, a estrutura de entrada
da engine muda, e a Basileia escalar obrigaria a engine a fixar como o banco fora do alvo chega a
ele.

**O que muda em decisões anteriores.** D-105: a ordem não muda; a `ddm` vem primeiro, já escrita com
este modelo, e a `excess_return` é a mesma conta reescrita. RF-419: o horizonte continua premissa do
usuário, sem default. R-103: muda de alcance, de uma engine para duas.

### D-115. Premissa calibrada no método do autor não entra no app, o que fica ao lado do campo da taxa, e o caderno de estudo em docs/pesquisa/

**Decisão.** Uma premissa que um autor usou entra no app como observação de faixa (D-112) só
quando não depende do método dele. Não depende quando o valor tem o mesmo significado numa engine
coerente, porque o autor o justifica por algo de fora do próprio cálculo: uma grandeza observável,
como o crescimento do PIB, ou o limite do que dá para prever, no horizonte. É calibrada no método
quando o significado do valor depende do que o método faz: a taxa que desconta o lucro inteiro, com
o crescimento tirado da parte retida e a perpetuidade trazida a 10% fixos, acompanha essas escolhas
e não se transporta. Premissa calibrada não entra como número: nem como observação datada, nem como
faixa, nem como preset distribuído. Entra o mecanismo, como heurística sem número. Na aula 3, a
taxa de desconto é calibrada e fica fora; horizonte e crescimento da perpetuidade não dependem do
método e podem virar observação, pelo critério de fontes da RF-113.

**Teste de decisão.** Levando este número para a engine do app, com o fluxo e a perpetuidade
coerentes, ele quer dizer o mesmo que dizia na conta do autor? Se sim, pode ser observação. Se não,
ou se não dá para saber, vai para o caderno.

**O que fica ao lado do campo de taxa de desconto** (`custo_capital_proprio_ke` em bancos,
`taxa_desconto` nos outros setores):

1. o juro do dia como fato, com data, fonte e termos (nominal ou real), pelo instrumento que a
   RF-407 define, enquanto a questão aberta sobre a Selic não for decidida;
2. os fatos da companhia que respondem à pergunta que o autor faz sobre segurança (em banco, por
   exemplo, retorno histórico e inadimplência), com procedência (RF-304), em lista fixa por setor,
   definida no playbook pelo curador, igual para toda companhia do setor e sempre na mesma ordem.
   Fato não localizado aparece como não localizado;
3. o mecanismo, sem número, como heurística ligada ao campo: o juro do país como custo de
   oportunidade mínimo; risco maior pede taxa maior; a taxa acompanha os juros do país. O texto é
   do curador, pelo fluxo da D-112, e não cita os fatos do item 2;
4. quando houver observações de autores com método coerente, a faixa do que eles cobraram acima do
   juro, com o número de fontes, pela RF-113.

O app nunca calcula nem exibe a taxa para a empresa, e não combina os fatos com o juro em número
nenhum (spread, prêmio implícito, média). Esse passo é do usuário, direto ou pela composição por
CAPM (RF-405 a RF-411). O usuário continua podendo digitar a taxa que quiser e salvá-la como preset
dele (RF-403).

**Caderno de estudo.** As premissas calibradas vão para um caderno de estudo em `docs/pesquisa/`,
versionado desde o primeiro dia (D-080), que nada no app carrega. Cada linha tem: empresa, taxa,
data, Selic da data, método usado, motivo dado pelo autor, aula e instante. Em seções próprias, o
caderno guarda também as observações que não dependem do método e esperam a segunda fonte da
RF-113, e as atribuições que um autor faz a terceiro, a conferir em texto do próprio terceiro, como
os 10 anos de horizonte que a aula 3 atribui a Buffett. Observação que chega a duas fontes vira
faixa pelo fluxo da D-112, a partir da fala de origem, e não por cópia do caderno.

Cinco regras para o caderno:

1. Não registra preço teto nem resultado de terceiro.
2. A Selic da data vem da série do Banco Central, com a fonte, e não da fala do autor.
3. Empresa, taxa, data e motivo são registro do que o autor disse.
4. A linha "método usado" é análise e é confirmada pelo curador.
5. O caderno mantém aula e instante. A D-108 tira a origem do conhecimento carregado pelo app. No
   caderno, a origem só serve para ouvir de novo e não toca cálculo nenhum.

Texto da ressalva de topo do caderno:

> Ressalva de leitura. Este caderno registra, para estudo, premissas que autores usaram em aulas e
> vídeos e que dependem do método de cada um, como a taxa de desconto, com a data, a Selic da data
> tirada da série do Banco Central, o método que o autor usou e o motivo que ele deu. Registra
> também, em seções próprias, observações que não dependem do método e esperam uma segunda fonte
> para virar faixa de referência (RF-113), e atribuições que autores fazem a terceiros, ainda não
> conferidas. Nada do que está aqui é carregado pelo app: o caderno não alimenta campo de premissa,
> faixa de referência, heurística nem teste. Observação que chega a duas fontes vira faixa pelo
> fluxo de proposta e aprovação (D-112), a partir da fala de origem, e não por cópia deste arquivo.
> Cada taxa foi escolhida dentro do método do autor. Quando esse método é diferente das engines do
> app, o mesmo número leva a outro resultado e não se transporta. Exemplo registrado: na aula 3 do
> Projeto Yield, o fluxo descontado é o lucro inteiro e a perpetuidade é trazida a valor presente a
> 10% fixos, e por isso a taxa de 20% usada para o Banco do Brasil não tem o mesmo efeito numa
> engine coerente. Este caderno não guarda preço teto nem resultado de terceiro (D-098). Não é fonte
> de verdade: a fonte é o documento de requisitos.

**Motivo.** A taxa ensina como olhar, e é isso que o curador quer preservar. Mas o número foi
calibrado num método com duas inflações e não se transporta. O mesmo 20% leva a 18,66 no modelo do
autor e a 7,96 ou 8,11 numa engine coerente. Guardar o prêmio sobre a Selic em vez da taxa tem o
mesmo defeito, porque o prêmio foi calibrado no mesmo método. Exibir a taxa ao lado do campo, mesmo
datada e com o método declarado, é valor de premissa associado a um ticker (RP-006), e o rótulo de
método não impede que o usuário leve o número para a engine coerente. O defeito de transporte é da
premissa calibrada, e não da origem em autor; por isso horizonte e crescimento da perpetuidade, que
não dependem do método, podem virar observação. O caderno guarda o resto num lugar que nenhuma
proteção precisa vigiar, porque nada o lê.

**Descartado.** Proibir toda faixa vinda de autor (rascunho de 22/11/2026): barra observação que
não depende do método sem proteger nada a mais. Observação datada com método declarado ao lado do
campo: requisito novo contra a RF-112 e a RF-113, com risco de RP-006 e benefício baixo. Série de
prêmios sobre a Selic: mesmo defeito de transporte; só sobrevive para material com método coerente,
que é o item 4 acima. Preset de terceiro distribuído pelo app: a premissa de um ticker vinda de
terceiro, sem lugar fora de `conhecimento/`, e com o rótulo "externo" sem autor por causa da D-108.

**O que muda em decisões anteriores.** D-080: passa a cobrir também o caderno. D-108: não muda para
o conhecimento; esta decisão registra que a origem pode ficar no caderno, que não é conhecimento.
D-097: a saída "preset de premissas" não se aplica a premissa calibrada no método do autor. Ideias
1 e 2 da seção 3 do handoff de 22/11/2026: ficam superadas para material de método incoerente; a
ideia 3 (o motivo entra como mecanismo, sem número) é esta decisão. AGENTS.md: o caderno entra na
lista de documentos, com a nota de que não tem cabeçalho dispensável e nenhum filtro roda sobre
ele.

### D-116. Premissa de projeção entra por ano do horizonte, em toda engine

**Decisão.** Toda premissa de projeção entra por período, um valor por ano do horizonte, e não como
valor único. É a generalização do critério da D-105. Premissa de projeção é a que descreve um ano
do caminho explícito: ROE, crescimento dos RWA, Basileia alvo, inflação por índice, e as que as
engines seguintes declararem. Ficam escalares as que não descrevem um ano: horizonte, termos
nominais ou reais, custo de capital próprio (a composição da RF-406 produz um número só, com Rf de
prazo compatível), crescimento e ROE da perpetuidade. Valor único, duas fases e convergência são
formas de preencher a lista, oferecidas como atalho na tela, aplicadas por ação explícita e nenhuma
pré-selecionada.

**Tela, na Fase 7.** Os anos passados aparecem como fato, com procedência, e os anos futuros como
campos vazios. Editar um ano recalcula as linhas derivadas dos anos seguintes (PL, lucro, capital
exigido, retenção, dividendo e payout), que são resultado da engine (RF-504), e nunca muda o valor
de outro campo de premissa. O snapshot registra o atalho usado, quando houver.

**Alcance.** Engines novas, a partir da `ddm`, já nascem assim. Na `fcff_por_concessao`,
`inflacao_projetada_por_indice` passa a ser por índice e por ano quando a engine for tocada de
novo: aceita e não implementada nela, como a D-086. Commodities decide a forma quando a
`fcff_normalizado` for escrita, depois da B1.

**Motivo.** Mudar a estrutura de entrada de uma engine custa mais que mudar um valor. A lista por
ano contém o valor único como caso particular e cobre o que ele não cobre: empresa em recuperação,
ano de investimento pesado, crescimento que muda no caminho. Na Basileia alvo, ela resolve pelo
desenho a pergunta de como o banco fora do alvo chega a ele, que é o caso que a D-105 manda
resolver pela forma mais geral.

**Descartado.** Valor único com atalho de duas fases dentro da engine: fixa na engine uma forma que
é escolha do usuário. Tudo por ano, inclusive custo de capital e perpetuidade: a perpetuidade é um
valor por definição, e o custo de capital por ano exigiria Rf por ano, sem pedido nem caso que o
justifique.

**O que muda em decisões anteriores.** D-105: o critério da forma mais geral passa de teste a regra
para premissa de projeção. D-114: ROE, crescimento dos RWA e Basileia alvo são os primeiros casos.
D-084: a inflação por índice ganha a dimensão de ano, aceita e não implementada.

**Requisitos.** O texto entra junto com a D-114, na sonda da `ddm`.

## Sessão de 24/11/2026

### D-117. O agente aponta candidatos em relatório separado, depois do inventário, e varre o resto do material por dicas justificáveis

**Decisão.** Revisa o conflito 1 da D-112 em dois pontos.

1. **Inventário.** Continua completo dentro do trecho que o curador indicar, em ordem, nos termos do
   autor e com instante (D-112). Fora do trecho, em vez da lista curta, o agente lista só os itens
   justificáveis, com instante. Entra: mecanismo; definição ou cálculo explicado; onde achar um
   dado; regra de bolso com o porquê dito. Não entra: propaganda, venda e recado; opinião sobre
   empresa específica; número solto, sem explicação; preço, cotação e recomendação. Sem trecho
   indicado, o material inteiro é o trecho e não há varredura.

2. **Candidatos.** Depois do inventário e da classificação pela forma de saída, o agente aponta os
   candidatos, os itens que ele acha que deveriam virar conhecimento, num relatório separado do
   inventário. Cada candidato traz a forma de saída, o motivo, a fala de origem e o instante.
   Candidato é sugestão: o inventário continua completo, o curador pode escolher item que não foi
   apontado, e quem decide é ele. A proposta de redação vem só depois de o curador aprovar os
   candidatos, com as cinco condições da D-112.

3. **Onde fica.** O relatório fica em `ingest/runs/<run>/relatorio-candidatos.md`, junto da
   transcrição, fora do versionamento (RF-119, D-042), porque traz fala literal e o repositório é
   público. A proposta de redação pode ir no mesmo arquivo. O formato fica aberto: o primeiro uso,
   na aula 3, serve de teste, e ajuste de formato não pede decisão nova.

**Motivo.** O curador quer que o agente diga o que acha que vale, para não avaliar cada item do
zero. O que levou à recusa de 20/11/2026 foi a seleção no lugar do inventário. Com o inventário
completo antes e os candidatos num relatório à parte, o curador continua vendo tudo. A varredura
fora do trecho existe porque material com ênfase num tema ensina mecanismos úteis em outros pontos,
e a lista curta os perderia.

**Descartado.** Candidatos no lugar do inventário: é a seleção enviesada recusada em 20/11/2026.
Relatório em `docs/`: versiona fala literal de terceiro em repositório público; sem a fala, o
curador teria que abrir a transcrição a cada item. Manter a lista curta fora do trecho: perde dica
justificável espalhada no material.

**O que muda em decisões anteriores.** D-112, conflito 1: "o agente não seleciona o que entra" passa
a "o agente aponta candidatos e não decide o que entra"; a lista curta fora do trecho dá lugar à
varredura do item 1. As cinco condições da D-112 e a RNF-013 não mudam: apontar candidato é
classificação, não redação. `CLAUDE.md`, seção 5.2: a exceção 2 passa a citar o relatório de
candidatos como passo anterior à proposta. Instruções do projeto: itens (a) e (c).

## Sessão de 25/11/2026

### D-118. O projeto tem três modos de uso, e o primeiro é o repositório clonado operado pelo agente do usuário

**Decisão.**

1. **Modos.** Repositório clonado: quem clona recebe engines, playbooks e conhecimento, e opera
   com o agente que já usa (Claude Code, Codex, Copilot ou equivalente), seguindo o guia do agente
   operador. É o primeiro modo a existir. App com servidor MCP (Fase 6, seção 5.10): o mesmo uso,
   sem clonar o repositório. Site: futuro e fora da v1 (seção 2.2); quando entrar, vira decisão
   própria, junto com a D-099.

2. **Papéis, iguais nos três modos.** A engine calcula. O agente lê o playbook e o conhecimento,
   lista o que falta, pede documentos ao usuário, extrai fato com procedência, pesquisa fato
   externo com fonte e data, explica mecanismo e chama o cálculo. O usuário escolhe toda premissa.
   As restrições RP-001 a RP-008 valem inteiras no modo repositório.

3. **Guia do agente operador.** Arquivo próprio, separado do `CLAUDE.md` e do `AGENTS.md`, que são
   do agente que desenvolve. Diz o fluxo, o que o agente pode e o que não pode fazer. No topo do
   `CLAUDE.md` e do `AGENTS.md` entra um aviso de porta de entrada: se a tarefa é calcular um
   valuation, e não desenvolver o projeto, o guia é o outro arquivo.

4. **Onde o agente operador escreve.** Só numa pasta de análise fora do versionamento. Não edita
   `packages/`, `conhecimento/`, `docs/`, `DECISOES.md` nem outro arquivo rastreado.

5. **Cálculo só pelo comando.** O agente chama um comando do projeto, que passa pelos validadores
   e roda a engine. Não calcula de cabeça, não escreve script próprio e não importa a engine
   direto.

6. **Denúncia de modificação.** O comando confere se há arquivo de `packages/` ou de
   `conhecimento/` alterado em relação ao commit. Se houver, o resultado sai marcado como
   calculado com código ou conhecimento modificado, com o hash do commit. O guia pede; a marcação
   denuncia.

**Quando entra.** A decisão é gravada agora. O guia, a porta de entrada, a pasta de análise, o
comando e a marcação entram junto com a sonda da ddm, porque antes dela não há engine de bancos
para calcular.

**Motivo.** O curador quer que o projeto seja usado para calcular antes do MCP e da tela, por quem
clonar o repositório. Sem guia, um agente que abre o repositório pela primeira vez só encontra a
constituição do agente que desenvolve, e pode mexer em engine, playbook ou conhecimento achando
que ajuda. O modo repositório não tem a trava estrutural do MCP (RF-1001): o guia é declaratório,
e a marcação de modificação devolve parte da proteção à estrutura, porque o resultado não consegue
esconder que o código mudou.

**Descartado.** Esperar a Fase 6 para usar: adia o uso sem ganho de proteção para quem já tem o
código. Só o guia, sem marcação: proteção só declaratória. Bloquear o cálculo quando houver
modificação: impediria o desenvolvimento e quem quer adaptar a própria cópia; marcar basta, porque
a cópia modificada é ferramenta de quem modificou, e não o produto.

**O que muda em decisões anteriores e nos requisitos.** Requisitos: seção 1.5, que passa a ter os
três modos; seção 3, linha do agente externo; RF-1001, que passa a dizer o canal de escrita do
modo repositório; RNF-007, que ganha o guia do agente operador. Nenhuma restrição permanente muda.
A D-003 não muda: o app continua sem LLM embutido. Nenhuma decisão anterior é revogada; esta
acrescenta o modo repositório ao que a seção 1.5 previa.

## Sessão de 26/11/2026

### D-119. O arquivo de requisitos tem nome fixo, sem versão

**Decisão.** O documento de requisitos passa a se chamar `docs/REQUISITOS-valuation-simulator.md`,
sem versão no nome. A versão fica só no cabeçalho. A regra da D-078 que liga o nome do arquivo à
linha minor deixa de valer, e a D-101 passa a exigir só a versão no relatório, porque o caminho não
muda mais. Patch e minor continuam se distinguindo pelo critério da D-078 (correção dentro do
escopo é patch, alteração de escopo é minor), só que nenhuma das duas renomeia o arquivo.

**Motivo.** Cada minor custava renomear o arquivo, trocar os ponteiros no repositório, trocar o
arquivo no conhecimento do projeto e editar as instruções do projeto. Na 2.5.0 foram oito
ponteiros. Com o nome fixo, subir uma versão é só atualizar o arquivo.

**Descartado.** Manter a versão no nome: o custo acima a cada minor. Nome fixo sem compensação:
uma cópia desatualizada fica com o mesmo nome da atual; a compensação é conferir a versão do
cabeçalho contra a do `AGENTS.md`.

**O que muda.** D-078: a parte do nome do arquivo. D-101: o relatório diz a versão, e o caminho só
quando mudar. O teste de equivalência (D-065) passa a localizar o arquivo pelo nome fixo. Os
ponteiros de `v2.5.md` passam ao nome fixo. A versão do documento continua 2.5.0, porque a mudança
é de nome e não de conteúdo.

### D-120. Mecanismo de cálculo vira tipo próprio de conhecimento, separado da heurística de leitura

**Decisão.** A base ganha o tipo mecanismo de cálculo: texto que explica o efeito de uma premissa,
ou de uma parte do modelo, no resultado, sem número e sem forma imperativa. Campos:

- `id`;
- `playbooks`, lista com pelo menos um id de playbook, e cada um tem que existir;
- `modelo`, opcional, que precisa estar em `modelos_habilitados` de todos os playbooks da lista;
- `campo_relacionado`, opcional, que precisa ser premissa do usuário em todos os playbooks da
  lista;
- `texto`.

Vários mecanismos podem apontar o mesmo campo, e um mecanismo pode não apontar campo nenhum, quando
explica parte do modelo. Todos os campos de texto passam pelo filtro de linguagem valorativa
(D-061, D-062) e pelo de valor de premissa (percentual, número decimal e valor em reais), sem
exceção por `fonte`, porque o mecanismo não tem `fonte`.

**O que ele não é.** Não é heurística de leitura: não aponta documento, não tem severidade nem
confiança, não gera alerta e não entra no formato de quatro blocos (RF-106, RF-116). Não é `ajuda`:
a ajuda é um texto por campo e diz o que o campo é; o mecanismo diz o que o valor faz na conta, e
pode haver vários. Nenhum mecanismo liga característica de empresa a uma ponta de faixa, nem marca
ponto dentro dela (D-112).

**Onde mora.** Em `conhecimento/mecanismos/<id>.yaml`, um arquivo por item, validado pelo CLI. Fica
fora do playbook e, por isso, fora da seção 9 dos requisitos e do teste de equivalência (D-065).

**Motivo.** Na Q-01 do relatório de candidatos da aula 3, 14 textos de mecanismo não cabem em
nenhum tipo existente. A heurística exige `aplica_em`, `onde_olhar` e `o_que_verificar`, e mecanismo
não aponta documento: preencher esses campos para caber seria escrever conteúdo que ninguém pediu
(RNF-013). A `ajuda` é um texto só por campo, e parte dos textos não tem campo. A lista de
playbooks, em vez de um só, porque o mesmo mecanismo pode valer para mais de um setor, e uma cópia
por playbook divergiria com o tempo.

**Descartado.** Heurística com `aplica_em` e `onde_olhar` opcionais: enfraquece a heurística
inteira para acomodar outra coisa. Mecanismo dentro da `ajuda`: perde os textos sem campo e junta
vários num só. Mecanismo embutido no playbook: cada texto novo passaria pela seção 9, byte a byte,
com versão nova do playbook e do documento de requisitos a cada leva, e o documento viraria depósito
de conteúdo analítico. Um playbook só por mecanismo: obriga a copiar o texto para cada setor.

**O filtro é rede, não prova.** Não pega inteiro sem unidade, número por extenso nem forma
imperativa. A prova continua sendo a revisão do curador (RF-121), como na D-061 e na D-111.

**O que muda em decisões anteriores.** D-112, conflito 4: "mecanismo vira heurística de leitura sem
número" passa a "mecanismo vira mecanismo de cálculo"; na observação para faixa, o mecanismo ao
lado da faixa passa a ser deste tipo. D-115, item 3 do que fica ao lado do campo de taxa: o
mecanismo ligado ao campo passa a ser deste tipo. RNF-013 e `CLAUDE.md`, seção 5.2, condição 2 da
exceção 2: o texto proposto de mecanismo entra na lista dos que não levam número de premissa nem
forma imperativa.

**Requisitos.** Versão 2.6.0, minor porque a base ganha um tipo de item, o que altera a seção 2.1
e é alteração de escopo pelo critério da D-078: RF-125 novo, seção 2.1 e RNF-013.

### D-121. Regra dura que a engine cumpre por construção tem guarda de saída, e o erro de regra dura carrega o motivo

**Decisão.** Os validadores de regra dura passam a ter dois tipos.

- **Validador de entrada**, que roda antes da engine, sobre a entrada, como o RF-507 já diz. É o
  caso do R-104.
- **Guarda de saída**, para a regra que a engine cumpre por construção. Roda depois da engine,
  sobre o resultado desagregado, e antes de o resultado ser devolvido. Na `ddm`, são guardas o
  R-102 (em cada ano, dividendo igual a lucro menos retenção) e o R-103 (a base declarada no
  resultado é a da entrada).

As duas falhas abortam o cálculo com o mesmo erro estruturado: id da regra, mensagem e motivo
metodológico (RF-507). Um ponto único, `executarDdm`, roda os validadores de entrada, a engine e
as guardas, nessa ordem, e é ele que o comando da PR C chama.

**Motivo.** Validador de entrada para regra que vale por construção não tem o que verificar: com
o dividendo derivado, dividendo igual a lucro menos retenção vale sempre, e com a base única ROE
e Ke não têm como estar em bases diferentes. Seria proteção que nunca reprova nada (D-073,
D-074). A guarda de saída é o único lugar onde o defeito de engine que a D-114 quer pegar
aparece.

**Descartado.** Validar R-102 na entrada recalculando a retenção: é a engine duplicada dentro do
validador, e as duas cópias divergem. Guarda embutida na engine, como a R-002 da fcff: mistura
regra com cálculo, e o RF-506 pede validador próprio, com teste próprio.

**Dividendo negativo.** Quando a retenção exigida passa do lucro, o dividendo do ano sai
negativo, a engine mantém o valor e marca o ano como `aporte_implicito`; o valor presente inclui
esse fluxo. Motivo: zerar seria a engine escolher valor (RP-003), e bloquear impediria simular
banco que cresce acima do que o lucro sustenta. Decidido pelo curador em 26/11/2026.

**Classes de erro.** `ErroDePremissa` e `ErroDeRegraDura` passam para
`packages/dominio/src/erros.ts`, com motivo obrigatório; a R-002 da fcff ganha motivo e a engine
vai a 0.4.1. Mover o erro não conta como tocar a engine para fins da D-116: a inflação por ano na
fcff continua para quando a lógica de cálculo dela mudar.

**O que muda.** RF-507 passa a dizer os dois tipos. D-114: onde ela diz que R-102 e R-103 ficam
como guarda, a guarda é a de saída desta decisão. O `ErroDeRegraDura` ganha o campo `motivo`.

**Requisitos.** Versão 2.6.1, junto com a sonda da `ddm`: RF-507.

## Sessão de 28/11/2026

### D-122. A marcação do modo repositório vigia tudo o que executa no caminho do cálculo, e denuncia o que o `status` não mostra

**Decisão.** A marcação de modificação da D-118 passa a olhar, além de `packages/` e
`conhecimento/`, os caminhos `tools/`, `package.json`, `bun.lock`, `tsconfig.base.json`,
`bunfig.toml`, `.gitignore` e `docs/premissas-de-interpretacao-*.md`. Conta como alterado, dentro
desse conjunto: arquivo modificado, staged, apagado ou renomeado; arquivo novo não rastreado; e
arquivo marcado com `assume-unchanged` ou `skip-worktree`, que some do `git status` sem deixar de
estar alterado. O resultado também sai marcado quando nenhuma branch remota contém o HEAD, que é o
caso de quem comita a alteração para limpar o `status`, e sai com integridade não verificável
quando o comando roda fora de um repositório git ou sem o git instalado.

**Por que cada caminho.** `tools/` é o próprio comando: sem ele no conjunto, o operador edita o
comando e apaga a marcação sem ser denunciado. `package.json` e `bun.lock` dizem qual versão de
`zod` e de `decimal.js` roda. `tsconfig.base.json` porque o bun resolve `paths` por ele.
`bunfig.toml` porque um `preload` reescreveria o runtime antes do comando, e a criação do arquivo
aparece como não rastreado. `.gitignore` porque uma linha nova nele esconde arquivo novo dentro do
conjunto. `docs/premissas-de-interpretacao-*.md` porque é de lá que o comando lê as premissas
BLOQUEANTES em aberto (D-123): editar o arquivo apaga o aviso do resultado.

**Motivo.** Olhando só `packages/` e `conhecimento/`, a marcação da D-118 tinha três saídas que não
deixavam rastro: editar o comando, comitar a alteração e esconder a alteração do índice. A
marcação existe porque o guia é declaratório (RF-1001), e marcação que se apaga é declaratória
também.

**Falso positivo aceito.** HEAD sem branch remota também acontece com quem não buscou o remoto
depois de um pull de outra fonte. A marcação não bloqueia o cálculo, então o custo do falso
positivo é uma linha a mais no resultado, e o do falso negativo é o resultado esconder que o
código mudou.

**Fora de git, marca e não bloqueia.** Quem baixa o zip não tem como provar nada, e a D-118
descartou bloquear. O resultado diz que a integridade não é verificável, com
`codigo_ou_conhecimento_modificado` nulo, e não falso.

**Descartado.** Bloquear o cálculo quando houver marca: a D-118 já descartou, pelo mesmo motivo.
Hash de cada arquivo contra um manifesto versionado: é o git refeito à mão, e o manifesto seria
mais um arquivo para o operador editar. Vigiar `node_modules`: ruído, e fica como limite
declarado.

**Achado da inspeção, corrigido dentro da etapa.** Três desvios do git escondiam a alteração do
`status` e foram provados em runtime: `.git/info/exclude` e o exclude global, que o texto
original desta decisão deixava como limite, escondem arquivo novo; `GIT_DIR`, `GIT_WORK_TREE` e
`GIT_INDEX_FILE` no ambiente apontam o git para outro repositório ou outro índice; e um hook em
`core.fsmonitor` que responde "nada mudou" esconde a alteração de arquivo rastreado. O comando
passa a rodar o git sem as variáveis `GIT_*`, com `core.fsmonitor` e `core.untrackedCache`
desligados, e a listar arquivo não rastreado só pelos `.gitignore`, que estão no conjunto. Cada
correção tem teste que cai quando ela sai.

**Achado da revisão da PR #19, corrigido dentro da etapa.** Um filtro `clean` declarado em
`.git/info/attributes` e na configuração local, os dois fora do conjunto vigiado, faz o `git
status` comparar o conteúdo depois do filtro: uma edição que o filtro desfaz compara igual ao
commit, e a engine roda o código editado com a integridade limpa. Provado em runtime. O comando
passa a comparar, para cada arquivo rastreado do conjunto, o `git hash-object --no-filters` do
arquivo no disco com o blob do HEAD, o que lê os bytes como estão e não depende de filtro, de
fsmonitor nem de marca no índice. As checagens anteriores continuam, porque são elas que explicam
o motivo da marcação; o que só a comparação sem filtro acha vai para lista própria, com marcação
própria. **Consequência aceita:** num checkout com `core.autocrlf` no Windows, o arquivo tem CRLF
no disco e LF no commit, e o resultado sai marcado sem ninguém ter editado nada. É falso positivo,
aceito pelo mesmo motivo do commit sem branch remota: a marcação não bloqueia o cálculo, e o falso
negativo seria o resultado esconder que o código mudou. Na revisão da PR #20 apareceu que a lista
dessa comparação saía do `git ls-tree`, que não expande curinga: `docs/premissas-de-interpretacao-*.md`
não casava nada, e uma edição do estado de uma BLOQUEANTE escondida por filtro passava com a
integridade limpa. A lista passa a sair do `git diff-tree` da árvore vazia contra o commit, que lê a
árvore do commit com a mesma regra de pathspec do `git status` e do `git ls-files`, e um teste confere
no repositório real que ela devolve os mesmos arquivos que o `git ls-files` sobre um índice montado a
partir do commit.

**Limites que ficam, com teste afirmando o primeiro.** Um ref remoto forjado com `git update-ref
refs/remotes/...` faz o commit local parecer empurrado. O arquivo de resultado pode ser editado
depois de gravado. Fechar qualquer dos dois exige assinatura que o modo repositório não tem, e os
dois vão para as questões abertas.

**O que muda.** RF-1001, que passa a dizer o conjunto vigiado. Requisitos 2.6.2.

### D-123. O arquivo de entrada do comando separa fatos com procedência de premissas do usuário, e o resultado carrega as BLOQUEANTES abertas

**Decisão.** O comando de cálculo do modo repositório (`bun run calcular <arquivo>`) recebe um
JSON com `playbook`, `modelo`, `fatos` e `premissas_do_usuario`.

- Cada chave de `fatos` é campo de `inputs_obrigatorios` do playbook e vem como
  `{valor, procedencia}`, com `procedencia` igual a `{documento, pagina, trecho_original}`, os três
  textos não vazios (RF-304). Cada chave de `premissas_do_usuario` é campo de
  `premissas_do_usuario` do playbook.
- Chave que a engine não consome é recusada, inclusive campo de diagnóstico do playbook: campo
  declarado e ignorado é pior que campo ausente (D-084). Chave no grupo errado também é recusada.
- O par playbook e modelo precisa estar em `modelos_habilitados` (RF-206) e ter implementação no
  comando. Hoje só `bancos-b3` com `ddm`, que roda por `executarDdm` (D-121). A `ddm` de
  transmissão não existe, e a `fcff_por_concessao` fica fora até haver regra de tradução entre o
  playbook e a entrada da engine.
- O resultado vai para `analises/`, com nome feito do instante, do playbook, do modelo e do hash
  da entrada, aberto em modo exclusivo: se o arquivo existe, o comando falha em vez de
  sobrescrever (RF-804).
- O resultado carrega: a natureza do número; a integridade da D-122, com o hash do commit; as
  versões de playbook e engine; as regras duras que rodaram, pelo id, e nunca a frase "todas as
  regras"; os fatos e as premissas como entraram, separados; o resultado desagregado da engine sem
  alteração (RF-504); e o caminho do arquivo de premissas de interpretação com a lista das
  premissas BLOQUEANTES em aberto (D-105).
- A lista é lida da seção BLOQUEANTE do arquivo de premissas, item por item, com o estado copiado
  como está. Aberta é toda premissa cujo estado não começa com CONFERIDA. Seção ausente ou item
  sem estado aborta o cálculo sem resultado: falha fechada, porque lista vazia por defeito de
  leitura diria que o resultado é confiável.
- Erro de regra dura sai com id, mensagem e motivo (RF-507); erro de entrada sai com o caminho e a
  mensagem de cada problema; nos dois casos, nada é gravado.

**O que o resultado não é.** Não é o snapshot do RF-801: não tem cotação congelada nem a emenda de
procedência, que continua aberta. A validação de procedência confere forma, e não verdade: um
texto inventado passa, e a prova continua sendo quem lê o documento.

**Motivo.** A `EntradaDdm` leva só valores. Aceitá-la crua faria fato da companhia entrar no
cálculo sem procedência, e o RF-304 vale qualquer que seja a origem. Separar fato de premissa no
arquivo também deixa visível, no resultado, quem escolheu cada número.

**Descartado.** Aceitar a `EntradaDdm` crua: fato sem procedência. Lista de BLOQUEANTES escrita à
mão no comando: diverge do arquivo de premissas na primeira atualização. Comando calcular upside
contra cotação: a cotação não entra, e o RF-803 pede cotação congelada com fonte, que é do
snapshot.

### D-124. A porta pública do `dominio` exporta o caminho validado, e não a engine crua

**Decisão.** `calcularDdm` e `calcularFcffPorConcessao` saem de `packages/dominio/src/index.ts`. A
`ddm` fica exposta só por `executarDdm`. A `fcff_por_concessao` fica sem entrada pública de cálculo
até existir um ponto único equivalente, com os validadores de R-001, R-002 e R-003. Os testes
continuam importando as engines pelo caminho relativo, como já faziam.

**Motivo.** RF-507 e RF-508. O consumidor da porta pública é o comando de cálculo hoje e o servidor
MCP depois. Se a porta oferece a engine sem os validadores, o caminho que pula regra dura fica a um
import de distância, e quem escreve o próximo consumidor escolhe o nome mais curto.

**Limite.** Importar o arquivo da engine pelo caminho continua possível. Isso o guia do agente
operador proíbe, e a marcação da D-122 não pega, porque não altera arquivo: é a parte que fica
declaratória.

**Descartado.** Manter os exports com comentário de aviso: comentário não impede import.

### D-125. O filtro de probabilidade vale para mecanismo de cálculo, para os blocos de alerta da heurística e para a ajuda de premissa, e o padrão "é provável" passa a casar

**Decisão.** Os sete padrões de `PADROES_DE_PROBABILIDADE`, que até aqui valiam só para a
descrição e o mecanismo de evento (RF-111), passam a valer sem exceção:

- em todo campo de texto do mecanismo de cálculo (RF-125), inclusive `id`, `playbooks`, `modelo`
  e `campo_relacionado`, do mesmo jeito que os outros dois filtros (D-062);
- em `o_que_verificar` e `por_que_importa` da heurística, que são os blocos do alerta (RF-106,
  RF-116);
- na `ajuda` de premissa do playbook (RF-112).

O primeiro padrão, `\bé\s+(?:pouco\s+)?prov[áa]vel\b`, passa a usar como fronteira "nada de
letra, dígito ou sublinhado antes", com a flag `u`. Em expressão regular de JS, `\b` só conhece
`[A-Za-z0-9_]`, e um "é" depois de espaço não forma fronteira, então o padrão nunca casou desde
que nasceu: "O desfecho é provável." passava no filtro do evento. A correção vale também para o
evento.

A mensagem deixa de falar só de evento: `<requisito>, RP-007: <campo> qualifica probabilidade
("<trecho>"). Texto de conhecimento descreve fato e mecanismo, e quem pondera desfecho é o
usuário`. O requisito citado é o de cada tipo: RF-111 no evento, RF-125 no mecanismo, RF-106 e
RF-116 na heurística, RF-112 na ajuda.

Cada padrão tem caso próprio no teste, e cada caso casa só com o seu padrão. Padrão novo sem caso
derruba o teste que confere que os dois números são iguais (D-074).

**Motivo.** RP-007: texto de conhecimento não qualifica desfecho, e mecanismo, alerta e ajuda são
texto que aparece ao lado de uma premissa, na voz do app. A medição de 29/11/2026, com os padrões
lidos do próprio `comum.ts`, rodou sobre 652 textos: as 628 strings dos 30 arquivos YAML de
`conhecimento/`, fixtures incluídas, e os 24 textos aprovados ou propostos nos relatórios das runs.
Um caso casou, a fixture de evento que existe para isso. Nenhum texto aprovado perde nada com o
filtro. O padrão "tende a" fica: o uso de previsão, "a taxa tende a subir", é o que a RP-007
proíbe, e o uso matemático, "tende a zero", troca por "se aproxima de" sem perder informação.

**Limite.** É rede, e não prova. Paráfrase passa, e "provavelmente" e "esperado" passam de
propósito, como o teste de limite conhecido registra. A prova continua sendo a revisão do curador.

**Descartado.**
- Tirar o "tende a": nenhum texto medido usa, e a previsão é exatamente o caso proibido.
- Acrescentar "esperado": quebraria "retorno esperado", vocabulário legítimo de CAPM.
- Acrescentar "provavelmente": não foi pedido, e cada padrão novo pede medição própria.
- Filtrar `onde_olhar`, `acao_do_agente` e `visoes.posicao` da heurística. O primeiro aponta
  documento, e o segundo não compõe o alerta. O terceiro é posição atribuída a fonte nomeada
  (RF-108), onde "provável" dito por terceiro é fato, como a classificação da companhia no evento.
- Deixar a ajuda fora: ela é exibida ao lado do campo como o mecanismo, e as ajudas de hoje medem
  limpo, então a inclusão não custa texto aprovado (decisão do curador na aprovação da abertura,
  29/11/2026).

### D-126. O caderno de estudo ganha a subseção 1.1, de crescimento usado no método do autor (estende a D-115)

**Decisão.** A seção 1 do caderno (`docs/pesquisa/caderno-de-estudo-premissas-de-autor.md`) ganha
a subseção 1.1, "Crescimento usado no método do autor", com tabela própria e estas colunas:
Empresa, Crescimento, Crescimento histórico dito, Data, Método usado, Motivo dado pelo autor, e
Vídeo e instante. Não tem coluna de Selic.

- Entra só taxa de crescimento com motivo dito pelo autor.
- Valem as cinco regras da D-115: o método usado é confirmado pelo curador, e até lá a célula diz
  "a confirmar pelo curador".
- Nenhuma linha leva lucro em reais nem preço teto.
- A célula de motivo é uma frase, com no máximo um trecho curto entre aspas, como o caderno já faz
  (RF-119). A fala de origem completa fica no relatório da run, em `ingest/`.

O caderno também passa a dizer que o instante marca o começo da fala nas linhas da aula 3 e o
fim nas dos vídeos, pela legenda da plataforma (D-109).

**Motivo.** Crescimento é premissa calibrada no método do autor, como a taxa, e não cabe na coluna
"Taxa" da seção 1. As primeiras linhas vêm de três vídeos (msYa10d005E, _7dBYc2d1e8 e vwobczArASw),
aprovadas pelo curador em 28 e 29/11/2026.

**Descartado.**
- Coluna nova na seção 1: as quatro linhas da aula 3 ficariam vazias nela, e uma linha passaria a
  carregar duas premissas.
- Crescimento dentro da célula de motivo: some da leitura por coluna.
- Seção nova numerada: crescimento usado no método do autor é o mesmo tipo de registro da seção 1,
  e não observação nem atribuição.

### D-127. O mecanismo de cálculo explica efeito, composição ou suposição de uma premissa, e os mecanismos se leem em conjunto

**Decisão.** O mecanismo de cálculo (RF-125) explica uma destas coisas: o efeito de uma premissa ou
de uma parte do modelo no resultado; do que uma premissa é composta; ou o que usar uma premissa
supõe. Os mecanismos se leem em conjunto, e cada texto não precisa dizer, sozinho, o efeito no
resultado.

**Motivo.** A D-115, item 3, já manda para o lado do campo da taxa textos desse tipo: o juro do país
como custo de oportunidade mínimo, risco maior pede taxa maior, a taxa acompanha os juros do país.
Nenhum deles diz o efeito no resultado. A revisão da PR #21 leu a RF-125 ao pé da letra e pediu
frase de efeito no M-013, no M-014, no M-016 e no M-017.

**Descartado.**
- Acrescentar frase de efeito a cada texto: seria o agente escrevendo conhecimento (RNF-013), e
  repetiria o M-018.
- Tirar os quatro textos.

## Sessão de 29/11/2026

### D-128. O projeto tem um guia de uso para gente, que lista só os atalhos do projeto e é mantido igual ao package.json por teste (revisa o item 5 da D-110)

**Decisão.** Entra na raiz o `GUIA-DE-USO.md`, para a pessoa que clona o repositório, ao lado do
`GUIA-AGENTE-OPERADOR.md`, que é do agente que opera o cálculo. Ele diz o que instalar e o primeiro
uso, os atalhos do `package.json` agrupados por assunto, o fluxo de um vídeo e o de um cálculo, o
que fica fora do git e precisa ir junto numa troca de máquina, os três modos de uso da D-118 e
para que serve cada guia.

1. O guia lista só os atalhos do projeto, com o que cada um faz, se recebe argumento e o que grava.
   Não copia opção da biblioteca de transcrição: para opção, aponta o `--help` do atalho e o menu.
2. O guia diz como operar, e não como analisar: nenhum número de premissa, nenhuma linguagem
   valorativa, nenhuma frase sobre ativo (RP-001, RP-004, RNF-013).
3. O teste `tools/guia-de-uso.test.ts` mantém o guia e o `package.json` iguais nos dois sentidos:
   todo atalho aparece no guia como `bun run <nome>`, e todo `bun run` citado no guia é seguido do
   nome de um atalho que existe. Um terceiro caso recusa os dois lados vazios, para o teste não
   ficar verde sem substrato (D-052).

**Limite do teste, declarado.** O teste confere nomes, e não o que o guia diz de cada atalho. Um
atalho que muda de comando e mantém o nome continua verde, e a descrição dele no guia passa a
precisar de leitura humana.

**O que muda na D-110.** O item 5 deixa os atalhos e as flags do projeto no `AGENTS.md` e no
`INGESTAO-video-transcricao.md`. A lista de atalhos passa a morar no guia de uso, que é a única
cópia conferida por teste, e o `AGENTS.md` aponta para ela. O resto do item 5 continua: o projeto
não mantém manual que traduz o `--help` da biblioteca, e a referência das opções dela é o `--help` e
o README dela. O `INGESTAO-video-transcricao.md` continua como registro de pesquisa e não é editado.

**Motivo.** Quem clonava o repositório encontrava um README dizendo Passo 0 e nenhuma linha de
código, e os documentos dos agentes. Os atalhos estavam no `package.json` e num parágrafo do
`AGENTS.md`, sem dizer o que cada um grava, e três deles mexem em arquivo rastreado ou fora de
`ingest/runs/`: `ingest:upgrade`, `ingest:pack-update` e `ingest:propor`. Lista escrita à mão
diverge do `package.json` no primeiro atalho novo, que é o caminho da D-064 entre requisitos e
playbook; o teste é a garantia do dia seguinte. A D-110 recusou o manual porque ele traduzia o
`--help` de uma versão da biblioteca. O guia não traduz, então o motivo dela não alcança o guia.

**Descartado.**
- Pôr o guia dentro do README: mistura descrição do produto com operação, e prende o README ao
  teste.
- Copiar as opções da biblioteca: envelhece a cada subida (D-109, D-110).
- Gerar o guia a partir do `package.json` por script: o `package.json` não tem descrição, e texto
  gerado não diz quando usar nem o que grava.
- Teste num sentido só: o guia citando atalho apagado ficaria verde.
- Repetir no guia o comando por trás de cada atalho: seria uma segunda cópia a testar.
- Pôr o teste em `packages/conhecimento`, ao lado da equivalência de documento: o guia não é
  conhecimento.

**Requisitos.** O RNF-007 passa a citar o guia de uso. Versão 2.6.4, patch pelo critério da D-078:
documentação de uso, sem tipo novo de item, sem modo novo e sem alteração de escopo.

## Sessão de 03/12/2026

### D-129. A conferência documental de Banco do Brasil e Bradesco no 3T26 reescreve o `onde_encontrar` de cinco campos de `bancos-b3`, abre as BLOQUEANTES A3, A4 e A5, e o mesmo autor passa a contar como uma fonte só

**Decisão.**

1. O registro da conferência entra em `docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`. É
   registro datado, como a conferência da TAESA, e não conhecimento nem fonte de verdade: nada dele
   é carregado pelo app.
2. `bancos-b3` vai para 0.6.1. O `onde_encontrar` de `patrimonio_liquido_inicial`,
   `npl_90_e_cobertura`, `indice_basileia_atual`, `rwa_atual` e `roe_historico_3a` é reescrito com
   os textos da seção 9 do registro, aprovados pelo curador sem edição em 03/12/2026. Os textos não
   levam número de página nem forma de ordem, e citam nomes de documento do Banco do Brasil e do
   Bradesco só como exemplo de nome. Passam no teste da RNF-013: cada frase se rastreia a documento
   da companhia aberto na conferência.
3. Em `docs/premissas-de-interpretacao-ddm.md`, cada BLOQUEANTE ganha a evidência da conferência.
   A1 continua ABERTA. A3, A4 e A5 passam de CITADA E NÃO ABERTA para ABERTA: a norma e os
   documentos foram abertos, e a pergunta de cada uma, sobre a conta da engine, continua sem
   resposta. Nenhuma vai para CONFERIDA. O "O que falta" da A4 é reescrito com o art. 9º da Res.
   CMN 4.958/2021 lido inteiro, e ganha um parágrafo sobre o corte de dividendo do Banco do Brasil
   fora da trava da norma.
4. No caderno de estudo, a aula 3 e os vídeos msYa10d005E, _7dBYc2d1e8 e vwobczArASw são do mesmo
   autor e contam como uma fonte só para a RF-113. As linhas de capital principal e de índice de
   Basileia da seção 2 deixam de dizer que a independência em relação à aula 3 é do curador.
5. No caderno, nas linhas de vídeo em que a célula de método diz "a confirmar pelo curador", a
   célula passa a dizer que o método é o que a fala diz e que não foi confirmado pelo curador. O
   curador declarou que não confirma o método só pela fala. Revisa a regra 4 da D-115 e o item da
   D-126 para essas linhas: a confirmação continua possível, mas a célula não fica esperando por
   ela.

**Motivo.** O `onde_encontrar` antigo dizia "Release", nome de documento que o Banco do Brasil não
publica, e "patrimônio líquido consolidado", que no balanço do Banco do Brasil é o total com os não
controladores dentro. A A4 dizia que a norma retém percentual do lucro, e a norma diz percentual do
montante a ser pago, conforme a parte do ACP cumprida. Fonte do mesmo autor não é independente, e a
RF-113 pede duas fontes independentes. O registro foi revisto em 03/12/2026 depois de uma revisão
externa feita por outra IA, com cada ponto conferido de novo no PDF; o que a revisão afirmou e não
entrou está na seção 11 do registro.

**Descartado.**
- Número de página no `onde_encontrar`, sugerido pela revisão externa: muda a cada trimestre, e o
  texto do playbook não é datado. As páginas ficam no registro.
- A3, A4 e A5 em CONFERIDA: o documento foi aberto, mas a pergunta de cada premissa é sobre a conta
  da engine.
- Premissa nova para o corte de dividendo pela Lei das S.A.: o curador escolheu parágrafo dentro da
  A4.
- Registro da conferência em `ingest/`: o registro é de documento público da companhia e de norma,
  e serve de lastro aos textos do playbook, que estão no repositório.

**Requisitos.** Versão 2.6.5, patch pelo critério da D-078: texto de `onde_encontrar` dentro do
escopo, sem tipo novo de item, sem modo novo e sem estrutura nova de input nem de premissa. A seção
9.2 acompanha o playbook (D-065).

## Sessão de 05/12/2026

### D-130. A conferência documental do Itaú no 3T26 testa num terceiro banco os `onde_encontrar` da D-129: três mudam, o de ROE fica, e A1 e A5 ganham evidência

**Decisão.**

1. O registro da conferência entra em `docs/pesquisa/CONFERENCIA-itau-3T26.md`. É registro datado,
   como o de Banco do Brasil e Bradesco (D-129), e não conhecimento nem fonte de verdade: nada dele
   é carregado pelo app.
2. `bancos-b3` vai para 0.6.2. O `onde_encontrar` de `patrimonio_liquido_inicial` ganha a frase
   sobre o balanço pelas normas do Banco Central e o balanço em IFRS, que têm patrimônio líquido
   diferente nos três bancos conferidos. O de `indice_basileia_atual` e `rwa_atual` ganha a frase
   sobre o relatório de Pilar 3, com a composição do Patrimônio de Referência e a conciliação com o
   balanço. O de `npl_90_e_cobertura` ganha o nome do relatório do Itaú e passa a dizer que a
   cobertura pode ser calculada sobre a carteira vencida há mais de 90 dias ou por estágio de
   risco. O de `roe_historico_3a` não muda: o texto da D-129 serve para o Itaú. Textos do curador,
   aprovados sem edição em 05/12/2026, que passam no teste da RNF-013: cada frase se rastreia a
   documento da companhia aberto na conferência.
3. Em `docs/premissas-de-interpretacao-ddm.md`, A1 e A5 ganham um parágrafo de evidência do Itaú.
   Nenhuma premissa muda de estado.

**Motivo.** A D-129 aprovou os textos a partir de dois bancos. O Itaú foi o teste: o texto de
cobertura não achava o número no Itaú, que publica cobertura por estágio e não sobre os vencidos
há mais de 90 dias; o de patrimônio não avisava que o banco publica dois balanços consolidados com
patrimônio líquido diferente; e o de Basileia não apontava o relatório que mostra a passagem do
balanço ao capital regulatório.

**Descartado.**
- O custo de capital que o Itaú declara no Fato Relevante de 03/11/2026 como premissa ou faixa de
  referência: é a companhia falando de si, e a RF-113 pede duas fontes independentes. Fica só no
  registro, como fato do documento.
- Dizer que todo banco publica relatório de Pilar 3 com as tabelas CC1 e CC2: só o do Itaú foi
  aberto, e o texto diz "alguns bancos".
- Mudar o estado de A1 ou A5: o material novo é evidência, e a pergunta de cada premissa continua
  sendo sobre a conta da engine.

**Requisitos.** Versão 2.6.6, patch pelo critério da D-078: texto de `onde_encontrar` dentro do
escopo, sem tipo novo de item, sem modo novo e sem estrutura nova de input nem de premissa. A seção
9.2 acompanha o playbook (D-065).

## Sessão de 06/12/2026

### D-131. Material de autor volta a ter caminho até a heurística de leitura, e o input ganha `ajuda`

**Decisão.**

1. **Leitura de indicador vira heurística de leitura.** O conflito 4 da D-112 ganha um destino:
   material que explica como ler um indicador que a companhia publica vira heurística de leitura
   (RF-106), com estas condições, além das cinco da D-112:
   - `aplica_em` e `onde_olhar` só saem de documento da companhia conferido pelo curador, como o
     `onde_encontrar`. A fala do autor não basta para dizer onde olhar.
   - `por_que_importa` diz o efeito no cálculo, porque é o segundo bloco do alerta e ele é
     obrigatório (RF-116). Item cuja fala não diz efeito no cálculo vira "nada".
   - A severidade é sempre `informativo`. Material de transcrição nunca gera
     `bloqueia_ate_ciente`.
   - Severidade e confiança são escolha do curador, item por item. O agente não propõe esses
     campos.
   - `fonte` fica vazia (D-108), e por isso nenhum número entra em `o_que_verificar` nem em
     `por_que_importa` (D-111).
2. **Heurística vinda de material de autor mora em arquivo próprio**, em
   `conhecimento/heuristicas/<id>.yaml`, e não dentro do playbook. A heurística em arquivo próprio
   passa a declarar `playbooks`, lista com pelo menos um id, e cada um tem que existir.
   `campo_relacionado`, quando declarado, tem que ser premissa do usuário em todos os playbooks da
   lista, como no mecanismo (D-120). A heurística embutida no playbook continua aceita, como está
   hoje.
3. **Input ganha `ajuda` opcional.** Todo input obrigatório pode declarar `ajuda`, com as regras da
   `ajuda` de premissa: sem valor de premissa (RF-112), sem probabilidade de desfecho (RP-007,
   D-125), sem linguagem valorativa e sem forma imperativa. No conflito 4 da D-112, "explicação de
   campo vira `ajuda` de premissa" passa a "vira `ajuda` do campo, de premissa ou de input".

**Motivo.** A D-120 separou o mecanismo da heurística e deixou o material de transcrição sem
caminho até ela. O levantamento de 05/12/2026 achou 29 itens parados nas filas de cinco runs,
cobrindo 40 ids do inventário: 20 sobre como ler um indicador publicado e 3 sobre o que um campo de
input significa. O tipo para os primeiros já existia, e faltava a regra. Os segundos não tinham
onde morar, porque só premissa tinha `ajuda`. Exigir efeito no cálculo em `por_que_importa` mantém
a heurística do lado da conta, e não da opinião sobre a empresa.

**Descartado.**
- Heurística vinda de autor dentro do playbook: cada leva passaria pela seção 9, byte a byte, com
  versão nova do playbook e dos requisitos. Foi o mesmo motivo da D-120 para o mecanismo.
- Tipo novo de conhecimento para leitura de indicador: duplicaria a heurística, que já existe para
  isso.
- Explicação de input dentro do `onde_encontrar`: mistura o que o campo é com onde achar o dado.
- Deixar os itens fora: o app perderia o tipo de conhecimento que mais aparece nos vídeos
  estudados.
- Severidade `bloqueia_ate_ciente` para material de autor: travar o usuário por leitura de uma
  fonte só pesa demais.

**Inspeção adversarial.** Heurística de leitura diz do que desconfiar, e isso pode ser lido como
conselho. A proteção é a estrutura:
- o alerta tem quatro blocos e informa sem concluir (RF-116);
- os filtros de RP-004 e RP-007 barram linguagem valorativa e probabilidade de desfecho;
- a severidade de material de autor é sempre informativa;
- `por_que_importa` fala do efeito no cálculo;
- nenhuma heurística liga a empresa a uma ponta de faixa nem a compra ou venda (D-112).

**O que muda em decisões anteriores.** D-112, conflito 4: ganha o destino do item 1 e a redação
nova da `ajuda` do item 3. D-096: a proibição de material de analista propor entrada em playbook
ganha mais uma exceção, a `ajuda` de input. D-120: a heurística em arquivo próprio ganha
`playbooks`, como o mecanismo. RNF-013 e `CLAUDE.md`, seção 5.2: não mudam, porque a condição 2 da
exceção já cobre texto de heurística e de `ajuda`.

**Requisitos.** Versão 2.7.0, minor pela D-078, porque muda a estrutura de input e de item de
conhecimento:
- RF-103 ganha a `ajuda` opcional do input;
- RF-106 ganha `playbooks` na heurística em arquivo próprio;
- RF-112 passa a valer para a `ajuda` de input.

Os playbooks não mudam de conteúdo neste passo.

### D-132. Nome de arquivo igual ao `id`, e `id` sem repetição, em mecanismo e em heurística de arquivo próprio

**Decisão.** Na validação da pasta `conhecimento/`, todo arquivo de `conhecimento/mecanismos/` e de
`conhecimento/heuristicas/` tem o nome igual ao `id`, sem a extensão, e nenhum `id` se repete dentro
da pasta. A conferência vale na validação da pasta inteira, porque um arquivo validado sozinho não
tem com o que comparar.

**Motivo.** Pendência registrada no `AGENTS.md` com o gatilho "antes do próximo lote de
mecanismos", que o M-019 passou sem cumprir (06/12/2026). Com 19 mecanismos e a primeira
heurística, um `id` repetido faria dois textos responderem pelo mesmo item, e um nome diferente do
`id` faria a revisão olhar o arquivo errado.

**Descartado.** Manter só por convenção, como até aqui. Aplicar a regra às fixtures inválidas,
cujo nome diz a regra que quebram, e não o `id`.

**Requisitos.** Versão 2.7.2, patch pela D-078: regra de validação, sem campo novo. RF-106 e RF-125
ganham a frase "O nome do arquivo em pasta própria é o `id`, e o `id` não se repete na pasta
(D-132)".

## Sessão de 09/12/2026

### D-133. Seguradoras abrem em etapas: primeiro a parte supervisionada pela Susep, com a retenção vinda do capital exigido pela Susep; a holding se avalia por soma das partes

**Decisão.** O setor de seguradoras abre em etapas.

1. **Primeira etapa: a parte supervisionada pela Susep.** Entram seguro, previdência complementar
   aberta e capitalização, as entidades que a Resolução CNSP 432/2021 chama de supervisionadas
   (art. 2º, I). O playbook se chama `seguradoras-b3`, o id que `bancos-b3` já cita em
   `nao_confundir_com`.
2. **A engine da parte Susep é a `ddm`, com a regra de capital da Susep.** Como em bancos (D-114),
   o dividendo não é premissa: sai do lucro menos a retenção, e a retenção sai do capital exigido.
   Muda a base da exigência. Em bancos é a Basileia alvo vezes os RWA; aqui é o capital mínimo
   requerido (CMR) e o patrimônio líquido ajustado (PLA) que o cobre (arts. 2º, V a VIII, 56 e 58).
   A forma exata, inclusive o CMR por ano do horizonte, fica para a sonda, que declara as premissas
   de interpretação dela (D-105). A pergunta "o PL do balanço faz o papel do PLA?" entra como
   premissa da sonda, no mesmo molde da A1 dos bancos.
3. **O art. 75 é regra dura.** A supervisionada com cobertura insuficiente de provisões técnicas ou
   com PLA abaixo do CMR, inclusive quando é o próprio desembolso que causa a insuficiência, não pode
   remunerar o capital próprio, inclusive por juros sobre capital próprio. Vira validador com id da
   série R-3xx e teste próprio (RF-506), e nasce com a sonda, que diz como confere cada um dos dois
   casos.
4. **Holding se avalia por soma das partes.** BB Seguridade e Porto são holdings. A holding não
   supervisionada não tem capital mínimo próprio: a Porto declara que a controladora não possui CMR
   (demonstrações financeiras de 2025, nota 6). O valor da holding é a soma do valor de cada parte,
   cada uma pela sua engine e pela sua regra, na proporção que a holding detém. Isso pede a engine
   `sotp`, que está nos requisitos (seção 5.5) e não existe. O que é da própria holding, como caixa,
   dívida e despesas, entra ou não na soma pela decisão que abrir a `sotp`.
5. **Nem BBSE3 nem PSSA3 ficam calculáveis na primeira etapa.** As duas holdings têm partes fora da
   Susep: a nota 6 da Porto atribui à ANS a necessidade de capital de empresas do grupo (item iii) e
   calcula a das financeiras pelo conglomerado prudencial (item ii); a nota b.1 das demonstrações
   intermediárias do 3T26 da BB Seguridade cita uma investida regulada pela ANS. A Porto tem ainda
   serviços, e a BB Seguridade tem a BB Corretora, cuja regra de capital não foi conferida. Cada uma
   dessas partes abre por decisão própria, e a `sotp` também. Até lá, a primeira etapa calcula uma
   investida supervisionada pela Susep e é testada com os números publicados dela.

**Motivo, soma das partes e não lucro consolidado.** Os vídeos do canal Geração Dividendos
(a8kohRs8mgg, ACJ1n3kj6HQ, 4JShWApWNjI, njgRByIyhO4 e vwobczArASw; uma fonte só, pela D-129) avaliam
a holding pelo lucro consolidado, com payout tirado do histórico da companhia, e não usam o capital
regulatório: dos dez termos de capital buscados nas cinco legendas, só "patrimônio ajustado" e
"sobra de capital" aparecem, uma vez cada, no vwobczArASw, e nenhum entra na conta. Esse caminho tem
três problemas:

- o dividendo que chega à holding é limitado pelo capital de cada investida (art. 75), e o lucro
  consolidado esconde esse limite;
- payout tirado do histórico do ticker é semente pelo histórico (RP-003), e em bancos o payout já é
  derivado da regra de capital (D-114);
- é o método de autor que a D-113 recusou reproduzir.

O que os vídeos ensinam e é compatível com a soma das partes fica como insumo: o resultado da holding
é o resultado das participações, a despesa fica dentro das controladas, e cada braço tem balanço e DRE
próprios no relatório.

**Motivo, a ordem das etapas.** A parte Susep é a única com a regra lida no texto oficial por dois
leitores (`docs/pesquisa/consolidacao-seguradoras-2026-12.md`) e com o dado publicado por investida:
a Análise do Desempenho do 3T26 da BB Seguridade traz PLA, CMR e suficiência da Brasilseg, da
Brasilprev e da Brasilcap (Tabelas 21, 34 e 46). Com a matriz de correlação lida na conferência
externa, a agregação do capital de risco do Anexo XXVI reproduz à unidade o CMR publicado das quatro
companhias (`docs/pesquisa/CONFERENCIA-seguradoras-capital-3T26.md`). Saúde, banco e serviços não
foram conferidos.

**O que não se modela.** A Susep pode exigir capital acima do CMR e limitar dividendo por medida
preventiva (Resolução CNSP 444/2022, art. 5º). É decisão caso a caso, e não regra. Fica como limite
declarado do resultado, e não como validador.

**Base contábil.** O teste de capital roda no padrão Susep, e a companhia aberta publica o societário
em IFRS 17. Qual base a sonda usa para o lucro e o patrimônio é premissa de interpretação da sonda.

**Desenho de holding da D-105.** A D-105 diz que a avaliação de holdings tem desenho fora do
repositório. Em 08/12/2026 o curador disse que não sabe dizer se esse desenho existe, e ele não foi
localizado. A partir desta decisão vale o item 4.

**Destino das perguntas dos vídeos.** Respondidas pelo curador em 09/12/2026, sobre o consolidado
`ingest/runs/_consolidado-seguradoras-2026-12-08/insumos-decisao-setor.md`, fora do git:

- heurística de seguradora sem efeito no cálculo dito segue a D-131 sem exceção, e é reavaliada
  quando o playbook existir;
- lucro do ano em reais não vira premissa: a parte Susep usa ROE e patrimônio, como bancos;
- banco com braço de seguros e lucro recorrente viram questões abertas no `AGENTS.md`;
- obrigatoriedade do seguro prestamista, provisão por estágio atribuída a "Basileia três",
  reavaliação a cada trimestral, eficiência e spread do Porto Bank, taxação de dividendos e o exemplo
  de risco da carteira ficam "nada"; o que vier de norma entra pela norma;
- o investimento do IFC na Porto Saúde fica como nota de evento não apontada até a parte saúde abrir.
  O preço da operação não entra em lugar nenhum;
- dividend yield desejado, payout e premissa repetida com outro motivo vão para o caderno (D-134).

**O que esta decisão não muda.** Requisitos, playbooks e schema ficam como estão. O playbook
`seguradoras-b3`, as premissas e o validador entram com a sonda, como fez a D-114. Os insumos dos
vídeos ficam fora do git, em `ingest/runs/`, até o playbook existir; só então se propõe conhecimento,
pelo fluxo da D-112 e da D-131.

**Descartado.**
- Avaliar a holding pelo lucro consolidado com payout do histórico: os três problemas acima.
- Abrir tudo de uma vez: saúde, banco e serviços ficariam com regra não conferida.
- Engine nova só para seguradora: a `ddm` já tem o caminho do dividendo pela retenção, e só a base da
  exigência muda. Se a sonda mostrar que a troca exige reescrever a engine, isso volta como decisão.
- Usar `bancos-b3` para o Porto Bank já nesta etapa: a parte banco de uma seguradora pede a mesma
  `sotp`.

### D-134. O caderno de estudo ganha as subseções 1.2, de dividend yield desejado, e 1.3, de payout, e premissa repetida pelo mesmo autor entra na mesma linha (estende a D-115 e a D-126)

**Decisão.** A seção 1 do caderno (`docs/pesquisa/caderno-de-estudo-premissas-de-autor.md`) ganha
duas subseções, com tabela própria:

- **1.2, "Dividend yield desejado no método do autor"**, com as colunas Empresa, Dividend yield
  desejado, Data, Selic da data, Método usado, Motivo dado pelo autor, e Vídeo e instante;
- **1.3, "Payout usado no método do autor"**, com as colunas Empresa, Payout, Payout histórico dito,
  Data, Método usado, Motivo dado pelo autor, e Vídeo e instante. Não tem coluna de Selic.

Valem as cinco regras da D-115 e as da D-126: nenhuma linha leva lucro em reais nem preço teto, o
método usado nas linhas de vídeo não é confirmado pelo curador só pela fala (D-129), e a célula de
motivo é uma frase curta.

Quando o mesmo autor repete uma premissa já registrada, com outro motivo ou em outra data, a fala
entra na mesma linha: as células de data, Selic, motivo e instante ganham a nova fala, separada pelo
nome do vídeo. Pela D-129 é a mesma fonte, e a linha não vira duas.

**Motivo.** O curador quer registrar por que o autor escolheu cada premissa, e não só o número. O
dividend yield desejado é a exigência do método pelo dividendo, e não taxa de desconto, e não cabe
na coluna "Taxa". O payout é escolha do autor dentro do método dele: em bancos o payout do app é
derivado da regra de capital (D-114), e payout tirado do histórico do ticker esbarra no RP-003. Por
isso fica só no caderno, que o app não lê.

**Descartado.** Coluna nova na seção 1: misturaria três premissas numa linha. Linha nova para cada
repetição do mesmo autor: contaria a mesma fonte mais de uma vez na leitura.

## Sessão de 13/12/2026

### D-135. O conhecimento ganha a camada geral: item de escopo geral ligado a conceito, e o resultado diz o que cada camada trouxe (estende a D-019, a D-120 e a D-131)

**Decisão.**

1. **As camadas passam a ser quatro**, do geral ao específico: geral, playbook, nota de ativo e
   evento. Elas somam: num cálculo valem os itens gerais, os do playbook do setor e as notas e
   eventos vigentes do ativo. A mais específica restringe a mais geral, e nenhuma contraria regra
   dura, como já diz a seção 1.4 dos requisitos.
2. **Mecanismo de cálculo e heurística em arquivo próprio declaram a lista de playbooks, como hoje,
   ou escopo geral.** Um dos dois, nunca os dois.
3. **Item de escopo geral não aponta campo pelo nome.** Quando se liga a uma premissa, aponta um
   conceito, e cada playbook declara, na premissa do usuário, o conceito que ela representa, quando
   representa algum. O item aparece em todo playbook que tem premissa com aquele conceito, junto do
   campo. Item geral sem conceito aparece em todos os playbooks.
4. **Item de escopo geral pode declarar `modelo`**, e então vale só nos playbooks que habilitam o
   modelo.
5. **Não há lista de exceção.** Item que é falso em algum playbook aponta o conceito que falta lá,
   ou continua com lista de playbooks.
6. **Checagem cruzada.** Conceito apontado por item geral tem que existir em pelo menos um
   playbook, e dentro de um playbook um conceito aparece em no máximo uma premissa.
7. **O resultado de um cálculo diz o que cada camada trouxe.** Lista, por camada, os itens de
   conhecimento que se aplicam àquele cálculo, e diz com todas as letras quando uma camada não tem
   item. Vale no modo repositório e no modo app.
8. **Nenhum item muda de escopo por esta decisão.** Os 20 mecanismos e as 3 heurísticas continuam
   como estão até o curador aprovar a mudança de cada um, item por item (D-112).

**Motivo.** O estudo de 13/12/2026 (`docs/pesquisa/estudo-camadas-geral-grupo-ativo-2026-12.md`)
leu os 20 mecanismos da main `ea4ed6a`: 17 não são de banco (10 gerais, 5 gerais com condição e 2
por modelo), e os 20 declaram `playbooks: [bancos-b3]`. Commodities e transmissão recebem zero
mecanismo e zero heurística. Com a lista de playbooks, cada playbook novo obriga a editar todo item
geral, e o quarto playbook vem com a D-133. O curador pediu em 11/12 e em 13/12/2026 que o projeto
tenha conhecimento geral, de grupo e de ativo, e que avise quando o geral não existir para o ativo
analisado.

**Por que conceito, e não nome de campo.** A taxa se chama `custo_capital_proprio_ke` em bancos e
`taxa_desconto` em commodities e em transmissão, e o horizonte só é premissa em bancos. Oito
mecanismos gerais ficam presos por isso, cinco de taxa e três de horizonte. O conceito resolve sem
renomear nada, e resolve também o item geral com condição: transmissão não tem crescimento na
perpetuidade (R-001), então item que aponta esse conceito não aparece lá.

**O que esta decisão não muda.** Faixa de referência continua setorial e nunca por ativo (RF-113,
D-024). Nota de ativo continua sem ampliar modelo nem alterar regra dura (RF-109, D-020). Nenhum
item leva valor de premissa (RF-112), e os filtros de texto valem como hoje. Item com lista de
playbooks continua valendo como está. Requisitos, schema e código não mudam aqui: a forma do schema,
o nome dos campos novos e a versão dos requisitos entram na PR de implementação, e até lá nada
valida escopo geral.

**Fica aberto.** Ajuda geral, porque a `ajuda` mora dentro do campo do playbook. Input geral: só
`bancos-b3` declara as ações fora da tesouraria. Observação que o autor dá como geral, como o
crescimento na perpetuidade, continua só no caderno. M-005 em commodities e `modelo` em M-010 e em
M-020 se decidem item por item.

**Ordem.** A implementação vem antes da sonda da `ddm` da parte Susep (D-133), para o playbook
`seguradoras-b3` nascer declarando conceitos.

**Descartado.**
- Listar os playbooks um a um em cada item geral: cada playbook novo obrigaria a editar os itens, o
  nome do campo continuaria prendendo oito mecanismos, e nada marcaria o item como geral.
- Igualar os nomes dos campos: quebra engine, fixtures e a seção 9 dos requisitos, e afirma que a
  taxa de bancos e a dos outros dois playbooks são a mesma coisa, o que não foi conferido.
- Lista de exceção por item: é a lista de playbooks ao contrário, e envelhece do mesmo jeito.
- Começar o cálculo pelo geral e só depois ir para o grupo: o modelo depende do grupo, e a
  classificação já vem antes de qualquer cálculo (RF-201, RF-202).

### D-136. Ativo sem playbook continua sem cálculo e recebe o levantamento geral (emenda o RF-203)

**Decisão.**

1. Ativo sem playbook correspondente continua sem cálculo.
2. No lugar de só rejeitar, a ferramenta entrega o levantamento geral: os itens de escopo geral
   (D-135), os playbooks que existem e a informação de que nenhum cobre o ativo. Não sai número.
3. Cálculo por engine genérica, para qualquer ativo, não entra. Volta a ser avaliado quando a
   `fcff_normalizado` estiver escrita e a premissa B1 (o que é o fluxo livre) estiver respondida.
4. O texto do RF-203 muda na PR de implementação da D-135.

**Motivo.** O curador pediu em 13/12/2026 que a ferramenta calcule qualquer ativo de forma geral
quando não houver conhecimento de grupo. Não há impedimento de restrição permanente: o risco é de
qualidade do número. Nenhuma engine genérica existe nem está na lista da seção 5.5 dos requisitos, e
a `fcff_normalizado` é o modelo de commodities. A pergunta que uma engine genérica teria que
responder é a B1, que está aberta. E um cálculo genérico precisaria de lista dos setores em que é
proibido (instituição financeira, seguradora, concessão com prazo, produtora de commodity), o que
exige classificar o ativo de todo jeito. O levantamento dá utilidade sem número sem metodologia.

**O que não é caso desta decisão.** Ativo que cabe num playbook existente cuja engine ainda não foi
escrita tem playbook: o que falta ali é a engine.

**Descartado.**
- Manter o RF-203 como está: o usuário fica sem nada, com conhecimento geral disponível.
- Cálculo geral agora, em modo de precisão reduzida com aviso obrigatório (RF-105): pede engine
  nova e a resposta da B1, e é o caminho mais curto para número errado com aparência de correto.

### D-137. Fala de autor sobre característica permanente de uma empresa é candidata a nota de ativo (estende a D-112, dentro da D-096)

**Decisão.**

1. A classificação do inventário ganha a forma de saída "nota de ativo": fala que descreve
   característica estrutural e permanente de uma empresa.
2. A fala é só a pista. A nota é proposta depois de conferida no documento da companhia, e a
   `fonte` da nota é o documento, como manda a D-096.
3. A nota não leva valor de premissa (RF-112, RP-006), não amplia modelo nem altera regra dura
   (RF-109), e passa pelos filtros de texto. Circunstância com prazo é evento (RF-110), e não nota.
4. Entra só o que o curador aprovar ou editar, item por item, por commit (D-112).
5. O nome do relatório de cada banco, que hoje está dentro do `onde_olhar` de H-001, H-002 e H-003
   e do `onde_encontrar` de `bancos-b3`, fica como está, e vira questão aberta no `AGENTS.md`.

**Motivo.** A camada de ativo existe desde a D-019 e nunca recebeu conteúdo: não há nota nem evento
em `conhecimento/`. O fluxo da D-112 tem destino para mecanismo, heurística, `onde_encontrar`,
`ajuda`, validador, faixa e caderno, e nenhum é de ativo. Os exemplos que o curador deu em
13/12/2026, de banco com carteira concentrada num setor, são característica de empresa.

**O que esta decisão não muda.** Opinião sobre empresa específica continua etiquetada no inventário
e nunca vira conhecimento (D-112, D-117). Número de premissa por empresa continua só no caderno
(D-115). A condição 2 da exceção 2 da RNF-013, no `CLAUDE.md`, passa a citar o texto de nota de
ativo na PR de implementação da D-135.

**Descartado.** Nota escrita direto da fala, sem documento: a fonte que sustenta nota de ativo é o
documento da companhia sobre ela mesma (D-096), e fala de terceiro sobre a empresa não é isso.

### D-138. Quatro conceitos de premissa e a reclassificação dos mecanismos para a camada geral (aplica a D-135)

**Decisão.**

1. Os playbooks declaram quatro conceitos, cada um em uma premissa:

| Conceito | `bancos-b3` | `commodities-b3` | `transmissao-energia-b3` |
|---|---|---|---|
| `taxa_de_desconto` | `custo_capital_proprio_ke` | `taxa_desconto` | `taxa_desconto` |
| `crescimento_na_perpetuidade` | `crescimento_perpetuidade` | `crescimento_perpetuidade` | não tem |
| `horizonte_de_projecao` | `horizonte_anos` | não tem | não tem |
| `retorno_projetado` | `roe_projetado_por_ano` | não tem | não tem |

2. Passam a escopo geral, sem mudança de texto:
   - sem conceito: M-001, M-002, M-004 e M-011;
   - com o conceito `taxa_de_desconto`: M-003, M-013, M-014 e M-018;
   - com o conceito `crescimento_na_perpetuidade`: M-008 e M-009;
   - com o conceito `horizonte_de_projecao`: M-006, M-007 e M-012;
   - com o conceito `retorno_projetado` e o modelo `ddm`: M-020.
3. Continuam com lista de playbooks, só `bancos-b3`: M-005, M-010, M-015, M-016, M-017, M-019, H-001, H-002 e H-003. M-005, M-010 e M-017 entram na lista de `seguradoras-b3` quando esse playbook existir.
4. Fica registrado um limite da D-135: item que depende de dois conceitos ao mesmo tempo não cabe no escopo geral. Hoje é um caso, o M-017, e a D-135 não muda por ele.
5. Se a implementação precisar trocar o nome de um conceito, a PR diz qual e por quê, e o curador aprova antes do merge.

**Motivo.** O curador aprovou a tabela em 13/12/2026, item por item, como manda a D-135. A base é a leitura do estudo `docs/pesquisa/estudo-camadas-geral-grupo-ativo-2026-12.md` e a varredura dos dez inventários feita no mesmo dia, cujo relatório está fora do git, em `ingest/runs/_estudo-camada-geral-2026-12-13/relatorio-parte2.md`. Nela o mesmo autor volta à taxa de desconto em quatro runs, à perpetuidade em cinco, ao horizonte em três e à premissa como escolha de quem calcula em três, inclusive em vídeos de seguradora e num vídeo geral. Pela D-129 é uma fonte só. O M-020 só aparece em vídeo de banco, e entra como geral porque o texto dele não fala de banco.

**Por que três itens de conceito geral ficam com lista.** O M-005 diz que a empresa não tem prazo para acabar, o que é falso em transmissão, onde o fluxo termina no vencimento da concessão (R-002), e esbarra na reserva finita em commodities (R-204). O M-010 fala de dividendo e de patrimônio, que a `fcff_normalizado` não projeta, e pelo conceito de perpetuidade apareceria em commodities. O M-017 depende da taxa e da perpetuidade ao mesmo tempo: pelo conceito da taxa apareceria em transmissão, que não tem perpetuidade (R-001).

**Efeito.** `commodities-b3` passa de zero para dez mecanismos e `transmissao-energia-b3` de zero para oito. `bancos-b3` continua com os vinte.

**Descartado.** Apontar o M-017 para o conceito de crescimento na perpetuidade: tiraria o item do campo da taxa, onde o curador o pôs. Lista de exceção por item: já descartada na D-135.

## Sessão de 15/12/2026

### D-139. O comando recebe o ativo e diz o que cada camada trouxe, o levantamento geral é comando próprio, e conceito de playbook sem item reprova (aplica a D-135 e a D-136, revisa a D-123)

**Decisão.**

1. O arquivo de entrada ganha `ativo`, opcional, na raiz: o ticker, em maiúsculas e dígitos. Sem
   ele, as camadas de nota de ativo e de evento saem como não consultadas, o que é diferente de
   consultadas e vazias.
2. O resultado ganha `ativo` e `cobertura_por_camada`, com as quatro camadas na ordem da seção 1.4,
   cada uma com a situação por extenso e os itens, e cada item com tipo, `id` e campo. Geral: itens
   de escopo geral que se aplicam ao playbook e ao modelo. Playbook: itens com lista e heurísticas
   embutidas. Nota de ativo: notas do ativo sem `playbook` ou com o playbook do cálculo. Evento:
   eventos do ativo com `validade_ate` igual ou posterior à data do cálculo. O formato vai para a
   versão 2.
3. A data do cálculo é a do horário de Brasília e fica gravada no resultado.
4. O comando valida `conhecimento/` inteira antes de montar a cobertura, e não calcula se algo
   reprova (RF-101).
5. Nota do ativo que restringe os modelos e não inclui o modelo pedido faz o comando recusar o
   cálculo (RF-109, RF-206).
6. `id` e nome de campo copiados da base para o resultado passam pelos três filtros de texto. O que
   não passa aborta.
7. O levantamento geral é `bun run levantamento <ativo>`. Não recebe playbook nem modelo, não
   calcula, e grava em `analises/` sem sobrescrever. Traz os itens de escopo geral com conceito e
   modelo, os playbooks em ordem alfabética, as notas e os eventos vigentes do ativo, e a
   integridade da D-122. O comando não classifica ativo: a falta de playbook é declarada por quem
   pede, e o resultado diz isso. Ele recusa ativo citado em `deteccao.exemplos` de playbook ou com
   nota ligada a playbook.
8. `conceito` declarado em premissa de playbook tem que ser apontado por pelo menos um item de
   escopo geral. Vale na validação da pasta e no modo arquivo.

**Motivo.** A D-135 pede a cobertura e a D-136 o levantamento, e nenhuma diz como o comando sabe o
ativo, o que faz com conhecimento inválido, nem com nota que restringe modelo. Camada vazia por
defeito de leitura afirmaria o que não se sabe (D-123). A regra do conceito fecha o achado da
inspeção da PR 2a.

**Limites.** O ticker confere forma, e não verdade. Nota se liga a um ticker, e não à empresa.
Omitir o `ativo` deixa de consultar as duas camadas, com marcação e sem trava.

**Descartado.** `ativo` obrigatório: não prova nada e poria ticker no exemplo sintético.
Levantamento como modo do `calcular`: o arquivo de entrada exige playbook e modelo. Vocabulário
fechado de conceitos no schema: cada conceito novo pediria mudança de código. Data em UTC: esconde o
evento antes do fim do dia de validade.

**Acrescentado no fechamento, pela inspeção de conformidade.** Quatro pontos que o texto aprovado
na abertura não trazia, e que a leitura hostil do resultado pediu. Ficam separados para o curador
ver o que é novo. Os quatro pontos foram aprovados pelo curador em 15/12/2026, como estão.

1. A forma do ticker é a do código de negociação da B3: quatro letras ou dígitos e um ou dois
   dígitos no fim. Com a forma solta, uma palavra qualquer em maiúsculas sairia no campo `ativo`
   do resultado como se fosse ativo. O código do fracionário, com F no fim, não passa.
2. Nota ou evento cujo `ativo` difere do ticker pedido só por caixa ou por separador faz o comando
   parar, no cálculo e no levantamento. O schema de nota e de evento não confere a forma do
   `ativo`, e sem isto a camada sairia dizendo que a base não tem nada para o ticker, com a
   restrição de modelo da nota sem efeito.
3. O erro de conhecimento diz a origem: base que reprovou na validação, ou base que passa na
   validação e fez o comando parar ao ler um item. No segundo caso a mensagem não manda rodar o
   validador, que sairia com zero.
4. A marcação de modificação do levantamento diz LEVANTADO, e não CALCULADO, porque o arquivo
   afirma que não houve cálculo.

**Stryker em `tools/calcular/`.** A inclusão de `tools/calcular/` no `mutate` do Stryker, que o
`AGENTS.md` previa para a próxima etapa que mexesse nessa pasta, foi adiada pela PR 2b por decisão
do curador em 15/12/2026, e o gatilho novo é uma PR própria logo depois da 2b e antes do código da
sonda de seguradoras, porque a 2b aumenta a lógica de proteção dessa pasta.

## Sessão de 19/12/2026

### D-140. A sonda de seguradoras: a `ddm` chama a base e o alvo do capital pelo papel, cada playbook diz qual campo seu é qual, `seguradoras-b3` é um playbook só, o capital se informa por companhia, e a Brasilprev e a Brasilseg Companhia de Seguros são as investidas de teste (aplica a D-133)

**Decisão.**

1. **Engine com nomes pelo papel e mapa no playbook.** A `ddm` passa a chamar a base da exigência e
   o alvo pelo papel deles: capital exigido = alvo de capital do ano × base de exigência do fim do
   ano. O playbook declara, por nome, qual campo seu é cada campo da engine: em `bancos-b3`, a
   Basileia alvo e os RWA; em `seguradoras-b3`, o índice de solvência alvo e o CMR. Os campos de
   `bancos-b3` não mudam de nome, nenhum item de `conhecimento/` muda, e o resultado mostra os nomes
   do playbook. O resultado do exemplo de bancos sai idêntico ao da main, e um teste afirma isso.
2. **`seguradoras-b3` é um playbook só, para seguro, previdência e capitalização (D-133).** Os
   dados que a conta pede são os mesmos nos três tipos: ROE por ano, PL, PLA, CMR, crescimento do CMR
   e alvo. O que muda é o que explica o ROE: nos cinco vídeos, o seguro se explica pelo prêmio, pela
   sinistralidade e pelo ramo; a previdência, pela taxa de gestão sobre as reservas; a capitalização,
   quase só pelo resultado financeiro. Isso entra como conhecimento, e não como estrutura: o mecanismo
   que vale para um tipo, ou para um ramo do seguro, diz isso no próprio texto, porque a fala de origem
   diz. Sem campo novo no schema. Se a lista de itens por tipo crescer a ponto de confundir, a
   separação volta como decisão.
3. **O capital se informa por companhia supervisionada.** PLA e CMR entram sempre de uma companhia
   só, como a Susep calcula. Nunca o total de um grupo nem o da holding: a Porto publica o capital
   somado de três reguladores e da liquidez da controladora, e 64% da "sobra" está na holding, que não
   tem CMR (release 3T26, p. 31; releitura do vwobczArASw, R-01). A `ajuda` do campo avisa isso.
4. **Premissas de interpretação da sonda**, no molde da `ddm` de bancos:
   - S1, PLA: o PLA da data-base é fato publicado. O ajuste é o PL menos o PLA, fato derivado de dois
     fatos publicados; a composição não é publicada. No horizonte, o ajuste fica constante em reais.
     Estado: CONVENÇÃO;
   - S2, base contábil: padrão Susep. PLA e CMR só existem nele, e a companhia diz que o dividendo das
     investidas segue essa régua (estudo, seção 6). Estado: CONVENÇÃO;
   - S3, CMR projetado por taxa informada pelo usuário, no molde do crescimento dos RWA. Estado:
     CONVENÇÃO;
   - S4, Res. CNSP 444/2022 não se modela: limite declarado do resultado (D-133).
5. **Art. 75, validador R-3xx com teste próprio (RF-506), só em `seguradoras-b3`:**
   - na entrada, o alvo de capital é pelo menos 1 em todo ano;
   - na saída, em todo ano, o PLA depois do dividendo é pelo menos o CMR, inclusive quando é o próprio
     dividendo que causaria a falta;
   - a cobertura das provisões técnicas na data-base é fato com procedência, e o cálculo é recusado
     quando ela é insuficiente. Hoje o único fato publicado é a frase da nota b.1 das demonstrações
     intermediárias do 3T26 da BB Seguridade (p. 24), sem número. A cobertura depois do dividendo,
     nos anos do horizonte, não se confere: dependeria dos ativos garantidores e das provisões de cada
     ano, que o app não modela. Vira limite declarado do resultado, como a S4: o resultado diz, junto
     do dividendo, que essa condição do art. 75 não foi conferida.
6. **Investidas de teste, data-base 30/09/2026, padrão Susep, uma companhia de cada:**
   - Brasilprev Seguros e Previdência, para previdência: PL (Tabela 33, p. 37), PLA e CMR (Tabela 34,
     p. 38) da Análise do Desempenho 3T26 da BB Seguridade;
   - Brasilseg Companhia de Seguros, para seguro: PLA e CMR na Tabela 21 (p. 26) da Análise do
     Desempenho 3T26; PL e lucro próprios na nota c.1.2 das demonstrações contábeis intermediárias do
     3T26 da BB Seguridade, nas linhas "SUSEPGAAP" (lucro na p. 31, PL na p. 32, numeração impressa),
     separados da Aliança do Brasil, que tem nota própria (c.1.3).
   O PL e o lucro da Tabela 20 da Análise do Desempenho não se usam: não batem com a soma das duas
   companhias da nota c.1. Não se soma o capital de duas companhias.
7. **Fora da sonda:** o comando `bun run calcular` continua só com `bancos-b3` (D-123). Resseguro,
   saúde, banco, serviços, a holding (`sotp`) e o comando de seguradoras são decisões posteriores.
8. **Conhecimento que espera o playbook.** Os candidatos aprovados em 19/12 viram proposta de
   redação depois que a sonda criar `seguradoras-b3`, a partir da fala de origem, item por item
   (D-112, RNF-013). São 10 itens de playbook:
   - mecanismos: o dinheiro do prêmio fica aplicado e gera resultado financeiro (a8kohRs8mgg, I-025 e
     I-027); juro mais alto, mais resultado financeiro no seguro (a8kohRs8mgg, I-010, I-056 e I-071);
     a previdência ganha pela taxa de gestão sobre o estoque (a8kohRs8mgg, I-118 e I-123); a
     sinistralidade depende do ramo, e só se compara dentro dele (ACJ1n3kj6HQ, I-076 e I-092;
     vwobczArASw, I-055; a8kohRs8mgg, I-102 e I-104); sinistralidade maior, ROE menor
     (ACJ1n3kj6HQ, I-109 e I-114); o preço cobrado por perfil de risco define o resultado (vwobczArASw, I-056 e
     I-058); a sobra de capital evita aporte, e um braço ruim pode consumi-la (vwobczArASw, I-043);
   - `onde_encontrar`: os índices da seguradora (a8kohRs8mgg, I-089; ACJ1n3kj6HQ, I-074, avisando a
     divergência entre gráfico e tabela do release da Porto); DRE e balanço por braço (a8kohRs8mgg,
     I-124); aplicações por indexador (a8kohRs8mgg, I-068).

   E 3 notas de ativo, que não dependem do playbook e podem seguir antes, pelo fluxo da NA-001
   (D-137): BBSE3, dependência do canal e do crédito do Banco do Brasil (a8kohRs8mgg, I-031 e I-033;
   4JShWApWNjI, I-049); PSSA3, quatro verticais com três reguladores (ACJ1n3kj6HQ, I-019 e I-020);
   PSSA3, concentração em seguro auto (ACJ1n3kj6HQ, I-076; 4JShWApWNjI, I-059).
9. **Como os vídeos de seguradoras foram usados**, e vale para os próximos lotes de setor:
   - o estudo do chat é régua e só tem fonte primária; o vídeo aponta, e o estudo só ganha um item
     depois de conferido em lei, norma ou documento da companhia;
   - cada item do inventário ganha a marca do tipo de operação de que fala;
   - a estrutura se decide no fim do lote, pela evidência; vídeo que chegar depois melhora conteúdo e
     não reabre a estrutura, a não ser que a contradiga.

**Motivo.** A conta de capital de banco e de seguradora é a mesma, alvo vezes base, e só mudam os
nomes; o mapa evita duplicar a `ddm` e evita renomear o que bancos já usa. Os cinco vídeos mostram que
o que diferencia seguro, previdência e capitalização é a explicação do retorno, e não os dados da
conta, e que dentro do seguro o ramo pesa mais que a companhia (três vídeos, conferido no release da
Porto, p. 12, e na Tabela 8 da BB Seguridade). Nenhum dos cinco usa o limite de capital na conta, e o
único que cita capital usa o total do grupo, que esconde onde está a sobra; por isso a regra vem da
norma (D-133) e a entrada é por companhia. Previdência e seguro são os dois tipos com o lucro
explicado de forma mais diferente nos vídeos, e as duas investidas têm PL, lucro, PLA e CMR publicados
por companhia, na mesma data-base e no mesmo padrão contábil.

**Descartado.**
- Renomear os campos de bancos para nomes genéricos: mexe em conhecimento aprovado sem ganho.
- Engine nova para seguradora: duas contas iguais divergindo com o tempo (D-133).
- Um playbook por tipo de operação: os dados da conta são os mesmos; só a explicação muda, e ela cabe
  no texto dos itens.
- Campo de tipo de operação no schema: ainda não há volume que justifique; volta se a lista crescer.
- Capital do grupo ou da holding como entrada: esconde a companhia que está no limite.
- Somar a Brasilseg e a Aliança do Brasil como uma investida de teste: o capital é exigido por
  companhia.
- Sonda só com a Brasilprev: deixaria o seguro, o tipo com mais itens aprovados, sem teste, e os
  números próprios da Brasilseg estão publicados.
- Base IFRS 17: não tem PLA nem CMR.
- Cobertura das provisões por ano como premissa do usuário: seria um número sem fonte, que daria
  aparência de conferência sem conferir nada.
- Recusar todo cálculo por não conferir a cobertura depois do dividendo: a sonda não sairia, e o
  limite declarado já mostra a quem lê o resultado o que ficou sem conferir.

**O que muda.** Nada até a sonda. A sonda cria `seguradoras-b3`, o mapa de campos, as premissas S1 a
S4, o validador R-3xx e os testes, e sobe a versão dos requisitos.

## Sessão de 20/12/2026

### D-141. A `ddm` com nomes pelo papel: os seis nomes, o mapa `campos_da_engine` no playbook, a tradução pelo campo no comando e o que "idêntico" quer dizer (aplica o item 1 da D-140)

**Decisão.** Aprovada pelo curador em 20/12/2026, na abertura da PR A da sonda de seguradoras.

1. **Os nomes pelo papel na `ddm`.** Na entrada, `rwa_atual` passa a `base_exigencia_inicial`,
   `crescimento_rwa` a `crescimento_base_exigencia` e `basileia_alvo` a `alvo_capital`. Em cada ano
   da saída, `rwa_fim` passa a `base_exigencia_fim`, `crescimento_rwa_aplicado` a
   `crescimento_base_exigencia_aplicado` e `basileia_alvo_aplicada` a `alvo_capital_aplicado`.
   `capital_exigido` já era neutro e fica. A conta não muda: capital exigido = alvo de capital do ano
   × base de exigência do fim do ano. `alvo` está na lista de gatilhos do RP-001; o nome fica porque é
   o vocabulário da D-140 e do `basileia_alvo` que já existe, nomeia a razão regulatória e não preço,
   e não aparece no resultado de bancos.
2. **O mapa mora no playbook, no bloco `campos_da_engine`, por modelo, com duas partes.** Em
   `entrada`, cada papel da engine aponta o campo do playbook que faz esse papel. Em `resultado`, cada
   papel da saída aponta o nome com que sai no arquivo de resultado. A parte `resultado` existe porque o
   nome da saída não se deriva do da entrada: `basileia_alvo_aplicada` não sai de `basileia_alvo` por
   sufixo. A lista fechada de papéis por modelo mora em `packages/conhecimento`, que não depende do
   `dominio`, e um teste em `tools/calcular` afirma que ela é igual às chaves da engine.
3. **O que o schema de playbook recusa.** Modelo do mapa fora de `modelos_habilitados` ou sem papéis
   na lista; papel fora da lista; chave fora de `entrada` e `resultado`; mapa de um modelo sem todos os
   papéis, porque o mapa de um modelo está completo ou não existe; valor de `entrada` que não é campo de
   `inputs_obrigatorios` nem de `premissas_do_usuario`; o mesmo campo do playbook em dois papéis; dois
   nomes de resultado iguais; nome de resultado que não é identificador em minúsculas, dígitos e
   sublinhado, ou que não passa pelos filtros de texto, porque é impresso no resultado. Dois campos para
   o mesmo papel são chave repetida no YAML, e a leitura já recusa. O mapa é opcional no schema:
   `commodities-b3` não habilita `ddm`, e `transmissao-energia-b3` habilita mas não tem campo que faça
   o papel de base de exigência nem de alvo de capital, e declarar a correspondência seria inventá-la.
4. **O que o comando recusa, sem calcular nem gravar.** `ddm` com playbook sem o mapa dela; mapa cuja
   tradução faria um campo do playbook alimentar dois campos da engine, como apontar um papel para
   `patrimonio_liquido_inicial`; nome de resultado igual a outra chave do ano.
5. **A tradução é pelo campo, nunca por troca de texto na mensagem.** O schema de entrada da engine é
   montado por uma função que recebe o nome de cada campo, e o comando o monta com os nomes do playbook:
   chave, caminho e mensagem saem com o nome do playbook porque foram gerados com ele. A conversão dos
   decimais, que a engine faz na ordem dela, é a mesma função exportada pela engine, chamada pelo
   comando com o rótulo do playbook antes do cálculo, inclusive com o índice da lista, como
   `crescimento_rwa[0]`. O resultado da engine é renomeado chave por chave pelo mapa, na ordem das
   chaves. Para `bancos-b3`, as mensagens de erro saem iguais às da main.
6. **Versões.** `VERSAO_ENGINE_DDM` vai de 0.1.0 a 0.2.0, porque o contrato de entrada e o de saída
   mudam (RF-505, como na D-078). `bancos-b3` vai de 0.8.0 a 0.9.0, porque ganha um bloco de estrutura.
   O documento de requisitos vai de 2.9.0 a 2.10.0, minor pelo critério da D-078, porque muda a
   estrutura do playbook, como na 2.8.0. Só o RF-102 muda de texto, e a seção 9.2 ganha o mapa.
7. **O que "idêntico" quer dizer na D-140.** O arquivo de resultado do exemplo de bancos, calculado
   com a mesma entrada na main (`b459541`) e nesta versão, é igual campo a campo, menos `calculado_em`,
   `data_do_calculo` e `integridade`, que mudam a cada execução, e menos `engine.versao`,
   `resultado.versao_engine` e `playbook.versao`, que mudam por causa do RF-505 e da versão do
   playbook. Essas três não são ignoradas: o teste afirma o valor da main e o desta versão em cada uma.
   O resultado da main é tirado do próprio commit, por `git archive`, sem rede, e fica no repositório
   como foi gravado, com o comando e o sha256 no topo do teste.

**Acrescentado no fechamento, pela inspeção de conformidade.** Fora do texto aprovado na abertura, para
o curador ver:
- A cópia da main roda com o `node_modules` copiado por `cp -a`, e não com um link para o daqui. Os
  pacotes do workspace são links relativos, e com o link a cópia rodaria o `dominio` deste checkout. O
  arquivo da main foi conferido contra uma cópia isolada assim, e só `calculado_em` mudou.
- Mapa com dois papéis do mesmo tipo trocados passa na validação e muda o cálculo sem erro. Em
  `bancos-b3` o teste de equivalência reprova a troca; em playbook novo, nada reprova. Fica como questão
  aberta no `AGENTS.md`, com prazo na PR B.

**Motivo.** É o que a D-140 pede com o menor desvio: bancos não muda de nome em lugar nenhum que o
usuário vê, a `ddm` fica pronta para receber o CMR e o índice de solvência alvo sem ser duplicada, e o
mapa é declarado pelo playbook, que é quem sabe qual campo seu faz cada papel.

**Descartado.**
- Derivar o nome da saída por sufixo: `basileia_alvo_aplicada` sairia `basileia_alvo_aplicado`, e o
  resultado não seria o da main.
- Deixar a saída com os nomes da engine: a D-140 manda o resultado mostrar os nomes do playbook.
- Nomes de banco escritos no comando: quem declara o mapa seria o comando, e não o playbook.
- Trocar o nome da engine pelo do playbook dentro do texto da mensagem: um nome que é prefixo de outro,
  ou um rótulo com índice, sairia errado sem ninguém ver.
- Ignorar as três versões no teste: o teste deixaria de dizer que elas mudaram, e por quê.
- Não subir a versão da engine: fere o RF-505.
- Mapa obrigatório em todo playbook que habilita `ddm`: obrigaria `transmissao-energia-b3` a inventar
  a correspondência.

### D-142. A `ddm` recebe o capital disponível por um papel opcional do mapa, `seguradoras-b3` tem ponto único e regras R-301 a R-306, e o que o cálculo não confere sai como limite declarado (aplica a D-140, itens 2 a 6 e 8, e a D-133; revisa o item 3 da D-141)

**Decisão.** Aprovada pelo curador em 20/12/2026, na abertura da PR B da sonda de seguradoras.

1. **O capital disponível entra por um papel opcional, `capital_disponivel_inicial`.** Sem ele a conta
   da `ddm` é a da D-114 e da D-141, sem mudança: a retenção é o capital exigido menos o PL do início
   do ano. Com ele, a engine calcula uma vez o ajuste, que é o PL inicial menos o capital disponível
   inicial, e o mantém constante em reais em todo o horizonte (S1 da D-140):
   - lucro = ROE do ano × PL do início do ano, como hoje;
   - capital exigido = alvo de capital do ano × base de exigência do fim do ano, como hoje;
   - retenção = capital exigido − (PL do início do ano − ajuste);
   - dividendo = lucro − retenção, e PL do fim = PL do início + lucro − dividendo, como hoje;
   - capital disponível do fim = PL do fim − ajuste, que é o capital exigido.
   A perpetuidade não muda, porque não usa o capital. Em cada ano saem duas chaves a mais, só quando o
   papel veio: `ajuste_capital_disponivel_aplicado` e `capital_disponivel_fim`. A subtração fica dentro
   da engine e sai desagregada (RF-504, RP-005). São duas portas para a mesma conta: `calcularDdm`, com
   o schema de entrada de hoje, que recusa a chave nova por ser objeto estrito, e
   `calcularDdmComCapitalDisponivel`, que a exige.
2. **O que a engine faz com cada sinal do ajuste.** O PLA pode ser maior que o PL pela Res. CNSP
   432/2021, e o ajuste fica negativo.
   - Ajuste negativo: a engine aceita e calcula com a mesma fórmula. O ajuste sai negativo no
     resultado de cada ano, e o PL do fim fica abaixo do capital exigido, pelo tamanho do ajuste.
   - Ajuste zero: o resultado é o da conta sem o papel, com as duas chaves a mais.
   - PL do fim de algum ano menor ou igual a zero, o que só acontece com ajuste negativo maior, em
     módulo, que o capital exigido daquele ano: a engine recusa, com erro que diz o ano, o capital
     exigido e o ajuste. O lucro do ano seguinte é ROE × PL do início, e a engine já recusa PL inicial
     que não é positivo pelo mesmo motivo. A recusa só existe na porta com capital disponível; a de
     bancos não muda.
   - Capital disponível inicial abaixo da exigência do ano 1, inclusive zero ou negativo: a engine não
     recusa. A retenção do ano 1 repõe o capital, e dividendo negativo sai marcado como aporte
     implícito (D-121).
   Cada um dos quatro casos tem teste com a conta feita fora da engine.
3. **O mapa ganha um grupo opcional, e isso revisa o item 3 da D-141.** "O mapa de um modelo está
   completo ou não existe" passa a valer para os papéis obrigatórios, que são os seis da D-141. O grupo
   opcional da `ddm` tem três papéis: `capital_disponivel_inicial` na entrada, e
   `ajuste_capital_disponivel_aplicado` e `capital_disponivel_fim` no resultado. O grupo entra inteiro
   ou não entra: o schema recusa mapa com um ou dois dos três. O resto do item 3 da D-141 vale para os
   papéis opcionais como vale para os obrigatórios. `bancos-b3` não declara o grupo, fica em 0.9.0, e o
   resultado de bancos não ganha chave.
4. **Os nomes em `seguradoras-b3`.** Na entrada: `pla_atual` faz o papel de capital disponível
   inicial, `cmr_atual` o de base de exigência inicial, `crescimento_cmr` o de crescimento da base, e
   `indice_solvencia_projetado` o de alvo de capital. No resultado de cada ano: `cmr_fim`,
   `crescimento_cmr_aplicado`, `indice_solvencia_aplicado`, `ajuste_pla_aplicado` e `pla_fim`. A
   palavra "alvo" não aparece em nome nem em texto do playbook, porque o campo sai no resultado e a
   palavra é gatilho do RP-001; um teste afirma isso. `alvo_capital` continua só dentro da engine
   (D-141, item 1).
5. **Um ponto único por playbook.** `executarDdm` fica como está e serve a `bancos-b3`. Nasce
   `executarDdmSeguradoras`, com lista fixa própria, sem parâmetro que escolha regra (RF-508). A forma
   da entrada amarra o caminho: o ponto único de bancos recusa entrada com capital disponível, e o de
   seguradoras exige. A ligação entre playbook e ponto único é a tabela do comando de cálculo, que só
   recebe seguradoras na etapa da D-123. As regras de `seguradoras-b3`:
   - R-301, validador de entrada: índice de solvência projetado de pelo menos 1 em todo ano;
   - R-302, validador de entrada: cobertura das provisões técnicas na data-base suficiente;
   - R-303, guarda de saída: PLA do fim de pelo menos o CMR do fim, em todo ano;
   - R-304, validador de entrada: crescimento da perpetuidade menor que o Ke, com a função e a
     mensagem da R-104;
   - R-305, guarda de saída: mesma base, com a função e a mensagem da R-103;
   - R-306, guarda de saída: dividendo até o lucro menos a retenção, com a conferência da R-102 e
     mensagem que fala do capital mínimo requerido.
   R-301, R-302 e R-303 são o art. 75 do item 5 da D-140, com um id por condição, para o erro dizer
   qual falhou. A R-102 fica só em bancos, com o texto de hoje, que fala em RWA. R-304 a R-306 têm id
   de seguradoras porque regra que roda precisa estar declarada no playbook que a usa (RF-506).
6. **A cobertura das provisões técnicas na data-base é o input `cobertura_provisoes_tecnicas`.** Dois
   valores fechados no validador, `suficiente` e `insuficiente`, porque o único fato publicado é uma
   frase sem número. Ausente bloqueia, `insuficiente` reprova na R-302, e nenhum valor é assumido
   (RP-003). É fato com procedência e não premissa, então não é a flag que o RF-421 proíbe. Não entra
   na engine: o ponto único recebe, confere e tira antes de calcular.
7. **Limite declarado.** `executarDdmSeguradoras` devolve `{ resultado, limites_declarados }`. Os
   limites são três, com texto fixo, e o arquivo de premissas lista os mesmos três:
   - a cobertura das provisões técnicas depois do dividendo, nos anos do horizonte, não é conferida
     (item 5 da D-140);
   - a Res. CNSP 444/2022 não é modelada (S4);
   - depois do horizonte não há CMR projetado, então a condição da R-303 não é conferida na
     perpetuidade (dentro da S3).
   Vira o RF-509: condição de regra dura que o cálculo não confere sai junto do resultado, como limite
   declarado.
8. **`multiplos_bloqueados` passa a aceitar `null`.** O schema exigia pelo menos um múltiplo, com
   motivo, e não há conteúdo de curador para seguradoras. `seguradoras-b3` declara `null`, com o
   comentário de ausência temporária, como `modos` desde a D-071, e o conteúdo volta na Etapa do
   Conhecimento. Lista vazia continua recusada: a ausência se declara, não se disfarça de lista. Com
   `null`, o playbook não bloqueia múltiplo nenhum, e isso fica dito no `AGENTS.md`. Nenhum agente
   escreve métrica nem motivo (RNF-013).
9. **O que o playbook traz, e de onde.** Detecção por `regulador: SUSEP`, sem `exemplos`, porque
   BBSE3 e PSSA3 não são calculáveis e listá-las faria o levantamento recusar os tickers.
   `nome_exibicao` "Seguradoras, Previdência Aberta e Capitalização" e `fonte` "Resolução CNSP
   432/2021; decisões D-133 e D-140 do projeto". As `ajuda` de PLA e de CMR, aprovadas pelo curador
   com este texto, a de CMR trocando o nome: "É o patrimônio líquido ajustado de uma companhia
   supervisionada pela Susep, uma só, como a Susep calcula. O total de um grupo ou o da holding não é
   este número." Os cinco `onde_encontrar` que o RF-103 exige são redigidos a partir dos documentos
   conferidos, com documento e página ao lado, e só entram depois de aprovados pelo curador, um por
   um, sem generalizar além do que foi conferido. As `ajuda` de Ke e de perpetuidade de bancos não
   são copiadas, e `composicao_disponivel` não é declarada. Nenhum mecanismo, heurística ou nota novo
   (item 8 da D-140).
10. **Arquivo de premissas de seguradoras**, `docs/premissas-de-interpretacao-ddm-seguradoras.md`, no
    molde do da `ddm`. S1, S2 e S3 ficam na seção BLOQUEANTE com estado CONVENÇÃO. S4 e os outros dois
    limites ficam numa seção de limites declarados. As premissas da engine que seguradoras herda ficam
    apontadas para o arquivo da `ddm`, sem cópia.
11. **Testes com as duas investidas** do item 6 da D-140, com a fonte de cada número no teste. O que
    não vem do documento, ROE por ano, crescimento do CMR, índice projetado, Ke, crescimento e ROE da
    perpetuidade, fica marcado como valor de teste. A quantidade de ações é valor de teste, total 1 e
    tesouraria 0, e o teste afirma só o valor do patrimônio.
12. **M-005, M-010 e M-017 passam a `playbooks: [bancos-b3, seguradoras-b3]`**, sem mudar o texto,
    cada um em commit próprio, com a linha dele na tabela da D-138.
13. **Versões.** `ddm` de 0.2.0 a 0.3.0, porque o contrato de entrada e o de saída ganham campo
    (RF-505). `bancos-b3` fica em 0.9.0. `seguradoras-b3` nasce em 0.1.0. Requisitos de 2.10.0 a
    2.11.0, minor pelo critério da D-078: o RF-102 ganha o grupo opcional, nasce o RF-509, a tabela de
    validadores ganha R-301 a R-306, e a seção 9 ganha o playbook novo. O teste de equivalência de
    bancos continua comparando com o arquivo gravado pela main em `b459541`, sem tocar nele; as linhas
    que afirmam a versão desta branch passam de 0.2.0 a 0.3.0.
14. **Conferência documental.** Os dois documentos da BB Seguridade do 3T26 foram baixados em
    20/12/2026 e o sha256 de cada um bateu com o registrado na conferência de 08/12. Todos os números
    de teste foram conferidos neles. A página 24 que o item 5 da D-140 cita para a nota b.1 é a página
    do arquivo; a numeração impressa é 22. O PL da Brasilseg Companhia de Seguros no padrão Susep,
    2.327.449 em R$ mil, está na p. 32 impressa, que é a p. 34 do arquivo.

**Motivo.** A S1 pede que a engine saiba o PLA, e `bancos-b3` não tem campo que faça esse papel:
obrigar bancos a mapear seria inventar a correspondência, o que a D-141 recusou para transmissão. O
grupo opcional deixa bancos como está e põe os nomes da Susep no resultado de seguradoras. O ponto
único por playbook não mexe na assinatura que bancos usa, e não há parâmetro que, errado, pule o art.
75. O limite declarado viaja com o número desde já, para o comando só copiar quando chegar.

**Descartado.**
- Campo opcional de nome fixo, fora do mapa: o nome da Susep some do campo e do resultado, e o comando
  de bancos reprovaria, porque exige que toda chave da engine seja campo do playbook.
- A engine receber o ajuste já calculado: a subtração sairia da engine para um chamador que ainda não
  existe, e o número deixaria de ser desagregado.
- Conta por fora da engine: é a engine duplicada que a D-133 recusou.
- Apontar um papel obrigatório para `patrimonio_liquido_inicial` em bancos: o item 4 da D-141 proíbe.
- Recusar ajuste negativo: a norma permite PLA maior que PL, e a conta é a mesma.
- Calcular com PL do fim menor ou igual a zero: o lucro do ano seguinte sairia de um PL que não é
  positivo, o que a engine já recusa na entrada.
- Exigir capital disponível inicial positivo ou acima do CMR na data-base: a D-140 não pede, e a
  falta aparece na retenção do ano 1, que repõe o capital. O ano só sai marcado como aporte implícito
  quando ela passa do lucro.
- Um ponto único que recebe o id do playbook: muda a assinatura de bancos, e o id errado pularia o
  art. 75.
- Seguradoras rodando R-102 a R-104 com os ids de bancos: regra que roda sem estar no playbook, e a
  R-102 falaria de RWA para seguradora.
- Um id só para o art. 75: o erro não diria qual das três condições falhou.
- Limite declarado só no arquivo de premissas: até a etapa da D-123 nenhum resultado diria o limite.
- Afrouxar o `onde_encontrar` obrigatório: o RF-103 é proteção, e o texto tem fonte conferida.
- Escrever múltiplo bloqueado para satisfazer o mínimo do schema: é conhecimento analítico sem fonte.
- Versão nova de `bancos-b3`: o arquivo não muda.

**O que muda.** `packages/dominio`: a engine `ddm`, os validadores de seguradoras e o ponto único
deles. `packages/conhecimento`: o grupo opcional do mapa e `multiplos_bloqueados` nulo.
`tools/calcular`: a tradução pelo mapa entende o grupo opcional; o comando continua recusando
`seguradoras-b3` (D-123). `conhecimento/`: o playbook `seguradoras-b3`, uma fixture inválida e a linha
`playbooks:` de três mecanismos. Documentos: o arquivo de premissas de seguradoras, os requisitos 2.11.0
e o `AGENTS.md`.

**Acrescentado na aprovação dos `onde_encontrar`, pelo curador, em 20/12/2026.** O item 9 dizia que os
cinco `onde_encontrar` seriam redigidos a partir dos documentos conferidos. Quatro foram, e o curador
aprovou os quatro como estavam: `patrimonio_liquido_inicial`, `pla_atual`, `cmr_atual` e
`cobertura_provisoes_tecnicas`. O de `acoes_ex_tesouraria` não tinha como: a quantidade de ações da
Brasilprev e a da Brasilseg Companhia de Seguros não aparecem na Análise do Desempenho nem nas
demonstrações contábeis intermediárias do 3T26 da BB Seguridade, que trazem só o percentual de
participação em ações ON, em ações PN e no total (nota 7.a das demonstrações, p. 26 impressa). Por
decisão do curador, o texto desse campo é o do `onde_encontrar` de `acoes_ex_tesouraria` de
`bancos-b3`, sem mudar uma palavra, com duas frases dele no fim, que dizem que o quadro Composição do
Capital foi conferido em ITR e DFP de banco, e não de seguradora, e que investida de holding que não é
companhia aberta não aparece com quantidade de ações nos documentos da controladora. A `ajuda` de
`acoes_ex_tesouraria` de `bancos-b3` não entra em `seguradoras-b3`.

**Acrescentado no fechamento, pela inspeção de conformidade.** Fora do texto aprovado na abertura, para
o curador ver:
- O ponto único de bancos, `executarDdm`, aceita os números de uma seguradora quando alguém tira o PLA
  e a cobertura da entrada e põe o CMR e o índice de solvência nos papéis da base e do alvo: calcula com
  a retenção medida contra o PL e sem R-301, R-302 e R-303. A entrada de seguradora inteira ele recusa,
  por chave desconhecida, e o comando só roda `bancos-b3` (D-123). Nada no código liga o playbook ao
  ponto único dele. Fica como questão aberta no `AGENTS.md`, com prazo na etapa que ligar o comando para
  `seguradoras-b3`.
- A cobertura das provisões técnicas chega ao ponto único como um de dois valores, sem a procedência. A
  procedência de fato é exigida pelo arquivo de entrada do comando, que ainda não aceita
  `seguradoras-b3`. Nos testes, a fonte está escrita ao lado do valor. Questão aberta, mesmo prazo.
- Os três limites declarados saem do ponto único, e nada ainda os grava num resultado, porque o comando
  não calcula seguradoras. Quem escrever esse caminho leva os limites junto do dividendo (RF-509), com
  teste. Questão aberta, mesmo prazo.
- PLA da data-base abaixo do CMR, zero ou negativo passa pelo ponto único, como o item 2 decidiu: a
  retenção do primeiro ano repõe o capital, e o ano só sai marcado em `aporte_implicito` quando ela
  passa do lucro. A inspeção tentou em
  runtime com PLA de 400 contra CMR de 500, com zero e com negativo, e os três calcularam. Não é
  questão aberta: está decidido, e fica dito aqui para quem ler o resultado de uma companhia nessa
  condição.
- O sinal de detecção `regulador: SUSEP` vale também para ressegurador local, que a D-140 deixou fora, e
  o playbook não tem `nao_confundir_com`. O texto do critério é do curador. Questão aberta.
- Chamado sem os nomes do mapa, o ponto único rotula o erro de conversão com o nome do papel, como
  `alvo_capital[0]`. Pela tradução do comando o rótulo é o nome do playbook. O ponto único de bancos
  tem o mesmo padrão desde a D-141.
- O texto do art. 75 da Resolução CNSP 432/2021 e o do art. 5º da Resolução CNSP 444/2022, citados nos
  motivos das regras e nos limites, vieram da D-133, da D-140 e do estudo de 12/2026. A norma em si não
  foi aberta nesta etapa.
- O motivo das regras R-301, R-302, R-303 e R-306 passou a ser afirmado inteiro em teste, depois da
  reaplicação à mão dos sobreviventes do Stryker.
- O helper `mensagemDoPlaybook`, de `mensagens-do-playbook.test.ts`, achava a mensagem em bloco dobrado
  pela primeira linha igual do arquivo. Com duas mensagens assim no mesmo playbook, devolvia a primeira.
  Corrigido na etapa, porque o teste das regras de `seguradoras-b3` depende dele.
- As seções 2.1 e 8 dos requisitos continuam falando em três setores e em três playbooks. A etapa não
  mexeu nelas: a aprovação cobria o RF-102, o RF-509, a tabela de validadores e a seção 9.

**Acrescentado na revisão do PR #41, aprovado pelo curador em 20/12/2026.** A revisão automática do PR
achou um defeito na R-303, e a conferência dele achou outro ao lado.
- **A ordem da conta.** A guarda refaz o PLA do fim na ordem em que a engine fecha o ano, (PL do
  início + lucro − dividendo) − ajuste, e compara com o declarado sem folga nenhuma. Antes refazia
  tirando o ajuste primeiro. Cada soma arredonda em 34 dígitos, as duas ordens dão número diferente na
  última casa, e a comparação exata recusava resultado certo da engine.
- **A regra do limite.** Na comparação com o CMR do fim, a guarda aceita o PLA refeito abaixo do CMR só
  até o erro máximo de arredondamento das operações da conta daquele ano. Acima disso reprova, como
  antes. O limite sai da precisão de 34 dígitos e do tamanho dos números do próprio ano, e não tem
  número escolhido por ninguém.
- **A fórmula.** Para um número que não é zero, com a primeira casa significativa na posição 10^e, a
  meia unidade na 34ª casa é 5 × 10^(e − 34): é o máximo que o arredondamento de um resultado desse
  tamanho tira ou põe. Para zero é zero. Entre o capital exigido e o PLA do fim a engine faz seis somas
  ou subtrações, e o limite do ano é a soma das seis meias unidades:
  1. PL do início − ajuste;
  2. a retenção, capital exigido − (PL do início − ajuste);
  3. o dividendo, lucro − retenção;
  4. PL do início + lucro;
  5. o PL do fim, (PL do início + lucro) − dividendo;
  6. o PLA do fim, PL do fim − ajuste.
  A guarda refaz a 1, a 4, a 5 e a 6 com os números do ano e toma o dividendo do ano na 3. A retenção
  ela não refaz, porque a retenção sai do capital exigido, que é o que está em conferência: usa o teto
  do tamanho dela. A retenção é o lucro menos o dividendo, a menos do arredondamento, então tem no
  máximo uma casa a mais que o maior dos dois, e a meia unidade dela é no máximo
  5 × 10^(e + 1 − 34), com e do maior entre o lucro e o dividendo. Com lucro e dividendo zero, é zero.
- **O porquê.** Índice de solvência igual a 1 é entrada válida pela R-301. Com índice 1 o capital
  exigido é o próprio CMR do fim, sem arredondamento, e com índice maior é pelo menos ele. O PLA do fim
  que a engine declara sai do capital exigido por aquelas seis operações, e cada uma pode errar meia
  unidade na 34ª casa do resultado dela. Somados, os erros deixam o PLA do fim abaixo do CMR na última
  casa em parte dos anos, e a guarda recusava entrada válida. Arredondamento na 34ª casa não é a falta
  de capital do art. 75.
- **O tamanho, num caso de teste.** PL, PLA e CMR da Brasilprev em 30/09/2026, índice 1, ROE 0,17 e
  crescimento do CMR 0,05 em todo ano, que são valores de teste. No ano 23 o PLA do fim fica
  5 × 10^-27 abaixo do CMR do fim, em R$ mil, e o limite do ano é 1,2 × 10^-26: quatro resultados na
  casa dos milhões, com meia unidade de 5 × 10^-28 cada, e dois na casa das dezenas de milhões, com
  5 × 10^-27 cada. Um centavo é 10^-5 em R$ mil. Para o limite chegar a um centavo, algum número do
  ano teria que chegar a 10^27 em R$ mil.
- **A mensagem.** A recusa pela comparação com o CMR passa a dizer também quanto falta e o limite do
  ano. O texto da R-303 no playbook não muda.
- **Os testes.** Os dois casos da revisão passam pelo ponto único sem mudança no resultado. Os casos
  com índice 1 passam, e entre eles há anos com o PLA do fim abaixo do CMR do fim. Engine adulterada
  que tira um centavo do PLA do fim reprova. O limite do caso acima é afirmado com o número inteiro, e
  uma falta de uma unidade na última casa acima do limite reprova.
- **Descartado.** Folga fixa, em reais ou em percentual: é número escolhido por julgamento. Tomar a
  retenção declarada no resultado para medir o tamanho dela: é número fora da conta refeita, e uma
  engine com defeito aumentaria o limite por ele. Copiar o capital exigido para o PLA do fim na engine:
  a identidade deixaria de ser conferível e viraria verdadeira por atribuição. Exigir índice maior
  que 1 na R-301: recusa entrada que a regra aceita.
- **A ordem das regras de entrada.** No `executarDdmSeguradoras` a ordem é schema, R-301, R-302,
  R-304, conversão dos decimais, engine, R-303, R-306, R-305, que é a do `executarDdm` de bancos.
  Antes a conversão rodava logo depois do schema. Ela não só lê os decimais: calcula um mais Ke e
  exige que seja positivo. Com Ke "-1" a entrada saía com o `RangeError` da conversão, e não com a
  recusa da R-304, que é a que diz a regra, os valores e o motivo (RF-507). Com a R-301 antes da
  conversão, é ela que lê primeiro um índice de solvência que não é decimal. Por isso o ponto único
  passa a ela o nome que o playbook dá ao campo, só para o rótulo desse erro, e a palavra "alvo" não
  chega à mensagem (item 4). O nome não liga nem desliga nada (RF-508). Consequência da ordem: entrada
  com índice abaixo de 1 num ano e texto que não é decimal num ano seguinte sai pela R-301, e não pelo
  erro de decimal.
- **O limite com entrada fora de escala, questão aberta.** O limite cresce com o tamanho dos números
  do ano, e nada na entrada limita esse tamanho. A segunda revisão do PR apontou a consequência, e ela
  foi reproduzida pelo ponto único: PL 1.000.000, PLA 500, CMR 500, crescimento do CMR 0,2, índice 1,
  um ano, e ROE de 10^33. O lucro é 10^39, a retenção é 100, e o dividendo, que é o lucro menos a
  retenção, arredonda em 34 dígitos para o próprio lucro. O ano fecha com PL do fim de 1.000.000 e PLA
  do fim de 500 contra CMR do fim de 600. Faltam 100, o limite do ano é 6.000.000, e nem a R-303 nem a
  R-306 recusam. No mesmo caso, com ROE de 10^30 a retenção ainda cabe nos 34 dígitos e o PLA do fim é
  600, e com ROE de 10^34 a engine recusa, porque o PL do fim fica em zero.
  Só acontece com entrada fora de escala. Fechar pede um teto, no tamanho da entrada ou no próprio
  limite, e um teto é número escolhido. A engine não conhece a unidade dos valores, se reais, milhares
  ou milhões, então também não tem como dizer o que é uma falta material. Fica como questão aberta,
  ligada à R1 da `ddm` (a escala das frações não é conferida,
  `docs/premissas-de-interpretacao-ddm.md`), para decidir quando o comando rodar seguradoras (D-123,
  D-140 item 7). O código da R-303 não mudou por causa dela.

### D-143. Os três `onde_encontrar` de seguradoras viram heurísticas de leitura, sem aviso de companhia, e os dez itens de conhecimento da D-140 entram com texto aprovado (revisa o item 8 da D-140)

**Decisão.** Aprovada pelo curador em 22/12/2026, junto com os dez textos, item por item (D-112).

1. **`onde_encontrar` vira heurística de leitura.** Os índices da seguradora, a DRE e o balanço por
   braço e as aplicações por indexador, que o item 8 da D-140 listava como `onde_encontrar`, entram
   como H-004, H-005 e H-006, em `conhecimento/heuristicas/`, com `playbooks: [seguradoras-b3]` e
   `campo_relacionado: roe_projetado_por_ano`.
2. **O aviso da divergência da Porto sai do texto de setor.** O gráfico da página 8 do release do 3T26
   traz índice combinado de 90,5% para a vertical de seguros, e a tabela da página 12 traz 87,7%. É
   fato de uma companhia, e se for registrado vira nota de ativo (D-137). A H-004 aponta só a página 8,
   que fecha com a DRE gerencial da página 12.
3. **O motivo de olhar vem de fala de autor.** Heurística de leitura sem fala que diga por que olhar
   não entra, e o motivo não se completa com conhecimento do agente. A fala do motivo pode ser de
   outro vídeo do lote, com as duas origens na proposta: na H-005, o lugar vem do a8kohRs8mgg, I-124,
   e o motivo, do vwobczArASw, I-043. A frase "A projeção do ROE muda com isso" é a ligação com a
   conta, que a D-131 pede, e não é fala de autor.
4. **O I-056 do a8kohRs8mgg deixa de ser origem do mecanismo do juro.** A fala é sobre a cotação das
   seguradoras cair menos, e preço não vira conhecimento (D-112). O M-022 fica com I-010 e I-071.
5. **Os sete mecanismos** são M-021 a M-027, com `playbooks: [seguradoras-b3]`. O M-027, da sobra de
   capital, liga a `indice_solvencia_projetado`, porque `pla_atual` é input, e mecanismo só aponta
   premissa do usuário (RF-125). Os outros seis ligam a `roe_projetado_por_ano`.

**Conferência nos documentos do 3T26**, feita pelo chat de arquitetura em 22/12/2026, sem conferência
às cegas por outra IA:

- BB Seguridade, Análise do Desempenho, sha256
  `e4c167e0d2db679eedc00e2feca02c05924f5e07fd372b8ad0ce3c6882a9d59f`: índices da Brasilseg na Tabela 8,
  p. 13, com as fórmulas no glossário, p. 69; aplicações consolidadas por indexador na Figura 10, p. 7;
  DRE e balanço próprios da Brasilseg, da Brasilprev, da Brasilcap, da Brasildental e da BB Corretora;
- Porto, Release de Resultados, sha256
  `2c2d7c59053a2252b542eb8d8a6edbc93aef4dd9412c22552e268a4c5e9d2c4e`: índices da vertical de seguros na
  p. 8, com comercialização no lugar de comissionamento e com as despesas separadas em operacionais,
  administrativas e tributos; DRE gerencial por vertical na p. 35. O release não traz balanço
  patrimonial por vertical, e por isso a H-005 diz "em alguns grupos".

**Motivo.** `onde_encontrar` pertence a um campo do playbook que recebe o dado, e o que os autores
apontam são quadros para ler, que nenhum campo recebe. A heurística diz onde olhar, o que verificar e
por que importa. Aviso de uma companhia em texto de setor valeria para todas as seguradoras.

**Descartado.** Criar campo no playbook só para receber o índice ou o indexador: a conta não usa
nenhum dos dois. Dizer que as aplicações que perdem com a marcação a mercado são as prefixadas: o
autor aponta para o quadro e não diz quais são (RNF-013).

**Acréscimo, revisão do PR 42, 22/12/2026.** A revisão apontou quatro textos que diziam mais do que a
conta ou a fala sustenta, e a releitura achou o mesmo defeito num quinto. O curador aprovou a redação
nova dos cinco:

- **M-021.** Só parte do prêmio fica guardada para sinistro: ele também paga comissão e despesa. E o
  rendimento entra no resultado financeiro, em vez de ser o resultado financeiro inteiro.
- **M-025 e H-004.** A queda do lucro e do ROE ganha a condição "com o resto igual, inclusive o
  resultado financeiro". Na Porto Saúde, nos nove meses de 2026 contra os de 2025, o índice combinado
  subiu de 89,6% para 91,7% e o lucro também subiu, de 411,4 para 443,5 milhões, com o resultado
  financeiro e patrimonial indo de 146,1 para 263,3 milhões; o ROAE caiu de 27,9% para 24,0%
  (release do 3T26, p. 16).
- **H-004.** Os índices são da operação de seguros. O playbook também cobre capitalização, em que não
  há sinistro.
- **H-005 e M-027.** A conta é de uma companhia supervisionada só (D-140 item 3), e os dois textos
  passavam o efeito de um braço sobre o grupo para a premissa da companhia. A H-005 passa a mandar ler
  o resultado da companhia separado do resultado do grupo, e o M-027 diz que a sobra do grupo não é a
  da companhia.

A condição e a separação entre grupo e companhia não são fala de autor: são limite do texto, tirado da
conta e do estudo, para a fala não valer além do que ela cobre.

## Sessão de 26/12/2026

### D-144. O lote de vídeos de bancos de dezembro: onze itens de conhecimento com texto aprovado, a classe "guardado" na triagem, a leitura crítica no relatório, o teste de equivalência deixa de comparar a lista de itens de conhecimento, e a taxa embutida na cotação continua fora (aplica a D-112, a D-113, a D-115, a D-117 e a D-137; revisa o item 7 da D-141)

**Decisão.** Os onze textos e as duas entradas de caderno foram aprovados pelo curador em 23/12/2026, item
por item (D-112), e o texto desta decisão, com a mudança no teste do item 7, em 26/12/2026.

1. **A triagem ganha a classe "guardado".** Opinião e fala de preço que trazem critério e motivo ditos
   não se classificam como "nada". Viram candidato, apoio de candidato, ou guardado, que é o critério
   sem lugar no app hoje. Guardado não entra na base: fica no relatório de candidatos, em
   `ingest/runs/`, fora do git. A conclusão sobre a empresa e a decisão de compra continuam fora (RP-001,
   RP-002). O relatório olha a história da empresa, e não só o número do período.
2. **Leitura crítica no relatório de candidatos.** Vídeo de autor que o curador não acompanha, e vídeo
   cujo método o curador pede para testar, ganha no relatório: conferência dos fatos no documento da
   companhia e em fonte de fora, teste do raciocínio, argumento contrário omitido, suposição não dita e
   interesse comercial dito no vídeo. Cada ponto diz se é fato lido em fonte, conta do agente ou
   inferência do agente. Em vídeo com mais de uma voz, o inventário marca a voz de cada item. A leitura
   crítica é observação do argumento, e não entra na base.
3. **Trecho que não vem da fala é marcado e aprovado como tal.** A proposta de redação diz, bloco a
   bloco, o que vem do documento da companhia, o que é condição tirada da conta e o que é aritmética
   sobre a fala. O `onde_olhar` de heurística vem do documento, conferido nos relatórios de cada
   companhia citada. É a regra do item 3 da D-143, estendida.
4. **Os onze itens**, com o vídeo e os itens do inventário de origem:

   | Item | Forma | Onde entra | Origem |
   |---|---|---|---|
   | M-028 | mecanismo | `bancos-b3`, `roe_projetado_por_ano` | WO1rJFJiZrE, I-048, I-050, I-051 |
   | M-029 | mecanismo | `bancos-b3`, `roe_projetado_por_ano` | WO1rJFJiZrE, I-020, I-039, I-040 |
   | M-030 | mecanismo | escopo geral, `retorno_projetado` | WO1rJFJiZrE, I-017, I-018 |
   | M-031 | mecanismo | `bancos-b3`, `custo_capital_proprio_ke` | WO1rJFJiZrE, I-028, I-029, I-030, I-062 |
   | M-032 | mecanismo | `bancos-b3`, `roe_projetado_por_ano` | w9QEkLO0z44, I-015, I-018, I-020, I-021 |
   | M-033 | mecanismo | `bancos-b3` e `seguradoras-b3`, `base_nominal_ou_real` | HQo6xp1lhzw, I-036, I-040 |
   | M-034 | mecanismo | `bancos-b3` e `seguradoras-b3`, `crescimento_perpetuidade` | HQo6xp1lhzw, I-031, I-032 |
   | H-007 | heurística | `bancos-b3`, `roe_projetado_por_ano` | WO1rJFJiZrE, I-033, I-049, I-052, I-054 |
   | H-008 | heurística | `bancos-b3`, `roe_projetado_por_ano` | WO1rJFJiZrE, I-064, I-067, I-069 |
   | H-009 | heurística | `bancos-b3`, `roe_projetado_por_ano` | w9QEkLO0z44, I-007, I-010 |
   | H-010 | heurística | `bancos-b3`, `roe_projetado_por_ano` | w9QEkLO0z44, I-037, com apoio de I-021 e I-048 |

   - O M-029 leva uma condição ("nos bancos em que o crédito é a atividade principal") e uma frase que
     não são da fala: o valor em atraso não é perda na mesma medida. A fala trata o atraso inteiro como
     perda do ano. A frase vem do índice de cobertura e da linha de recuperação de créditos dos
     documentos.
   - O M-030 é o décimo quinto mecanismo de escopo geral. Os catorze anteriores são os da D-138.
   - A H-010 segue a definição do documento, e não a da fala: a formação de inadimplência é o que
     entrou em atraso no trimestre na carteira inteira, e não a inadimplência dos créditos novos. O
     Banco do Brasil e o Itaú publicam o indicador; o Bradesco não.
   - A H-009 diz que nem todo banco projeta lucro: dos três, só o Banco do Brasil.
5. **Caderno de estudo.** Entram, como acréscimo: no Itaú, a composição da taxa (Selic mais prêmio) e o
   crescimento por quatro anos seguido da perpetuidade (WO1rJFJiZrE); as premissas de crescimento e de
   payout de Porto, CPFE e Itaú do HQo6xp1lhzw; uma subseção nova, 1.4, com o retorno real desejado e a
   inflação usada; e quatro atribuições a terceiro. Não entram o resultado em "IPCA mais" por empresa,
   a cotação, o provento projetado nem teste de sensibilidade do agente sobre esses números: a regra 1
   do caderno não registra resultado de terceiro, e retorno por ticker não se guarda no repositório
   distribuído (D-098). Também não entra o lucro projetado em reais que o WO1rJFJiZrE usa como ponto de
   partida, porque nenhuma linha dessas subseções leva lucro em reais (D-126, D-134).
6. **A taxa embutida na cotação continua fora.** "A esse preço o ativo rende IPCA mais tanto" é a taxa
   de desconto que iguala o resultado à cotação, e cai no primeiro item da lista da D-113, que fica como
   está (RP-006, RF-414). A leitura de em que taxa a cotação cai fica com a tabela de sensibilidade
   sobre a taxa (RF-413, RF-414), que não marca ponto preferencial e ainda não existe em código. O que
   a taxa em base real quer dizer se explica com conhecimento (M-033). O método do HQo6xp1lhzw não é
   reproduzido (D-113).
7. **O teste de equivalência deixa de comparar a lista de itens de conhecimento (revisa o item 7 da
   D-141).** O teste compara o resultado do exemplo de bancos com o arquivo gravado pela main em
   `b459541`, campo a campo, e o resultado traz, em `cobertura_por_camada`, a lista dos itens de
   conhecimento que valem para o cálculo. Todo item novo de bancos ou de escopo geral muda essa lista
   sem mudar conta nenhuma. "Idêntico" passa a ser: igual campo a campo, menos `calculado_em`,
   `data_do_calculo` e `integridade`, menos as três versões, que o teste afirma dos dois lados, e menos
   os itens de `cobertura_por_camada`. Para esses, o teste afirma outra coisa: todo item que a main
   listava continua listado, na mesma camada, com o mesmo tipo e o mesmo campo, e na mesma ordem entre
   si. O arquivo da main e o sha256 dele não mudam.
8. **Guardados deste lote**, que não entram e ficam registrados:
   - WO1rJFJiZrE, C-08, o ganho de longo prazo acompanha o retorno do negócio: fala do ganho de quem tem
     a ação, e não do efeito de uma premissa no resultado (RF-125);
   - w9QEkLO0z44, C-03, garantias da carteira: nenhuma fala diz por que a garantia importa. O Bradesco
     publica o mix da carteira com e sem garantias, e o Banco do Brasil, os mitigadores do custeio
     agrícola;
   - w9QEkLO0z44, C-04, pista de nota de ativo do BBAS3, banco de capital misto controlado pela União:
     espera o Formulário de Referência e a questão aberta das convenções da nota de ativo (D-137);
   - w9QEkLO0z44, C-06, o pagamento do crédito rural segue a safra: fala curta, sem conferência;
   - efr9yprc0z0, de outro autor: nenhum candidato, e quinze itens de partida para a `sotp` (D-133).

**Conferência nos documentos do 3T26**, feita pelo chat de arquitetura em 23/12/2026, sem conferência
às cegas por outra IA:

- Itaú, Análise Gerencial da Operação, sha256
  `e823b64e03edcc11c433371e0d27d1d72fb8d974664a3dce792bb66e94e0ca8d`: carteira por tipo de cliente no
  Sumário Executivo; inadimplência por tipo de cliente e NPL Creation na seção Qualidade do Crédito, com a
  definição no glossário; índice de eficiência na seção Despesas Não Decorrentes de Juros; Projeção 2026
  no Sumário Executivo, sem linha de lucro;
- Bradesco, Relatório de Análise Econômica e Financeira, sha256
  `bc388fd2e7c0d3546d77ec26dce29163765af2f645669a9701109ffac7856237`: carteira por tipo de cliente em
  Carteira de Crédito; inadimplência por tipo de cliente em Indicadores da Carteira de Crédito; índice
  de eficiência operacional nos destaques e na tabela de indicadores, com a fórmula em nota; Guidance
  anual, sem linha de lucro; não traz indicador de formação de inadimplência;
- Banco do Brasil, Análise do Desempenho, sha256
  `068178f8b411282bf2c852b6cc114a425db05e7096e35a7c97d1eabe0a76345c`: Tabela 43 e Figuras 30, 38 e 43;
  índice de eficiência na Tabela 1, na Tabela 35 e no glossário; New NPL definido na parte de crédito,
  Figura 20, e por segmento nas Figuras 32, 40 e 45; Projeções Corporativas, Figura 1, com o lucro
  líquido ajustado.

**Conferência em fonte de fora, para o HQo6xp1lhzw**, com o estado de cada uma no caderno: a conta do
crescimento como retenção vezes retorno e a do retorno como rendimento mais crescimento estão em Gordon
e Shapiro (Management Science, 1956), e não foram achadas em Peter Lynch, a quem o vídeo as atribui; o
teto do crescimento constante no crescimento da economia está em Damodaran, e é o mesmo motivo do M-009.

**Motivo.** O lote mostrou três coisas. Primeira: descartar toda opinião e toda fala de preço jogava
fora critério com motivo dito, e o curador pediu para guardar. Segunda: autor não é fonte única, e
número de vídeo se confere no documento; no lote, o documento contrariou a fala em pontos que pesavam
(índice de eficiência do Bradesco contra o do Itaú, parte do agronegócio na carteira do Banco do Brasil,
definição de New NPL). Terceira: a conta do "IPCA mais" depende de o retorno de hoje valer para sempre,
e quase não olha o preço; reproduzi-la no app daria retorno por ativo sem a pessoa ter digitado a taxa.
Sobre o teste: a lista de itens de conhecimento é entrada que cresce a cada lote, e mantê-la na
comparação faria o teste reprovar todo item novo de bancos, sem conta nenhuma ter mudado.

**Descartado.**
- Exibir a taxa embutida na cotação por ativo: é o que a D-113 já exclui.
- M-031 e M-033 em escopo geral: as falas são sobre bancos, e o M-033 liga ao campo em que a dúvida
  aparece. Podem subir de escopo depois, por decisão do curador.
- H-010 com a definição da fala: contraria o documento.
- Refazer o arquivo da main do teste de equivalência a cada lote: ele deixaria de ser o resultado da
  main em `b459541`.
- Congelar no repositório uma cópia da base de conhecimento de `b459541` só para o teste: guardaria
  dezenas de arquivos duplicados para afirmar o que o item 7 já afirma.

**Acréscimo, revisão do PR 43, 26/12/2026.** A revisão apontou seis frases, em três textos, que diziam
mais do que a conta ou o documento sustenta, todas procedentes, e a releitura do chat de arquitetura achou
o mesmo defeito num quarto texto. O curador aprovou a redação nova dos quatro em 26/12/2026:

- **H-008.** Com a receita caindo e a despesa junto, o índice de eficiência fica parado e o lucro cai, sem
  mudança no custo de crédito. O texto passa a dizer as duas causas possíveis, e "mais vira lucro" ganha a
  condição do resto igual.
- **H-010.** A conta do New NPL do Banco do Brasil, variação do saldo vencido mais baixas para prejuízo, é
  líquida do que foi pago no trimestre de crédito já vencido. O glossário do Itaú define o NPL Creation
  como o saldo das operações que passaram a ser inadimplentes acima de 90 dias no trimestre, e a ressalva
  não se estende a ele. O texto separa o valor em reais do valor dividido pela carteira, que podem andar
  em sentidos diferentes: no Itaú, do 2T26 para o 3T26, o valor foi de 10.657 para 10.837 milhões, e o
  índice ficou em 0,8%. A ligação com a provisão ganha a ressalva da parte que já estava provisionada
  antes dos 90 dias, a mesma do M-029. Onde o item 4 diz que a formação é o que entrou em atraso no
  trimestre, vale a definição de cada banco, como o texto traz agora.
- **M-032.** Inadimplência alta pode se formar num trimestre só, por exemplo em carteira concentrada, e a
  primeira frase vira "em geral". A última separa o que reduz a entrada do que reduz o saldo.
- **M-033.** Subtrair a inflação só dá um número próximo quando ela é baixa. O texto passa a dizer que a
  diferença cresce com a inflação, para a mesma taxa real.

As ressalvas não são fala de autor: são limite do texto, tirado da conta e dos documentos do 3T26, para a
fala não valer além do que ela cobre (item 3).

### D-145. Bancos medem a retenção pelo capital principal: a A1 vira convenção, a A3 vira convenção de robustez, a A4 vira regra dura com limite declarado, e a A5 sai da conta (aplica a D-105 e a D-142; revisa a D-114 e a D-141 em bancos, e o item 7 da D-144 no campo do M-016)

**Decisão.** Aprovada pelo curador em 26/12/2026.

1. **O capital que cobre a exigência é o capital principal (A1).** `bancos-b3` ganha o input
   `capital_principal_atual`, em reais, e declara o grupo opcional do capital disponível da D-142. O
   ajuste é o PL informado menos o capital principal, calculado uma vez e constante em reais no
   horizonte.
2. **O índice projetado é o de capital principal (A5).** `basileia_alvo` passa a
   `indice_capital_principal_projetado`, um valor por ano. Capital complementar e nível II não entram
   na conta.
3. **Projetar abaixo da exigência é recusado (A4).** Entra o input `exigencia_capital_principal`: o
   mínimo da Res. CMN 4.958/2021 mais os adicionais do banco, em fração do RWA. As faixas do art. 9º
   não são modeladas.
   - R-105, validador de entrada: o índice projetado é pelo menos a exigência, em todo ano. A própria
     exigência é pelo menos 4,5% do RWA, o mínimo de capital principal do art. 6º, para recusar quem
     informou só o adicional.
   - R-106, guarda de saída: o capital principal depois do dividendo é pelo menos a exigência vezes o
     RWA do fim, em todo ano, com a tolerância de arredondamento da R-303.
4. **O RWA é o do fim do ano (A3).** Fica como está, com estado CONVENÇÃO, e passa da seção
   BLOQUEANTE para a ROBUSTEZ, ao lado da C1 e da C5.
5. **Estado das premissas.**
   - A1: CONVENÇÃO, continua em BLOQUEANTE e continua saindo como aviso no resultado. O texto do
     efeito é corrigido: ele só descreve quem projeta o índice de capital principal.
   - A4 e A5: saem de BLOQUEANTE para uma seção de limites declarados.
   - A A1 deixa de ser candidata a impedir a `excess_return`, que usará a mesma entrada.
6. **Três limites declarados saem com o resultado (RF-509):**
   - `nivel_1_e_basileia_total`: "A conta confere só o capital principal. As exigências de Nível I e de Patrimônio de Referência não foram conferidas. Capital principal usado para cumpri-las não conta para o adicional, e a restrição a dividendos pode começar antes do que esta conferência mostra (Resolução CMN 4.958/2021, art. 9º)."
   - `exigencia_constante`: "A exigência de capital principal da data-base foi mantida em todos os anos do horizonte. Os adicionais podem mudar, e o cálculo não projeta a mudança."
   - `perpetuidade_sem_rwa`: "Depois do horizonte não há RWA projetado. A exigência de capital principal foi conferida em cada ano do horizonte e não foi conferida na perpetuidade."
7. **Textos de `onde_encontrar`, aprovados pelo curador:**
   - `capital_principal_atual`: "Relatório trimestral de resultados, parte de capital ou Basileia, e a nota explicativa de gerenciamento de capital das demonstrações financeiras: linha de Capital Principal, em reais, no quadro com Patrimônio de Referência, Ativos Ponderados pelo Risco (RWA) e os índices, na data do balanço. O índice de Capital Principal, em percentual, é outro dado do mesmo quadro."
   - `exigencia_capital_principal`: "Nota explicativa de gerenciamento de capital das demonstrações financeiras ou relatório de gerenciamento de riscos e capital (Pilar 3): índice de Capital Principal exigido, com os adicionais incluídos. Alguns bancos publicam esse total, como o Banco do Brasil, na coluna Regulatório do quadro de indicadores. Outros publicam só o adicional, como o Bradesco, na linha ACP total, e o Itaú, na linha do percentual do adicional de Capital Principal. Nesse caso, a exigência é o adicional somado ao mínimo de Capital Principal da Resolução CMN 4.958/2021, art. 6º."
   - `ajuda` de `indice_capital_principal_projetado`, aprovada pelo curador: "É o índice de Capital Principal, e não o índice de Basileia. O índice de Basileia inclui também o Capital Complementar e o Nível II, que não entram nesta conta."
8. **Nomes no resultado de cada ano:** `indice_capital_principal_aplicado`,
   `ajuste_capital_principal_aplicado` e `capital_principal_fim`. O M-016 passa a apontar o campo
   novo, sem mudar o texto.
9. **Comando e ponto único.** `executarDdm` passa a usar a porta com capital disponível e a devolver
   os limites, e o arquivo de resultado ganha `limites_declarados`. Entrada sem os dois inputs novos
   é recusada. Quando o banco publica só o adicional, o agente mostra as duas parcelas com os trechos,
   e quem informa o total é o usuário, porque o guia não deixa o agente fazer conta.
10. **Teste de equivalência.** Com o capital principal igual ao PL, o ajuste é zero e a conta tem que
    dar os mesmos números da main em `b459541`. O teste afirma isso, com os nomes trocados pelo mapa.
    O arquivo da main não muda. O campo do M-016 em `cobertura_por_camada` muda de `basileia_alvo` para
    `indice_capital_principal_projetado`, e o teste afirma os dois lados. É a única exceção à regra do
    item 7 da D-144 de que o item continua com o mesmo campo.
11. **Versões.** `ddm` fica em 0.3.0, `bancos-b3` vai a 0.10.0 e os requisitos vão a 2.12.0.

**Motivo.** Com os números publicados em 30/09/2026, RWA parado e índice mantido, a retenção certa é
zero. A conta anterior a esta decisão dava, em R$ bilhões, medido pelo chat de arquitetura:

| | Projetando capital principal | Projetando Basileia total | Com esta decisão |
|---|---|---|---|
| Banco do Brasil | -36,1 | +0,2 | 0 |
| Bradesco | -40,8 | +5,8 | 0 |
| Itaú | -13,9 | +31,4 | 0 |

O PL usado é o dos controladores pelas normas do Banco Central. Os três bancos publicam o índice sobre
o RWA da data, e a norma não fala em RWA médio.

**O que a convenção da A1 não cobre.**
- Ajuste que muda: o ajuste da Res. CMN 5.199/2024 sai por cronograma até 2028 (R$ 5,3 bilhões no
  Banco do Brasil e R$ 1,5 bilhão no Bradesco), e a conta não projeta isso.
- Perpetuidade: a retenção é o crescimento vezes o PL inteiro, como se o ajuste crescesse junto.

**Descartado.**
- Usar o Patrimônio de Referência com a Basileia total: acerta a data-base, mas cobra do lucro todo o
  crescimento da exigência, que é o erro da A5.
- Projetar capital complementar e nível II: seriam mais duas premissas por ano, sobre emissão de
  dívida.
- Modelar as faixas do art. 9º: o corte depende de camadas que a conta não projeta.
- RWA médio: muda o valor em cerca de 1% no caso de teste (horizonte de 5 anos, ROE 20%, Ke 15%, RWA
  crescendo 8%, perpetuidade a 5%), sem apoio nos documentos.
- Exigência inteira fixa no código: o adicional muda de banco para banco. No código fica só o mínimo
  da norma, que é igual para todos.
- Manter o nome `basileia_alvo`: a pessoa digitaria a Basileia total no lugar do capital principal.

**O que muda.** `packages/dominio`: R-105, R-106 e o ponto único de bancos, sem mudança na engine.
`tools/calcular`: a entrada, o resultado, o exemplo e o teste de equivalência. `conhecimento/`: o
playbook `bancos-b3` e o campo do M-016. Documentos: requisitos 2.12.0, o arquivo de premissas da
`ddm`, os dois guias e o `AGENTS.md`.

### D-146. O teste de uso com o Itaú corrige o guia do agente operador e o `bancos-b3`: patrimônio líquido dos controladores, leitura de documento e escala, e conhecimento mostrado antes das premissas (aplica a D-118, a D-131 e a D-145)

**Decisão.** Aprovada pelo curador em 26/12/2026.

1. **O patrimônio líquido de bancos é o dos controladores.** `patrimonio_liquido_inicial`, em
   `bancos-b3`, é o patrimônio líquido dos acionistas controladores, no balanço consolidado pelas normas
   do Banco Central. Quando o balanço imprime só o total e a linha dos não controladores, o agente mostra
   as duas linhas, cada uma com o trecho, e quem informa o número é o usuário, como na exigência de
   capital principal (D-145, item 9). O guia ganha uma subseção com esse rito, no molde da subseção da
   exigência de capital principal.
2. **Textos de `bancos-b3`, aprovados pelo curador.**
   - `patrimonio_liquido_inicial`, `onde_encontrar`, frase acrescentada no fim: "Quando o balanço imprime só o total e a linha dos não controladores, o dos controladores é o total menos essa linha."
   - `patrimonio_liquido_inicial`, `ajuda`, nova: "É o patrimônio líquido dos acionistas controladores, no balanço consolidado pelas normas do Banco Central. O total do patrimônio líquido inclui a participação dos não controladores, e é outro número."
   - `capital_principal_atual`, `onde_encontrar`: "em reais" passa a "em valor", e entra no fim a frase: "No relatório de Pilar 3, o quadro pode trazer uma segunda linha de Capital Principal, que deduz o ajuste temporário da Resolução CMN 5.199/2024: a linha deste campo é a que não tem essa dedução."
   - `rwa_atual`, `onde_encontrar`, frase acrescentada no fim: "No Pilar 3, o quadro pode trazer uma segunda linha de RWA, com uma dedução descrita na própria linha: a linha deste campo é a que não tem essa dedução."
   - `roe_historico_3a`, `onde_encontrar`: o trecho entre parênteses passa a "(o nome varia: RSPL no Banco do Brasil, ROAE no Bradesco, Retorno Recorrente Gerencial sobre o Patrimônio Líquido Médio no Itaú)".
   - `roe_historico_3a`, `uso`, novo: "leitura do histórico, não entra no cálculo".
   - `indice_basileia_atual`, `uso`, novo: "leitura do quadro de capital, não entra no cálculo".
   - `roe_projetado_por_ano`, `ajuda`, nova: "O lucro de cada ano é este retorno aplicado ao patrimônio líquido do início do ano. O retorno que o relatório do banco publica pode ter outra base, como o patrimônio médio do período."
   - `roe_sustentavel_projetado`, `ajuda`, nova: "O retorno sobre o patrimônio líquido usado na perpetuidade: vale para todo ano depois do horizonte, para sempre."
3. **Um teste liga o `uso` ao comando.** Em `bancos-b3`, input obrigatório que o comando não consome
   declara `uso` com "não entra no cálculo", e input que o comando consome não declara isso. O teste
   reprova nos dois sentidos. Vale para o modelo que o comando roda hoje, a `ddm`; quando outro modelo
   entrar no comando, o texto do `uso` é revisto.
4. **O que o agente operador pode, e não podia por falta de texto.**
   - Usar ferramenta ou script para ler documento: extrair o texto de um PDF, procurar um termo, abrir
     uma página. Script que faz conta com número do documento continua proibido, e o cálculo continua
     passando só pelo comando.
   - Mudar a escala de um número. Valor entra em reais e quantidade em unidades. Quando o documento traz
     em mil ou em milhões, o agente escreve o número na unidade, mostra ao lado o número como está no
     documento e a frase do cabeçalho que diz a escala, e o usuário confirma antes do cálculo. O
     `trecho_original` leva o número como impresso e a frase da escala. Mudar de escala é deslocar a
     vírgula ou acrescentar zeros, sem trocar nenhum algarismo, e vale também para o percentual escrito
     como fração. Qualquer outra operação continua proibida.
5. **Extração de fato, no guia.**
   - O guia passa a dizer quais campos são pedidos: os de `inputs_obrigatorios` que não declaram `uso`
     com "não entra no cálculo".
   - `pagina` é a página do arquivo PDF. Quando a impressa for diferente, vai junto, dita como impressa.
   - Quando o documento que o `onde_encontrar` aponta primeiro não está entre os entregues, o agente diz
     isso e pergunta se o usuário entrega o documento ou aceita a fonte de conferência. Não troca de
     fonte calado.
   - `composicao_unit` vai como `null` quando a companhia não tem unit.
   - Número que só existe em gráfico: o `trecho_original` leva o título do gráfico e o rótulo como
     impressos, e o agente diz que o número veio de gráfico.
   - Percentual entra como o documento imprime, sem refazer arredondamento.
   - O guia traz o trecho do art. 6º da Resolução CMN 4.958/2021, lido no site do Banco Central em
     26/12/2026: "Art. 6º O requerimento mínimo de Capital Principal corresponde à aplicação de 4,5%
     (quatro inteiros e cinco décimos por cento) ao montante RWA." O agente confere na busca de normas do
     Banco Central se o texto continua em vigor, e essa consulta não pede autorização do usuário. Se o
     texto em vigor for diferente do trecho do guia, o agente mostra os dois e para, sem trocar o trecho
     nem o número.
6. **Premissas, no guia.**
   - `base_nominal_ou_real` e `horizonte_anos` são pedidos primeiro, porque as listas por ano dependem
     deles.
   - O ano 1 são os doze meses seguintes à data-base dos fatos (A2 do arquivo de premissas da `ddm`).
   - Ao pedir cada premissa, o agente mostra a `ajuda` do campo e o texto dos mecanismos de cálculo e das
     heurísticas ligados a ele, citando o `id`. Deixa de ser opcional. Os itens sem campo são mostrados
     uma vez, antes da primeira premissa.
   - Heurística de leitura: o agente mostra o `onde_olhar` e os números que o documento publica, período
     a período, com a página. A leitura é do usuário. Conta que o documento não publica fica com o
     usuário, e o agente diz isso em vez de fazer a conta.
   - Quando um campo ou uma heurística pede relatório de exercício anterior, o agente avisa isso ao
     pedir os documentos, e não depois.
   - `composicao_disponivel` descreve o que o app vai oferecer. O comando recebe o custo de capital
     próprio pronto, e o agente não monta o número.
   - Fato externo entra com fonte, data e o nome da coluna ou da série como a fonte publica. Quando a
     fonte traz mais de uma taxa para o mesmo título, o agente mostra todas. Quando a data-base dos fatos
     e a data da consulta forem diferentes, mostra o valor nas duas datas. O arquivo de entrada não tem
     lugar para fato externo: ele fica na conversa.
7. **Resultado, no guia.**
   - Em `cobertura_por_camada`, o agente mostra o texto inteiro só do item que ainda não mostrou naquela
     conversa. Do que já mostrou, o `id` e o campo. Nota de ativo e evento saem sempre inteiros.
   - Junto do valor por ação vão a unidade da entrada e a data-base dos fatos, que o arquivo de
     resultado não traz.
   - Ano com dividendo maior que o lucro: o agente descreve o que houve na conta, pela convenção C7,
     sem qualificar o ano.
   - `capital_exigido` é o índice projetado pelo usuário vezes o RWA do fim do ano, e não a exigência da
     norma. O agente diz isso ao mostrar a conta.
   - O terminal mostra só o resumo. O valor e a conta estão no arquivo de resultado.
   - O nome do arquivo de resultado traz data e hora em UTC.
   - Quando o usuário diz que as premissas são de teste, o nome do arquivo de entrada leva "teste" e o
     agente repete isso junto do valor. O arquivo de entrada não tem campo para essa marca.
8. **Questões abertas que entram no `AGENTS.md`, sem prazo de código marcado.**
   - O resultado não traz a unidade do valor por ação nem a data-base dos fatos.
   - O resultado não mostra o que a R-105 e a R-106 compararam, e o nome `capital_exigido` se confunde
     com a exigência da norma.
   - A procedência não tem onde dizer que o usuário somou parcelas, subtraiu os não controladores ou
     confirmou uma mudança de escala.
   - O arquivo de entrada não tem marca de conjunto de teste nem lugar para fato externo.
   - O terminal não mostra o valor por ação.
   - No Itaú, a H-001 compara inadimplência acima de 90 dias com cobertura por estágio, que são bases
     diferentes, e a H-003 e a H-007 pedem uma razão que o banco não publica. Fica para decisão do
     curador sobre o texto das heurísticas.
   - A questão "ROAE dos bancos e ROE da `ddm`" deixa de estar aberta para a `ajuda` de
     `roe_projetado_por_ano`, que entrou nesta decisão.
9. **Versões.** `bancos-b3` vai a 0.11.0 e os requisitos vão a 2.12.1. A `ddm` fica em 0.3.0. Nenhum
   código de produção muda, e o valor do exemplo sintético não muda.

**Motivo.** No teste de uso de 26/12/2026, um agente operador seguiu só o guia para calcular o Itaú com
documentos do 3T26 e anotou 37 pontos em que o guia, o playbook ou o comando não diziam o que fazer. O
cálculo saiu certo: o resultado foi refeito fora da engine pelo chat de arquitetura e bateu em todas as
casas. O que falhou foi a instrução.
- O mais grave foi o patrimônio líquido. Os documentos do Itaú trazem mais de um número com esse nome, e
  o playbook não dizia qual entra. Com as premissas de teste, usar o total no lugar do dos controladores
  muda o valor por ação em 4,07%, sem nenhum erro na tela. A D-145 já usava o dos controladores pelas
  normas do Banco Central nas contas dos três bancos.
- A segunda linha de Capital Principal do Pilar 3 tira o ajuste da Resolução CMN 4.955/2021, art. 4º,
  inciso I, alínea "i", incluído pela Resolução CMN 5.199/2024, que sai por cronograma e zera em 2028. A
  primeira linha é a que o banco compara com a exigência hoje.
- O guia proibia script e conta sem separar a leitura de documento e a mudança de escala, e o agente
  precisou das duas para cumprir o próprio guia.
- As heurísticas ligadas a uma premissa só apareciam depois do cálculo, quando a premissa já estava
  escolhida.

**Descartado.**
- Patrimônio líquido total: inclui a parte dos não controladores, que não é do acionista da companhia
  calculada.
- A frase sobre qual patrimônio entra dentro do `onde_encontrar`: mistura o que o campo é com onde achar
  o dado (D-131).
- "O retorno que os bancos publicam é calculado sobre o patrimônio médio": só três bancos foram
  conferidos, e a frase afirmaria sobre todos.
- Mostrar só `id` e campo de todo item no resultado: os itens sem campo não apareceriam em nenhum
  momento.
- Lista dos campos consumidos escrita no guia: ficaria em dois lugares e poderia divergir do comando. O
  `uso` no playbook, com teste, não diverge em silêncio.
- Mudar o formato do resultado nesta PR, para unidade, data-base e nome de campo: é código de produção, e
  fica nas questões abertas.
- Mudar o texto das heurísticas: é conhecimento, com fluxo próprio de aprovação (D-112).
- Tirar do arquivo de premissas da `ddm` a evidência do Itaú na A1: o agente a leu antes de extrair os
  fatos, o que é limite do teste, e não defeito do arquivo.
- Definir a linha do Pilar 3 pela posição, como a primeira: só o relatório do Itaú foi lido, e a
  definição pelo conteúdo vale em qualquer ordem.

**O que muda.** `conhecimento/playbooks/bancos-b3.yaml` e a cópia dele na seção 9 dos requisitos.
`GUIA-AGENTE-OPERADOR.md`. `AGENTS.md`. Em `tools/calcular/`, só testes: os que citam o texto antigo ou
a versão do playbook, e o teste novo do item 3.

### D-147. No modo repositório, os números que uma heurística aponta são mostrados na etapa dos fatos, separados do pedido da premissa (revisa o item 6 da D-146)

**Decisão.** Aprovada pelo curador em 26/12/2026.

1. Os números que o documento publica no lugar que o `onde_olhar` de uma heurística aponta são mostrados
   ao usuário na etapa dos fatos, antes das premissas, cada um com documento, página e trecho, sob o
   `id` da heurística.
2. Ao pedir cada premissa, o agente mostra a `ajuda`, os mecanismos e o texto das heurísticas ligadas
   ao campo, e não repete os números.
3. Vale para toda heurística, e não só para a H-009.
4. O resto do item 6 da D-146 continua: sem resumo, sem média, sem destacar período, sem descrever o
   movimento do número, e a leitura é do usuário.

**Motivo.** A inspeção da D-146 achou que o guia mandava mostrar a projeção da administração do banco,
que a H-009 aponta, na hora em que o usuário escolhe `roe_projetado_por_ano`: número do próprio ativo ao
lado do campo (RP-006, RF-402). Mostrado na etapa dos fatos, continua sendo fato com procedência e deixa
de chegar junto com o pedido do valor. Foi a ordem do teste de uso com o Itaú.

**Descartado.**
- Não mostrar o que a heurística aponta: ela deixaria de ter efeito.
- Mostrar junto do pedido da premissa: é a brecha.
- Tratar só a H-009: as outras heurísticas de `roe_projetado_por_ano` também apontam número do banco.

**O que muda.** `GUIA-AGENTE-OPERADOR.md` e a linha do guidance nas questões abertas do `AGENTS.md`. A
questão continua aberta para o app.

### D-148. Os testes de uso com Banco do Brasil e Bradesco acertam o guia do agente operador e o `bancos-b3`: quantidade de ações que corresponde ao patrimônio, linha dos controladores fora do balanço, o mesmo número em duas escalas e esclarecimentos do fluxo (aplica a D-146 e a D-147; revisa os itens 1 e 5 da D-146 e o item 1 da D-147)

**Decisão.** Aprovada pelo curador em 26/12/2026.

1. **A quantidade de ações corresponde ao patrimônio líquido informado:** mesma data-base e mesmo
   perímetro, o consolidado.
   - Quando o quadro Composição do Capital do ITR e a nota explicativa de Patrimônio Líquido trazem
     quantidades diferentes, de total ou de tesouraria, o agente mostra as linhas das duas fontes e o
     motivo que o documento imprime. Ele não soma nem subtrai linhas.
   - Ação subscrita cujo dinheiro já está no patrimônio líquido da data-base conta, mesmo que ainda não
     esteja no quadro. Ação cujo dinheiro ainda não entrou nesse patrimônio não conta. A quantidade que
     resulta disso é informada pelo usuário, a partir das linhas mostradas.
   - Quando o documento não permite saber se o dinheiro já está no patrimônio, o agente diz isso e o
     usuário decide.
   - Tesouraria: quando a nota separa a do banco e a do consolidado, entra a do consolidado, como fato, e
     o agente mostra as duas.
   - A procedência cita todas as linhas usadas, de cada subcampo, com a página de cada uma.
2. **Linha dos controladores impressa fora do balanço.** Quando as demonstrações da companhia imprimem,
   em quadro ou nota fora do balanço, o patrimônio líquido dos controladores pelas normas do Banco
   Central, no consolidado, essa linha entra como fato, com a procedência dela, desde que o próprio
   quadro ou a própria nota imprima a base contábil e o perímetro. Quando a página não diz a base, a
   linha não entra por esse caminho: o agente mostra e pergunta. O rótulo da base sai como impresso. O
   agente mostra essa linha ao lado do total e da linha dos não controladores do balanço, e o usuário
   confirma. O rito da subtração da D-146, item 1, fica para quando nenhuma linha assim é impressa. O
   agente mostra os patrimônios líquidos dos balanços, pelas normas do Banco Central e em IFRS, e o do
   quadro de capital. Repetição do mesmo número em outro quadro não precisa ser listada.
3. **O mesmo número em duas escalas.** Quando o mesmo dado está impresso em dois lugares com
   arredondamentos diferentes, entra o que tem mais algarismos. O agente mostra o outro ao lado, com o
   lugar de cada um, e não faz pergunta separada: o usuário confirma na confirmação da escala. Quando os
   dois números não são o mesmo depois do arredondamento, o agente mostra os dois e pergunta. Comparar
   os dois números para saber se são o mesmo dado é a segunda exceção à regra de que o agente não faz
   conta, ao lado da mudança de escala, e é fechada. A comparação serve só para decidir se o agente
   pergunta, e o resultado dela não entra no arquivo nem é mostrado como número. O mesmo dado se
   reconhece pelo nome da linha, pela data e pelo perímetro impressos, e não por os números baterem. Com
   número truncado, empate ou dúvida, o agente pergunta.
4. **Zero à direita.** Percentual entra como fração sem os zeros à direita: "8,00%" entra como `0.08`.
   Isso não é diferença entre o valor e o trecho.
5. **Textos de `bancos-b3`, aprovados pelo curador.**
   - `exigencia_capital_principal`, `onde_encontrar`: o trecho depois de "com os adicionais incluídos." passa a "O Banco do Brasil publica esse total na coluna Regulatório do quadro de indicadores da nota explicativa. O Bradesco publica o adicional na linha ACP total da nota explicativa, e o total aparece em gráfico, na parte de Basileia do relatório trimestral. O Itaú publica o adicional, na linha do percentual do adicional de Capital Principal. Quando só o adicional é publicado, a exigência é o adicional somado ao mínimo de Capital Principal da Resolução CMN 4.958/2021, art. 6º."
   - `acoes_ex_tesouraria`, `ajuda`: frase nova no começo, com o resto igual: "A quantidade de ações é a que corresponde ao patrimônio líquido informado, na mesma data: ação cujo dinheiro já está nesse patrimônio conta, mesmo que ainda não apareça no quadro da CVM."
6. **Esclarecimentos do guia.**
   - Playbook e modelo: o agente propõe o playbook pelo ticker e pelos exemplos da detecção, confere os
     sinais fortes quando tiver os documentos, e a confirmação do usuário pode vir junto com a dos fatos.
     Quando o playbook habilita mais de um modelo e o comando roda um só, o agente diz isso.
   - ITR: a "página 1" do playbook é a impressa. Quando a CVM tem mais de uma versão do ITR da mesma
     data, vale a mais recente, e o agente diz qual usou.
   - Fonte autorizada que falha ou pede captcha: o agente diz e pergunta ao usuário. Não contorna
     captcha.
   - Tabela que é imagem dentro do PDF segue a regra do gráfico: rótulo como impresso, e o agente diz que
     leu da imagem.
   - `composicao_unit` vai como `null` quando os documentos entregues não mostram unit. O agente diz se
     leu ou não o estatuto.
   - A norma só é conferida no site do Banco Central quando o trecho do art. 6º é usado. Em vigor quer
     dizer norma não revogada e artigo com o mesmo texto.
   - Fato externo: o comando não pede nenhum. O agente só busca quando o usuário pede, e pergunta qual
     série.
   - Heurística, na etapa dos fatos: o agente mostra os indicadores que o `onde_olhar` e o
     `o_que_verificar` nomeiam, no corte que eles nomeiam. Série apontada por mais de uma heurística
     aparece uma vez, com os `id`. A procedência é por tabela ou gráfico, e não por número. Coluna
     impressa sai como impressa, sem conferência por conta.
   - Heurística, ao pedir a premissa: o texto dela são o `onde_olhar`, o `o_que_verificar` e o
     `por_que_importa`, com o `id`.
   - Nota de ativo: é mostrada antes da primeira premissa, junto dos itens sem campo.
   - R-101: não tem validador escrito, e por isso não aparece em `regras_duras_executadas`. A lista traz
     só as regras que rodaram.
   - Data-base: o `trecho_original` leva o cabeçalho da coluna com a data, quando a tabela tem.
   - Conta aberta: todo número sai como o comando devolveu. Formatação, só a pedido do usuário, e dita
     como formatação.
   - Premissas informadas antes dos fatos: o agente faz a etapa dos fatos do mesmo jeito, mostra o que o
     guia manda antes de cada premissa e confirma as frações numa parada só. Número que o usuário informa
     na escala do documento é confirmado uma vez.
   - `documento`, na procedência: nome da companhia, título do documento e data-base.
   - Anexo em planilha de um relatório é lido como o PDF, com o nome da aba no lugar da página.
   - Exigência de capital principal: quando os documentos trazem o total e o adicional, entra o total
     impresso, com o adicional mostrado ao lado. A soma com o mínimo da norma fica para quando só o
     adicional é publicado.
   - O aviso sobre relatório de período anterior vale também para trimestre anterior do mesmo
     exercício.
7. **Questões abertas que entram no `AGENTS.md`.**
   - Três leituras dos agentes operadores que o chat de arquitetura não conferiu em documento, e que por
     isso não entraram em texto de playbook: o total da exigência em texto no Pilar 3 do Bradesco; a
     linha "Atribuível ao controlador em BRGAAP" na nota de conciliação das demonstrações em IFRS do
     Banco do Brasil; e o balanço consolidado do formulário ITR ser o do IFRS, nos dois bancos.
   - `roe_sustentavel_projetado` continua sem `conceito` e sem mecanismo ligado. É conhecimento, com
     fluxo próprio.
   - A procedência de `acoes_ex_tesouraria` é uma só para três subcampos.
   - O arquivo de premissas da `ddm`, que o guia manda ler, traz números dos bancos conferidos.
8. **Versões.** `bancos-b3` vai a 0.11.1 e os requisitos vão a 2.12.2. A `ddm` fica em 0.3.0. Nenhum
   código de produção muda, e o valor do exemplo sintético não muda.

**Motivo.** Em 26/12/2026, depois da D-146 e da D-147, dois agentes operadores calcularam o Banco do
Brasil e o Bradesco com documentos do 3T26, seguindo só o guia, com premissas de teste. Os dois cálculos
saíram certos: o chat de arquitetura rodou as mesmas entradas e os valores bateram em todas as casas. Os
pontos graves do teste do Itaú não voltaram: os campos pedidos, o rito do patrimônio dos controladores, a
linha certa do Pilar 3, a escala e os números das heurísticas antes das premissas. Cada diário trouxe 37
pontos novos, mais finos.
- No Bradesco, o quadro do ITR de 30/09/2026 traz 10.592.012.028 ações, e a nota 27 traz mais 604.852.753
  de um aumento de capital homologado em 08/10/2026. O patrimônio de 30/09/2026 já inclui R$ 9.720.055 mil
  desse aumento, e não inclui as sobras, leiloadas em 02/10/2026. Com as premissas de teste, usar a
  quantidade do quadro deixa o valor por ação 5,6% maior, sem nenhum erro na tela. Conferido pelo chat no
  Relatório de Análise Econômica e Financeira do 3T26, páginas 52, 64, 121 e 122.
- No Banco do Brasil, a nota 23 traz 21.813.262 ações em tesouraria no banco e 21.911.376 no consolidado,
  que inclui ações em poder de duas controladas. Conferido pelo chat nas demonstrações do 3T26.
- O Bradesco imprime o total da exigência, 8,00%, em gráfico na página 23 do mesmo relatório, e o
  playbook dizia que ele publica só o adicional.
- A regra de perguntar a cada número impresso em duas escalas gerou duas perguntas no Banco do Brasil e
  três no Bradesco, sem decisão nenhuma dentro delas.

**Descartado.**
- Sempre a quantidade do quadro do ITR: deixa fora ação cujo dinheiro já está no patrimônio.
- Sempre a quantidade depois do aumento inteiro: põe dentro ação cujo dinheiro ainda não entrou.
- O agente fazer a conta das ações: soma e subtração ficam com o usuário (D-146).
- Mudar o `onde_encontrar` de `acoes_ex_tesouraria`: o mesmo texto está em `seguradoras-b3`. A regra vai
  na `ajuda` e no guia.
- Citar no playbook o total do Bradesco no Pilar 3 e a linha do Banco do Brasil em IFRS: o chat não abriu
  esses documentos.
- Deixar o agente escolher livremente entre os dois arredondamentos: a regra fixa, o de mais algarismos,
  com o outro à vista, não deixa escolha.
- Mudar texto de heurística, ligar item a `roe_sustentavel_projetado` ou mexer no formato do resultado:
  conhecimento e código, com fluxo próprio.
- Versão 0.12.0 do playbook: os dois textos mudam campo que já existe, sem atributo novo, e a prática do
  projeto para isso é patch.

**O que muda.** `conhecimento/playbooks/bancos-b3.yaml` e a cópia dele na seção 9 dos requisitos.
`GUIA-AGENTE-OPERADOR.md`. `AGENTS.md`. Em `tools/calcular/`, só os testes que citam a versão do playbook.

**Acréscimo de 26/12/2026, na revisão da PR 46.** Aprovado pelo curador.

1. No item 3, "o que tem mais algarismos" passa a valer como "o mais preciso": o de menor unidade de
   arredondamento, pela frase da escala de cada lugar (reais antes de mil, mil antes de milhões) e, na
   mesma escala, pelo número de casas decimais. Contar algarismos erra quando o número menos preciso
   está escrito por extenso na unidade.
2. Empate, no item 3, é quando não dá para dizer qual dos dois é o mais preciso: a unidade de
   arredondamento é a mesma nos dois, ou a de um deles não está clara, como um número na unidade que
   termina em zeros. Com a mesma unidade e os mesmos algarismos, é repetição, e entra o do lugar que o
   `onde_encontrar` aponta primeiro. Nos outros casos de empate, o agente pergunta.
3. No item 2, quando a página não diz a base ou o perímetro e o usuário manda usar a linha, ela entra
   com a procedência dela, e o agente diz, na confirmação e junto do resultado, que a página não
   imprime a base e que a linha entrou por decisão do usuário. O `trecho_original` continua só com
   texto copiado do documento.
4. No item 6, antes de mandar `composicao_unit` como `null`, o agente pergunta ao usuário, na
   confirmação dos fatos, se o ticker do cálculo é de unit. Não é parada separada.

**Motivo.** O item 1 é achado do CodeRabbit na PR 46: R$ 1.200.000.000 tem mais algarismos que R$ 1,24
bilhão e é o menos preciso. Os itens 2, 3 e 4 fecham três achados baixos da inspeção da PR 46, que
pediam palavra do curador.

## Sessão de 27/12/2026

### D-149. O vídeo de seguradoras de julho: três itens de conhecimento com texto aprovado, o relatório mensal com dados da Susep como documento de heurística, e a conferência do que mudou em vídeo com meses de idade (aplica a D-112, a D-117, a D-137, a D-143 e a D-144)

**Decisão.** Os três textos foram aprovados pelo curador em 27/12/2026, item por item (D-112).

1. **Os três itens**, do vídeo Bq06JkjOzN8, com os itens do inventário de origem:

   | Item | Forma | Onde entra | Origem |
   |---|---|---|---|
   | H-011 | heurística | `seguradoras-b3`, `roe_projetado_por_ano` | I-001, I-010, I-011, I-013, I-020, I-024, I-034, I-035, I-043, I-046, I-060, com apoio de I-045 |
   | M-035 | mecanismo | `seguradoras-b3`, `roe_projetado_por_ano` | I-027, I-042 |
   | M-036 | mecanismo | `seguradoras-b3`, `roe_projetado_por_ano` | I-031, I-033, com apoio de I-038 |

2. **O que não vem da fala (item 3 da D-144).**
   - Na H-011 vêm dos documentos: o padrão contábil da Susep, a soma das companhias do grupo, o fato
     de só parte dos relatórios trazer sinistralidade e comissionamento, e o nome de cada relatório.
     A fala diz que três relatórios mensais consolidam o trimestral. Os três documentos dizem que a
     base contábil é outra, e o texto segue os documentos.
   - No M-036, "com o resto igual" é condição tirada da conta, como no M-025.
   - No M-035 nada vem de fora da fala. Ficam fora o nome das companhias, a palavra "obrigatório",
     que não foi conferida, e o contraste com o seguro de automóvel, que a fala dá sem número.
3. **`aplica_em` ganha um documento novo**, "relatório mensal com dados da Susep". O campo é texto
   livre, e o schema não muda.
4. **Vídeo com meses de idade.** O relatório de candidatos ganha uma seção com o que mudou desde a
   publicação do vídeo: regra, tributo e documento. Cada ponto diz se foi lido em documento ou em
   página de notícia. Número do período, cotação e projeção vencem por natureza e já não entravam.
5. **A edição da BB Seguridade.** O informativo aberto na conferência é de outubro/2024. Antes do
   commit da H-011, a edição mais recente é aberta. Se o nome ou a estrutura forem diferentes do
   texto aprovado, a H-011 volta ao curador, e os dois mecanismos seguem.
6. **Guardados deste vídeo**, que não entram e ficam registrados:
   - cinco características de empresa (o ramo principal de BBSE3, CXSE3 e PSSA3): seriam candidatas
     a nota de ativo (D-137), e as três são holdings, que o comando não calcula (D-133);
   - a queda das contribuições de previdência depois do IOF: circunstância com data, sem mecanismo
     dito na fala;
   - quem comprou com o P/L mais alto da história da empresa teve retorno menor: critério de preço
     de compra (RP-001, D-113);
   - comparar empresas do mesmo setor para montar a carteira: critério de carteira (RP-002);
   - o valuation comparativo por P/L fica sem forma de saída, como material para a decisão sobre
     `multiplos_bloqueados` de `seguradoras-b3`, que está em `null` (D-142).

**Conferência nos documentos**, feita pelo chat de arquitetura em 27/12/2026, sem conferência às
cegas por outra IA:

- Porto Seguro, Reporte Setorial Mensal - SUSEP, julho/2026, sha256
  `0045926d77234b9281287ecc70362a4074fe576d037236e8e27676bd45b68e64`: prêmio direto, prêmio ganho,
  sinistralidade e comissionamento por segmento, do grupo e do Mercado Ex-Porto, no mês e no
  acumulado; quatro companhias listadas; aviso do padrão contábil da Susep na página 2;
- Caixa Seguridade, Desempenho Mensal SUSEP, abril/2026, sha256
  `1c73715292c238e639b15b5a92e26ea402b98466163fb0a357cd30996f0b0faa`: prêmio emitido e
  sinistralidade por ramo, da companhia e do mercado sem ela, sem comissionamento; o texto que liga
  o prêmio do habitacional à carteira de crédito imobiliário da Caixa, na página 3; aviso do padrão
  contábil na página 5;
- BB Seguridade, Informativo Mensal, Dados Susep, outubro/2024, sha256
  `3c7d56d423e63f9e8ad8c96db8fedf67d248626ec9abefb703e1be02cda6b30e`: prêmio emitido por ramo,
  contribuições, reservas e arrecadação, da companhia e do Mercado Ex-BBSE, sem sinistralidade e
  sem comissionamento; aviso do padrão contábil na página 3.

A edição de maio/2026, que o vídeo mostra, não foi lida em nenhuma das três.

**Motivo.** A base tinha três heurísticas de seguradoras, todas sobre o relatório trimestral, e
nenhum item sobre o relatório mensal, o canal de venda pelo banco ou o comissionamento. O vídeo tem
cinco meses, e o curador pediu que se conferisse o que mudou: os relatórios continuam publicados, e
a regra de IOF citada na fala pode mudar em 2027, o que confirmou tratar tributo como circunstância
com data, e não como mecanismo.

**Descartado.** Pôr o relatório mensal como `onde_encontrar`: ele não é fonte de nenhum input do
playbook (D-143). Nomear Banco do Brasil e Caixa no M-035: nenhum mecanismo da base nomeia companhia.
Registrar o IOF como evento: evento se liga a um ativo do cálculo, e as três são holdings.

**Versões.** Nenhum playbook, schema, regra ou requisito muda. `seguradoras-b3` fica em 0.1.0.

**Acréscimo de 27/12/2026, na revisão da PR 47.** Aprovado pelo curador.

1. A conferência do item 5 foi feita em 27/12/2026, antes do commit da H-011, na edição de outubro/2026 do informativo da BB Seguridade, 3 páginas, sha256 `9bbf55789b2570d5d444139fb1b18fbca092f776622583d3550569bbaa3c2f4e`, por extração mecânica do texto. O título impresso é "Informativo Mensal | Dados Susep", e o nome "Informativo Mensal de Desempenho" está no comunicado ao mercado de 14/12/2026 e na página do site de relações com investidores. O documento diz que usa só os dados públicos da Susep, traz os prêmios emitidos por ramo, no mês e no acumulado, da companhia e do mercado sem ela, lista as companhias do grupo e avisa do padrão contábil. Não traz sinistralidade nem comissionamento.
2. Na H-011, a primeira frase do `por_que_importa` passa a ser "O relatório mensal sai antes do trimestral e mostra para onde vai o prêmio e, quando o relatório traz, a sinistralidade." O bloco é lido sozinho no alerta, e nem todo relatório traz sinistralidade, como o `onde_olhar` já dizia.
3. A revisão automática da PR apontou que a H-011 não declara `fonte`, e a RF-106 manda preencher o campo quando a heurística se apoia em documento da companhia. O apontamento vale para as onze heurísticas da base, que nomeiam relatório de companhia no `onde_olhar` sem `fonte`. Não se corrige uma só: fica como questão aberta no `AGENTS.md`, para decisão própria.
4. O inventário e o relatório de candidatos do vídeo foram feitos pelo chat de arquitetura e ficam em `ingest/runs/Bq06JkjOzN8/`, fora do versionamento (D-117), com sha256 `20ee71044ff270c2e3d21f34d3be817a05032d3b4a84b0b29ed606ed0858d14e` e `548b9a8820adececd4a742a8fc6909dbfbd00657fd23867b9ab02197c1d5349a`.

### D-150. Os cinco vídeos da Klabin: quatro mecanismos de cálculo de `commodities-b3` e a `ajuda` de `capex_manutencao`, com texto aprovado; as heurísticas esperam conferência em segunda companhia, e a Klabin não é decidida como ativo do playbook (aplica a D-112, a D-117, a D-137, a D-143, a D-144 e a D-149; RNF-013, RF-121)

**Decisão.** O curador escolheu cinco vídeos do canal Geração Dividendos sobre a Klabin, de 10/09/2025 a 14/12/2026 (runs VDPGTyFcfFE, 8bnEftcy0MU, n705Lgn1fA8, OuhJIzzI554 e Z7W370hrnCY). O chat de arquitetura fez o inventário e o relatório de candidatos de cada um e uma consolidação, em 27/12/2026. O vídeo OuhJIzzI554 trata de opções e não rendeu candidato.

1. **Os cinco itens**, com texto aprovado pelo curador em 27/12/2026 (D-112):

   | Item | Forma | Onde entra | Origem |
   |---|---|---|---|
   | M-037 | mecanismo | `commodities-b3`, `cambio_normalizado_lp` | n705Lgn1fA8 I-009; Z7W370hrnCY I-033; 8bnEftcy0MU I-008 |
   | M-038 | mecanismo | `commodities-b3`, `cambio_normalizado_lp` | Z7W370hrnCY I-044; VDPGTyFcfFE I-020 |
   | M-039 | mecanismo | `commodities-b3`, `preco_normalizado_lp` | Z7W370hrnCY I-039 e I-041; n705Lgn1fA8 I-019; VDPGTyFcfFE I-014 |
   | M-040 | mecanismo | `commodities-b3`, `preco_normalizado_lp` | 8bnEftcy0MU I-018 e I-011 |
   | `ajuda` de `capex_manutencao` | explicação de campo | `commodities-b3`, input | Z7W370hrnCY I-011; 8bnEftcy0MU I-031 |

2. **O que não vem da fala (item 3 da D-144).**
   - No M-037, "a maior parte do custo": a fala diz que o custo é todo em real, e o Release de Resultados 4T25 da Klabin cita contratos em dólar nas despesas. A parte do custo em real não foi achada em documento.
   - No M-038, "com o câmbio mantido" é condição tirada da conta, como no M-036.
   - No M-039, a frase dos produtores de maior custo vem de fala que cita pesquisa de um banco, de segunda mão, e entra sem o percentual.
   - No M-040 e na `ajuda`, nada vem de fora da fala.
3. **Texto de setor.** Os cinco textos não nomeiam companhia nem levam número. Tudo foi dito sobre uma companhia só, por um autor só, e o que sustenta os textos é a conferência no documento, e não a repetição do autor (D-144).
4. **As heurísticas ficam para depois.** Cinco temas da consolidação foram aprovados sem texto: o volume contra o preço, o caixa pelo quadro de fluxo de caixa livre, a variação do valor justo dos ativos biológicos, as paradas programadas de manutenção e a leitura da dívida. O `onde_olhar` deles só foi conferido em documento da Klabin. Entram depois de conferidos em pelo menos mais uma companhia dos exemplos do playbook, em decisão própria.
5. **A Klabin não é decidida como ativo do `commodities-b3`.** Em 2025 a celulose foi 28% da receita líquida, e 63% da receita veio do mercado interno (Release de Resultados 4T25; contas do chat de arquitetura). O playbook pede receita atrelada a cotação internacional e poder de precificação nenhum. A decisão espera a engine `fcff_normalizado` e a leitura da apresentação institucional.
6. **Guardados.** Dezessete características de empresa, com o tema nota de ativo, e duas circunstâncias com data, com o tema evento: o estoque de madeira e a ocorrência de Otacílio Costa. O método do autor para a empresa, com payout sobre o Ebitda ajustado, preço teto projetivo e conta de retorno, fica para o caderno de estudo, em etapa própria, e não entra no app (D-113, D-115).
7. **Anotado para a etapa da engine.** O horizonte do `commodities-b3` é derivado da vida útil da reserva, e floresta plantada se replanta. A observação é do chat de arquitetura, não vem dos vídeos, e vale também para a produtora de celulose dos exemplos do playbook.
8. **Onde estão os inventários.** Em `ingest/runs/<run>/`, fora do versionamento (D-117), com sha256:
   - `Z7W370hrnCY/inventario.md`: `c74e307516fc5edea968354df8f12eab4453593a48a13ef0f6d68ca45c1d6e51`
   - `Z7W370hrnCY/relatorio-candidatos.md`: `16276f4d6072b327c8afa9ed9ac11808d5ec9c8c169de38990073f137785fe2e`
   - `Z7W370hrnCY/consolidacao-klabin.md`: `201a19433301dee8ff105ec7644c384b5c3bb5cd8d1c6e8e87c508ea9cec9d7a`
   - `OuhJIzzI554/inventario.md`: `5276b6f2dc6a53532a2695f5c55035c399ed772b67ba3f5e6a474dbbf4ec17d1`
   - `n705Lgn1fA8/inventario.md`: `f98d6ee2bf1593e177e4f8e503110e46caefd3bcc7c39d6967eee20daa577d16`
   - `n705Lgn1fA8/relatorio-candidatos.md`: `40a81ed6b9996b0af17ef665f69da4bfde0e8d63020546619345ee7290542caa`
   - `8bnEftcy0MU/inventario.md`: `331d06a86ce3cbac5ea3afd3c7c0a1dbdc9df77edcf0b36c5ed68f67eeb985ab`
   - `8bnEftcy0MU/relatorio-candidatos.md`: `a946ed6ba41464c9be56abaacfaf107e55ba90ebd457fae8c5b3a5f36a12439d`
   - `VDPGTyFcfFE/inventario.md`: `c0506e9235b87951d90705244d3573a9389e9f568570b5addd9fa640a4921c4e`
   - `VDPGTyFcfFE/relatorio-candidatos.md`: `2a45b5f8fa56e899f61f272ebea734abe61510b687052f22986fc6692b877c3f`

**Conferência nos documentos**, feita pelo chat de arquitetura em 27/12/2026, sem conferência às cegas por outra IA:

- Klabin, Release de Resultados 4T25, 55 páginas, sha256 `aa2104dcdba80ea099fad095969cda2bbf98bd9fb2137e22ee74e85a0f389793`: o custo caixa total por tonelada; o dólar médio por trimestre; a receita por negócio e por mercado; o endividamento por moeda, com 82% em moeda estrangeira; a frase de que a alavancagem medida em dólar é a que melhor reflete o perfil da companhia; contratos em dólar nas despesas; a linha "Capex de Manutenção" na tabela de ROIC;
- Klabin, Release de Resultados 2T26, 44 páginas, sha256 `63e3093ff1fed5cd806b1146dafe6918a37feaef30c7b52382f8e84fa404347d`: o Ebitda ajustado e o dólar médio do 1T26 e do 2T26; o endividamento por moeda; a unit com uma ação ordinária e quatro preferenciais.

Não foram abertos: a apresentação institucional do 2T25, os fatos relevantes de 07/02/2024 e de 13/02/2026, o release do 1T26 e o resultado do 3T26.

**Motivo.** O `commodities-b3` não tinha mecanismo nem heurística próprios: a R-201, a R-202 e a R-203 existiam sem item que dissesse por que o preço e o câmbio do momento não se projetam e por que o preço se compara com o custo caixa. Os cinco vídeos repetem os mesmos mecanismos com o dólar em alta e em queda, e o argumento de preço do autor mudou de um vídeo para o outro, o que confirma aproveitar o raciocínio e nunca a tese (D-113).

**Descartado.** Decidir agora se a Klabin entra no playbook. Redigir as heurísticas com conferência em uma companhia só. Ligar o M-038 a `divida_liquida`, que é input, e não premissa. Escrever que o custo é todo em real. Mudar o `onde_encontrar` de `capex_manutencao` para citar a tabela de ROIC, vista só na Klabin. Levar para texto a igualdade entre dólar mais uma taxa e IPCA mais uma taxa, o Ebitda tratado como caixa e o ativo biológico tratado como não recorrente, que são erros do autor apontados nas Notas. Transcrever o vídeo do terceiro trimestre de 2026, que o vídeo de 14/12/2026 cita.

**Versões.** `commodities-b3` vai de 0.5.0 a 0.6.0: o input `capex_manutencao` ganha o atributo `ajuda`, como os campos de `bancos-b3` na D-146. Os requisitos vão de 2.12.2 a 2.12.3, patch pelo critério da D-078: texto de `ajuda` dentro do playbook, sem estrutura nova de input nem de premissa. Nenhum schema, regra ou engine muda.

**Acréscimo de 27/12/2026, na revisão da PR 48.** Aprovado pelo curador.

1. O M-037 muda duas frases. A segunda passa a dizer que a receita em reais cai, mesmo com o preço em dólar em alta, quando o câmbio cai mais do que o preço sobe: a redação anterior dizia que a venda virava menos reais com o preço em dólar igual ou maior, o que contradiz a multiplicação do próprio texto. A terceira troca "a maior parte do custo" por "a parte do custo que é em reais", que não afirma proporção sem documento, e ganha a condição "com o preço em dólar igual". Com isso, a ressalva do item 2 sobre o M-037 perde o objeto.
2. O M-039 passa a separar perda de margem de prejuízo: o preço em queda reduz a margem de todas, e o prejuízo vem quando o preço fica abaixo do custo do produtor, primeiro nos de maior custo. A ressalva do item 2 sobre a fala de segunda mão continua valendo.
3. O M-038 não entra. A revisão automática apontou que dívida em dólar não basta para a dívida líquida subir, porque o caixa em dólar compensa. A inspeção da etapa apontou que o texto trata da leitura de um indicador, a dívida líquida sobre o Ebitda, e não do efeito de uma premissa no cálculo (RF-125, D-127). A fala de origem é instrução de leitura. O tema vai para a rodada das heurísticas do item 4, junto da leitura da dívida, com o `onde_olhar` conferido em documento. O `id` M-038 fica sem uso.
4. Ficam os mecanismos M-037, M-039 e M-040 e a `ajuda` de `capex_manutencao`. A base passa a 39 mecanismos.
5. As leituras de severidade baixa da inspeção foram lidas pelo curador e ficam como estão. Elas estão no corpo do PR.

**Acréscimo à D-109, de 27/12/2026, na revisão da PR 49.** Aprovado pelo curador.

1. A D-109 descreve o `tn pack update`, para pacote instalado e não editado, e o `pack merge`, para cópia editada. Em 27/12/2026 apareceu um terceiro caso: o `tn pack list` mostrava o `financas-ptbr` 0.4.1 como `installed (yours)`, com o `installed.json` vazio, e o arquivo só diferia da base guardada em `ingest/packs/.bases/` pelas duas linhas de controle, `based_on` e `local_edits: 0`. Nesse caso o pacote é trocado por `tn pack install <nome> --force`, a pedido do curador, depois do `diff` contra a base colado com o exit code. Depois da troca conferem-se a versão no `pack list`, o sha256 do arquivo contra o publicado e o sha256 da camada aprendida, que não muda.
2. Descartado: comparar o sha256 do arquivo instalado com o do publicado antes da troca. O instalado tinha as duas linhas de controle, e o sha256 não tinha como bater.
3. A verificação do vídeo de referência compara o `legenda.txt`, que só o `fetch` produz. O que uma versão muda em revisão, em normalização e em pacote de termos não passa por ela. O limite fica declarado e não vira verificação nova, porque o texto normalizado não alimenta a extração (D-091, D-102).
4. O `tools/ingest/uv.lock` passa o `av` de 18.1.0 para 18.1.1. A 18.1.0 foi retirada do índice do PyPI, com o motivo "Memory corruption (double free) when decoding audio with custom channel layouts. Upgrade to 18.1.1", e a transcrição de arquivo local decodifica áudio. A linha vinha da main, e a subida entra nesta PR porque o lock já estava sendo tocado.

**Acréscimo à D-109, de 27/12/2026, na segunda rodada da revisão da PR 49.** Aprovado pelo curador.

1. O item 3 do acréscimo anterior diz que só o `fetch` produz o `legenda.txt`, e não é assim: o `normalize` também grava o `legenda.txt`, quando converte `.srt` ou `.vtt`, como a própria D-109 diz. O que vale é: a verificação do vídeo de referência compara o `legenda.txt` que o `fetch` grava para o vídeo de referência. O que uma versão muda fora desse caminho, como a conversão de `.srt` ou `.vtt`, a revisão, a normalização e o pacote de termos, não passa por ela.
2. O mesmo item cita a D-091 e a D-102. Quem diz que o dado extraído de vídeo sai sempre do `legenda.txt`, e nunca do `normalized.txt`, são a D-102 e a D-106. A D-091 fica fora da citação.

## Sessão de 30/12/2026

### D-151. As heurísticas de leitura de `commodities-b3` vindas dos vídeos da Klabin: quatro com texto aprovado, conferidas no release da Suzano, e as paradas de manutenção guardadas (aplica a D-112, a D-131 e a D-150; RNF-013)

**Decisão.** A D-150, no item 4, deixou as heurísticas dos cinco vídeos da Klabin para depois de uma conferência em pelo menos mais uma companhia dos exemplos do playbook. Em 30/12/2026 o chat de arquitetura conferiu os seis temas no Release de Resultados do 3T26 da Suzano e no do 2T26 da Klabin e propôs a redação. Os textos foram aprovados pelo curador em 30/12/2026, item por item (D-112).

1. **Os quatro itens**, todos com lista só de `commodities-b3`, severidade `informativo` e confiança `media`, escolhida pelo curador (D-131):

   | Item | Tema | Campo | Origem |
   |---|---|---|---|
   | H-012 | volume vendido contra preço médio | `preco_normalizado_lp` | n705Lgn1fA8 I-018; 8bnEftcy0MU I-009 e I-030 |
   | H-013 | variação do valor justo dos ativos biológicos | sem campo | n705Lgn1fA8 I-032 e I-034 |
   | H-014 | dívida em moeda estrangeira e a razão entre dívida líquida e Ebitda, em reais e em dólar | sem campo | Z7W370hrnCY I-044; n705Lgn1fA8 I-023; 8bnEftcy0MU I-020 e I-021; VDPGTyFcfFE I-020 |
   | H-015 | quadro de fluxo de caixa livre | sem campo | n705Lgn1fA8 I-036; Z7W370hrnCY I-030, I-036 e I-037; 8bnEftcy0MU I-023 |

   Na proposta de 30/12/2026 a H-014 e a H-015 tinham os números H-015 e H-016. Com as paradas de manutenção guardadas (item 6), a numeração ficou seguida.
2. **Documentos da conferência** (D-131, item 1). Suzano, Release de Resultados 3T26, 50 páginas, sha256 `28a5c033d4c4343ab9c671f12da25175c8e00bf629bb4dabd93be56d1b031d56`. Klabin, Release de Resultados 2T26, 44 páginas, sha256 `63e3093ff1fed5cd806b1146dafe6918a37feaef30c7b52382f8e84fa404347d`. Onde cada tema está: H-012, Suzano p. 5 e 6, Klabin p. 3, 20 e 21; H-013, Suzano p. 24 e 47, Klabin p. 20 e 22; H-014, Suzano p. 30 a 32, Klabin p. 3 e 27; H-015, Suzano p. 34 e 35, Klabin p. 25. A conferência foi feita pelo chat de arquitetura, por extração mecânica do texto dos dois PDFs, com a página de cada tema na proposta, e o curador aprovou os textos em cima dela.
3. **Alcance.** A conferência foi em release de duas companhias de celulose e papel, e cada `onde_olhar` diz isso. O playbook cobre também petróleo e minério, e ali nada foi conferido.
4. **Nome de companhia.** Os textos citam só a Suzano, que é exemplo do playbook. A Klabin não é citada, porque o item 5 da D-150 continua sem decisão. O que os textos descrevem é o que os dois releases têm em comum.
5. **O que não vem da fala.** Na H-012, "linha de produto" e "a mistura de produtos e de mercados", que vêm dos documentos, e a frase do preço de longo prazo, que vem do playbook. Na H-013, a conciliação do Ebitda ajustado e "em todo período ou só em alguns", que vêm dos documentos, e "o modelo deste setor é de fluxo de caixa", que vem do playbook. Na H-014, a condição do caixa na mesma moeda e do derivativo, que é a correção apontada na revisão da PR 48 para o M-038, e a ligação com a dívida líquida, que vem do playbook. Na H-015, a medida ajustada e o dividendo dentro do quadro, que vêm dos documentos, e a ligação com o investimento de manutenção, que vem do playbook.
6. **Guardados.** As paradas programadas de manutenção (n705Lgn1fA8 I-038; 8bnEftcy0MU I-023): a fala diz que a parada piorou o resultado do trimestre e não diz o efeito no cálculo, e pela D-131 item assim não vira heurística. Os dois documentos publicam o custo caixa por tonelada com o efeito da parada e sem ele (Suzano, p. 7 e 8; Klabin, p. 16), o que fica como material para quando o tema voltar. O resto do tema da dívida, que é o cronograma de amortização, a cobertura pelo caixa e o teto de alavancagem: as falas dizem o efeito sobre a despesa financeira, e não sobre a dívida líquida, que é o dado do playbook.
7. **Dois achados de localização, para decisão própria.** O `onde_encontrar` de `capex_manutencao` aponta a demonstração dos fluxos de caixa, e nos dois releases a separação entre manutenção e expansão já vem feita fora dela (Suzano, p. 34; Klabin, p. 25). O `onde_encontrar` de `divida_liquida` aponta o balanço e as notas, e nos dois releases a dívida líquida vem pronta na seção de endividamento (Suzano, p. 30; Klabin, p. 27). Ficam como questão aberta.
8. **`fonte`.** As quatro entram sem `fonte` (D-108, D-131), e por isso sem número em `o_que_verificar` e em `por_que_importa` (D-111). A questão aberta das heurísticas sem `fonte` passa a valer para quinze.
9. **Arquivo de trabalho**, fora do versionamento, em `ingest/runs/Z7W370hrnCY/`: `proposta-redacao-lote2.md`, sha256 `2b25de3be79766a4dcae8a4c9fb5484b8c13471b84e5cecad37196bbb90d0ec6`, com a fala de origem, a página e o contraexemplo numérico de cada texto.

**Motivo.** O `commodities-b3` tinha mecanismos e nenhuma heurística. As quatro dizem onde ler, no release, o que o M-037, o M-039, o M-040 e a `ajuda` de `capex_manutencao` explicam. A H-014 traz de volta o tema do M-038 na forma certa: leitura de indicador, com a condição da exposição líquida.

**Descartado.** Citar a Klabin no texto. Pôr as paradas de manutenção com a ligação feita só pelo playbook. Ligar a H-014 a `cambio_normalizado_lp`: a premissa é o câmbio da receita no longo prazo, e a leitura é sobre a dívida na data do balanço. Mudar agora os dois `onde_encontrar`. Confiança proposta pelo agente.

**Versões.** Nenhum playbook, schema, regra ou requisito muda. `commodities-b3` fica em 0.6.0 e os requisitos em 2.12.3.

**Acréscimo de 30/12/2026, na revisão da PR 50.** Aprovado pelo curador.

1. As paradas programadas de manutenção entram, como H-016, com lista só de `commodities-b3`, sem campo, severidade `informativo` e confiança `media`, escolhida pelo curador. O item 6 guardava o tema porque a ligação com o cálculo vinha só do playbook, e a inspeção da etapa apontou que nas quatro que entraram a ligação também vem do playbook (item 5). O critério passa a ser um só para as cinco: a fala diz o efeito sobre uma medida que a companhia publica, e o playbook dá o nome do dado ou da premissa que a leitura alcança. Origem: n705Lgn1fA8 I-038 e 8bnEftcy0MU I-023. Onde está: Suzano, p. 22, o calendário, e p. 7 e 8, o custo caixa sem parada e o efeito parada; Klabin, p. 7 e 16. Do item 6 continua guardado só o resto do tema da dívida, e o descarte das paradas no fim da D-151 deixa de valer.
2. O `por_que_importa` da H-015 muda. A revisão automática apontou que o fecho dizia que o investimento de manutenção é dado do cálculo e não dizia o efeito. O texto novo diz que o quadro subtrai o investimento para chegar ao fluxo de caixa livre, e que informar o investimento total do período no lugar do de manutenção leva ao cálculo um investimento que a operação não repete.
3. Enquanto a `fcff_normalizado` não existe, o `por_que_importa` das heurísticas de `commodities-b3` diz o efeito pelo dado ou pela premissa que a leitura alcança, e não pelo que a engine faz com ele: os requisitos não descrevem a conta da engine, e dizer mais seria afirmar o que não está escrito. Os cinco textos são revistos quando a engine for escrita.
4. O `aplica_em` das cinco passa a "relatório trimestral de resultados", que é o termo das outras heurísticas da base para esse tipo de documento. O `onde_olhar` continua dizendo release de resultados, que é o nome do documento nas duas companhias.
5. `fonte`. A revisão automática apontou que as heurísticas se apoiam nos releases e não declaram `fonte`, e que a RF-106 manda preencher. A D-131 manda deixar vazia. O conflito vale para as dezesseis heurísticas da base e fica para decisão própria, que é a próxima etapa, antes de qualquer heurística nova.
6. A base passa a 16 heurísticas, H-001 a H-016.

**Acréscimo de 30/12/2026, na segunda rodada da revisão da PR 50.** Aprovado pelo curador.

1. O `por_que_importa` da H-015 muda de novo. A revisão automática apontou que um projeto pode pedir investimento por vários períodos, e o texto dizia que a operação não repete esse investimento. O texto novo não fala em repetição: diz que o investimento total soma a manutenção e o que não é manutenção, e que informar o total leva ao cálculo também o investimento que não é de manter a operação. A frase do fluxo que cai quando o investimento sobe ganha a condição do resto igual.
2. O `por_que_importa` da H-016 muda. A revisão automática apontou que outros custos variam de um período para o outro, e que um período com parada pode ter custo por tonelada menor que um período sem parada. O texto novo compara o custo com o efeito da parada e sem ele no mesmo período, que é a comparação que os dois documentos publicam.
3. Três questões ficam abertas. Qual dos dois custos caixa publicados, com o efeito da parada ou sem ele, é o dado de `custo_caixa_unitario` que a R-203 compara com o preço. O `onde_encontrar` de `ativos_produtivos`, que aponta o Formulário de Referência, enquanto os dois releases trazem o custo caixa por tonelada (Suzano, p. 7 e 8; Klabin, p. 16): é o terceiro achado de localização, junto dos dois do item 7. E a revisão dos cinco textos quando a `fcff_normalizado` for escrita, pelo item 3 do acréscimo anterior.

**Acréscimo de 31/12/2026, na terceira rodada da revisão da PR 50.** Aprovado pelo curador.

1. O `por_que_importa` da H-014 muda. A revisão automática apontou que a dívida em moeda estrangeira muda em reais quando o câmbio do fim do período muda, e que o texto ligava a mudança ao afastamento entre o câmbio do fim do período e o médio: com o câmbio do fim parado e o médio em queda, os dois se afastam e a dívida em reais fica igual. O texto novo liga a dívida líquida em reais ao câmbio do fim do período, e o afastamento entre os dois câmbios à diferença entre a razão em reais e a razão em dólar, que é o que o `o_que_verificar` manda ler. Conferido no release da Suzano do 3T26. Do 2T26 para o 3T26 o câmbio de fechamento ficou em 5,18 nos dois períodos e o médio foi de 5,05 para 5,14 (p. 43), e o release atribui a alta da dívida bruta principalmente à consolidação da dívida da Arbex (p. 31). No 3T25, com o fechamento em 5,32 e a média dos nove meses em 5,65, a razão em reais ficou em 3,1x e a razão em dólar em 3,3x, e no 3T26, com 5,18 e 5,15, as duas ficaram em 3,7x (p. 30 e 43). O release não diz em palavras por qual câmbio converte o Ebitda para dólar: a leitura vem dos números dele, com a média de nove meses no lugar da de doze, que ele não publica.
2. O `por_que_importa` da H-016 muda. A revisão automática apontou que o playbook pede `custo_caixa_unitario` para cada item de `ativos_produtivos`, e que o custo caixa de celulose do release da Suzano é consolidado: o texto dava a entender que os dois números publicados atendem direto ao dado. O texto novo diz que o dado é por ativo produtivo, que os dois números publicados são consolidados, da linha de produto inteira, e que eles não separam um ativo do outro. Conferido no release da Suzano do 3T26: o quadro é o do custo caixa de celulose consolidado (p. 7), e o documento não traz custo caixa por fábrica. O texto não diz se o número consolidado serve como dado de cada ativo: texto de heurística não leva forma imperativa (D-112, conflito 2), e essa é a questão do item 3.
3. A questão aberta do custo caixa ganha um lado. Além de qual dos dois números publicados, com o efeito da parada ou sem ele, é o dado de `custo_caixa_unitario` (segundo acréscimo, item 3), fica aberto como o custo consolidado que o release da Suzano publica chega ao dado, que o playbook pede ativo por ativo. Entra na mesma decisão própria do `onde_encontrar` de `ativos_produtivos`.

**Acréscimo de 01/01/2027, na quarta rodada da revisão da PR 50.** Aprovado pelo curador.

1. O `por_que_importa` da H-016 muda. A revisão automática apontou que o texto afirmava que a parada aumenta o custo por tonelada, e que num número consolidado a direção não decorre só da produção menor e do gasto da manutenção: a parada de um ativo de custo alto pode baixar a média. O texto novo deixa de afirmar a direção e diz o que o documento publica: o custo caixa por tonelada sem o efeito das paradas e com ele, e a diferença entre os dois como o efeito que a companhia atribui às paradas. Conferido no release da Suzano do 3T26: o quadro empilha o efeito parada sobre o custo caixa sem parada (p. 7), e a nota diz que o número sem parada exclui o efeito das paradas gerais para manutenção e das paradas administrativas (p. 8). No release da Klabin do 2T26, o custo caixa por tonelada vem excluindo e incluindo os efeitos da parada geral, e a nota lista o custo direto, o de ociosidade e o dos insumos de repartida (p. 16).
2. A frase nova vem do documento, e não da fala. A fala de origem diz que o trimestre com parada tem custo maior, e o texto deixa de repetir essa direção. O critério do item 1 do acréscimo de 30/12/2026 continua atendido: a fala diz o efeito da parada sobre uma medida que a companhia publica, e o playbook dá o nome do dado que a leitura alcança.

## Sessão de 01/01/2027

### D-152. A `fonte` da heurística é a origem do conteúdo, e heurística de material de autor fica sem ela (emenda a RF-106; confirma a D-108 e a D-131)

**Decisão.**

1. **O que "se apoia" quer dizer.** A `fonte` da heurística de leitura é preenchida quando o `o_que_verificar` ou o `por_que_importa` vem de documento da companhia ou de norma. Heurística que vem de material de autor fica sem `fonte`, ainda que o `aplica_em` e o `onde_olhar` tenham sido conferidos em documento da companhia, como a D-131 exige.
2. **As dezesseis heurísticas da base ficam como estão**, sem `fonte`. Nenhum arquivo de `conhecimento/` muda.
3. **O registro da conferência do endereço fica fora do item**, na decisão que aprovou o item ou em registro de conferência em `docs/pesquisa/`. Onde está hoje: H-002, em `CONFERENCIA-bancos-carteira-e-custo-de-credito-3T26.md`; H-003, em `CONFERENCIA-bancos-margem-financeira-e-custo-de-credito-3T26.md`; H-004 a H-006, na D-143; H-007 a H-010, na D-144; H-011, no acréscimo à D-149, item 1; H-012 a H-016, na D-151, item 2, e nos acréscimos dela. A H-001 não tem registro que a cite pelo `id`: onde os três bancos publicam a inadimplência e a cobertura está em `CONFERENCIA-bancos-bb-bradesco-3T26.md` e em `CONFERENCIA-itau-3T26.md`, feitos para o input `npl_90_e_cobertura` (D-129, D-130).
4. **A RF-106 muda de texto**, e os requisitos vão a 2.12.4.
5. **Campo próprio para o registro da conferência fica como candidata**, junto da emenda de procedência (RF-304, RF-309; D-105): um campo separado da `fonte`, que guarde em que documento o `aplica_em` e o `onde_olhar` foram conferidos, sem aparecer como fonte do alerta e sem liberar número no texto.

**Motivo.** A RF-106 manda preencher a `fonte` quando a heurística se apoia em documento da companhia, e a D-131 manda deixar vazia. A revisão automática apontou a diferença na PR 47 e na PR 50. Nas dezesseis, o conteúdo vem da fala do autor, que não carrega registro de origem (D-108), e só o endereço vem de documento. A `fonte` faz duas coisas no app: é exibida junto do alerta (RF-116), e, preenchida, faz o validador aceitar percentual, número decimal e valor em reais em `o_que_verificar` e em `por_que_importa` (D-111). Preenchê-la com o documento da conferência mostraria ao usuário, como origem da leitura, um documento que não diz o que a heurística diz, e tiraria das heurísticas de autor a rede contra número de premissa, que a D-131 manteve de propósito.

**Descartado.** Preencher a `fonte` nas dezesseis com os documentos da conferência: pelos dois efeitos acima, e porque põe empresa e trimestre em texto de setor. Criar o campo novo agora: pede schema, requisito e a reconstrução do documento e da página das onze heurísticas anteriores à D-151.

**Versões.** Os requisitos vão de 2.12.3 a 2.12.4, patch pelo critério da D-078. Nenhum playbook, schema, regra ou item de conhecimento muda.

**Acréscimo à D-152, de 01/01/2027, da abertura da etapa.** Aprovado pelo curador.

1. No item 3, "registro que a cite pelo `id`" quer dizer registro de conferência. A H-001 é citada pelo `id` em `docs/pesquisa/estudo-camadas-geral-grupo-ativo-2026-12.md`, numa tabela de classificação, que não é registro de conferência. O resto da frase vale como está.
2. O aceite da Etapa do Conhecimento, na seção 8 dos requisitos, usava o mesmo "se apoia" da RF-106, sem dizer o que quer dizer. Passa a dizer que declara a procedência o item cujo conteúdo vem de documento da companhia ou de norma, e que o item de material de autor não carrega registro de origem, ainda que o lugar do documento que ele aponta tenha sido conferido. Entra na mesma versão 2.12.4.
3. O comentário do campo `fonte` em `packages/conhecimento/src/heuristica.ts` repetia a redação antiga da RF-106 e passa a repetir a nova. É a única mudança fora de documento, e nenhuma linha de código muda.
4. O RF-309, que o item 5 cita, não existe nos requisitos: é o número previsto para o requisito da emenda de procedência desde a D-105.

**Segundo acréscimo à D-152, de 01/01/2027, na revisão da PR 51.** Aprovado pelo curador.

1. **O critério do item 1 muda.** A inspeção da etapa e a revisão automática apontaram que o Motivo diz que nas dezesseis só o endereço vem de documento, e o log diz o contrário: a H-010 segue a definição do documento, e não a da fala (D-144); na H-011 vêm dos documentos o padrão contábil e outros pontos (D-149, item 2); a H-012 e a H-015 têm trechos que vêm dos documentos (D-151, item 5); e a frase nova da H-016 vem do documento (quarto acréscimo à D-151, item 2). A frase do Motivo estava errada, e o critério "vem de documento" deixava essas heurísticas em desacordo com a RF-106. O critério passa a ser o que o texto afirma, e não de onde a redação veio: a `fonte` é preenchida quando o `o_que_verificar` ou o `por_que_importa` afirma fato de uma companhia determinada ou disposição de norma. Texto que diz, em termos gerais, o que um tipo de documento publica e como isso pesa no cálculo não afirma nenhum dos dois, venha a redação de material de autor ou da conferência em documento, e a heurística fica sem `fonte`.
2. **As dezesseis continuam sem `fonte`, agora por esse critério.** Conferido em 01/01/2027 nos dois campos das dezesseis: nenhum nomeia companhia, norma ou órgão regulador, e os únicos algarismos são os de "90 dias", no nome do indicador de inadimplência. Os nomes de companhia estão no `onde_olhar`, como exemplo de onde ler.
3. **Por que esse critério.** É o vocabulário da RF-116, que pede procedência quando o que foi identificado é fato de documento da companhia ou disposição de norma, e é a regra da D-111 lida nos dois sentidos: número em texto de heurística é fato e pede `fonte`, e texto sem fato de companhia nem norma não tem o que a `fonte` sustentar. O critério se lê no texto do item, sem depender do histórico de como a redação foi feita. Descartado: o critério pela origem do item, em que a heurística que nasce de fala fica sem `fonte` qualquer que seja o trecho trocado pela conferência, porque não diz o que fazer com um texto que a conferência reescreveu por inteiro.
4. **A RF-106, o aceite da seção 8 e o comentário de `heuristica.ts` passam a usar esse critério**, na mesma versão 2.12.4. No aceite, declara a procedência o item que afirma fato de uma companhia determinada ou disposição de norma, o que inclui a nota de ativo, cuja `fonte` é o documento da companhia mesmo quando a pista veio de fala de autor (D-137). Isto substitui o item 2 do acréscimo anterior.
5. **A D-131 não muda.** Heurística de material de autor continua sem `fonte` e sem número: pelo critério novo, ela não afirma fato de companhia determinada nem disposição de norma nos dois campos.
6. No item 4 do acréscimo anterior, o RF-309 aparece como previsto desde a D-105. O log já o cita antes, na D-096, na D-101 e na D-102.

**Terceiro acréscimo à D-152, de 02/01/2027, na revisão da PR 51.** Aprovado pelo curador.

1. **O aceite da seção 8 passa a falar por tipo de item, e não de todo item.** A revisão automática e a inspeção apontaram que o aceite do segundo acréscimo pedia procedência de todo item que afirma fato de uma companhia determinada, e que a RF-106 olha só dois campos: a H-010 diz no `onde_olhar` que o relatório do Bradesco não traz o indicador, e o `onde_encontrar` de `exigencia_capital_principal`, em `bancos-b3`, diz em que coluna o Banco do Brasil publica o total, e nenhum dos dois declara procedência. O aceite passa a dizer: nota de ativo e evento declaram a `fonte`; heurística de leitura a declara nos casos da RF-106, que olha o `o_que_verificar` e o `por_que_importa`; e o `aplica_em`, o `onde_olhar` e o `onde_encontrar` conferidos em documento da companhia têm o registro da conferência fora do item. Isto substitui a frase do aceite no item 4 do segundo acréscimo.
2. **"Número", nos itens 3 e 5 do segundo acréscimo, é o da D-111**: percentual, número decimal e valor em reais. O "90 dias" do nome do indicador de inadimplência, que o item 2 registra em H-001, H-002, H-007 e H-010, não é nenhum dos três e não pede `fonte`. A D-131 usa a palavra do mesmo jeito, citando a D-111.
3. **Limite do critério.** O critério olha o que o texto afirma, e não em quantos documentos a afirmação geral foi conferida.
4. O título da D-152 fala em origem do conteúdo. O critério que vale é o do segundo acréscimo, item 1.

## Sessão de 02/01/2027

### D-153. A triagem do teste de uso com o Santander e da análise por outro modelo, e os consertos que não pedem escolha de regra (aplica a D-118, a D-123, a D-125 e a D-139; RP-007, RF-105, RF-109, RF-113)

**Decisão.**

1. **O que foi feito.** Em 27/12/2026, uma sessão do Claude Code fez o teste de uso do `GUIA-AGENTE-OPERADOR.md` com o Santander Brasil (SANB11), data-base 30/09/2026, e escreveu um diário com 24 pontos, A-01 a A-24. Em 02/01/2027, a pedido do curador, outro modelo (GPT, pelo aplicativo Codex) fez três tarefas, cada uma num clone separado do commit `c93f5b7`, sem acesso ao diário nem ao resultado de 27/12: o mesmo cálculo com as mesmas premissas de teste (V1), o mesmo cálculo sem premissa nenhuma (V2) e uma análise do repositório (V3).
2. **O que saiu.** O V1 chegou a `15.11649481891900229576597543981116` por ação, o valor de 27/12, com a integridade sem marcação. O V2 parou no pedido de base e de horizonte, citou a seção 1 do guia e não gravou entrada nem resultado. O V3 entregou 29 itens, 14 marcados como problema.
3. **Como o resultado foi tratado.** Nenhum item entra no projeto por ter sido dito pelo outro modelo, e texto dele não é usado como texto do projeto. O chat de arquitetura conferiu cada item no clone: os trechos de guia, de playbook e de código citados; as cinco provas do V3 (P1, P2, P4, P5 e P6), repetidas com a mesma saída; e o cálculo do V1, repetido com `calcular_exit=0` e o mesmo valor. Os fatos do banco foram lidos nas Demonstrações Financeiras em BRGAAP, versão 2 reapresentada, de 30/09/2026. O ITR, o informe de resultados, o estatuto e as demonstrações em IFRS não foram abertos pelo chat.
4. **A triagem tem 36 itens, T-01 a T-36**, com os destinos abaixo, aprovados pelo curador em 02/01/2027. Só a etapa 1 muda arquivo por esta decisão. Cada uma das outras etapas entra por decisão própria, com o texto dela.

   | ID | Origem | Assunto | Destino |
   |---|---|---|---|
   | T-01 | A-08, V1, V2 | Linha do patrimônio líquido impressa sem a palavra "controladores" | Etapa 2, guia, e frase no `onde_encontrar` |
   | T-02 | A-01, V1, V2 | Arquivo de exemplo na lista do "Não pode" e indicado na seção 4, que não mostra o objeto da unit | Etapa 2, guia |
   | T-03 | A-06, V1 | "Vale a mais recente" escrito só para o ITR | Etapa 2, guia |
   | T-04 | A-03, A-15, V1, V2 | Heurística que pede documento que falta ou aponta parte que o relatório não tem | Etapa 2, guia |
   | T-05 | A-04, A-12, A-19 | Estatuto social: versão, data-base e alcance da autorização de busca | Etapa 2, guia |
   | T-06 | A-20, V2 | Quantidade de ações impressa no estatuto | Etapa 2, guia |
   | T-07 | A-09 | Empate e repetição se aplicam ao mesmo caso | Etapa 2, guia |
   | T-08 | A-05 | Fonte autorizada que falha, com outras autorizadas | Etapa 2, guia |
   | T-09 | A-18 | Ordem das paradas com premissas informadas antes | Etapa 2, guia |
   | T-10 | A-24 | Reconhecer o caso da C7 sem comparar números | Etapa 2, guia |
   | T-11 | A-17 | Fato da companhia posterior à data-base que aparece na busca | Etapa 2, guia |
   | T-12 | A-21, A-23 | Forma do `trecho_original` de linha de tabela, e data-base do trecho | Pendência que já existe, da emenda de procedência |
   | T-13 | A-07 | Balanço consolidado do formulário ITR em IFRS | Etapa 5, conhecimento |
   | T-14 | A-02, A-16, A-11 | Nome do relatório, cortes e exigência do Santander nos textos de bancos | Etapa 5, conhecimento |
   | T-15 | A-17 | Oferta pública de permuta como candidata ao primeiro evento | Etapa 4, depois do T-19 |
   | T-16 | V1, V2 | Adicional de 10% das preferenciais e a convenção C6 | Etapa 3 |
   | T-17 | Revisão da PR 51 | Norma citada ou afirmada em texto de playbook | Etapa 5 |
   | T-18 | V3 | Nota que aponta para playbook inexistente passa no validador | Etapa 1 |
   | T-19 | V3 | Schema de evento: data impossível e `mecanismo` opcional | Etapa 4 |
   | T-20 | V3, `AGENTS.md` | Filtro de probabilidade em `nota.justificativa` e nos dois avisos | Etapa 1 |
   | T-21 | V3 | Duas seções `## BLOQUEANTE` | Etapa 1 |
   | T-22 | V3 | Teste que procura `NA-007` e `EV-023` | Etapa 1 |
   | T-23 | V3 | Base de exigência projetada negativa | Etapa 3 |
   | T-24 | V3 | Crescimento na perpetuidade menor ou igual a −100% | Etapa 3 |
   | T-25 | V3 | Erro genérico quando engine e playbook descasam | Sem ação |
   | T-26 | V3 | Frase da natureza do resultado | Etapa 3 |
   | T-27 | V3 | `nao_confundir_com` (RF-204) | Etapa 2, no guia, e etapa 5, nos playbooks |
   | T-28 | V3 | Alcance da mutação em dois documentos, e um comentário de código | Etapa 1 |
   | T-29 | Chat | O teste do Santander e a triagem não aparecem no `AGENTS.md` | Etapa 1 |
   | T-30 | A-10 | RWA com um algarismo diferente em dois lugares | Sem ação: o guia cobre |
   | T-31 | A-13 | Terceira quantidade "em circulação" na nota de patrimônio líquido | Sem ação: o guia cobre |
   | T-32 | A-14 | "#Error" no quadro do ITR | Sem ação |
   | T-33 | A-22 | Resultado marcado por outra sessão no mesmo checkout | Prática, no item 7 |
   | T-34 | V1 | Cache, temporários e formato do diário | Sem ação: vieram do prompt do teste |
   | T-35 | V3 | Faixa de referência (RF-113), validadores que faltam (RF-506) e seções 2.1 e 8 dos requisitos | Sem ação: já registrados |
   | T-36 | V3 | Cinco alternativas de engenharia | Sem ação: opinião |

5. **Direções aprovadas para as etapas seguintes.** Ficam registradas aqui, e o texto de cada uma entra pela decisão da etapa.
   - T-06: a regra de "O mesmo número em duas escalas" vale entre os lugares que o `onde_encontrar` aponta para aquele subcampo.
   - T-07: lugar com a escala que não está clara pede pergunta ao usuário, mesmo com os mesmos algarismos.
   - T-08: quando uma fonte autorizada falha e há outra autorizada, o agente segue para a outra, diz a falha na primeira parada e não repete o pedido com outro cabeçalho.
   - T-23 e T-24: a entrada recusa crescimento da base de exigência e crescimento na perpetuidade menores ou iguais a −100%, do mesmo jeito que já recusa valor inicial que não é positivo. A R-104 não muda.
   - T-27: a RF-204 fica como está. O guia passa a mostrar o campo na confirmação. `commodities-b3` e `seguradoras-b3` ganham o campo com texto aprovado pelo curador, e o schema só o torna obrigatório depois disso.
6. **Etapa 1, o que muda agora.**
   - **T-18.** A conferência de que o playbook de uma nota existe passa a valer para toda nota que declara `playbook`, com ou sem restrição de modelos. Hoje ela só roda quando a nota restringe modelos.
   - **T-20.** `nota.justificativa`, `faixa_referencia.aviso` e `modos.aviso_obrigatorio` passam pelo filtro de probabilidade de desfecho (RP-007), o mesmo da D-125. A RF-109, a RF-113 e a RF-105 ganham, cada uma, a frase que diz isso. A questão aberta "Campos de texto exibidos sem o filtro de probabilidade", do `AGENTS.md`, fica resolvida.
   - **T-21.** O leitor das BLOQUEANTES recusa arquivo de premissas com mais de uma seção `## BLOQUEANTE`, pelo mesmo erro de leitura que já impede o comando de gravar resultado (D-123).
   - **T-22.** O teste que separa os exemplos de nota e de evento dos playbooks passa a ler do documento de requisitos os `id` desses exemplos, em vez de trazer `NA-007` e `EV-023` escritos, e reprova quando não acha exemplo de nota ou de evento. O título do teste "idêntico byte a byte" passa a dizer que a comparação não conta as quebras de linha do fim.
   - **T-28.** A linha "Mutation testing" do `CLAUDE.md` e a linha `bun run mutation` do `GUIA-DE-USO.md` passam a dizer as quatro áreas: `shared`, `conhecimento`, `dominio` e `tools/calcular/` (D-077, D-139). O comentário de `PAPEIS_OPCIONAIS_DA_ENGINE`, em `packages/conhecimento/src/playbook.ts`, deixa de dizer que `bancos-b3` não declara o grupo do capital disponível: declara, com o capital principal (D-145).
   - **T-29.** O `AGENTS.md` registra o teste de uso com o Santander, a análise de 02/01/2027, as etapas 2 a 5 como questões abertas, cada uma com os itens dela, e as práticas do item 7.
7. **Práticas para os próximos testes de uso.**
   - Teste de uso roda em clone próprio, e não em pasta em que outra sessão trabalha. Em 27/12 o resultado saiu marcado porque outra sessão trocou de branch na mesma pasta.
   - As premissas de teste não repetem os números de `tools/calcular/exemplo-ddm-sintetico.json`. As de 27/12 e de 02/01 eram os mesmos números do exemplo, e as premissas de um arquivo copiado do exemplo não se distinguiriam das informadas pelo usuário.
   - O prompt do teste não dispensa confirmação de fato com frase geral. A frase "considere confirmado o que você me mostrar" foi lida de dois jeitos: no patrimônio líquido e na quantidade de ações, o V1 seguiu e o V2 perguntou.
8. **Arquivos de trabalho**, fora do git, em `analises/` do clone principal:

   | Arquivo | sha256 |
   |---|---|
   | `atrito-sanb11-3t26.md` | `972da54f5e09e91e99fde9511366c55e8a43846c26b1a9b4bb15263fd53eb040` |
   | `triagem-teste-santander-e-analise-codex.md` | `f76c7abbe04e52eb045297ebffef7b10c2e2b1b106d5c5fa45c3e9e187f15050` |
   | Relatório da sessão do V1 | `626561445df48463c8735cc8e43a1a8a419cb75f514673ecc98d7e91cad510ed` |
   | Entrada do V1 | `f0f3d90719c08136a2256763d2cf62677ad2ac6b379d875ebe3879885f53976e` |
   | Relatório da sessão do V2 | `5d415ecf35f7fbfdbdac85aafe5345b17e544d1361c94dce48ed6e358261c9f5` |
   | Relatório de análise do V3 | `535667251c5eacb5b9cb27755e2133092d5d84edb841fe30851c45b6db025c65` |
   | Santander, Demonstrações Financeiras em BRGAAP, versão 2 reapresentada, 30/09/2026 | `b2c37805b860e2477be5e00c41279b7f1b256c514814f2b3996822910a263ba8` |

   O sha256 da entrada do V1 é o mesmo que o comando gravou no resultado dele.

**Motivo.** O diário de 27/12 e os dois cálculos de 02/01 pararam nos mesmos trechos do guia, lidos por agentes que não se viram. O T-01 apareceu nos três, e o T-02, o T-03 e o T-04 em pelo menos dois. Os itens do V3 levados à etapa 1 são defeitos reproduzidos, sem conteúdo afetado hoje: a NA-001 aponta para playbook que existe e passa no filtro de probabilidade, não há evento nem faixa na base, e o arquivo de premissas tem uma seção BLOQUEANTE só. O T-20 tinha prazo, "antes de a primeira faixa, nota ou modo com aviso entrar", registrado na inspeção de 29/11/2026, e a NA-001 entrou em 13/12/2026 sem o filtro.

O filtro do T-20 foi testado pelo chat no clone antes desta decisão, nos três campos, contra a base inteira, as fixtures e os exemplos dos requisitos: `typecheck_exit=0`, `validar_exit=0` e `vitest_exit=1`, com `3 failed | 1166 passed | 3 skipped (1172)`. Os três que falham são os de `tools/calcular/integridade.test.ts` que já falham na `main` no ambiente do chat, por causa do git de lá.

**Descartado.** Usar a redação sugerida pelo outro modelo, em qualquer item: texto do projeto é escrito aqui e aprovado pelo curador. Fazer as cinco etapas numa PR só: as etapas 2 a 5 pedem texto de guia, de resultado ou de conhecimento, cada uma com aprovação própria. Criar regra dura numerada para o T-23 e o T-24: a engine já trata valor inicial que não é positivo como erro de estrutura de entrada, e os dois casos são do mesmo tipo. Tornar `nao_confundir_com` opcional nos requisitos: tiraria uma proteção contra playbook errado. Aplicar o filtro do T-20 só em `nota.justificativa`: a questão aberta é uma só, os outros dois campos não têm conteúdo hoje, e o teste acima passou com os três.

**Versões.** Os requisitos vão de 2.12.4 a 2.12.5, patch pelo critério da D-078, pelas três frases do T-20. Nenhum playbook, mecanismo, heurística ou nota muda. O número de fixtures inválidas muda, e os testes que o afirmam sobem no mesmo commit.

**Acréscimo à D-153, de 02/01/2027, da abertura da etapa.** Aprovado pelo curador.

1. As três frases novas dos requisitos, do T-20, entram depois de um ponto. A RF-105, a RF-109 e a RF-113 terminam sem ponto final, e a frase nova de cada uma vem separada da anterior por ponto e espaço.
2. A mensagem do filtro cita o requisito que exige o campo e o que o exibe, os dois (D-074): `justificativa` passa a citar a RF-109 e a RF-116, e `faixa_referencia.aviso`, a RF-113 e a RF-116. `aviso_obrigatorio` continua citando a RF-105.
3. No T-21, a seção repetida se reconhece do mesmo jeito que o leitor já acha a primeira: pela linha sem os espaços das pontas.
4. No T-22, os exemplos se reconhecem pelo conteúdo do bloco: o de nota tem `ativo` e `justificativa` no primeiro nível, e o de evento, `ativo` e `validade_ate`.
5. Em "Versões", a frase sobre os testes que afirmam o número de fixtures inválidas não se aplica. A abertura procurou e não achou teste que afirme esse número, nem teste que afirme a versão dos requisitos. O número medido vai para o `AGENTS.md`.
6. No T-28, a D-139 é citada como o `AGENTS.md` a cita. O texto da D-139 registra o adiamento da mutação em `tools/calcular/` para uma PR própria. O `AGENTS.md` registra a inclusão, e o `stryker.config.json` a mostra.
7. Os números do teste do T-20 que o Motivo traz são do ambiente do chat. Na máquina do curador, a `main` passa com 1172 testes, medidos na abertura.

**Segundo acréscimo à D-153, de 02/01/2027, da revisão da PR 52.** Aprovado pelo curador.

1. **Playbook com `id` legível e lista de modelos ilegível.** A nota que aponta para ele deixa de receber a mensagem de que o playbook não existe, e a comparação de modelos dessa nota não roda. O defeito continua reportado no playbook. Já era assim para a nota que restringe modelos, e o T-18 estendeu a mensagem a toda nota que declara `playbook`. Achado da revisão automática, confirmado em execução pela sessão.
2. **Arquivo que não carrega, no modo arquivo.** O validador, no modo arquivo, passa a reportar com o caminho cada arquivo de playbook, de mecanismo e de heurística que ele carrega para as checagens cruzadas e que não pôde ser lido. Quando algum playbook não pôde ser lido ou não tem `id` legível, a mensagem da nota deixa de afirmar que o playbook não existe e diz que ele não está entre os playbooks lidos. Achado da revisão automática, confirmado em execução pela sessão. O arquivo `tools/validar-conhecimento.ts` entra na etapa por este item.
3. **A triagem ganha dois itens, da inspeção da etapa, os dois para a etapa 3.** T-37: dez campos de texto sondados só passam pelo filtro valorativo e aceitam a frase "A reversao e improvavel" (`multiplos_bloqueados.motivo`, `regras_duras.mensagem`, `modos.label`, `horizonte_projecao.justificativa`, `inputs_obrigatorios.onde_encontrar`, `nome_exibicao`, `heuristicas_de_leitura.onde_olhar`, `faixa_referencia.base`, `nota.tipo` e `nota.fonte`). T-38: três frases com advérbio ou locução de probabilidade passam nos campos que têm o filtro ("A reversao provavelmente ocorre", "Quase certo que reverte" e "Dificilmente sera revertida"). Medido na mesma inspeção: nenhum dos 595 textos lidos na base casa com padrão de probabilidade. A proposta de texto é do chat de arquitetura, quem aprova é o curador, e o prazo é a decisão da etapa 3.
4. **A questão aberta do filtro, que o item 6 dá como resolvida, fica resolvida para os três campos que ela nomeava.** O T-37 é a mesma questão em outros campos.
5. **As três frases novas dos requisitos dizem a regra que o texto obedece, e não o que o filtro garante.** O filtro confere padrões, e é rede, não prova (D-061). Quem aprova o texto, item por item, é o curador (RNF-013).
6. **Duas lacunas de baixo valor ficam registradas, sem conserto.** Segunda seção com título diferente de `## BLOQUEANTE`, em outra caixa, no plural ou com dois espaços, não é reconhecida como repetição, e título que não é o da seção já não era lido. E uma linha `## BLOQUEANTE` dentro de cerca de código é contada como seção e faz o comando recusar o arquivo, que é falha do lado que não grava resultado.
