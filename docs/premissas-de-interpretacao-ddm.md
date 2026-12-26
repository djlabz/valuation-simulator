# Premissas de interpretação da engine `ddm`

> **O que este arquivo é.** A lista do que a engine `ddm` foi obrigada a assumir para existir,
> escrita junto com ela, como na sonda da `fcff_por_concessao` (D-075, D-095). Nenhuma premissa
> daqui veio de documento de banco: todas nasceram de escrever o laço de anos e ver o que ele
> precisava fixar. A conferência documental de bancos (Banco do Brasil e Bradesco) vem depois da
> sonda e só para premissa que impeça a engine seguinte, a `excess_return` (D-105).
>
> **Aponta, não copia.** Onde a pesquisa já existe, a premissa aponta a seção da consolidação ou
> a premissa de origem no arquivo da fcff.

## O resultado da `ddm` não é confiável enquanto houver premissa BLOQUEANTE aberta

Pela D-105, a marca de não confiável mora aqui até o snapshot existir. Em 26/12/2026 há uma.

BLOQUEANTES abertas: A1.

Aberta é toda premissa da seção BLOQUEANTE cujo estado não começa com CONFERIDA (D-123). A A1 é
convenção declarada, e continua saindo como aviso no resultado (D-145, item 5).

## Os quatro estados

| Estado | Significa |
|---|---|
| **CONFERIDA** | alguém abriu o documento primário e leu |
| **CITADA E NÃO ABERTA** | existe identificação suficiente para abrir, e ninguém abriu |
| **CONVENÇÃO** | convergência de prática, sem norma que a defina, ou escolha de desenho declarada |
| **ABERTA** | sem resposta |

Nenhuma premissa deste arquivo está em CONFERIDA.

**As duas propriedades da D-105.** BLOQUEANTE: se a premissa for falsa, a engine muda, e o
resultado não é confiável enquanto ela estiver aberta. IMPEDE A ENGINE SEGUINTE: a `excess_return`
teria que fixar a resposta na estrutura de entrada ou na fórmula, e a resposta errada obrigaria a
reescrevê-la. Quem declara a segunda propriedade é o curador; aqui ela aparece como proposta.

---

## BLOQUEANTE

### A1. O ajuste entre o PL e o capital principal fica constante em reais no horizonte

**Estado:** CONVENÇÃO, declarada na D-145, item 1, no molde da S1 de `seguradoras-b3` (D-140, item 4).

**Onde está materializada:** `ddm.ts`, na porta com capital disponível. O ajuste é o
`patrimonio_liquido_inicial` menos o `capital_disponivel_inicial`, que em `bancos-b3` é o
`capital_principal_atual`, pelo mapa. Ele é calculado uma vez e sai em cada ano como
`ajuste_capital_principal_aplicado`.

**O que a engine assume.** O capital que cobre a exigência é o capital principal, e não o PL. Os
dois são fatos publicados na data-base. No horizonte, a diferença entre eles fica no mesmo valor em
reais. A Res. CMN 4.955/2021, que trata do cálculo do Patrimônio de Referência, não foi lida.

**Efeito.** A retenção do ano é o índice de capital principal projetado vezes o RWA do fim, menos o
capital principal do início. Se o ajuste crescer no horizonte, a retenção sai subestimada e o
dividendo superestimado; se encolher, o contrário. Isso descreve quem projeta o índice de capital
principal, que é o que o campo pede. Quem puser ali a Basileia total compara um capital exigido que
inclui capital complementar e nível II só com o capital principal, e a retenção sai superestimada.

**O que a convenção não cobre.** O ajuste da Res. CMN 5.199/2024 sai por cronograma até 2028 (R$ 5,3
bilhões no Banco do Brasil e R$ 1,5 bilhão no Bradesco em 30/09/2026); quando sai, o capital
principal cai e o ajuste cresce, e a conta não projeta isso. Na perpetuidade, a retenção é o
crescimento vezes o PL inteiro, como se o ajuste crescesse junto.

**Evidência (D-129).** Em 30/09/2026, no Banco do Brasil e no Bradesco, o capital principal ficou abaixo do patrimônio líquido em todas as bases conferidas, entre 0,776 e 0,816 do PL conforme a base (PL do quadro de capital, PL dos controladores ou PL total do balanço consolidado). A diferença vem dos ajustes prudenciais deduzidos, em parte compensados por outras parcelas (instrumento elegível no Banco do Brasil, minoritários e outros no Bradesco) e pelo ajuste da Res. CMN 5.199/2024, que sai por cronograma até 2028. Registro: `docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`, seção 4.

**Evidência (D-130).** No Itaú, em 30/09/2026, o capital principal foi 0,937 do patrimônio líquido dos controladores pelas normas do Banco Central, 0,900 do patrimônio líquido total e 0,899 do patrimônio líquido dos controladores em IFRS. A maior dedução foi a de ativos intangíveis. A diferença entre capital principal e patrimônio líquido existe nos três bancos conferidos, e o tamanho dela muda de banco para banco. Registro: `docs/pesquisa/CONFERENCIA-itau-3T26.md`, seção 3.

Deixa de ser candidata a IMPEDE A ENGINE SEGUINTE: a `excess_return` usará a mesma entrada (D-145,
item 5).

---

## Limites declarados

O que a conta não confere e não modela. Os três saem junto de todo resultado de `bancos-b3`, em
`limites_declarados`, com o `id` e o texto abaixo, que são os de `LIMITES_DECLARADOS_DE_BANCOS` em
`executar-ddm.ts` (RF-509; D-145, item 6). Um teste afirma que o texto daqui e o do código são o
mesmo.

As antigas premissas A4 (as faixas de retenção da Res. CMN 4.958 não são modeladas) e A5 (capital
complementar e nível II aliviam a retenção, e não estão no modelo) saíram da seção BLOQUEANTE para cá
pela D-145, item 5. Da A4, o que a conta consegue conferir virou regra dura: a R-105, na entrada, e a
R-106, na saída, exigem que o índice projetado e o capital principal depois do dividendo cubram a
exigência em todo ano do horizonte. A A5 saiu da conta: o índice projetado é o de capital principal, e
capital complementar e nível II não entram nela (D-145, item 2).

### `nivel_1_e_basileia_total`

A conta confere só o capital principal. As exigências de Nível I e de Patrimônio de Referência não foram conferidas. Capital principal usado para cumpri-las não conta para o adicional, e a restrição a dividendos pode começar antes do que esta conferência mostra (Resolução CMN 4.958/2021, art. 9º).

Origem: A4 e A5, que são as mesmas questões da N12 e da N10 do arquivo da fcff (consolidação, seção
10, e contradição 6, Res. CMN 5.007/2022).

**O que a norma diz.** Quando o Adicional de Capital Principal (ACP) não é cumprido, o art. 9º da Res. CMN 4.958/2021 restringe dividendos e juros sobre capital próprio, remuneração variável de administradores, recompra de ações em qualquer montante e redução de capital. Para dividendos, juros sobre capital próprio e remuneração variável, a restrição é um percentual do montante a ser pago, e não do lucro: 100%, 80%, 60% ou 40%, conforme a parte do ACP cumprida (§ 4º). O capital principal usado para cumprir os mínimos de Nível I e de Patrimônio de Referência não conta para o ACP (§ 3º), e o que fica retido não vira obrigação futura com o acionista (§ 6º). As faixas não são modeladas: o corte depende de camadas que a conta não projeta (D-145). A N12 já avisa: a norma define piso e trava, e o teto de payout é derivado; tratar o teto como regra dura seria tratar derivação como norma.

**Evidência (D-129).** Corte de dividendo acontece também sem a trava da norma. Com capital principal de 10,80% contra 8,00% exigidos em 30/09/2026, o Banco do Brasil, em Fato Relevante de 11/11/2026, reduziu o payout de 2026 ao mínimo obrigatório e condicionou o mínimo de 2027 às projeções de capital, pelos arts. 132, II, e 202, § 4º, da Lei 6.404/1976. Registro: `docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`, seção 6.

**Evidência (D-129).** Em 30/09/2026, o Banco do Brasil tinha R$ 27.492 milhões de capital complementar e R$ 8.801 milhões de nível II, e o Bradesco, R$ 18.816 milhões e R$ 27.828 milhões. Nenhum desses instrumentos aparece em linha do patrimônio líquido no balanço consolidado dos dois bancos. No Banco do Brasil, o nível II encolhe por regra (limitador de 30% em 2026, 40% em 2025). Registro: `docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`, seção 7.

**Evidência (D-130).** No Itaú, em 30/09/2026, o capital complementar era de R$ 24.709 milhões e o nível II de R$ 20.548 milhões. O relatório de Pilar 3 classifica os instrumentos de capital complementar como passivo pelas regras contábeis. O banco declara que o capital complementar considerado no Nível I é limitado a 1,5%; a origem desse limite na norma não foi conferida, e o capital complementar da tabela do Pilar 3 dá 1,52% do RWA. Registro: `docs/pesquisa/CONFERENCIA-itau-3T26.md`, seção 6.

### `exigencia_constante`

A exigência de capital principal da data-base foi mantida em todos os anos do horizonte. Os adicionais podem mudar, e o cálculo não projeta a mudança.

Origem: D-145, item 6. A exigência da data-base entra como fato com procedência, em
`exigencia_capital_principal`.

### `perpetuidade_sem_rwa`

Depois do horizonte não há RWA projetado. A exigência de capital principal foi conferida em cada ano do horizonte e não foi conferida na perpetuidade.

Origem: D-145, item 6. A perpetuidade da engine não usa o capital, e por isso a R-106 não tem o que
conferir nela.

---

## ROBUSTEZ

### A2. O ano 1 é descontado inteiro

**Estado:** ABERTA.

**Onde está materializada:** `ddm.ts`, fator de desconto do ano t igual a 1 / (1 + Ke)^t, sem
data na entrada.

**O que fica de fora.** Entre a data-base das demonstrações e a data da cotação passa uma fração
de ano. Descontar o ano 1 inteiro trata a data-base como hoje. Resolver depois muda só o fator de
desconto, não a estrutura das listas.

### A3. O capital exigido incide sobre o RWA do fim do ano

**Estado:** CONVENÇÃO, declarada na D-145, item 4. Mesma questão da N11 do arquivo da fcff
(consolidação, contradição 7), que fala em RWA médio do período.

**Onde está materializada:** `ddm.ts`, `capital_exigido = base_exigencia_fim × alvo_capital`; em
`bancos-b3`, os RWA do fim e o índice de capital principal projetado, pelo mapa.

**Efeito.** Com RWA crescendo, o RWA do fim é maior que o médio, e a retenção sai maior que a de
quem mede pelo médio. Trocar para o médio muda a fórmula e não a estrutura de entrada: os dois
RWA já existem em cada ano.

**Evidência (D-129).** Em 30/09/2026, o Banco do Brasil e o Bradesco publicaram os índices de capital sobre o RWA da data-base, e a Res. CMN 4.958/2021 aplica os percentuais ao montante RWA sem falar em média (arts. 4º a 6º e 8º). Isso mostra como o índice é publicado e exigido; não decide como um modelo anual conta a retenção. Registro: `docs/pesquisa/CONFERENCIA-bancos-bb-bradesco-3T26.md`, seção 5.

**Evidência (D-130).** O Itaú também publica os índices sobre o RWA da data, em 30/09/2026. Registro:
`docs/pesquisa/CONFERENCIA-itau-3T26.md`, seção 4.

### C1. O lucro do ano é o ROE do ano sobre o PL do início do ano

**Estado:** CONVENÇÃO, declarada na D-114.

**Por que não o PL médio.** O PL do fim depende do lucro do próprio ano, então lucro sobre PL
médio é conta circular. A fixture tem ROE diferente em cada ano, e trocar a convenção muda o
lucro, o que a suíte pega.

### C2. Payout sem lucro positivo sai nulo, com o motivo

**Estado:** CONVENÇÃO.

**Onde está materializada:** `ddm.ts`, `payoutDe`. Com lucro zero, `payout: null` e
`payout_indefinido_porque: lucro_zero`; com lucro negativo, `lucro_negativo`. Dividendo e
retenção continuam calculados e saem no resultado.

**Por que.** Com lucro zero, dividendo sobre lucro é divisão por zero. Com lucro negativo, a
razão tem sinal e não tem significado. Com lucro positivo e dividendo negativo (aporte), o payout
existe e sai negativo, como na fixture do ano 2.

### C3. Dividendo negativo é mantido e marcado como aporte implícito

**Estado:** CONVENÇÃO, decidida pelo curador em 26/11/2026 (D-121).

**Onde está materializada:** `ddm.ts`, `aporte_implicito` em cada ano e na perpetuidade. O valor
presente inclui o fluxo negativo.

**Por que.** Zerar seria a engine escolher valor e mudar o caminho do PL (RP-003). Bloquear
impediria simular banco que cresce acima do que o lucro sustenta.

### C4. A passagem para a perpetuidade não acontece à taxa g

**Estado:** CONVENÇÃO, declarada na D-114.

**Onde está materializada:** `ddm.ts`. O lucro do primeiro ano da perpetuidade é o ROE da
perpetuidade × PL do fim do horizonte, a retenção é g × esse PL, e o dividendo dali em diante
cresce a g. O dividendo do ano N + 1 não é o do ano N vezes (1 + g): o salto entre os dois aparece
no resultado, e não é suavizado.

**Consequência conferida em teste.** Com lucro da perpetuidade positivo, o payout da perpetuidade
sai igual a 1 − g / ROE da perpetuidade, para qualquer par de valores; sem lucro positivo ele sai
nulo, pela C2.

### C5. O dividendo é pago no fim de cada ano

**Estado:** CONVENÇÃO. É a convenção do modelo de dividendos descontados. Pagamento no meio do
ano trocaria o fator de desconto, e não a estrutura.

### C6. A unit vale a soma das ações dela, com o mesmo valor por ação em ON e PN

**Estado:** CONVENÇÃO.

**Onde está materializada:** `ddm.ts`, `valor_por_unit = valor_por_acao × (acoes_on + acoes_pn)`.

**Por que.** A engine não tem dado para distinguir as classes: o dividendo e o valor saem para o
patrimônio inteiro e são divididos pelo total de ações em circulação, ON e PN juntas.

### C7. Banco com capital principal acima do exigido distribui mais que o lucro

**Estado:** CONVENÇÃO, consequência da D-114.

**Onde está materializada:** quando o capital exigido do ano é menor que o capital principal do
início, a retenção sai negativa e o dividendo sai maior que o lucro. A fixture do ano 1 mostra isso:
razão atual 12,5%, índice projetado 11%, payout acima de 1. O R-102 é respeitado, porque o limite é
lucro menos retenção, e a retenção é negativa. Se o índice projetado for alcançado aos poucos, é o
usuário que preenche a lista por ano desse jeito (D-114, item 3).

### C8. A base nominal ou real é rótulo, e a engine não converte nada

**Estado:** CONVENÇÃO, declarada na D-114.

A engine devolve a base que recebeu, e a guarda do R-103 confere isso. Converter exigiria uma
inflação, que é premissa.

### R1. A escala das frações não é conferida

**Estado:** ABERTA.

ROE, crescimento dos RWA, índice de capital principal projetado e exigência de capital principal
entram como fração ("0.11"). Escrever "11" no lugar de "0.11" não é recusado: diferente do
`percentual_reducao` da fcff (D-078), estas grandezas não têm faixa de 0 a 1 por definição, e uma
faixa escolhida pela engine seria número de premissa escolhido por ela. O erro aparece no resultado,
que sai fora de qualquer escala plausível. O caso que a R-105 recusa é o da exigência em percentual com
o índice em fração, porque aí o índice fica abaixo dela; o contrário passa.

### R3. Escala da quantidade de ações

**Estado:** ABERTA. Registrada pelo curador em 27/11/2026, sem mudança de código nesta PR.

O quadro Composição do Capital vem em unidades ou em mil, à escolha da companhia, e há caso
documentado de rótulo "(Mil)" com o número digitado em unidades. A engine recebe quantidade em
unidades, e um erro de escala muda o valor por ação em mil vezes.

**Checagens candidatas, para decisão futura:** total igual à soma das classes, tesouraria menor
que o total, e ordem de grandeza comparada com o capital social da nota de Patrimônio Líquido e
com o período anterior. Não implementar agora. Das três, a de tesouraria menor que o total já
existe na entrada da engine; as outras duas exigem dado que a entrada não tem.

### R2. O lucro é o que o ROE informado diz, e a engine não mexe na PDD

**Estado:** CITADA E NÃO ABERTA, pela N9 do arquivo da fcff (consolidação, contradição 5).

A engine não recebe lucro nem PDD: recebe ROE. A N9 existe para nenhuma engine de bancos somar a
provisão de volta ao lucro, e a `ddm` não soma. Se o ROE que o usuário digita foi calculado com a
provisão somada, o erro está fora da engine.

---

## Hipóteses da D-105 que a sonda não tocou

### H1. Controle da União sobre a política de dividendos do Banco do Brasil

**Estado:** a sonda não tocou. Nenhuma linha da engine depende disso: o dividendo é derivado
do capital exigido, e não de política declarada. Continua hipótese levantada pelo autor, sem
conferência em documento (D-105).

### H2. Operação de seguros dentro do grupo Bradesco

**Estado:** a sonda não tocou. A engine trata o grupo como um banco só, com um PL e um RWA. Se a
operação de seguros precisar de tratamento separado, isso é estrutura de entrada nova, e a
pergunta vai para a conferência de bancos. Continua hipótese (D-105).

---

## Premissas de bancos do arquivo da fcff, propostas como transversais

N9, N10, N11 e N12 nasceram no arquivo da `fcff_por_concessao`, vindas da consolidação, quando
nenhuma engine de bancos existia. Esta sonda as usou como origem de R2, A5, A3 e A4, e a A4 e a A5
são limites declarados desde a D-145. Pela D-105,
só o curador declara uma premissa como transversal; até lá, a relação acima é proposta, e cada
premissa herdada mantém o estado que tem na origem.
