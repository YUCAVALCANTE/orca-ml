"""Orca.ml: o título curto de cada simulação (cabe em duas linhas). As metas aparecem numa etiqueta logo abaixo,
geradas a partir de "meta", e o pedido inteiro fica em "O pedido inteiro", que abre embaixo."""
from conteudo import L

CURTOS = {
    ("m01b", 1): L("Escolha o limiar do Rota que cabe no orçamento e na equipe de analistas.", "Pick the Rota threshold that fits the budget and the analyst team."),
    ("m01b", 3): L("Temporada de pesca: o volume dobrou. Devolva o recall efetivo sem estourar o custo.", "Fishing season: volume doubled. Bring effective recall back without blowing the cost."),
    ("m01c", "T"): L("Escuta no pico da migração: ache o limiar das paradas da turbina.", "Escuta at peak migration: find the threshold for turbine stops."),
    ("m02b", 1): L("Remonte os dados do Rota até a validação dizer a verdade.", "Rebuild the Rota data until validation tells the truth."),
    ("m03b", 2): L("Planeje a comparação dos dois modelos dentro do orçamento de GPU.", "Plan the comparison of both models within the GPU budget."),
    ("m05b", 2): L("Dimensione o Rota para 400 pedidos por segundo.", "Size Rota for 400 requests per second."),
    ("m05b", "T"): L("Pico da temporada: dimensione o Rota para 900 pedidos por segundo.", "Season peak: size Rota for 900 requests per second."),
    ("m06b", 1): L("Desenhe o canário do Rota v8.", "Design the Rota v8 canary."),
    ("m06b", "T"): L("Desenhe o canário da Boia, que recebe 120 leituras por minuto.", "Design the canary for Boia, which gets 120 readings a minute."),
    ("m07b", 2): L("Reconfigure o alarme de drift da Boia.", "Reconfigure Boia's drift alarm."),
    ("m07b", "T"): L("Outro sensor da Boia muda devagar: ajuste o alarme para pegá-lo.", "Another Boia sensor drifts slowly: tune the alarm to catch it."),
    ("m09b", 2): L("Configure a recuperação do Farol.", "Configure Farol's retrieval."),
    ("m09b", "T"): L("O trecho certo chega em quarto lugar: agora a meta é de ordem.", "The right chunk comes in fourth: now the goal is about order."),
    ("m11b", 5): L("Escolha como o Farol atende 300 mil perguntas por mês.", "Choose how Farol serves 300 thousand questions a month."),
    ("m11c", "T"): L("Orçamento cortado: refaça a rota do Farol para 200 mil perguntas.", "Budget cut: redo Farol's routing for 200 thousand questions."),
}


def aplicar(missoes):
    usados = set()
    for m in missoes:
        for k, ex in list(enumerate(m["etapas"])) + [("T", m.get("transf") or {})]:
            if ex.get("tipo") != "sim":
                continue
            c = CURTOS.get((m["id"], k))
            assert c, f"simulação sem título curto: {m['id']} {k}"
            ex["curto"] = c
            usados.add((m["id"], k))
    assert usados == set(CURTOS), set(CURTOS) - usados
