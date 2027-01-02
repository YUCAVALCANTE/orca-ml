"""Orca.ml: missões extras, que entraram depois do lançamento. Abrem quando as três do mundo terminam, não trancam nada e não contam
para o certificado. Fontes conferidas em 2 de janeiro de 2027: convenções do OpenTelemetry para IA generativa (ainda em desenvolvimento)."""
from conteudo import *

M = []

# linhas curtas de propósito: cabem na tela do celular sem quebrar
RASTRO = """trace 51c0     (em segundos)
0,0–9,4  invoke_agent grumete
0,0–1,2  ├ chat  1900 → 60 tokens
1,2–1,6  ├ execute_tool ler_sensor
1,2–7,0  ├ execute_tool buscar_manual
1,3–6,9  │ └ GET /manuais  reenvios=2
7,0–9,2  ├ chat  9800 → 180 tokens
9,2–9,4  └ validar_resposta"""
RASTRO_EN = """trace 51c0     (in seconds)
0.0–9.4  invoke_agent grumete
0.0–1.2  ├ chat  1900 → 60 tokens
1.2–1.6  ├ execute_tool read_sensor
1.2–7.0  ├ execute_tool search_manual
1.3–6.9  │ └ GET /manuals  resends=2
7.0–9.2  ├ chat  9800 → 180 tokens
9.2–9.4  └ validate_answer"""

LACO = """trace e81b     (em segundos)
0,0–7,9  farol.responder
0,0–0,3  ├ recuperar  k=4
0,3–2,7  ├ chat  2300 → 310 tokens
2,7–2,8  ├ validar  erro=campo_ausente
2,8–5,2  ├ chat  2300 → 305 tokens
5,2–5,3  ├ validar  erro=campo_ausente
5,3–7,8  ├ chat  2300 → 312 tokens
7,8–7,9  └ validar  ok"""
LACO_EN = """trace e81b     (in seconds)
0.0–7.9  farol.answer
0.0–0.3  ├ retrieve  k=4
0.3–2.7  ├ chat  2300 → 310 tokens
2.7–2.8  ├ validate  error=missing_field
2.8–5.2  ├ chat  2300 → 305 tokens
5.2–5.3  ├ validate  error=missing_field
5.3–7.8  ├ chat  2300 → 312 tokens
7.8–7.9  └ validate  ok"""

M.append(missao("m11d", 11, L("OpenTelemetry: o caminho da resposta", "OpenTelemetry: the path of an answer"), "dani",
  L("O Grumete acertou a resposta sobre a bomba 7, mas levou 9,4 segundos, e a conta do mês dobrou. O painel avisa que está lento e caro, e para por aí.",
    "Grumete got the answer about pump 7 right, but took over nine seconds, and the month's bill doubled. The dashboard says it's slow and expensive, and stops there."),
  L("Um **rastro** (em inglês, trace) conta o caminho de **uma** resposta, e cada passo dele se chama **span**. Os passos são as idas ao modelo, a busca, as ferramentas e a conferência. Um span tem início, fim, nome e atributos, e pode ter outros dentro. **OpenTelemetry** é o padrão aberto para gravar isso: o mesmo código envia os dados para o painel que você escolher. Para IA generativa há nomes combinados, como `chat`, `execute_tool` e `gen_ai.usage.input_tokens`. Essa parte ainda está **em desenvolvimento**: fixe a versão que você usa, porque nomes podem mudar.",
    "A **trace** tells the path of **one** answer, and each of its steps is called a **span**. The steps are the trips to the model, the search, the tools and the checks. A span has a start, an end, a name and attributes, and can hold others inside. **OpenTelemetry** is the open standard for recording this: the same code sends the data to whichever dashboard you choose. For generative AI there are agreed names, such as `chat`, `execute_tool` and `gen_ai.usage.input_tokens`. That part is still **in development**: pin the version you use, because names can change."),
  [termo(L("Rastro (trace)", "Trace"), L("O caminho completo de um pedido, do começo ao fim, com todos os passos.", "The full path of one request, start to finish, with every step.")),
   termo(L("Span", "Span"), L("Um passo do rastro: nome, início, fim, atributos e o passo que o chamou.", "One step of the trace: name, start, end, attributes and the step that called it.")),
   termo(L("OpenTelemetry", "OpenTelemetry"), L("Padrão aberto para gerar e enviar rastros, métricas e registros, sem prender você a um painel.", "An open standard for producing and sending traces, metrics and logs, without tying you to one dashboard."))],
  [classificar(L("Rastro, métrica e registro respondem a perguntas diferentes. Qual deles responde a cada uma?", "Traces, metrics and logs answer different questions. Which one answers each of these?"),
     [("m", L("Métrica: o resumo de muitos", "Metric: the summary of many")), ("r", L("Rastro: o caminho de um", "Trace: the path of one")), ("l", L("Registro: o que um passo anotou", "Log: what one step wrote down"))],
     [(L("O p95 do Grumete (o tempo que 95% das respostas não passam) subiu nesta semana?", "Did Grumete's p95 (the time 95% of answers stay under) go up this week?"), "m"),
      (L("Nesta resposta de 9,4 s, qual passo demorou?", "In this 9.4 s answer, which step was slow?"), "r"),
      (L("Quantos tokens o Farol gastou por dia em dezembro?", "How many tokens a day did Farol use in December?"), "m"),
      (L("Que mensagem a busca de manuais escreveu antes de falhar?", "What message did the manual search write before failing?"), "l"),
      (L("Quem chamou a ferramenta: a primeira ou a segunda ida ao modelo?", "Who called the tool: the first or the second trip to the model?"), "r")],
     L("A **métrica** avisa que algo mudou. O **rastro** mostra em que passo. O **registro** traz o detalhe daquele passo. Ligados pelo mesmo id de rastro, você vai de um ao outro sem adivinhar.",
       "The **metric** warns that something changed. The **trace** shows at which step. The **log** gives that step's detail. Tied by the same trace id, you go from one to the next without guessing."),
     [L("A pergunta é sobre muitas respostas ou sobre uma?", "Is the question about many answers or about one?"), L("Se é sobre uma: quer a ordem dos passos, ou o texto que um passo escreveu?", "If it's about one: do you want the order of the steps, or the text one step wrote?")]),
   escolha(L("Este é o rastro da resposta lenta. Qual passo merece a primeira investigação?", "This is the slow answer's trace. Which step should be investigated first?"),
     [(L("A busca no manual, que segurou o resto por 5,8 s e repetiu o pedido duas vezes", "The manual search, which held up the rest for 5.8 s and repeated the request twice"), True,
       L("Isso. O span de dentro mostra dois reenvios (`reenvios=2`): o serviço de manuais falhou e a ferramenta ficou tentando.", "Right. The inner span shows two resends (`resends=2`): the manuals service failed and the tool kept trying.")),
      (L("A segunda ida ao modelo, que recebeu 9.800 tokens e por isso domina o tempo da resposta", "The second trip to the model, which received 9,800 tokens and so dominates the answer's time"), False,
       L("Ela pesa na **conta**, como você vai ver. No tempo, foram 2,2 s de 9,4 s.", "It weighs on the **bill**, as you'll see. In time, it was 2.2 s out of 9.4 s.")),
      (L("O passo `invoke_agent`, que é o mais comprido de todos, com 9,4 s", "The `invoke_agent` step, which is the longest of all, at 9.4 s"), False,
       L("Ele é o span de fora: dura tudo porque contém todos os outros. Procure o tempo em quem está dentro.", "It's the outer span: it lasts the whole time because it contains all the others. Look for the time inside it."))],
     L("O span de fora é sempre o mais longo, e não diz nada sozinho. Desça até o passo que demorou **por conta própria**. Aqui, a chamada ao serviço de manuais. Este rastro está resumido: no padrão, cada reenvio costuma ser um span próprio, com `http.request.resend_count`.",
       "The outer span is always the longest, and says nothing on its own. Go down to the step that took long **by itself**. Here, the call to the manuals service. This trace is condensed: in the standard, each resend is usually its own span, with `http.request.resend_count`."),
     [L("Os números da esquerda são o início e o fim. Faça fim menos início.", "The numbers on the left are start and end. Take end minus start."), L("Um span que contém outros herda o tempo deles. Qual é o mais de dentro?", "A span that contains others inherits their time. Which is the innermost?")],
     contexto=codigo(L(RASTRO, RASTRO_EN), "text", L("rastro da resposta sobre a bomba 7", "trace of the answer about pump 7"))),
   numero(L("A equipe guarda os manuais em cache, e a busca passa a levar 0,8 s (de 1,2 s a 2,0 s). O resto dura o mesmo que antes. Repare: o sensor e a busca começam juntos. Quanto tempo leva a resposta inteira?", "The team caches the manuals, and the search now takes 0.8 s (from 1.2 s to 2.0 s). Everything else lasts as long as before. Notice that the sensor and the search start together. How long does the whole answer take?"),
     4.4, L("As duas ferramentas correm **ao mesmo tempo**, e o modelo espera a mais lenta: 2,0 s. Depois vêm 2,2 s do segundo `chat` e 0,2 s da conferência: 2,0 + 2,2 + 0,2 = **4,4 s**. Somar todos os spans daria errado: o sensor contaria duas vezes o mesmo relógio.",
            "The two tools run **at the same time**, and the model waits for the slower one: 2.0 s. Then come 2.2 s for the second `chat` and 0.2 s for validation: 2.0 + 2.2 + 0.2 = **4.4 s**. Adding up every span would be wrong: the sensor would count the same clock twice."),
     [L("Quem começa junto com a busca? O modelo espera qual dos dois?", "What starts together with the search? Which of the two does the model wait for?"), L("O segundo `chat` começa em 2,0 s. Some 2,2 s dele e 0,2 s da conferência.", "The second `chat` starts at 2.0 s. Add its 2.2 s and 0.2 s for validation.")],
     contexto=codigo(L(RASTRO, RASTRO_EN), "text", L("o mesmo rastro, antes do cache", "the same trace, before the cache")), unidade="s", tolerancia=0.01,
     dica_erro=L("O sensor e a busca correm juntos: não some os dois. Confira também se você contou a conferência do fim.", "The sensor and the search run together: don't add both. Also check that you counted the validation at the end.")),
   numero(L("Agora a conta. O modelo cobra R$ 10 por milhão de tokens de entrada e R$ 40 por milhão de saída. Quantos **centavos** custou esta resposta, somando as duas idas ao modelo?", "Now the bill. The model charges R$ 10 per million input tokens and R$ 40 per million output tokens. How many **cents** did this answer cost, adding both trips to the model?"),
     12.66, L("Entrada: 1.900 + 9.800 = 11.700 tokens, ou 11,70 centavos. Saída: 60 + 180 = 240 tokens, ou 0,96 centavo. Total: **12,66 centavos**. Só a entrada da segunda ida são 9,8: a ferramenta devolveu o capítulo inteiro. O passo **lento** era a busca; o passo **caro** é o segundo `chat`. Devolver só o trecho da bomba 7 conserta a conta.",
              "Input: 1,900 + 9,800 = 11,700 tokens, or 11.70 cents. Output: 60 + 180 = 240 tokens, or 0.96 cents. Total: **12.66 cents**. The second trip's input alone is 9.8: the tool returned the whole chapter. The **slow** step was the search; the **expensive** step is the second `chat`. Returning only the pump 7 passage fixes the bill."),
     [L("R$ 10 por milhão é 1 centavo a cada mil tokens. E R$ 40 por milhão?", "R$ 10 per million is 1 cent per thousand tokens. And R$ 40 per million?"), L("Some as entradas (11,7 mil) e as saídas (0,24 mil), e multiplique por 1 e por 4.", "Add the inputs (11.7 thousand) and the outputs (0.24 thousand), and multiply by 1 and by 4.")],
     contexto=codigo(L(RASTRO, RASTRO_EN), "text", L("os tokens de cada ida ao modelo", "the tokens of each trip to the model")), unidade=L("centavos", "cents"), tolerancia=0.01,
     dica_erro=L("São dois spans `chat`. Em cada um, o número antes da seta é a entrada, e o depois é a saída. A resposta é em centavos, não em reais.", "There are two `chat` spans. In each, the number before the arrow is the input, and the one after is the output. The answer is in cents, not in reais.")),
   multipla(L("Dani vai instrumentar os outros agentes. O que vale gravar em todo span de chamada ao modelo?", "Dani will instrument the other agents. What is worth recording on every model call span?"),
     [(L("O modelo pedido (`gen_ai.request.model`)", "The requested model (`gen_ai.request.model`)"), True),
      (L("Os tokens de entrada e de saída", "Input and output tokens"), True),
      (L("A versão do prompt (`gen_ai.prompt.version`) e a funcionalidade", "The prompt version (`gen_ai.prompt.version`) and the feature"), True),
      (L("O tipo do erro, quando houver (`error.type`)", "The type of error, when there is one (`error.type`)"), True),
      (L("A pergunta inteira de cada pessoa, sem filtro, para facilitar a investigação", "Each person's full question, unfiltered, to make investigating easier"), False),
      (L("A chave de acesso ao fornecedor, para saber qual conta pagou", "The provider access key, to know which account paid"), False)],
     L("Modelo, tokens, erro e versão do prompt têm nome no padrão. A funcionalidade é sua: escolha um nome e use o mesmo em todo lugar. O **conteúdo** das conversas pode trazer dados pessoais, e por isso o padrão não o grava sem você ligar. Ligue só com motivo, filtro e prazo para apagar. Chave de acesso não vai a rastro nenhum.",
       "Model, tokens, error and prompt version have names in the standard. The feature is yours: pick a name and use the same one everywhere. Conversation **content** may carry personal data, which is why the standard doesn't record it unless you turn it on. Turn it on only with a reason, a filter and a deletion date. Access keys never go into a trace."),
     [L("Com quais campos você faria a conta da etapa anterior e acharia a mudança que a causou?", "Which fields let you do the previous step's sum and find the change that caused it?"), L("Quem mais vai ler este painel? Há dois itens que ninguém deveria encontrar ali.", "Who else will read this dashboard? There are two items nobody should find there.")]),
   escolha(L("O serviço de manuais também grava rastros, mas eles aparecem **soltos**, com outro id. Como ligar o passo dele ao rastro do Grumete?", "The manuals service records traces too, but they show up **loose**, with another id. How do you tie its step to Grumete's trace?"),
     [(L("Juntar depois, pelo horário: o que aconteceu no mesmo segundo é da mesma resposta", "Join them later by time: whatever happened in the same second belongs to the same answer"), False,
       L("Com dez respostas por segundo, o horário liga a resposta errada. Ele aproxima, não prova.", "With ten answers per second, time ties the wrong answer. It approximates, it doesn't prove.")),
      (L("Gravar tudo num painel só, porque o painel reconhece os passos da mesma resposta", "Record everything in one dashboard, since the dashboard recognises steps of the same answer"), False,
       L("O painel só junta spans com o mesmo id de rastro. Sem ele, continuam dois rastros lado a lado.", "The dashboard only joins spans with the same trace id. Without it, they're still two traces side by side.")),
      (L("Passar o contexto do rastro no cabeçalho do pedido, no campo `traceparent`", "Pass the trace context in the request header, in the `traceparent` field"), True,
       L("Isso. O pedido leva o id do rastro e o do span que chamou, e o outro serviço continua dali.", "Right. The request carries the trace id and the calling span's id, and the other service continues from there."))],
     L("Chama-se **propagação de contexto**. As bibliotecas de OpenTelemetry fazem isso nos clientes HTTP comuns. O caso que costuma falhar é a fila: a mensagem precisa levar o campo junto, senão o rastro acaba ali.",
       "This is called **context propagation**. OpenTelemetry libraries do it in common HTTP clients. The usual failure is the queue: the message must carry the field along, or the trace ends there."),
     [L("Como o serviço de manuais saberia quem está pedindo?", "How would the manuals service know who is asking?"), L("Pense no número de protocolo que acompanha um pedido de balcão em balcão.", "Think of the reference number that follows a request from counter to counter.")]),
   escolha(L("São 300 mil respostas por mês, e guardar todos os rastros sai caro. Qual regra economiza sem esconder os problemas?", "There are 300 thousand answers a month, and keeping every trace is expensive. Which rule saves money without hiding the problems?"),
     [(L("Sortear 1% no começo de cada resposta e guardar só os rastros sorteados", "Draw 1% at the start of each answer and keep only the traces that were drawn"), False,
       L("O sorteio é feito antes de saber como a resposta acaba. De cada cem falhas raras, umas 99 somem.", "The draw happens before knowing how the answer ends. Out of every hundred rare failures, about 99 vanish.")),
      (L("Decidir no fim: guardar todos os lentos, os caros e os com erro, e uma amostra do resto", "Decide at the end: keep every slow, costly or failed one, plus a sample of the rest"), True,
       L("Isso. A amostra dos normais serve de comparação, e nenhum problema se perde.", "Right. The sample of normal ones serves as a comparison, and no problem is lost.")),
      (L("Guardar só os que deram erro, porque uma resposta sem erro não tem o que investigar", "Keep only the ones with errors, since an answer without errors has nothing to investigate"), False,
       L("A resposta da bomba 7 não deu erro nenhum: estava certa, lenta e cara. Ela ficaria de fora.", "The pump 7 answer had no error at all: it was right, slow and expensive. It would be left out."))],
     L("Decidir no fim se chama **amostragem pela cauda** (tail sampling). Ela custa memória, porque o rastro espera completo antes da decisão. E as **métricas** devem ser contadas antes do corte, com todas as respostas: só com os rastros guardados, o custo total sairia menor que o real, e a média, maior, porque os caros ficaram todos.",
       "Deciding at the end is called **tail sampling**. It costs memory, because the whole trace waits before the decision. And **metrics** must be counted before the cut, with every answer: with only the kept traces, the total cost would come out lower than the real one, and the average higher, because all the expensive ones were kept."),
     [L("Em que momento você descobre que uma resposta foi lenta?", "At what moment do you find out an answer was slow?"), L("Teste cada regra com a resposta da bomba 7: ela seria guardada?", "Test each rule with the pump 7 answer: would it be kept?")])],
  escolha(L("No Farol, o custo por resposta triplicou em parte das perguntas, e o texto final continua bom. O que este rastro mostra, e qual é o conserto?", "At Farol, the cost per answer tripled for some questions, and the final text is still good. What does this trace show, and what's the fix?"),
     [(L("A busca trouxe contexto demais; reduzir `k` de 4 para 2 corta a entrada pela metade", "Search brought too much context; cutting `k` from 4 to 2 halves the input"), False,
       L("São 2.300 tokens em cada ida, o de sempre. O que mudou foi a **quantidade** de idas.", "It's 2,300 tokens per trip, same as ever. What changed is the **number** of trips.")),
      (L("O modelo está lento; trocar por um menor derruba o tempo e o preço de cada ida", "The model is slow; swapping it for a smaller one cuts the time and price of each trip"), False,
       L("Cada ida leva 2,4 s, normal. Um modelo menor pode errar o formato ainda mais, e repetir mais.", "Each trip takes 2.4 s, which is normal. A smaller model may get the format wrong even more, and repeat more.")),
      (L("A validação reprova e o modelo refaz tudo; corrigir o campo que falta e limitar as repetições", "Validation fails and the model redoes it all; fix the missing field and cap the retries"), True,
       L("Isso. Três `chat` para uma resposta, sempre pelo mesmo `campo_ausente`.", "Right. Three `chat` spans for one answer, always for the same `missing_field`."))],
     L("No Grumete, uma ida ficou **grande**. Aqui, uma ida virou **três**. A conta total é parecida, e o conserto é outro: pedir o campo no esquema da saída, e avisar quando a repetição passar do limite. Só o rastro separa os dois casos.",
       "With Grumete, one trip got **big**. Here, one trip became **three**. The total bill looks similar, and the fix is different: ask for the field in the output schema, and raise an alert when retries pass the limit. Only the trace tells the two cases apart."),
     [L("Conte quantas vezes o modelo foi chamado para uma resposta só.", "Count how many times the model was called for a single answer."), L("O que vem logo antes de cada nova ida ao modelo?", "What comes right before each new trip to the model?")],
     contexto=codigo(L(LACO, LACO_EN), "text", L("rastro de uma resposta cara do Farol", "trace of an expensive Farol answer"))),
  L("A métrica avisa, o **rastro** mostra onde. Desça até o span que demorou ou gastou **por conta própria**: o passo lento e o passo caro podem ser diferentes. Grave modelo, tokens, versão do prompt e erro, nunca senhas nem conversas sem motivo.",
    "The metric warns, the **trace** shows where. Go down to the span that took time or money **by itself**: the slow step and the expensive step may be different. Record model, tokens, prompt version and errors, never passwords, nor conversations without a reason."),
  [escolha(L("Um agente chama duas ferramentas ao mesmo tempo: uma leva 1 s, a outra 4 s. Quanto o usuário ganha se a de 1 s cair para zero?", "An agent calls two tools at the same time: one takes 1 s, the other 4 s. How much does the user gain if the 1 s one drops to zero?"),
     [(L("Nada: o modelo continua esperando a de 4 s", "Nothing: the model still waits for the 4 s one"), True, L("Isso. O que corre em paralelo só pesa pelo mais lento.", "Right. Steps in parallel only weigh as much as the slowest.")),
      (L("Um segundo, que é o tempo da ferramenta que saiu", "One second, the time of the tool that went away"), False, L("Seria assim se uma esperasse a outra terminar.", "That would be so if one waited for the other to finish.")),
      (L("Meio segundo, a média do que as duas ganharam", "Half a second, the average of what the two gained"), False, L("Tempo em paralelo não se tira média: conta a que termina por último.", "You don't average parallel time: the last to finish counts."))],
     L("Em paralelo, só vale mexer no passo mais lento.", "In parallel, only the slowest step is worth changing."), [L("Quando o modelo pode continuar?", "When can the model carry on?"), L("Só quando as duas terminam.", "Only when both are done.")])],
  resumo=L("O Grumete acerta, mas ficou lento e caro, e ninguém sabe em que passo.", "Grumete is right, but got slow and expensive, and nobody knows at which step."), extra=True))

# falas da Orca próprias destas etapas (as de costume falam de quem sofre com a falha e de uma linha acesa, que aqui não há)
M[-1]["etapas"][0]["fala"] = L("A pergunta é sobre muitas respostas ou sobre uma? Comece por aí.", "Is the question about many answers or about one? Start there.")
M[-1]["etapas"][1]["fala"] = L("Leia de cima para baixo. Um passo mais para dentro foi chamado pelo passo que o contém.", "Read from top to bottom. A step further in was called by the step that contains it.")
M[-1]["etapas"][2]["fala"] = L("Desenhe a linha do tempo: o que corre junto, e o que espera?", "Draw the timeline: what runs together, and what waits?")
M[-1]["etapas"][3]["fala"] = L("Separe a entrada da saída: cada uma tem o seu preço.", "Keep input and output apart: each has its own price.")
M[-1]["fala"] = L("O painel mostra que está lento e caro. Não mostra onde. Me ajuda a achar?", "The dashboard shows it's slow and expensive. It doesn't show where. Can you help me find it?")
