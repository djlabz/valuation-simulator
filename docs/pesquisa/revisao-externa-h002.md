> # Ressalva de leitura, obrigatória antes de usar qualquer coisa daqui
>
> **O que este arquivo é.** Revisão adversarial, feita por outra IA (ChatGPT, modo Work) em
> 06/12/2026 a pedido do curador, do texto proposto da heurística H-002, na mesma conversa da
> conferência às cegas (`conferencia-externa-carteira-custo-credito-3T26.md`), com os mesmos PDFs.
> O texto revisado é a versão anterior ao texto final; o texto final está em
> `conhecimento/heuristicas/H-002.yaml`, aprovado pelo curador.
>
> **O que foi aceito.** Cada ponto foi conferido nos PDFs no chat de arquitetura. Procederam:
> a lista de onde fica o custo de crédito não fechava (na apresentação do Bradesco ele está na página
> da margem financeira, e nos três bancos está também na demonstração de resultado); "a nota da linha
> ou o glossário diz a base" prometia mais do que os documentos dão; "em alguns bancos o índice
> aparece só em gráfico" vale para um banco nos documentos conferidos; "custo de crédito sobre a
> carteira" como nome comum confunde, porque no Banco do Brasil o índice usa só a despesa de perda
> esperada; o `o_que_verificar` precisava dizer "custo de crédito em reais"; e "para um banco grande"
> não está na fala de origem.
>
> **O que não foi aceito, e por quê.** As redações propostas, porque tiram do `onde_olhar` os lugares
> de onde olhar ou prendem o texto a um trimestre; trocar "cresce" por "varia", porque a fala e a
> heurística são sobre a carteira que cresce; o `o_que_verificar` em forma de pergunta, que foge do
> formato sem ganho; e "o efeito descrito é a redução do ROE", que perde o mecanismo.
>
> **Como está.** Abaixo da linha, o texto vem como ela entregou, sem edição, inclusive a pontuação
> do original. Versionado pela D-080. Não é fonte de verdade nem conhecimento (RNF-013).

---

# Revisão adversarial da heurística de leitura

As referências indicam a posição no PDF, contada a partir de 1, e a página impressa quando diferente. “Relatório” e “apresentação” identificam os dois documentos de cada banco. As páginas e as janelas de cálculo citadas na revisão ficam fora das redações propostas para o alerta. Nenhuma das cinco frases originais contém valor de premissa, número de exemplo, verbo no imperativo ou recomendação de investimento.

## onde_olhar

### Frase 1 — localização das informações

> Relatório trimestral de resultados (o nome varia: Análise do Desempenho no Banco do Brasil, Relatório de Análise Econômica e Financeira no Bradesco, Análise Gerencial da Operação no Itaú) e apresentação de resultados: o saldo da carteira de crédito, na parte de carteira de crédito, e o custo de crédito, na parte de qualidade do crédito ou numa parte própria de custo do crédito, período a período, junto com o índice de inadimplência acima de 90 dias.

**Apoio.** Os três títulos estão corretos (capas dos relatórios de BB, Bradesco e Itaú, p. 1 de cada PDF). Os documentos também sustentam a consulta às três séries, com as seguintes localizações.

| Banco | Saldo da carteira | Custo do crédito em reais | Inadimplência acima de 90 dias |
|---|---|---|---|
| Banco do Brasil | “Carteira Expandida”, Tabela 43 (relatório, p. 54, impressa 52). | “Qualidade do Crédito”, subseção “Custo do Crédito” (relatório, p. 57, impressa 55). | “INAD +90d” (glossário do relatório, p. 120, impressa 118). Na apresentação, “Inad +90d” aparece com a carteira na p. 5. O custo está na p. 4. |
| Bradesco | “Carteira de Crédito Expandida” (relatório, p. 10; apresentação, p. 3). | “Despesa com PDD Expandida” (relatório, p. 12). Na apresentação, o custo está em “Margem Financeira” (p. 9). | “Carteira de Crédito em Atraso Acima de 90 Dias - %” (relatório, p. 13; apresentação, p. 7). |
| Itaú | “Carteira de Crédito com Garantias Financeiras Prestadas e Títulos Privados” no “Sumário Executivo” (relatório, p. 5, impressa 7). Na apresentação, “Carteira de crédito” (p. 3). | “Custo do crédito” (relatório, p. 11, impressa 13). Na apresentação, “Qualidade e custo do crédito” (p. 9). | “Índice de Inadimplência acima de 90 dias com TVM” (relatório, p. 12, impressa 14). Na apresentação, “NPL 90 dias” (p. 7). |

**Regra e motivo da mudança.** Apoio parcial. “Junto com” é correto como orientação de leitura conjunta. Como endereço dentro dos documentos, sugere que os dados aparecem lado a lado. A apresentação do Bradesco é um contraexemplo tanto à proximidade quanto à lista de seções possíveis para o custo. A regra afetada é a de apoio documental de `onde_olhar`. “Período a período” tem apoio nas colunas e séries dos quadros. “90 dias” identifica o indicador e é permitido.

**Redação proposta.** “O saldo da carteira de crédito, o custo do crédito em reais e a inadimplência acima de 90 dias aparecem no relatório trimestral e na apresentação de resultados. Os quadros e as seções variam. Os relatórios são Análise do Desempenho no Banco do Brasil, Relatório de Análise Econômica e Financeira no Bradesco e Análise Gerencial da Operação no Itaú.”

### Frase 2 — nome e base de cada medida

> O nome e a base mudam de banco para banco: o valor em reais pode aparecer como despesa com PDD, o custo de crédito sobre a carteira pode usar outra despesa, outra carteira e outro período, e a carteira pode incluir títulos privados e garantias prestadas.

**Apoio.** A variação de nomes e bases é real. O problema é tratar os três percentuais como se todos usassem o custo em reais da linha de resultado.

| Banco | Evidência para distinguir as medidas |
|---|---|
| Banco do Brasil | A Tabela 45 reúne “Risco de Crédito”, “Recuperação de Crédito” e “Descontos Concedidos” em “Custo do Crédito” (relatório, p. 57, impressa 55). Já a nota do gráfico diz “Despesas de Perda Esperada - 12 Meses / Média da Carteira de Crédito – 12 meses.” (apresentação, p. 4). A nota chama o denominador de “Carteira de Crédito”. A Tabela 43 distingue essa carteira da expandida, que inclui TVMs e garantias (relatório, p. 54, impressa 52). |
| Bradesco | A linha em reais é “Despesa com PDD Expandida”. O índice é “PDD Expandida / Carteira de Crédito Expandida (Anualizado)” (relatório, p. 12). A carteira soma “Avais e Fianças” e “Outros Produtos com Característica de Crédito”, detalhados em rodapé (relatório, p. 42). |
| Itaú | O quadro da carteira nomeia as “Garantias Financeiras Prestadas e Títulos Privados” (relatório, p. 5, impressa 7). A linha do índice é “Custo do Crédito / Carteira de Crédito (*) - Anualizado (%)”. A nota especifica saldo médio, títulos e garantias. O glossário indica a “média dos dois últimos trimestres da Carteira de Crédito” (relatório, p. 11, impressa 13, e p. 29, impressa 31). |

**Regra e motivo da mudança.** A possibilidade de incluir títulos e garantias está correta. “Pode aparecer” e “pode incluir” descrevem formas de apresentação documentadas e atendem à regra sobre probabilidade. A brecha de apoio documental está em “o custo de crédito sobre a carteira” como nome coletivo. No BB, o numerador publicado é a despesa de perda esperada. Além disso, retirar “Expandida” do nome usado pelo Bradesco facilita a confusão entre a provisão e a despesa líquida de recuperação. Numerador, carteira e período são diferenças sustentadas pelos documentos.

**Redação proposta.** “No Bradesco, o custo em reais aparece como ‘Despesa com PDD Expandida’. A carteira divulgada pode incluir títulos privados e garantias prestadas. No índice em relação à carteira, variam a despesa, a base da carteira e o período. No Banco do Brasil, o gráfico usa as despesas de perda esperada.”

### Frase 3 — onde está a definição e onde está o número

> A nota da linha ou o glossário diz a base de cada banco, e em alguns bancos o custo sobre a carteira aparece só em gráfico.

**Apoio.** No BB, o glossário define carteira e custo em reais (relatório, p. 119, impressa 117), enquanto a fórmula de “Despesas/Carteira” está na nota do **gráfico**. Para esse indicador, o valor do trimestre foi encontrado apenas no gráfico da apresentação (p. 4). No Bradesco, a composição da despesa está nas linhas de um quadro e em sua nota. A divisão pela carteira expandida e a anualização estão na **legenda**. O percentual também consta **no texto** ao lado e no destaque da apresentação (relatório, p. 12; apresentação, p. 9). A definição de saldo médio ou final no denominador do Bradesco não foi encontrada. No Itaú, o percentual aparece em **tabela**, com nota, e em **texto e gráfico**. A janela da média está no glossário (relatório, p. 11, impressa 13, p. 6, impressa 8, e p. 29, impressa 31; apresentação, p. 9).

**Regra e motivo da mudança.** A primeira oração promete uma localização e um grau de detalhe que os PDFs não sustentam para todos os bancos. A segunda tem um caso documentado, desde que se identifique qual é o índice do BB. A regra afetada é a de apoio documental. A limitação ao material consultado evita transformar o formato deste trimestre em promessa para os próximos.

**Redação proposta.** “A composição e a base aparecem nos quadros, nas notas, nas legendas ou no glossário. Nos documentos consultados do Banco do Brasil, o valor do índice de despesas de perda esperada sobre a carteira aparece apenas em gráfico.”

## o_que_verificar

### Frase única — comparação entre períodos

> Quando a carteira de crédito cresce de um período para o outro, se o custo de crédito cresce no mesmo ritmo, mais ou menos que a carteira, e como se move a inadimplência acima de 90 dias.

**Apoio.** A primeira fala compara a variação da carteira com a variação do custo. A segunda liga a continuidade dos empréstimos à avaliação da inadimplência. A terceira pede atenção à “evolução da carteira”. O recorte “acima de 90 dias” vem dos documentos (BB, apresentação, p. 5; Bradesco, relatório, p. 13; Itaú, relatório, p. 12, impressa 14). A segunda fala menciona inadimplência sem especificar prazo.

**Regra e motivo da mudança.** A frase está correta quanto às regras. Igual, maior e menor descrevem ritmos, sem julgar a carteira ou concluir o que o dado significa. O ajuste é de clareza. Nomear o custo **em reais** evita que o leitor compare a variação do saldo com o nível do índice sobre a carteira. Falar em “variação” também funciona quando o custo cai ou a carteira deixa de crescer. O próprio BB mostra variação trimestral negativa na linha da carteira expandida (relatório, p. 54, impressa 52).

**Redação proposta.** “Como varia o saldo da carteira de crédito entre períodos? No mesmo intervalo, como se compara a variação percentual do custo do crédito em reais com a do saldo da carteira? Como varia o índice de inadimplência acima de 90 dias?”

## por_que_importa

### Frase única — expansão do crédito e ROE

> Para um banco grande, continuar crescendo a carteira pode exigir emprestar a tomadores de mais risco, o que pesa sobre o ROE.

**Apoio.** A quarta fala diz “quanto mais você cresce, é mais difícil você expandir suas avenidas de crédito”, descreve a concessão de crédito “para as pessoas mais duvidosas” e conclui “Isso abaixa um pouquinho o ROE.” Há apoio para a relação descrita entre a expansão por meio de crédito a tomadores de maior risco e a redução do ROE. “Para um banco grande” introduz um critério de porte que a fala não estabelece. Crescimento e porte são condições distintas.

**Regra e motivo da mudança.** O recorte por porte quebra a regra de fidelidade às falas. “Pode exigir” expressa possibilidade, sem atribuir grau de probabilidade, mas permite ler o alerta como previsão sobre o banco analisado. Uma condição explícita preserva a relação descrita na fala. “Tomadores de mais risco” descreve risco de crédito sem reproduzir o juízo sobre as pessoas. “Pesa sobre” tampouco é uma recomendação, mas “reduz” preserva melhor a direção do efeito enunciado.

**Redação proposta.** “Quando a expansão da carteira envolve a concessão de crédito a tomadores de maior risco, o efeito descrito é a redução do ROE.”

## O que falta

- **Distinguir as duas comparações na interface.** A primeira fala compara o crescimento do custo com o crescimento da carteira. Já o índice divulgado relaciona uma despesa à carteira. No BB, há inclusive despesas de perda esperada acumuladas no numerador desse índice, enquanto o custo em reais inclui descontos e recuperação (relatório, p. 57, impressa 55; apresentação, p. 4). Por isso a redação proposta para `o_que_verificar` pede as duas variações no mesmo intervalo.
- **Distinguir o saldo divulgado da carteira usada no índice.** O BB mostra carteira de crédito e carteira expandida lado a lado (relatório, p. 54, impressa 52). O Bradesco nomeia a expandida na legenda do índice (relatório, p. 12). O Itaú explicita o saldo médio em nota e a janela no glossário (relatório, p. 11, impressa 13, e p. 29, impressa 31). Se houver espaço para mais uma orientação em `onde_olhar`, cabe “A definição do índice indica a carteira usada e, quando informado, o critério de média ou anualização.”
- **Preservar o limite da explicação do cálculo.** O efeito que a quarta fala identifica chega à redução do ROE na situação descrita. As falas não dão uma fórmula de valuation, uma magnitude para o ajuste do campo nem uma regra que transforme a comparação dos ritmos em ajuste automático de ROE. A primeira fala distingue a carteira anterior do crédito acrescido, mas levar seus diagnósticos sobre a qualidade da carteira para `o_que_verificar` contrariaria a função observacional desse campo. A redação proposta para `por_que_importa` termina no efeito que tem apoio.
