"""Orca.ml: peças para escrever o conteúdo das missões em Python (PT e EN lado a lado).
Os arquivos ato1.py … ato4.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json."""

import re as _re
_UNID = _re.compile(r"(\d) (km|h|min)\b")
def _cola(t):
    # número e unidade não se separam na quebra de linha (10 km, 6 h, 30 min)
    return _UNID.sub("\\1\u00a0\\2", t) if isinstance(t, str) else t
def L(pt, en):
    return {"pt": _cola(pt), "en": _cola(en)}

# ---------- contextos ----------
def recibos(*itens):
    return {"tipo": "recibos", "itens": [{"rot": r, "val": v} for r, v in itens]}
def tabela(colunas, linhas, legenda=None):
    return {"tipo": "tabela", "colunas": colunas, "linhas": linhas, **({"legenda": legenda} if legenda else {})}
def nota(texto, titulo=None):
    return {"tipo": "nota", "texto": texto, **({"titulo": titulo} if titulo else {})}
def ficha(titulo, *linhas):
    return {"tipo": "ficha", "titulo": titulo, "linhas": [list(x) for x in linhas]}
def codigo(texto, linguagem="python", titulo=None, destaque=None):
    """Trecho de código ou configuração, com número de linha. destaque = lista de linhas (1 = primeira) para marcar.
    texto pode ser L(pt, en) quando o trecho tem palavras para ler, como num rastro."""
    texto = {k: v.strip("\n") for k, v in texto.items()} if isinstance(texto, dict) else texto.strip("\n")
    return {"tipo": "codigo", "texto": texto, "ling": linguagem, **({"titulo": titulo} if titulo else {}), **({"destaque": destaque} if destaque else {})}
def barras(rotulos, series, legenda=None, unidade=None):
    """Histogramas lado a lado: rotulos = faixas (texto curto); series = [(L(nome), [valores...]), ...] (até 2 séries)."""
    assert all(len(v) == len(rotulos) for _, v in series) and 1 <= len(series) <= 2
    return {"tipo": "barras", "rotulos": rotulos, "series": [{"nome": n, "v": v} for n, v in series],
            **({"legenda": legenda} if legenda else {}), **({"unidade": unidade} if unidade else {})}
def fluxo(colunas, legenda=None):
    """colunas = [[nó, nó], [nó], ...]; nó = L(...) ou (L(...), True) para destacar"""
    cols = [[{"t": n[0], "destaque": True} if isinstance(n, tuple) else {"t": n} for n in c] for c in colunas]
    return {"tipo": "fluxo", "colunas": cols, **({"legenda": legenda} if legenda else {})}

# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": pistas}
    if contexto: d["contexto"] = contexto if isinstance(contexto, list) else [contexto]
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]

def _girar(opcoes):
    """Põe a certa numa posição que gira (A, B, C, A...), mantendo a ordem das erradas.
    Sem isso, quem escreve tende a pôr a certa sempre no começo."""
    certa = next(o for o in opcoes if o[1])
    erradas = [o for o in opcoes if not o[1]]
    alvo = _giro[0] % len(opcoes)
    _giro[0] += 1
    return erradas[:alvo] + [certa] + erradas[alvo:]

def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa, porque)]: exatamente uma certa; o porquê aparece quando a pessoa escolhe aquela ficha."""
    assert sum(1 for o in opcoes if o[1]) == 1, enunciado
    opcoes = _girar(opcoes)
    return _base("escolha", enunciado, explica, pistas, contexto, apoio=apoio,
                 opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in opcoes])

def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa)]"""
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _base("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None):
    """categorias = [(id, nome)]; itens = [(texto, id)]"""
    ids = {c[0] for c in categorias}
    assert all(i[1] in ids for i in itens), enunciado
    return _base("classificar", enunciado, explica, pistas, contexto, apoio=apoio,
                 categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None):
    """itens já na ordem certa; o jogo embaralha"""
    return _base("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, itens=itens)

MODELOS_SIM = {
    "limiar": {"limiar", "fila"}, "vazamento": {"divisao", "ajuste", "coluna"}, "sementes": {"sementes", "regra"},
    "capacidade": {"replicas", "lote", "espera"}, "canary": {"fatia", "janela", "limite"}, "drift": {"limiar", "janela", "referencia"},
    "rag": {"pedaco", "k", "reranker"}, "roteamento": {"modelo", "cache", "saida"},
}
OPCIONAIS = {"fila", "referencia"}  # têm valor padrão no simulador
def sim(enunciado, modelo, controles, inicial, dados, meta, solucao, explica, pistas, contexto=None, apoio=None):
    """Simulador da estação (js/jogo/simulador.js): a pessoa mexe nos controles e vê as métricas mudarem.
    meta = [(métrica, '>=' | '<=', valor), ...]: todas precisam valer. O CI confere que inicial NÃO cumpre e solucao cumpre."""
    ok = MODELOS_SIM[modelo]
    assert set(controles) <= ok and ok - OPCIONAIS <= set(inicial) <= ok and set(solucao) <= set(controles), enunciado
    meta = [{"m": m, "op": op, "v": v} for m, op, v in meta]
    return _base("sim", enunciado, explica, pistas, contexto, apoio=apoio, modelo=modelo, controles=controles, inicial=inicial,
                 dados=dados, meta=meta, solucao=solucao)

def numero(enunciado, resposta, explica, pistas, contexto=None, unidade=None, tolerancia=0.05, rotulo=None, dica_erro=None, apoio=None):
    return _base("numero", enunciado, explica, pistas, contexto, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=tolerancia,
                 rotulo=rotulo, dicaErro=dica_erro)

def termo(t, d):
    return {"t": t, "d": d}

def missao(id, mundo, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, resumo=None, desafio=False, extra=False):
    """extra=True: entrou depois do lançamento (ferramentas/extras.py). Não tranca nada nem conta para o certificado."""
    assert quem in ("orca", "dani", "ilha")
    assert all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    d = {"id": id, "mundo": mundo, "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": termos,
         "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao}
    if resumo: d["resumo"] = resumo
    if desafio: d["desafio"] = True
    if extra: d["extra"] = True
    return d

# ---------- mundos e atos (a ordem e os atos vêm do GDD e de conteudo/site.json) ----------
ATOS = [
    {"nome": L("Reconhecer", "Recognise")},
    {"nome": L("Construir", "Build")},
    {"nome": L("Diagnosticar", "Diagnose")},
    {"nome": L("Defender", "Defend")},
]
MUNDOS = [
    (1, "Lifecycle", "alvo", L("Problema, linha de base, contratos e\u00a0riscos", "Problem, baseline, contracts and\u00a0risks")),
    (2, "Data", "banco", L("Versionamento, qualidade, vazamento e divisões", "Versioning, quality, leakage and splits")),
    (3, "Experiments", "tabela", L("Rastreio, métricas e\u00a0parâmetros", "Tracking, metrics and\u00a0parameters")),
    (4, "Registry", "pacote", L("Artefatos, registro e\u00a0promoção", "Artefacts, registry and\u00a0promotion")),
    (5, "Serving", "raio", L("Lote, tempo real, latência e\u00a0vazão", "Batch, online, latency and\u00a0throughput")),
    (6, "Deploy", "foguete", L("Shadow, canário e rollback", "Shadow, canary and rollback")),
    (7, "Monitor", "pulso", L("Drift, qualidade e atraso de rótulos", "Drift, quality and label delay")),
    (8, "Features", "engrenagens", L("Consistência treino/produção e feature store", "Training/serving consistency and feature stores")),
    (9, "Retrieval", "lupa", L("Embeddings, índice e\u00a0avaliação\u00a0de\u00a0RAG", "Embeddings, index and RAG evaluation")),
    (10, "Agents", "chave", L("Ferramentas, permissões e controle humano", "Tools, permissions and human control")),
    (11, "Evaluate", "balanca", L("Avaliação de LLM, segurança\u00a0e\u00a0custo", "LLM evaluation, safety and cost")),
    (12, "Operate", "farol", L("Governança, incidentes e reprodutibilidade", "Governance, incidents and reproducibility")),
]
