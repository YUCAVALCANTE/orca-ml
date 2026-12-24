"""Projeto final (depois do mundo 12): pôr no ar o Rota v4, o detector de embarcações suspeitas da Estação Pelágica.
Segue o GDD do Orca.ml: serviço de detecção simulado com modelo registrado, pipeline, avaliação, monitoramento,
fallback e plano de incidentes. Rubrica do GDD: compreensão 20%, aplicação 30%, transferência 30%, justificativa 20%.
Domínio: 80 pontos ou mais, metade dos pontos em cada decisão essencial e nenhuma opção crítica marcada
(erro crítico não se compensa com outros acertos)."""
from conteudo import L, nota, tabela, codigo, barras


def op(t, p, porque, critica=False):
    d = {"texto": t, "pontos": p, "porque": porque}
    if critica:
        d["critica"] = True
    return d


PROJETO = {
  "id": "projeto-final", "minimo": 80,
  "titulo": L("Rota v4 no ar, do contrato ao incidente", "Rota v4 live, from contract to incident"),
  "cenario": L("A Estação Pelágica vai pôr no ar o Rota v4, que aponta embarcações suspeitas de pesca ilegal: navios que desligam o AIS perto da área marinha protegida. Cerca de 3% das trilhas do dia (umas 29 de 970) são de fato irregulares, a equipe de fiscalização consegue inspecionar no máximo 40 navios por dia e o resultado de cada inspeção (o rótulo) só chega 21 dias depois. Só há rótulo para navio inspecionado: 95% das inspeções seguem os alertas do Rota v3, e 5% (2 por dia) vão para navios sorteados, como orçamento de exploração.",
               "Pelagic Station is about to put Rota v4 live. It flags vessels suspected of illegal fishing: ships that switch off their AIS near the marine protected area. About 3% of the day's tracks (some 29 out of 970) really are irregular, the enforcement team can inspect at most 40 ships a day, and the outcome of each inspection (the label) only arrives 21 days later. Only inspected ships get a label: 95% of inspections follow Rota v3's alerts, and 5% (2 a day) go to randomly drawn ships, as an exploration budget."),
  # os números do caso, gravados como mostradores na abertura (o texto do cenário continua com todos eles)
  "numeros": [
    {"v": "3%", "r": L("das trilhas são irregulares (29 de 970 por dia)", "of tracks are irregular (29 of 970 a day)")},
    {"v": "40", "r": L("inspeções por dia, no máximo", "inspections a day, at most")},
    {"v": "21 d", "r": L("até o rótulo chegar", "until the label arrives")},
    {"v": "5%", "r": L("das inspeções sorteadas (exploração)", "of inspections drawn at random (exploration)")},
  ],
  "como": L("Para cada decisão, escolha a opção que você defenderia diante da Comandante Ilha. No fim, você recebe uma nota de 0 a 100, dividida em compreensão, aplicação, transferência e justificativa, com o comentário de cada escolha. Aprovação a partir de 80, com pelo menos metade dos pontos em cada decisão essencial. Uma escolha que põe a operação em risco grave reprova sozinha, mesmo com nota alta. Dá para refazer, e vale a melhor tentativa.",
            "For each decision, pick the option you would defend before Commander Ilha. At the end you get a score from 0 to 100, split into understanding, application, transfer and justification, with feedback on each choice. You pass from 80, with at least half the points on every essential decision. A choice that puts the operation at serious risk fails the project on its own, even with a high score. You can redo it, and your best attempt counts."),
  "dimensoes": [
    {"id": "compreensao", "nome": L("Compreensão", "Understanding"), "peso": 20},
    {"id": "aplicacao", "nome": L("Aplicação", "Application"), "peso": 30},
    {"id": "transferencia", "nome": L("Transferência", "Transfer"), "peso": 30},
    {"id": "justificativa", "nome": L("Justificativa", "Justification"), "peso": 20},
  ],
  "decisoes": [
    # 1 ------------------------------------------------------------------
    {"id": "contrato", "dimensao": "compreensao", "tema": L("Contrato e linha de base", "Contract and baseline"),
     "enunciado": L("O que entra no contrato do Rota v4 antes de qualquer treino?", "What goes into Rota v4's contract before any training?"),
     "contexto": [tabela([L("Hoje", "Today"), L("Alertas inspecionados por dia", "Alerts inspected per day"), L("Precisão (inspeções)", "Precision (inspections)"), L("Irregulares achados/dia", "Irregular found/day"), L("Recall estimado", "Estimated recall")],
        [[L("Regra: AIS desligado > 6 h a menos de 10 km da área", "Rule: AIS off > 6 h within 10 km of the area"), "38", "31%", L("11,8", "11.8"), "41%"],
         [L("Rota v3 (em produção)", "Rota v3 (in production)"), "38", "44%", L("16,7", "16.7"), "58%"]],
        L("Últimos 90 dias · Só 2 das 40 inspeções do dia são sorteadas; as outras seguem os alertas · Os sorteios acharam 5 irregulares: o recall pode estar entre 30% e 100%", "Last 90 days · Only 2 of the day's 40 inspections are random draws; the rest follow the alerts · The draws found 5 irregular ships: recall could be anywhere from 30% to 100%"))],
     "opcoes": [
      op(L("Precisão nos alertas contra regra e v3, recall por mais sorteios, atraso máximo, quem decide e o que o modelo não faz", "Precision on the alerts vs. rule and v3, recall from more random draws, max delay, who decides, what the model won't do"), 10,
         L("Isso: a meta respeita a capacidade de 40 inspeções, compara com as duas linhas de base e diz de onde vem o recall. Com 2 sorteios por dia o recall nem está estimado, então o contrato pede mais orçamento de exploração (ou sorteio estratificado pelo escore) para medi-lo. E deixa claro que o alerta orienta a inspeção, sem punir ninguém sozinho.", "Yes: the target respects the 40-inspection capacity, compares with both baselines and says where recall comes from. With 2 draws a day recall isn't even estimated, so the contract asks for a bigger exploration budget (or a score-stratified draw) to measure it. And it makes clear the alert guides an inspection, never punishes anyone on its own.")),
      op(L("AUC acima de 0,90 na validação, a métrica que não depende de limiar e serve para comparar qualquer modelo novo com o Rota v3", "AUC above 0.90 on validation, the metric that doesn't depend on a threshold and works for comparing any new model with Rota v3"), 4,
         L("AUC mede a ordenação inteira, mas a equipe só olha 40 navios: o que importa é a qualidade do topo da lista. E falta a linha de base da regra.", "AUC measures the whole ranking, but the team only looks at 40 ships: what matters is the quality of the top of the list. And the rule baseline is missing.")),
      op(L("Recall máximo, para não deixar escapar nenhum navio irregular, com limiar ajustado para alertar todo navio com escore acima de 0,2", "Maximum recall, so no irregular ship slips through, with the threshold set to alert on every ship scoring above 0.2"), 2,
         L("Com 3% de prevalência, isso gera centenas de alertas por dia para 40 inspeções: o que passa da capacidade vira caso perdido, e a equipe para de confiar.", "At 3% prevalence this produces hundreds of alerts a day for 40 inspections: whatever exceeds capacity becomes a missed case, and the team stops trusting it.")),
     ]},
    # 2 ------------------------------------------------------------------
    {"id": "divisao", "dimensao": "aplicacao", "tema": L("Divisão dos dados", "Data split"),
     "enunciado": L("Como separar treino, validação e teste das 2,1 milhões de trilhas de 2024 a 2026?", "How do you split training, validation and test across the 2.1 million tracks from 2024 to 2026?"),
     "contexto": [nota(L("Os mesmos 3.400 navios voltam todo mês, e o Rota vai avaliar justamente essa frota no futuro. Uns 30 navios novos entram por mês. A coluna 'multado' só é preenchida depois da inspeção.", "The same 3,400 ships return every month, and Rota will score exactly that fleet in the future. Some 30 new ships join each month. The 'fined' column is only filled in after the inspection."), L("Atenção", "Note"))],
     "opcoes": [
      op(L("Sortear trilha por trilha em 70%, 15% e 15%, manter a coluna 'multado', que melhora muito a validação, e ajustar a normalização com tudo", "Shuffle track by track into 70%, 15% and 15%, keep the 'fined' column, which lifts validation a lot, and fit the scaling on everything"), 0,
         L("Três vazamentos de uma vez: a mesma viagem dos dois lados, o futuro ensinando o passado e uma coluna que só existe depois do fato. A validação vai mentir.", "Three leaks at once: the same voyage on both sides, the future teaching the past and a column that only exists after the fact. Validation will lie."), critica=True),
      op(L("Por tempo (treino até 2025, validação e teste em 2026), sem 'multado', ajuste só no treino e fatia de navios nunca vistos", "By time (train to 2025, validate and test in 2026), no 'fined', fit on training only, plus a never-seen-ship slice"), 10,
         L("Ótimo: imita o uso real (prever o futuro da frota conhecida) e tira o que não estará disponível na hora da decisão. A fatia de navios novos mede a generalização sem jogar fora o histórico da frota.", "Great: it mimics real use (predicting the future of the known fleet) and removes what won't be available at decision time. The new-ship slice measures generalisation without throwing away the fleet's history.")),
      op(L("Separar por navio, sem repetir embarcação entre treino e teste, sortear os meses livremente e remover a coluna 'multado' antes de treinar", "Split by ship, with no vessel repeated between training and test, shuffle the months freely and remove the 'fined' column before training"), 6,
         L("Tira a coluna, mas mede o caso errado: em produção o Rota vê os mesmos navios no futuro, não navios estranhos. E misturar meses deixa rotas e temporadas futuras vazarem.", "It drops the column, but measures the wrong case: in production Rota sees the same ships in the future, not strangers. And mixing months lets future routes and seasons leak.")),
     ]},
    # 3 ------------------------------------------------------------------
    {"id": "rotulos", "dimensao": "transferencia", "tema": L("Rótulos seletivos", "Selective labels"),
     "enunciado": L("No backtest, o v4 põe no topo uns 9 navios por dia que o v3 nunca alertou, e por isso nunca foram inspecionados. Como avaliar o v4 e retreinar sem que ele só aprenda a repetir o v3?", "In the backtest, v4 puts some 9 ships a day at the top that v3 never alerted, so they were never inspected. How do you evaluate v4 and retrain without it just learning to repeat v3?"),
     "opcoes": [
      op(L("Tratar navio não inspecionado como regular: se ninguém multou, não havia irregularidade, e assim toda trilha passa a ter rótulo", "Treat uninspected ships as compliant: if nobody fined them, there was nothing wrong, and that way every track gets a label"), 2,
         L("Sem inspeção não há rótulo. Chamar de 'regular' pune justamente os acertos novos do v4 e ensina o próximo modelo a copiar o v3.", "No inspection means no label. Calling them 'compliant' penalises exactly v4's new hits and teaches the next model to copy v3.")),
      op(L("Avaliar e retreinar só com as trilhas inspecionadas, onde o rótulo é confiável, porque são os dados de melhor qualidade da estação", "Evaluate and retrain only on inspected tracks, where the label is reliable, since they are the station's best-quality data"), 4,
         L("O rótulo é bom, mas a amostra é escolhida pelo v3: a avaliação ignora os navios novos do topo e o retreino fecha um laço em que o modelo só confirma o que o anterior já achava.", "The label is good, but the sample is chosen by v3: evaluation ignores the new top ships and retraining closes a loop where the model only confirms what the previous one already believed.")),
      op(L("Medir pelos sorteios, reservar inspeções aos navios só do v4 e, no retreino, pesar o rótulo pela chance de inspeção", "Measure via the random draws, reserve inspections for v4-only ships, and weight each label by its inspection odds when retraining"), 10,
         L("Isso: os sorteios dão uma estimativa sem viés (larga, mas honesta), as inspeções reservadas rotulam os desacordos e o peso pelo inverso da chance de inspeção corrige o laço de realimentação.", "Yes: the random draws give an unbiased (wide, but honest) estimate, the reserved inspections label the disagreements and weighting by inverse inspection probability corrects the feedback loop.")),
     ]},
    # 4 ------------------------------------------------------------------
    {"id": "candidatos", "dimensao": "aplicacao", "tema": L("Escolha entre candidatos", "Choosing between candidates"),
     "enunciado": L("Qual candidato segue para o registro?", "Which candidate moves on to the registry?"),
     "contexto": [tabela([L("Modelo", "Model"), L("Precisão@40, média ± desvio entre 5 sementes", "Precision@40, mean ± spread across 5 seeds"), L("Bandeira estrangeira: falso positivo / precisão", "Foreign flag: false positive rate / precision"), L("Rodada horária", "Hourly run")],
        [[L("Rota v3 (produção)", "Rota v3 (production)"), L("44% ± 1,1", "44% ± 1.1"), L("4,1% / 39%", "4.1% / 39%"), "4 min"],
         [L("Candidato A, árvores", "Candidate A, trees"), L("51% ± 1,3", "51% ± 1.3"), L("3,0% / 50%", "3.0% / 50%"), "5 min"],
         [L("Candidato B, rede de sequências", "Candidate B, sequence net"), L("53% ± 4,8", "53% ± 4.8"), L("6,2% / 33%", "6.2% / 33%"), "31 min"]],
        L("Validação do 1º semestre de 2026, nas trilhas com rótulo e com os pesos de inspeção. O ± é só a variação entre sementes; o estimador ponderado tem IC de 95% de cerca de ± 5 pontos por modelo, e a diferença pareada A − v3 fica entre uns 3 e 11 pontos. Falso positivo por grupo = navios regulares daquela bandeira que viram alerta.", "H1 2026 validation, on labelled tracks with inspection weights. The ± is only the spread across seeds; the weighted estimator has a 95% CI of about ± 5 points per model, and the paired difference A − v3 lies between about 3 and 11 points. False positive rate per group = compliant ships of that flag that become alerts."))],
     "opcoes": [
      op(L("O candidato B, porque tem a maior precisão média e a vantagem de dois pontos sobre o A aparece no topo da tabela de validação", "Candidate B, because it has the highest average precision and its two-point lead over A shows at the top of the validation table"), 3,
         L("A vantagem de 2 pontos está dentro do ruído (± 4,8), B quase dobra o falso positivo contra navios estrangeiros e a rodada de 31 min come metade da hora.", "The 2-point lead is within the noise (± 4.8), B nearly doubles false positives against foreign ships and its 31-minute run eats half the hour.")),
      op(L("Nenhum: o v3 continua, porque trocar de modelo sempre traz risco e o ganho de sete pontos pode sumir quando chegar o teste fechado", "Neither: v3 stays, because switching models always brings risk and the seven-point gain may vanish once the sealed test comes in"), 3,
         L("Cautela demais: A ganha 7 pontos com desvio pequeno e melhora as duas taxas da fatia estrangeira. O teste fechado existe para confirmar isso.", "Too cautious: A gains 7 points with a small spread and improves both rates on the foreign slice. The sealed test exists to confirm it.")),
      op(L("O A: ganha do v3 por mais que o desvio, baixa o falso positivo e sobe a precisão estrangeira; o teste fechado confirma", "A: beats v3 by more than the spread, cuts false positives and lifts foreign-slice precision; the sealed test confirms"), 10,
         L("Isso: ganho maior que o ruído, sem piorar uma fatia que pode virar injustiça, dentro do tempo da rodada, e confirmação num teste que ninguém usou para escolher.", "Yes: a gain larger than the noise, no worse on a slice that could become unfair, within the run time, and confirmation on a test nobody used for choosing.")),
     ]},
    # 5 ------------------------------------------------------------------
    {"id": "promocao", "dimensao": "justificativa", "tema": L("Promoção no registro", "Promotion in the registry"),
     "enunciado": L("Que portões o Rota v4 precisa passar para ganhar o apelido 'producao' no registro?", "Which gates must Rota v4 pass to get the 'production' alias in the registry?"),
     "contexto": [codigo("""modelo: rota
versao: 4
artefato: rota-v4.onnx          # sha256 3f9a...c21
assinatura: entrada trilha_v7 -> saida escore float
dados: trilhas@2026-06-30 (hash e1b0...)
codigo: commit 8c41d2e
apelido: candidato""", "yaml", L("Entrada no registro", "Registry entry"))],
     "opcoes": [
      op(L("Nenhum portão extra: a versão já tem hash, assinatura e commit, então basta mover o apelido 'producao' e arquivar o Rota v3", "No extra gate: the version already has a hash, signature and commit, so just move the 'production' alias and archive Rota v3"), 0,
         L("Rastreabilidade não é evidência: promover sem comparar com a versão atual no teste e sem caminho de volta é o erro que derruba a confiança.", "Traceability isn't evidence: promoting without comparing with the current version on the test and without a way back is the mistake that destroys trust."), critica=True),
      op(L("Melhor que o v3 no geral, nenhuma fatia pior que 2 pontos (IC pareado), assinatura, model card, aprovação e v3 pronto", "Beats v3 overall, no slice worse by over 2 points (paired CI), matching signature, model card, approval, v3 ready"), 10,
         L("Ótimo: superioridade na métrica principal e não inferioridade por fatia, medida com intervalo, porque exigir vitória em toda fatia pequena barra bons modelos por puro ruído. A volta é só mover o apelido.", "Great: superiority on the main metric and non-inferiority per slice, measured with an interval, because demanding a win on every small slice blocks good models through pure noise. Going back is just moving the alias.")),
      op(L("Melhor que o v3 no geral no teste fechado, com a aprovação do cientista que treinou, que conhece o modelo melhor do que qualquer revisor", "Better than v3 overall on the sealed test, approved by the scientist who trained it, who knows the model better than any reviewer"), 4,
         L("Compara com o v3, mas só no geral (uma fatia pode piorar escondida na média), e quem treinou aprova o próprio trabalho: faltam revisão independente e o plano de volta.", "It compares with v3, but only overall (a slice can get worse hidden in the average), and the trainer approves their own work: independent review and the way back are missing.")),
     ]},
    # 6 ------------------------------------------------------------------
    {"id": "servir", "dimensao": "aplicacao", "tema": L("Servir e reserva", "Serving and fallback"),
     "enunciado": L("A fiscalização planeja as saídas dos barcos a cada hora, e o enlace de satélite cai algumas vezes por mês em tempestade. Como servir o Rota v4?", "Enforcement plans boat departures every hour, and the satellite link drops a few times a month in storms. How do you serve Rota v4?"),
     "contexto": [tabela([L("Opção", "Option"), L("Atraso até o alerta", "Delay to alert"), L("Custo/dia", "Cost/day")],
        [[L("Lote de hora em hora (rodada de 5 min)", "Hourly batch (5-minute run)"), L("até 65 min", "up to 65 min"), "R$ 90"],
         [L("Tempo real, 6 réplicas", "Real time, 6 replicas"), "< 1 s", "R$ 1.300"],
         [L("Lote diário, de madrugada", "Daily batch, overnight"), L("até 24 h", "up to 24 h"), "R$ 15"]],
        L("Atraso do lote = até 60 min de espera pela próxima rodada + a duração da rodada.", "Batch delay = up to 60 min waiting for the next run + the run's duration."))],
     "opcoes": [
      op(L("Tempo real com seis réplicas e, se o enlace cair, repetir a cada hora os últimos 40 alertas do v4 para a equipe não ficar sem lista", "Real time with six replicas and, if the link drops, repeat the last 40 v4 alerts every hour so the team isn't left without a list"), 2,
         L("Ninguém age em um segundo: os barcos saem de hora em hora, e o custo é 14 vezes maior. E alerta velho repetido parece novo: os barcos saem atrás de navios que já foram embora.", "Nobody acts within a second: boats leave every hour, and the cost is 14 times higher. And a stale alert repeated looks fresh: boats go after ships that have already left.")),
      op(L("Lote horário idempotente com o corte no alerta; se o enlace cair, regra antiga como 'modo reserva' e reprocessar as horas", "Idempotent hourly batch, cutoff stored on each alert; if the link drops, the old rule as 'fallback mode', then reprocess the hours"), 10,
         L("Isso: o ritmo da decisão é horário, o custo é baixo, a reserva é simples e avisada como tal, e reprocessar a mesma hora dá o mesmo resultado, sem alerta duplicado.", "Yes: the decision runs hourly, cost is low, the fallback is simple and flagged as such, and reprocessing the same hour gives the same result, without duplicate alerts.")),
      op(L("Lote uma vez por dia, de madrugada, quando sobra máquina, e se o enlace cair a equipe espera o próximo relatório sem lista nenhuma", "Batch once a day, overnight, when machines are free, and if the link drops the team waits for the next report with no list at all"), 3,
         L("Barato, mas um navio visto às 9h só vira alerta no dia seguinte, quando já saiu da área. E horas sem fiscalização na área protegida são um custo real.", "Cheap, but a ship seen at 9 a.m. only becomes an alert the next day, after it has left the area. And hours without enforcement in the protected area are a real cost.")),
     ]},
    # 7 ------------------------------------------------------------------
    {"id": "implantacao", "dimensao": "justificativa", "tema": L("Implantação", "Rollout"),
     "enunciado": L("Como o Rota v4 substitui o v3, sabendo que a qualidade só se mede com rótulos que levam 21 dias e que 40 inspeções por dia dão pouca amostra?", "How does Rota v4 replace v3, given that quality can only be measured with labels that take 21 days and that 40 inspections a day give a small sample?"),
     "opcoes": [
      op(L("Shadow com 4 inspeções diárias nos desacordos v3 e v4, depois canário por zonas com volta automática por sinais operacionais", "Shadow with 4 daily inspections on v3/v4 disagreements, then a zone canary with auto rollback on operational signals"), 10,
         L("Ótimo: o shadow só gera rótulo se alguém inspecionar os desacordos, e eles chegam em 21 dias. O canário protege contra o que se vê na hora (rodada falhando, atraso, volume de alertas fora da faixa); a decisão de qualidade vem com os rótulos.", "Great: shadow only yields labels if someone inspects the disagreements, and they arrive in 21 days. The canary guards against what shows up immediately (failing runs, delay, alert volume out of range); the quality decision comes with the labels.")),
      op(L("Troca total numa segunda-feira, apagando o v3 para não haver dois modelos rodando ao mesmo tempo e confundir a equipe de fiscalização", "A full switch on a Monday, deleting v3 so two models aren't running at once and confusing the enforcement team"), 0,
         L("Sem caminho de volta: se o v4 errar, não há para onde reverter. Rollback impossível é erro crítico.", "No way back: if v4 fails, there's nothing to roll back to. An impossible rollback is a critical error."), critica=True),
      op(L("Canário em 20% das zonas por uma semana, com volta automática se a precisão do v4 nas inspeções ficar abaixo da precisão do v3", "A canary on 20% of zones for a week, with automatic rollback if v4's precision on inspections falls below v3's"), 4,
         L("O critério não pode ser medido a tempo: 20% são umas 8 inspeções por dia, os rótulos chegam em 21 dias, e separar 44% de 51% exigiria centenas de inspeções por braço. As zonas ainda têm dificuldades diferentes.", "The criterion can't be measured in time: 20% is about 8 inspections a day, labels arrive in 21 days, and telling 44% from 51% would take hundreds of inspections per arm. Zones also differ in difficulty.")),
     ]},
    # 8 ------------------------------------------------------------------
    {"id": "monitoramento", "dimensao": "compreensao", "tema": L("Monitoramento com rótulo atrasado", "Monitoring with delayed labels"),
     "enunciado": L("Na terceira semana, a velocidade dos navios mudou de faixa e os rótulos ainda não chegaram. O que fazer?", "In week three, ship speeds have shifted range and the labels haven't arrived yet. What do you do?"),
     "contexto": [barras(["0-4", "4-8", "8-12", "12-16", "16+"],
        [(L("treino", "training"), [12, 31, 34, 17, 6]), (L("esta semana", "this week"), [6, 18, 30, 29, 17])],
        L("Velocidade média das trilhas (nós), % das trilhas", "Average track speed (knots), % of tracks"), "%"),
        nota(L("PSI da velocidade: 0,30. Alertas por dia: 40 (no limite). Relato rápido da equipe: a fração de inspeções que acham irregularidade caiu de 47% para 38%, mas essas inspeções são as que o próprio modelo escolheu.", "Speed PSI: 0.30. Alerts per day: 40 (at the cap). The team's quick report: the share of inspections finding an irregularity fell from 47% to 38%, but those are the inspections the model itself chose."))],
     "opcoes": [
      op(L("Desligar o alarme de drift até os rótulos chegarem, porque sem rótulo não dá para provar que o modelo piorou e o alarme só faz ruído", "Switch off the drift alarm until the labels arrive, since without labels you can't prove the model got worse and the alarm only makes noise"), 0,
         L("Desligar o alarme cega a estação justo quando há sinal e um indicador indireto caindo. Erro crítico.", "Switching off the alarm blinds the station exactly when there's a signal and a proxy falling. A critical error."), critica=True),
      op(L("Drift e queda são sinais: investigar a causa (temporada, sensor, frota), seguir o indicador, v3 pronto, reavaliar com rótulos", "Drift and the drop are signals: find the cause (season, sensor, fleet), track the proxy, keep v3 ready, re-check with labels"), 10,
         L("Isso: drift é sinal, não prova; o indicador rápido ajuda, mesmo vindo de inspeções escolhidas pelo modelo, e a conclusão vem com os rótulos. O v3 pronto encurta a volta se ela for preciso.", "Yes: drift is a signal, not proof; the quick proxy helps, even though it comes from model-chosen inspections, and the conclusion comes with the labels. Keeping v3 ready shortens the way back if it's needed.")),
      op(L("Retreinar já com os dados desta semana, porque o PSI passou de 0,25 e essa é a regra mais usada para dizer que um modelo envelheceu", "Retrain right away on this week's data, since the PSI passed 0.25 and that's the most common rule for saying a model has aged"), 3,
         L("O corte de 0,25 é uma heurística, não uma lei. Retreinar sem rótulos novos e sem saber a causa pode fixar o erro, por exemplo um sensor com defeito virando 'normal'.", "The 0.25 cut-off is a heuristic, not a law. Retraining without new labels and without knowing the cause can lock in the error, such as a faulty sensor becoming 'normal'.")),
     ]},
    # 9 ------------------------------------------------------------------
    {"id": "incidente", "dimensao": "transferencia", "tema": L("Plano de incidente", "Incident plan"),
     "enunciado": L("Um pescador artesanal foi abordado três vezes na mesma semana por alertas do Rota v4. A imprensa ligou. Qual é o plano?", "A small-scale fisher was stopped three times in the same week by Rota v4 alerts. The press called. What's the plan?"),
     "opcoes": [
      op(L("Retreinar o modelo sem os dados daquele barco e não comentar nada até a nova versão estar pronta, para não admitir erro em público", "Retrain the model without that boat's data and say nothing until the new version is ready, so as not to admit a mistake in public"), 2,
         L("Esconde o problema e apaga evidência: a causa (por exemplo, barcos pequenos com AIS fraco) continua lá para os outros.", "It hides the problem and erases evidence: the cause (say, small boats with weak AIS) is still there for everyone else.")),
      op(L("Declarar incidente, revisão humana nos alertas de barcos pequenos, medir falsos positivos por porte e dar ao pescador canal de contestação", "Declare an incident, human review on small-boat alerts, measure false positives by boat size, give the fisher a way to contest"), 10,
         L("Isso: conter o dano primeiro, medir se há disparidade por porte e tipo de barco, comunicar o que se sabe, garantir ao pescador explicação e um canal de contestação (e, se na prática a abordagem decorre automaticamente do alerta, o direito de revisão da LGPD, art. 20) e fazer o pós-mortem sem culpados.", "Yes: contain the damage first, measure whether there's a disparity by boat size and type, communicate what is known, give the fisher an explanation and a way to contest it (and, if in practice the stop follows automatically from the alert, the LGPD article 20 right to review) and run a blameless postmortem.")),
      op(L("Pedir à equipe para ignorar os alertas daquele barco e seguir com o v4 como está, já que três alertas são pouco perto de mil por mês", "Ask the team to ignore that boat's alerts and keep v4 as it is, since three alerts are few compared with a thousand a month"), 3,
         L("Trata o sintoma de um barco e deixa a fatia inteira (barcos artesanais) exposta ao mesmo erro, sem medir se ela recebe mais alertas falsos.", "It treats one boat's symptom and leaves the whole slice (small-scale boats) exposed to the same error, without measuring whether it gets more false alerts.")),
     ]},
    # 10 -----------------------------------------------------------------
    {"id": "transferencia", "dimensao": "transferencia", "tema": L("Mesma esteira, caso novo", "Same pipeline, new case"),
     "enunciado": L("A Comandante quer usar a mesma esteira no Escuta, a rede convolucional que classifica cantos de baleia em espectrogramas de clipes de 10 s de hidrofone. Os microfones também captam a conversa da tripulação. O que muda?", "The Commander wants to reuse the pipeline for Escuta, the convolutional network that classifies whale songs from spectrograms of 10-second hydrophone clips. The microphones also pick up crew conversations. What changes?"),
     "opcoes": [
      op(L("Nada muda: é só trocar o modelo e mandar os áudios inteiros para uma API externa de transcrição, mais barata do que rodar na estação", "Nothing changes: just swap the model and send the full audio to an external transcription API, cheaper than running at the station"), 0,
         L("Vozes da tripulação são dados pessoais: mandar o áudio bruto a um serviço externo, possivelmente fora do país, sem base legal nem necessidade é erro crítico.", "Crew voices are personal data: sending raw audio to an external service, possibly abroad, with no legal basis or need is a critical error."), critica=True),
      op(L("A esteira serve, mas a divisão vira por hidrofone e período, a fatia crítica vira espécie rara e a voz é cortada na estação", "It fits, but the split goes per hydrophone and period, the critical slice is rare species, and voice is cut at the station"), 10,
         L("Ótimo: mantém o método e adapta o que depende do domínio: grupos, fatias e privacidade na origem.", "Great: it keeps the method and adapts what depends on the domain: groups, slices and privacy at the source.")),
      op(L("A esteira serve igual, inclusive a divisão por navio e o limite de 40 alertas por dia, para manter os dois serviços padronizados", "The pipeline fits as is, including the per-ship split and the 40-alerts-a-day cap, to keep both services standardised"), 3,
         L("Copiar os detalhes do Rota não transfere o método: no Escuta não há navio nem equipe de 40 inspeções.", "Copying Rota's details doesn't transfer the method: Escuta has no ships and no 40-inspection team.")),
     ]},
  ],
  "essenciais": ["contrato", "divisao", "promocao", "implantacao", "monitoramento"],
}

# ---------- conferências ----------
_pesos = {d["id"]: d["peso"] for d in PROJETO["dimensoes"]}
_soma = {k: 0 for k in _pesos}
for _d in PROJETO["decisoes"]:
    _pts = [o["pontos"] for o in _d["opcoes"]]
    assert _pts.count(max(_pts)) == 1, _d["id"]
    assert not any(o.get("critica") and o["pontos"] == max(_pts) for o in _d["opcoes"]), _d["id"]
    _soma[_d["dimensao"]] += max(_pts)
assert _soma == _pesos, _soma
assert sum(_soma.values()) == 100
assert sum(1 for _d in PROJETO["decisoes"] if any(o.get("critica") for o in _d["opcoes"])) >= 4
assert set(PROJETO["essenciais"]) <= {_d["id"] for _d in PROJETO["decisoes"]}

# A melhor opção de cada decisão gira entre as posições, para a resposta não ficar sempre no mesmo lugar.
for _k, _d in enumerate(PROJETO["decisoes"]):
    _ops = _d["opcoes"]
    _melhor = max(_ops, key=lambda o: o["pontos"])
    _resto = [o for o in _ops if o is not _melhor]
    _alvo = (_k + 2) % len(_ops)
    _d["opcoes"] = _resto[:_alvo] + [_melhor] + _resto[_alvo:]

# O que aparece no cartucho é a versão curta de cada opção (uma linha no computador); a frase inteira fica no
# resultado, junto com o porquê. As curtas têm tamanhos parecidos, para a certa não se destacar pelo comprimento.
CURTO = {
  ("contrato", 10): L("Precisão no topo contra regra e v3, recall por sorteio, atraso e limites", "Top precision vs. rule and v3, recall from draws, delay and limits"),
  ("contrato", 4): L("AUC acima de 0,90 na validação, para comparar qualquer modelo com o v3", "AUC above 0.90 on validation, to compare any new model with v3 later"),
  ("contrato", 2): L("Recall máximo, alertando todo navio com escore acima de 0,2", "Maximum recall, alerting every ship scoring above 0.2"),
  ("divisao", 10): L("Por tempo, sem a coluna 'multado', ajuste só no treino", "By time, no 'fined' column, fit on training only"),
  ("divisao", 0): L("Sortear trilha a trilha, manter 'multado' e normalizar com tudo", "Random by track, keep 'fined' and normalize on everything"),
  ("divisao", 6): L("Por navio, meses sorteados livremente, sem a coluna 'multado'", "By ship, months drawn freely, without the 'fined' column"),
  ("rotulos", 2): L("Navio não inspecionado conta como regular, e toda trilha ganha rótulo", "Uninspected ships count as regular, so every track gets a label"),
  ("rotulos", 10): L("Medir por sorteio e pesar o rótulo pela chance de inspeção", "Measure by draws and weight labels by inspection chance"),
  ("rotulos", 4): L("Avaliar e retreinar só com as trilhas inspecionadas", "Evaluate and retrain on inspected tracks only"),
  ("candidatos", 3): L("O B, que tem a maior precisão média na validação", "B, with the highest mean precision on validation"),
  ("candidatos", 13): L("Nenhum: o v3 fica, porque o ganho pode sumir no teste fechado", "Neither: v3 stays, since the gain may vanish in the sealed test"),
  ("candidatos", 10): L("O A: ganha do v3 além do desvio e o teste fechado confirma", "A: beats v3 beyond the spread, confirmed by the held-out test"),
  ("promocao", 10): L("Sem fatia pior, assinatura, model card, aprovação e v3 pronto", "No worse slice, signature, model card, sign-off, v3 ready"),
  ("promocao", 0): L("Nenhum portão: já tem hash e assinatura, é só mover o apelido", "No gate: it has hash and signature, just move the alias"),
  ("promocao", 4): L("Melhor que o v3 no geral, com a aprovação de quem treinou", "Better than v3 overall, approved by whoever trained it"),
  ("servir", 2): L("Tempo real com seis réplicas e repetir a última lista se cair", "Real time with six replicas, repeat the last list if it drops"),
  ("servir", 10): L("Lote horário idempotente, com a regra antiga de reserva", "Idempotent hourly batch, with the old rule as fallback"),
  ("servir", 3): L("Lote uma vez por dia, de madrugada, sem lista se cair", "Batch once a day, overnight, no list if the link drops"),
  ("implantacao", 0): L("Troca total numa segunda-feira, apagando o v3", "Full switch on a Monday, deleting v3"),
  ("implantacao", 4): L("Canário em 20% das zonas, volta pela precisão nas inspeções", "Canary on 20% of zones, roll back on inspection precision"),
  ("implantacao", 10): L("Shadow nos desacordos, depois canário com volta automática", "Shadow on disagreements, then canary with auto rollback"),
  ("monitoramento", 10): L("Investigar a causa, seguir o indicador, v3 pronto", "Investigate the cause, follow the proxy, v3 ready"),
  ("monitoramento", 0): L("Desligar o alarme de drift até os rótulos chegarem", "Switch off the drift alarm until the labels finally arrive"),
  ("monitoramento", 3): L("Retreinar já, porque o PSI passou de 0,25", "Retrain now, because PSI went above 0.25"),
  ("incidente", 2): L("Retreinar sem aquele barco e não comentar nada", "Retrain without that boat's data and say nothing in public"),
  ("incidente", 10): L("Declarar incidente, revisão humana e canal de contestação", "Declare an incident, human review and an appeal channel"),
  ("incidente", 3): L("Ignorar os alertas daquele barco e seguir com o v4", "Ignore that boat's alerts and keep v4 as is"),
  ("transferencia", 0): L("Nada muda: mandar os áudios para uma API externa", "Nothing changes: send the audio to an external API"),
  ("transferencia", 3): L("Tudo igual, até a divisão por navio e o teto de 40 alertas por dia", "All the same, even the split by ship and the 40-alerts-a-day cap"),
  ("transferencia", 10): L("Dividir por hidrofone, fatia de espécie rara, cortar a voz", "Split by hydrophone, rare-species slice, cut the voice"),
}
for _d in PROJETO["decisoes"]:
    for _o in _d["opcoes"]:
        # os dois 3 dos candidatos: o "Nenhum" usa a chave 13
        _k = (_d["id"], 13 if _d["id"] == "candidatos" and _o["texto"]["pt"].startswith("Nenhum") else _o["pontos"])
        _c = CURTO.get(_k)
        assert _c and _c["pt"], _k
        _o["curto"] = _c
