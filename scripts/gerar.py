#!/usr/bin/env python3
"""Gera ementa/index.html com a mesma identidade do jogo: a sala de controle da Estação Pelágica, as placas de
acrílico gravadas e acesas pela borda, a Orca, a Dani e a Comandante Ilha nas suas placas e o mapa da descida com as
13 paradas. As imagens vêm de img/ (as mesmas do jogo); o estilo fica em css/ementa.css; as posições das placas e das
paradas, lidas de img/cena-lugares.json e img/mapa-jogo-paradas.json, vão para css/ementa-mapa.css (a CSP não aceita
estilo inline).

Fonte única: nomes de mundos, temas, atos, missões, simulações e a rubrica do projeto final vêm de conteudo/jogo.json
(o mesmo arquivo que o jogo lê); a carga horária vem de ferramentas/gerar_pagina.py; o resto do texto da ementa fica
em conteudo/site.json.

Todo texto vai para o HTML nas duas línguas (atributos data-pt e data-en), com o português já escrito: a página se lê
sem JavaScript, e js/site.js só troca o idioma, abre um mundo por vez e roda a missão de exemplo.

Uso: python3 scripts/gerar.py            (escreve ementa/index.html e css/ementa-mapa.css)
     python3 scripts/gerar.py --conferir (falha se algum dos dois estiver desatualizado)
"""
import html, json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ler = lambda p: json.loads((RAIZ / p).read_text(encoding="utf-8"))
S = ler("conteudo/site.json")
J = ler("conteudo/jogo.json")
LUG = ler("img/cena-lugares.json")
PAR = ler("img/mapa-jogo-paradas.json")  # o mesmo mapa do jogo
MED = ler("img/bichos/medidas.json")
HORAS = int(re.search(r'"courseWorkload": "PT(\d+)H"', (RAIZ / "ferramentas" / "gerar_pagina.py").read_text(encoding="utf-8")).group(1))



def tam_webp(nome_arq):
    """Largura e altura de um .webp de img/, lidas do cabeçalho (a arte pode mudar de tamanho; sem depender do Pillow)."""
    b = (RAIZ / "img" / nome_arq).read_bytes()[:30]
    tipo = b[12:16]
    if tipo == b"VP8X":
        return 1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little")
    if tipo == b"VP8 ":
        return int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF
    if tipo == b"VP8L":
        v = int.from_bytes(b[21:25], "little")
        return (v & 0x3FFF) + 1, ((v >> 14) & 0x3FFF) + 1
    raise ValueError(nome_arq)


TAMD, TAMC = tam_webp("mapa-jogo.webp"), tam_webp("mapa-jogo-cel.webp")
e = lambda s: html.escape(str(s), quote=False)
a = lambda s: html.escape(str(s), quote=True)
URL = f"https://yucavalcante.com/{S['slug']}/ementa/"
JOGO = f"/{S['slug']}/"


def T(txt, tag="span", cls="", attrs=""):
    """Texto bilíngue: txt = {"pt": ..., "en": ...}."""
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c}{attrs} data-pt="{a(txt["pt"])}" data-en="{a(txt["en"])}">{e(txt["pt"])}</{tag}>'


def L(pt, en):
    return {"pt": pt, "en": en}


def icone(nome):
    """Os mesmos ícones do jogo (img/icones), embutidos no HTML."""
    s = (RAIZ / "img" / "icones" / f"{nome}.svg").read_text(encoding="utf-8").strip()
    return re.sub(r' xmlns="[^"]*"', "", s).replace("<svg ", '<svg class="ico" focusable="false" ', 1)


# ---------- números, todos tirados do jogo ----------
nome, base, suf = S["nome"], S["base"], S["sufixo"]
MUNDOS, ATOS, PROJ = J["mundos"], J["atos"], J["projeto"]
n_mundos, n_atos, n_missoes = len(MUNDOS), len(ATOS), len(J["ordem"])
n_modelos = len({x["modelo"] for m in J["missoes"].values() for x in m["etapas"] + [m["transf"]] if x and x.get("tipo") == "sim"})
n_sims = sum(1 for m in J["missoes"].values() for x in m["etapas"] + [m["transf"]] if x and x.get("tipo") == "sim")
n_decisoes, minimo = len(PROJ["decisoes"]), PROJ["minimo"]
DIM = PROJ["dimensoes"]
assert len(S["mundos"]) == n_mundos and len(S["rubrica"]) == len(DIM)
assert [r["nome"]["pt"] for r in S["rubrica"]] == [d["nome"]["pt"] for d in DIM], "rubrica do site difere da do jogo"
assert len(PAR["desktop"]) == len(PAR["celular"]) == n_mundos + 1, "o mapa tem uma parada por mundo e uma para o projeto"
SITE_M = {m["n"]: m for m in S["mundos"]}
TIT = lambda id: J["missoes"][id]["titulo"]
mundos_por_ato = [[m for m in MUNDOS if m["ato"] == k] for k in range(1, n_atos + 1)]


def ato_txt(k):
    ms = mundos_por_ato[k - 1]
    return L(f"Ato {k} · {ATOS[k - 1]['nome']['pt']}", f"Act {k} · {ATOS[k - 1]['nome']['en']}"), (ms[0]["numero"], ms[-1]["numero"])


# ---------- topo: o mesmo do jogo ----------
nav = [("jornada", L("Jornada", "Journey")), ("missao", L("Missão", "Mission")), ("personagens", L("Personagens", "Characters")), ("projeto", L("Projeto final", "Final project"))]
nav_html = "".join(f'<a href="#{i}">{T(t)}</a>' for i, t in nav)

# ---------- capa: a sala de controle e as três placas ----------
BICHOS = [("ilha", "Comandante Ilha"), ("orca", "Orca"), ("dani", "Dani")]
placas_cena = "".join(
    f'<div class="placa-viva na-cena pv-{q}{"" if q in LUG["celular"] else " so-desktop"}" aria-hidden="true"><div class="pv-flutua">'
    f'<img src="../img/bichos/{q}-normal.webp" alt="" width="{MED[q]["largura"]}" height="{MED[q]["altura"]}" decoding="async"></div><span class="pv-led"></span></div>'
    for q, _ in BICHOS)
alt_cena = L("A sala de controle da Estação Pelágica, sob o mar: por uma janela grande se vê um cardume e a silhueta de um navio; nas bancadas, placas de acrílico gravadas e acesas pela borda mostram o ciclo de vida de um modelo, um alerta de drift, um histograma e um gráfico de canário. Em três placas maiores estão gravadas a Comandante Ilha, uma jubarte; a Orca, guia da estação; e a Dani, uma foca filhote.",
             "The control room of Pelagic Station, under the sea: through a large window you see a school of fish and the outline of a ship; on the benches, edge-lit engraved acrylic plates show a model lifecycle, a drift alert, a histogram and a canary chart. Three larger plates show Commander Ilha, a humpback whale; Orca, the station guide; and Dani, a seal pup.")
numeros = [(n_mundos, L("conveses", "decks")), (n_missoes, L("missões", "missions")), (n_sims, L(f"simulações em {n_modelos} instrumentos", f"simulations on {n_modelos} instruments")), (f"{HORAS} h", L("carga horária", "study time"))]
numeros_html = "".join(f'<div><dt>{T(t)}</dt><dd>{v}</dd></div>' for v, t in numeros)

# ---------- a descida: 12 paradas, uma por mundo, e o projeto final no fundo ----------
paradas = []
for i, m in enumerate(MUNDOS):
    n = m["numero"]
    paradas.append(f'''
            <li class="parada pd-{n}">
              <button type="button" class="no" data-mundo="{n}" aria-controls="placa" aria-pressed="{"true" if i == 0 else "false"}">
                <span class="pd-no" aria-hidden="true"><b>{n:02d}</b></span>
                <span class="pd-tx"><span class="sr">{T(L(f"Convés {n:02d}: ", f"Deck {n:02d}: "))}</span><span class="pd-nome" lang="en">{e(m["nome"])}</span>{T(m["tema"], "span", "pd-tema")}</span>
              </button>
            </li>''')
paradas.append(f'''
            <li class="parada pd-{n_mundos + 1} projeto">
              <a href="#projeto"><span class="pd-no" aria-hidden="true">{icone("estrela")}</span><span class="pd-tx">{T(L("Projeto final", "Final project"), "span", "pd-nome")}{T(PROJ["titulo"], "span", "pd-tema")}</span></a>
            </li>''')


def det(m):
    n, s = m["numero"], SITE_M[m["numero"]]
    at, _ = ato_txt(m["ato"])
    miss = "".join(f'<li><span class="m-id" aria-hidden="true">{n:02d}{id[-1].upper()}</span>{T(TIT(id))}</li>' for id in m["missoes"]) + "".join(f'<li><span class="m-id" aria-hidden="true">+</span>{T(L(TIT(id)["pt"] + " (missão extra)", TIT(id)["en"] + " (extra mission)"))}</li>' for id in m.get("extras", []))
    return f'''
          <article class="m-det" id="mundo-{n:02d}" data-mundo="{n}" aria-labelledby="mt-{n}">
            <p class="m-ato">{T(at)}</p>
            <h3 id="mt-{n}"><span class="m-num">{T(L(f"Convés {n:02d}", f"Deck {n:02d}"))}</span> <span lang="en">{e(m["nome"])}</span></h3>
            {T(m["tema"], "p", "m-tema")}
            <div class="m-col">
              <p class="m-bloco"><b>{T(L("Missão prática", "Hands-on mission"))}</b>{T(s["missao"])}</p>
              <p class="m-bloco"><b>{T(L("Ao fim deste convés você sabe", "By the end of this deck you can"))}</b>{T(s["sabe"])}</p>
            </div>
            <p class="m-rot">{T(L("As três missões do convés no jogo, e uma extra", "The deck's three missions in the game, and an extra one") if m.get("extras") else L("As três missões do convés no jogo", "The deck's three missions in the game"))}</p>
            <ol class="m-missoes">{miss}</ol>
            <p class="m-aula"><a href="../aulas/{n:02d}/">{T(L(f"Ler a aula do convés {n:02d}", f"Read the deck {n:02d} lesson"))}</a></p>
          </article>'''


atos_html = "".join(
    f'<li><b>{T(L(f"Ato {k}", f"Act {k}"))}</b> {T(at["nome"])} <span class="atos-n">{T(L(f"conveses {ato_txt(k)[1][0]}–{ato_txt(k)[1][1]}", f"decks {ato_txt(k)[1][0]}–{ato_txt(k)[1][1]}"))}</span></li>'
    for k, at in enumerate(ATOS, 1))
mapa_html = f'''
      <ol class="atos sr">{atos_html}</ol>
      <div class="mapa mapa-celular" data-mapa>
        <div class="descida">
          <picture class="descida-fundo" aria-hidden="true"><source media="(max-width: 900px)" srcset="../img/mapa-jogo-cel.webp" width="{TAMC[0]}" height="{TAMC[1]}"><img src="../img/mapa-jogo.webp" alt="" width="{TAMD[0]}" height="{TAMD[1]}" loading="lazy"></picture>
          <ol class="paradas" aria-label="Conveses" data-aria-pt="Conveses" data-aria-en="Decks">{"".join(paradas)}
          </ol>
        </div>
        <div class="placa placa-acr" id="placa" aria-live="polite">
          <img class="placa-retrato" src="../img/bichos/cabeca-orca.webp" alt="" width="240" height="180" loading="lazy">
          {"".join(det(m) for m in MUNDOS)}
          <div class="placa-nav">
            <button type="button" class="btn" data-passo="-1" disabled>{T(L("← Anterior", "← Previous"))}</button>
            <span class="placa-conta" aria-hidden="true"><b data-balao>01</b> / {n_mundos:02d}</span>
            <button type="button" class="btn primario" data-passo="1">{T(L("Próximo →", "Next →"))}</button>
          </div>
        </div>
      </div>'''

# ---------- ciclo de uma missão e a missão de exemplo para jogar ----------
# as seis etapas são seis postos num corte do convés: um console por posto, de pé no mesmo piso, sob a mesma viga de luz
ciclo_html = "".join(f'<li><span class="c-n posto" aria-hidden="true"><i class="posto-tela">{k:02d}</i><i class="posto-pe"></i></span><span class="c-tx">{T(c["nome"], "b")}{T(c["desc"])}</span></li>' for k, c in enumerate(S["ciclo"], 1))
md, PG = S["missao_demo"], S["pergunta"]
# os gráficos das leituras são desenhos simples; aqui ganham o jeito do jogo: barras GRAVADAS no acrílico (contorno aceso e
# hachura de laser, não cor chapada), rótulos em branco-gelo e âmbar só no que está fora do normal
GELO, HALO, AMBAR = "#dff3ff", "#a9d8f0", "#ffb36b"
TROCA = {"#7fb2ff": HALO, "#9cc4ff": HALO, "#e8f4ff": GELO, "#5cefc4": HALO, "IBM Plex Sans, sans-serif": "IBM Plex Mono, monospace"}
HACHURA = "".join(f'''<pattern id="grav-{n}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="{c}" fill-opacity=".14"/><path d="M0 0V6" stroke="{c}" stroke-width="2.2" stroke-opacity=".75"/></pattern>'''
                  for n, c in (("halo", HALO), ("gelo", GELO), ("ambar", AMBAR)))


def grafico(nome_arq):
    s = (RAIZ / "conteudo" / "arte" / f"{nome_arq}.svg").read_text(encoding="utf-8").strip()
    for de, para in TROCA.items():
        s = s.replace(de, para)
    # barras: hachura gravada + contorno aceso
    # a série de referência (o treino, em halo) fica LISA, como no jogo; só a de hoje e o que mudou levam hachura
    s = s.replace(f'fill="{HALO}" fill-opacity=".8"/>', f'fill="{HALO}" fill-opacity=".42" stroke="{HALO}" stroke-width="2.2"/>')
    for n, c in (("gelo", GELO), ("ambar", AMBAR)):
        s = s.replace(f'fill="{c}" fill-opacity=".8"/>', f'fill="url(#grav-{n})" stroke="{c}" stroke-width="2.2"/>')
    # rótulos em branco-gelo; os números dentro das barras ganham um contorno escuro para ler sobre a hachura
    s = re.sub(r'(<text[^>]*?) fill="#[0-9a-f]{6}"', rf'\1 fill="{GELO}"', s)
    s = s.replace('<text x=', '<text stroke="#06182a" stroke-width="6" paint-order="stroke" x=')
    # rótulos das séries menores (≈16 px na tela do computador), sem competir com as barras
    s = re.sub(r'(<text data-pt="[^"]*" data-en="[^"]*"[^>]*?) font-size="22"', r'\1 font-size="15"', s)
    s = re.sub(r"(<svg [^>]*>)", r"\1<defs>" + HACHURA + "</defs>", s, count=1).replace("grav-", f"grav-{nome_arq}-")
    return s.replace("<svg ", '<svg focusable="false" ', 1)


def sem_convite(x):
    """O balão já convida a tentar de novo; no cartão, que continua à vista depois do acerto, fica só o motivo."""
    return {i: re.sub(r"(?<=[.!?]) (Tente outr[ao][^.]*|Tente de novo|Try (again|another)[^.]*)\.$", "", v) for i, v in x.items()}


def pg_opcao(x):
    porque = x["porque"] if x["certa"] else sem_convite(x["porque"])
    return f'''
              <li><button type="button" class="pg-op" data-letra="{x["letra"]}" data-certa="{1 if x["certa"] else 0}" data-diz-pt="{a(porque["pt"])}" data-diz-en="{a(porque["en"])}">{T(x["texto"])}<span class="pg-marca" hidden>{T(L("Resposta certa", "Right answer"))}</span><span class="pg-porque" aria-hidden="true" hidden>{T(porque)}</span></button></li>'''


n_rod = len(PG["rodadas"])
certo, errado, acabou = L("É essa. Leia o porquê na resposta.", "That is the one. Read why on the answer."), L("Ainda não. Leia o motivo na resposta e tente outra.", "Not yet. Read why on the answer and try another."), L("Missão cumprida!", "Mission done!")
rodadas = "".join(f'''
        <div class="pg-rodada" data-rodada="{k}"{"" if k == 1 else " hidden"}>
          <div class="pg-tela">
            <p class="pg-aviso">{T(PG["aviso"])}</p>
            <div class="pg-arte" aria-hidden="true">{grafico(x["arte"])}</div>
            {T(x["situacao"], "p", "pg-situacao")}
          </div>
          <div class="pg-escolha">
            <h4 tabindex="-1"><span class="pg-conta">{T(L(f"{PG['nome_rodada']['pt']} {k} de {n_rod}", f"{PG['nome_rodada']['en']} {k} of {n_rod}"))}</span> {T(x["pergunta"])}</h4>
            <ul class="pg-ops">{"".join(pg_opcao(dict(o, letra="ABCDEF"[i])) for i, o in enumerate(x["opcoes"]))}
            </ul>
            <div class="certeza" role="radiogroup" aria-labelledby="cz-rot-{k}"><p class="cz-rot" id="cz-rot-{k}">{T(L("Minha certeza", "How sure I am"))}</p><div class="cz-chave">{"".join(f'<label class="cz" for="cz-{k}-{n}"><input type="radio" class="sr" name="certeza-{k}" id="cz-{k}-{n}" value="{n}">{T(r)}</label>' for n, r in enumerate([L("Chute", "Guess"), L("Acho que sim", "I think so"), L("Tenho certeza", "I'm sure")], 1))}</div></div>
            <button type="button" class="btn primario" data-segue hidden>{T(L("Continuar", "Continue"))}</button>
          </div>
        </div>''' for k, x in enumerate(PG["rodadas"], 1))
missao_html = f'''
      <div class="pg placa-acr" id="jogar" data-pergunta="rodadas">
        <div class="pg-topo">
          {T(L("Experimente uma missão", "Try a mission"), "p", "kicker")}
          {T(md["titulo"], "h3")}
          {T(PG["convite"], "p", "pg-convite")}
        </div>
        <div class="pg-fala"><span class="mini-placa pg-guia"><img src="../img/bichos/cabeca-orca.webp" alt="" width="240" height="180"></span><div class="pg-balao"><p class="pg-quem" aria-hidden="true">Orca</p><div role="status" data-certo-pt="{a(certo["pt"])}" data-certo-en="{a(certo["en"])}" data-errado-pt="{a(errado["pt"])}" data-errado-en="{a(errado["en"])}" data-acabou-pt="{a(acabou["pt"])}" data-acabou-en="{a(acabou["en"])}"><p data-fala>{T(PG["comeco"])}</p><p class="sr" data-fala-motivo><span data-pt="" data-en=""></span></p></div></div></div>{rodadas}
        <div class="pg-fim" data-fim hidden>
          <span class="mini-placa pg-amigo"><img src="../img/bichos/cabeca-{PG["amigo"]}-feliz.webp" alt="" width="240" height="180"></span>
          <div>{T(PG["fim"]["titulo"], "h4")}{T(PG["fim"]["texto"], "p")}
          <button type="button" class="btn" data-denovo>{T(L("Jogar de novo", "Play again"))}</button></div>
        </div>
        <noscript><p>Para jogar aqui, ligue o JavaScript do navegador. / Turn on JavaScript to play here.</p></noscript>
        <details class="pg-mais"><summary>{T(L("Como essa missão funciona no jogo", "How this mission works in the game"))}</summary>
        <ol class="demo-linha">
          <li>{T(L("A situação", "The situation"), "h4")}{T(md["cena"], "p")}</li>
          <li>{T(L("O que você faz", "What you do"), "h4")}{T(md["acao"], "p")}</li>
          <li class="ok">{T(L("Como sabe que acertou", "How you know you got it"), "h4")}{T(md["criterio"], "p")}</li>
          <li>{T(L("E se mudar?", "What if it changes?"), "h4")}{T(md["transferencia"], "p")}</li>
        </ol>
        </details>
      </div>'''

# ---------- personagens: as mesmas placas do jogo ----------
pers_html = "".join(
    f'''
        <li class="pers-{p["arte"]}">
          <div class="p-placa p-ficha"><img src="../img/bichos/{p["arte"]}-ficha.webp" alt="" width="480" height="281" decoding="async"></div>
          <div class="p-tx"><h3>{e(p["nome"])}</h3>{T(p["papel"], "p", "p-papel")}{T(p["desc"], "p", "p-desc")}</div>
        </li>''' for p in S["personagens"])

# ---------- projeto final: rubrica do jogo ----------
rub_html = "".join(
    f'<li class="rb-{d["id"]}"><span class="r-medidor" aria-hidden="true"><svg class="r-anel" viewBox="0 0 44 44" focusable="false"><circle class="r-fundo" cx="22" cy="22" r="18"/><circle class="r-arco" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="{d["peso"]} 100"/></svg><span class="r-peso">{d["peso"]}</span></span><span class="r-tx">{T(d["nome"], "b")} {T(L(f"{d['peso']} de 100 pontos", f"{d['peso']} of 100 points"), "span", "r-pts")}{T(r["ev"], "span", "r-ev")}</span></li>'
    for d, r in zip(DIM, S["rubrica"]))
nota = L(f"Aprovação a partir de {minimo} pontos de 100, com pelo menos metade dos pontos em cada decisão essencial. Uma escolha que põe a operação em risco grave reprova sozinha. Quem conclui as {n_missoes} missões e o projeto recebe um certificado de curso livre de\u00a0{HORAS}\u00a0horas.",
         f"You pass from {minimo} points out of 100, with at least half the points on every essential decision. A choice that puts the operation at serious risk fails on its own. Finishing the {n_missoes} missions and the project earns a {HORAS}-hour free-course\u00a0certificate.")
# os princípios são placas de regra penduradas por dois cabos na viga da sala de operação, cada uma com a sua lâmpada
princ_html = "".join(f'<li><span class="c-n regra-n" aria-hidden="true"><i class="regra-led"></i>{k:02d}</span><span class="c-tx">{T(p["t"], "b")}{T(p["d"])}</span></li>' for k, p in enumerate(S["principios"], 1))

# ---------- posições (CSS gerado: a página não usa estilo inline) ----------
pct = lambda v, t: f"{v * 100 / t:.2f}%"
css = ["/* Gerado por scripts/gerar.py a partir de img/cena-lugares.json e img/mapa-jogo-paradas.json. Não edite à mão. */"]
D, Cc = LUG["desktop"], LUG["celular"]
for q, _ in BICHOS:
    p = D[q]
    css.append(f".na-cena.pv-{q} {{ left: {pct(p['x'], D['largura'])}; top: {pct(p['y'], D['altura'])}; width: {pct(p['largura'], D['largura'])}; }}")
for k, (x, y) in enumerate(PAR["desktop"], 1):
    css.append(f".pd-{k} {{ left: {pct(x, TAMD[0])}; top: {pct(y, TAMD[1])}; }}")
cel = ["@media (max-width: 760px) {"]
for q, _ in BICHOS:
    if q in Cc:
        p = Cc[q]
        cel.append(f"  .na-cena.pv-{q} {{ left: {pct(p['x'], Cc['largura'])}; top: {pct(p['y'], Cc['altura'])}; width: {pct(p['largura'], Cc['largura'])}; }}")
cel.append("}")
cel.append("@media (max-width: 900px) {")
for k, (x, y) in enumerate(PAR["celular"], 1):
    cel.append(f"  .parada.pd-{k} {{ left: {pct(x, TAMC[0])}; top: {pct(y, TAMC[1])}; width: calc({pct(TAMC[0] - x, TAMC[0])} - 8px); }}")
cel.append(f"  .descida {{ aspect-ratio: {TAMC[0]} / {TAMC[1]}; }}")
cel.append("}")
css.append(f".descida {{ aspect-ratio: {TAMD[0]} / {TAMD[1]}; }}")
# placas das personagens: todas na mesma altura, com a base gravada da imagem escondida (a base de alumínio é uma só, no CSS)
css += [f".pers-{q} .p-moldura img {{ height: calc(var(--p-alt) * {MED[q]['altura'] / MED[q]['base']:.4f}); }}" for q in MED]
css_mapa = "\n".join(css + cel) + "\n"

# ---------- SEO ----------
course = {
    "@context": "https://schema.org", "@type": "Course", "name": S["seo"]["titulo"]["pt"],
    "description": S["seo"]["desc"]["pt"], "url": URL, "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True,
    "educationalLevel": S["nivel"], "teaches": S["seo"]["ensina"], "image": f"https://yucavalcante.com{JOGO}img/og.jpg",
    "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"},
    "author": {"@type": "Person", "name": "Yury Cavalcante", "url": "https://yucavalcante.com/"},
    "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "online", "courseWorkload": f"PT{HORAS}H"},
    "offers": {"@type": "Offer", "price": 0, "priceCurrency": "BRL", "category": "Free"},
    "syllabusSections": [{"@type": "Syllabus", "name": f"Convés {m['numero']:02d} · {m['nome']}", "description": m["tema"]["pt"]} for m in MUNDOS],
}
V = S["versao_css"]

pagina = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data: https://*.goatcounter.com; connect-src 'self' https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'">
<!-- Gerado por scripts/gerar.py a partir de conteudo/jogo.json e conteudo/site.json. Não edite à mão. -->
<title>{e(S["seo"]["titulo"]["pt"])}</title>
<meta name="description" content="{a(S["seo"]["desc"]["pt"])}">
<meta name="theme-color" content="#06182a">
<meta name="color-scheme" content="dark">
<link rel="canonical" href="{URL}">
<link rel="alternate" hreflang="pt-BR" href="{URL}">
<link rel="alternate" hreflang="en" href="{URL}?lang=en">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Code Fauna">
<meta property="og:title" content="{a(S["seo"]["titulo"]["pt"])}">
<meta property="og:description" content="{a(S["seo"]["desc"]["pt"])}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="https://yucavalcante.com{JOGO}img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="pt_BR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../img/apple-touch-icon.png">
<link rel="manifest" href="../manifest.webmanifest">
<link rel="preload" href="../fontes/chakra-petch-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../fontes/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../css/fontes.css?v={V}">
<link rel="stylesheet" href="../css/ementa.css?v={V}">
<link rel="stylesheet" href="../css/ementa-mapa.css?v={V}">
<script type="application/ld+json">
{json.dumps(course, ensure_ascii=False, indent=1)}
</script>
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body data-titulo-pt="{a(S["seo"]["titulo"]["pt"])}" data-titulo-en="{a(S["seo"]["titulo"]["en"])}">
<a class="pular" href="#principal">{T(L("Pular para o conteúdo", "Skip to content"))}</a>

<header class="topo">
  <div class="topo-in">
    <a class="voltar-cf" href="/code-fauna/" aria-label="Voltar para a Code Fauna" data-aria-pt="Voltar para a Code Fauna" data-aria-en="Back to Code Fauna"><span aria-hidden="true">‹</span><span class="vt" aria-hidden="true"> Code Fauna</span></a>
    <a class="marca" href="#inicio">{e(base)}<b>{e(suf)}</b></a>
    <nav class="topo-nav" aria-label="Seções" data-aria-pt="Seções" data-aria-en="Sections">{nav_html}</nav>
    <div class="topo-acoes">
      <button type="button" class="botao-icone idioma" data-alternar-lang aria-label="EN · mudar para inglês">EN</button>
      <button type="button" class="botao-icone" data-ajuste="movimento" aria-pressed="false" aria-label="Pausar animação" title="Pausar animação" data-aria-pt="Pausar animação" data-aria-en="Pause animation"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>{T(L("Pausar", "Pause"), "span", "bi-rot", ' aria-hidden="true"')}</button>
      <a class="btn primario mini" href="{JOGO}">{T(L("Jogar", "Play"))}</a>
    </div>
  </div>
</header>

<main id="principal">
  <section class="abertura" id="inicio" aria-labelledby="titulo">
    <figure class="cena"><div class="cena-in">
      <picture class="cena-quadro"><source media="(max-width: 760px)" srcset="../img/cena-fundo-cel.webp" width="860" height="760"><img class="cena-fundo" src="../img/cena-fundo.webp" width="1440" height="860" fetchpriority="high" alt="{a(alt_cena["pt"])}" data-aria-pt="{a(alt_cena["pt"])}" data-aria-en="{a(alt_cena["en"])}"></picture>
      {placas_cena}
    </div></figure>
    <div class="casa-faixa">
      <div class="entrada placa-acr">
        {T(S["hero"]["kicker"], "p", "kicker")}
        <h1 id="titulo">{e(base)}<span>{e(suf)}</span></h1>
        {T(S["slogan"], "p", "slogan")}
        {T(S["hero"]["lead"], "p", "lead")}
        <div class="acoes">
          <a class="btn primario grande" href="{JOGO}">{T(L("Jogar agora", "Play now"))}</a>
          <a class="btn grande" href="#jornada">{T(L("Ver os conveses", "See the decks"))}</a>
        </div>
        {T(L("Gratuito, sem instalar nada e com a primeira missão sem conta. Em português e inglês.", "Free, nothing to install, and the first mission needs no account. In Portuguese and English."), "p", "small")}
      </div>
      <div class="placar placa-acr">
        {T(L("No jogo", "In the game"), "p", "kicker")}
        <dl>{numeros_html}</dl>
        {T(L(f"{n_atos} atos: " + ", ".join(at["nome"]["pt"] for at in ATOS[:-1]) + f" e {ATOS[-1]['nome']['pt']}. No fim, um projeto final com {n_decisoes} decisões e certificado.", f"{n_atos} acts: " + ", ".join(at["nome"]["en"] for at in ATOS[:-1]) + f" and {ATOS[-1]['nome']['en']}. At the end, a final project with {n_decisoes} decisions and a certificate."), "p", "placar-tx")}
      </div>
    </div>
  </section>

  <section id="sobre" class="faixa" aria-labelledby="sobre-t">
    <div class="sobre placa-acr">
      <div>{T(L("Sobre o curso", "About the course"), "h2", "", ' id="sobre-t"')}{T(S["sobre"]["texto"], "p", "sobre-txt")}</div>
      <dl>
        <div><dt>{T(L("Para quem é", "Who it is for"))}</dt>{T(S["sobre"]["publico"], "dd")}</div>
        <div><dt>{T(L("Lugar na coleção", "Place in the collection"))}</dt>{T(S["sobre"]["lugar"], "dd")}</div>
        <div><dt>{T(L("Nível e carga", "Level and workload"))}</dt>{T(L(f"{S['nivel']}. Cerca de {HORAS} horas, no seu ritmo.", f"Advanced. About {HORAS} hours, at your own pace."), "dd")}</div>
      </dl>
    </div>
  </section>

  <section id="jornada" class="faixa" aria-labelledby="jornada-t">
    <p class="kicker">{T(L("A jornada · ementa", "The journey · syllabus"))}</p>
    {T(S["jornada"]["titulo"], "h2", "", ' id="jornada-t"')}
    {T(S["jornada"]["texto"], "p", "sub")}
    {T(L(f"São {n_mundos} conveses em {n_atos} atos, {n_missoes} missões ao todo. Toque numa parada da descida para ver a missão, o que você sabe ao fim do convés e as missões do convés.", f"{n_mundos} decks in {n_atos} acts, {n_missoes} missions in all. Tap a stop on the way down to see the mission, what you can do by the end of the deck and the deck's missions."), "p", "sub")}
{mapa_html}
  </section>

  <section id="missao" class="faixa" aria-labelledby="missao-t">
    <p class="kicker">{T(L("Ciclo de jogo", "Game loop"))}</p>
    {T(L("Como funciona uma missão", "How a mission works"), "h2", "", ' id="missao-t"')}
    {T(L("Estas são as fases de toda missão. No jogo, elas viram de 3 a 6 etapas, conforme o caso, e cada missão fecha com um caso novo, sem ajuda.", "These are the phases of every mission. In the game they become 3 to 6 steps, depending on the case, and every mission closes with a new case, with no help."), "p", "sub")}
    <div class="placa-acr trilha-placa"><ol class="trilha ciclo">{ciclo_html}</ol></div>
{missao_html}
  </section>

  <section id="personagens" class="faixa" aria-labelledby="pers-t">
    <p class="kicker">{T(L("Personagens", "Characters"))}</p>
    {T(S["personagens_titulo"], "h2", "", ' id="pers-t"')}
    <ul class="pers">{pers_html}
    </ul>
  </section>

  <section id="projeto" class="faixa" aria-labelledby="projeto-t">
    <p class="kicker">{T(L("Projeto final", "Final project"))}</p>
    {T(PROJ["titulo"], "h2", "", ' id="projeto-t"')}
    <div class="final">
      <div class="placa-acr final-tx">
        {T(PROJ["cenario"], "p")}
        {T(PROJ["como"], "p", "sub")}
        <a class="btn primario" href="{JOGO}">{T(L("Jogar agora", "Play now"))}</a>
      </div>
      <div class="placa-acr">
        {T(L("Como o domínio é medido", "How mastery is measured"), "h3")}
        <ul class="rubrica">{rub_html}</ul>
        {T(nota, "p", "nota")}
      </div>
    </div>
  </section>

  <section id="principios" class="faixa" aria-labelledby="princ-t">
    <p class="kicker">{T(L("Princípios", "Principles"))}</p>
    {T(S["principios_titulo"], "h2", "", ' id="princ-t"')}
    <div class="placa-acr trilha-placa"><ol class="trilha princ">{princ_html}</ol></div>
  </section>
</main>

<footer class="rodape">
  <p><a class="marca" href="{JOGO}">{e(base)}<b>{e(suf)}</b></a></p>
  {T(L(f"{nome} faz parte da Code Fauna, uma coleção gratuita e open source de jogos para aprender tecnologia. Esta é a ementa do jogo: o mesmo conteúdo, para ler antes de jogar.", f"{nome} is part of Code Fauna, a free and open source collection of games to learn technology. This is the game's syllabus: the same content, to read before you play."), "p")}
  <p class="links"><a href="{JOGO}">{T(L("Jogar", "Play"))}</a><a href="../aulas/">{T(L("Aulas em texto", "Lessons in text"))}</a><a href="/code-fauna/">{T(L("Todos os jogos da Code Fauna", "All Code Fauna games"))}</a><a href="https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/{S["slug"]}.md">{T(L("Documento de design (GDD)", "Design document (GDD)"))}</a><a href="/code-fauna/privacidade/">{T(L("Privacidade", "Privacy"))}</a><a href="/code-fauna/termos/">{T(L("Termos de uso", "Terms of use"))}</a><a href="https://github.com/YUCAVALCANTE/{S["slug"]}">{T(L("Código", "Code"))}</a></p>
  {T(L("Código sob AGPL\u20113.0, conteúdo e arte sob CC\u00a0BY\u2011NC\u2011SA\u00a04.0.", "Code under AGPL\u20113.0, content and art under CC\u00a0BY\u2011NC\u2011SA\u00a04.0."), "p", "licenca")}
</footer>
<script src="../js/site.js?v={V}"></script>
</body>
</html>
'''

arq, arq_css = RAIZ / "ementa" / "index.html", RAIZ / "css" / "ementa-mapa.css"
arq.parent.mkdir(exist_ok=True)
if "--conferir" in sys.argv:
    for f, txt in ((arq, pagina), (arq_css, css_mapa)):
        if not f.exists() or f.read_text(encoding="utf-8") != txt:
            sys.exit(f"{f.relative_to(RAIZ)} desatualizado: rode python3 scripts/gerar.py")
    print("ementa/index.html e css/ementa-mapa.css em dia com conteudo/.")
else:
    arq.write_text(pagina, encoding="utf-8")
    arq_css.write_text(css_mapa, encoding="utf-8")
    print(f"ementa/index.html gerado: {n_mundos} mundos, {n_atos} atos, {n_missoes} missões, {n_sims} simulações.")
