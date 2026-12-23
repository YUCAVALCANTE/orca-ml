"""Orca.ml · a sala de controle da Estação Pelágica: janela grande para o mar escuro, prateleira com placas de diagramas
do ciclo de vida do modelo (ciclo, histograma de drift, curva do canário, alerta em âmbar) e, na bancada, as placas da
Comandante Ilha, da Orca e da Dani. Uso: python3 cena.py  (grava img/cena-*.png na pasta de saída)."""
import math, random
import acrilico as A
import bichos as B

TXT = 'font-family="IBM Plex Mono, monospace" fill="currentColor" stroke="none"'


# ---------------- gravuras dos diagramas ----------------
def g_ciclo(w=250, h=190):
    """Ciclo de vida do modelo: cinco etapas num anel com setas (dados → treino → registro → deploy → monitor → dados)."""
    cx, cy, r = w / 2, h / 2 + 4, 66
    nomes = ["DATA", "TRAIN", "REGISTRY", "DEPLOY", "MONITOR"]
    g = [f'<circle cx="{cx}" cy="{cy}" r="{r}" stroke-width="1" stroke-dasharray="2 4" opacity=".7"/>']
    for k, n in enumerate(nomes):
        a = -math.pi / 2 + k * 2 * math.pi / 5
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        a2 = a + 2 * math.pi / 10
        ax, ay = cx + r * math.cos(a2), cy + r * math.sin(a2)
        g.append(f'<path d="M{A.f(ax - 5 * math.cos(a2 + 2.3))},{A.f(ay - 5 * math.sin(a2 + 2.3))} L{A.f(ax)},{A.f(ay)} L{A.f(ax - 5 * math.cos(a2 + .8))},{A.f(ay - 5 * math.sin(a2 + .8))}" stroke-width="1.4" transform="rotate(90 {A.f(ax)} {A.f(ay)})"/>')
        g.append(f'<rect x="{A.f(x - 38)}" y="{A.f(y - 11)}" width="76" height="22" rx="4" fill="#06182a" fill-opacity=".85" stroke-width="1.2"/>')
        g.append(f'<text x="{A.f(x)}" y="{A.f(y + 4)}" font-size="11" text-anchor="middle" letter-spacing="1" {TXT}>{n}</text>')
    g.append(f'<text x="{cx}" y="{cy + 4}" font-size="10" text-anchor="middle" letter-spacing="2" opacity=".8" {TXT}>v3.2</text>')
    return "".join(g)


def g_drift(w=210, h=150):
    """Histograma de referência (contorno) e o de hoje (barras hachuradas), deslocado: drift."""
    ref = [2, 6, 13, 20, 16, 9, 4, 1, 0]
    hoje = [0, 1, 4, 9, 15, 19, 14, 8, 3]
    bw, x0, base = 18, 24, h - 34
    g = [f'<path d="M14,{base} H{w - 14}" stroke-width="1.2"/>']
    for i, (a, b) in enumerate(zip(ref, hoje)):
        x = x0 + i * bw
        g.append(f'<rect x="{x}" y="{base - b * 4.4}" width="{bw - 4}" height="{b * 4.4}" fill="currentColor" stroke="none" opacity=".55"/>')
        for k in range(int(b * 4.4 / 4)):
            g.append(f'<path d="M{x},{base - k * 4 - 2} h{bw - 4}" stroke-width=".6" opacity=".6"/>')
        g.append(f'<path d="M{x - 1},{base} V{base - a * 4.4} H{x + bw - 3} V{base}" stroke-width="1.2" stroke-dasharray="3 2"/>')
    g.append(f'<text x="16" y="20" font-size="11" letter-spacing="1" {TXT}>FEATURE: TEMP</text>')
    g.append(f'<text x="{w - 16}" y="20" font-size="11" text-anchor="end" {TXT}>PSI 0.24</text>')
    g.append(f'<text x="16" y="{h - 14}" font-size="9" opacity=".8" {TXT}>- - train   ▮ today</text>')
    return "".join(g)


def g_canario(w=180, h=150):
    """Curva do canário: fatia de tráfego em degraus e a taxa de erro da versão nova abaixo do limite."""
    x0, y0, x1, y1 = 22, h - 34, w - 14, 30
    g = [f'<path d="M{x0},{y1} V{y0} H{x1}" stroke-width="1.2"/>']
    passos = [(0, .01), (.2, .05), (.45, .25), (.7, 1)]
    pts = []
    for (t, v), nx in zip(passos, [p[0] for p in passos[1:]] + [1]):
        xa, xb = x0 + t * (x1 - x0), x0 + nx * (x1 - x0)
        y = y0 - v * (y0 - y1)
        pts += [(xa, y), (xb, y)]
    g.append(f'<path d="{A.polilinha(pts)}" stroke-width="2"/>')
    g.append(f'<path d="M{x0},{y0 - 26} H{x1}" stroke-width="1" stroke-dasharray="5 3" opacity=".85"/>')
    erro = [(x0 + i * (x1 - x0) / 20, y0 - 14 - 3 * math.sin(i * 1.3) - (i % 3)) for i in range(21)]
    g.append(f'<path d="{A.polilinha(erro)}" stroke-width="1" opacity=".75"/>')
    for t in (.2, .45, .7):
        x = x0 + t * (x1 - x0)
        g.append(f'<path d="M{x - 4},{y1 - 6} l3,3 l6,-7" stroke-width="1.4"/>')
    g.append(f'<text x="{x0}" y="18" font-size="11" letter-spacing="1" {TXT}>CANARY</text>')
    g.append(f'<text x="{x1}" y="{h - 14}" font-size="9" text-anchor="end" opacity=".8" {TXT}>1→5→25→100%</text>')
    return "".join(g)


def g_alerta(w=150, h=124):
    """Placa acesa em âmbar: alerta de drift com rótulos atrasados."""
    cx = w / 2
    g = [f'<path d="M{cx},16 L{cx + 30},66 H{cx - 30} Z" stroke-width="2.2" stroke-linejoin="round" fill="currentColor" fill-opacity=".16"/>',
         f'<path d="M{cx},32 V52" stroke-width="3" stroke-linecap="round"/><circle cx="{cx}" cy="59" r="2" fill="currentColor" stroke="none"/>',
         f'<text x="{cx}" y="88" font-size="11" text-anchor="middle" letter-spacing="1" {TXT}>DRIFT / v3.2</text>',
         f'<text x="{cx}" y="104" font-size="9.5" text-anchor="middle" opacity=".85" {TXT}>labels +14d</text>']
    return "".join(g)


# ---------------- sala ----------------
def fundo(W, H, janela, prat_y, mesa_y, semente=5):
    rnd = random.Random(semente)
    jx, jy, jw, jh = janela
    d = [f'<linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f3a58"/><stop offset=".5" stop-color="#0a2a42"/><stop offset="1" stop-color="#05131f"/></linearGradient>',
         f'<radialGradient id="facho" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#6aa8ff" stop-opacity=".22"/><stop offset="1" stop-color="#6aa8ff" stop-opacity="0"/></radialGradient>',
         f'<linearGradient id="mesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22303b"/><stop offset=".08" stop-color="#121d26"/><stop offset="1" stop-color="#081018"/></linearGradient>',
         f'<linearGradient id="parede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081d31"/><stop offset="1" stop-color="#05121f"/></linearGradient>',
         f'<clipPath id="vidro"><rect x="{jx}" y="{jy}" width="{jw}" height="{jh}" rx="38"/></clipPath>']
    g = [f'<rect width="{W}" height="{H}" fill="url(#parede)"/>']
    # placas da parede (painéis) com rebites
    for k in range(0, W, 180):
        g.append(f'<path d="M{k},0 V{H}" stroke="#0b2338" stroke-width="2"/>')
    # o mar pela janela: luz que desce, neve marinha, um cardume longe e a silhueta de outra ala da estação
    g.append(f'<g clip-path="url(#vidro)"><rect x="{jx}" y="{jy}" width="{jw}" height="{jh}" fill="url(#mar)"/>')
    for k in range(5):
        x = jx + 120 + k * jw / 5 + rnd.uniform(-40, 40)
        g.append(f'<path d="M{x},{jy} l{rnd.uniform(60, 120)},{jh} h{rnd.uniform(40, 90)} L{x + rnd.uniform(30, 60)},{jy} Z" fill="url(#facho)" opacity=".7"/>')
    for _ in range(170):
        g.append(f'<circle cx="{A.f(rnd.uniform(jx, jx + jw))}" cy="{A.f(rnd.uniform(jy, jy + jh))}" r="{A.f(rnd.uniform(.6, 2))}" fill="#bfe8ff" opacity="{A.f(rnd.uniform(.12, .5))}"/>')
    # outra ala da estação, ao longe, com escotilhas acesas (dá escala e conta onde estamos)
    ax, ay = jx + jw * .62, jy + jh * .55
    g.append(f'<g opacity=".55"><path d="M{ax},{ay + 60} q0,-60 70,-62 h160 q70,2 70,62 Z" fill="#0b2033"/>'
             f'<path d="M{ax + 150},{ay - 2} v-60 h8 v60" fill="#0b2033"/>'
             + "".join(f'<circle cx="{ax + 60 + i * 34}" cy="{ay + 22}" r="6" fill="#ffb36b" opacity=".55"/>' for i in range(5))
             + f'<path d="M{ax - 200},{ay + 80} H{ax + 400}" stroke="#0b2033" stroke-width="6"/></g>')
    # cardume de peixes pequenos (formas em contraluz)
    for i in range(16):
        fx, fy = jx + jw * .16 + rnd.uniform(0, 220), jy + jh * .26 + rnd.uniform(0, 90)
        sx = rnd.uniform(.9, 1.3)
        g.append(f'<path transform="translate({A.f(fx)},{A.f(fy)}) scale({A.f(sx)})" d="M0,0 q12,-6 24,0 l9,-6 v12 l-9,-6 q-12,6 -24,0 Z" fill="#071b2b" opacity=".85"/>')
    g.append('</g>')
    # moldura da janela: aro grosso de metal com rebites e o reflexo da sala no vidro
    g.append(f'<rect x="{jx}" y="{jy}" width="{jw}" height="{jh}" rx="38" fill="none" stroke="#1c2c38" stroke-width="22"/>'
             f'<rect x="{jx - 9}" y="{jy - 9}" width="{jw + 18}" height="{jh + 18}" rx="44" fill="none" stroke="#3c4c58" stroke-width="2"/>'
             f'<rect x="{jx + 9}" y="{jy + 9}" width="{jw - 18}" height="{jh - 18}" rx="30" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/>')
    for k in range(int(jw / 90) + 1):
        bx = jx + 30 + k * (jw - 60) / int(jw / 90)
        for by in (jy, jy + jh):
            g.append(f'<circle cx="{A.f(bx)}" cy="{by}" r="3.4" fill="#5a6a76"/><circle cx="{A.f(bx - 1)}" cy="{by - 1}" r="1.2" fill="#a9b6c0"/>')
    g.append(f'<path d="M{jx + jw * .08},{jy + 20} L{jx + jw * .2},{jy + 20} L{jx + jw * .1},{jy + jh - 20} L{jx - 10 + jw * 0},{jy + jh - 20} Z" fill="#cfe9ff" opacity=".03" clip-path="url(#vidro)"/>')
    # prateleira sob a janela
    g.append(f'<rect x="0" y="{prat_y}" width="{W}" height="14" fill="#1a2833"/><path d="M0,{prat_y} H{W}" stroke="#7d8b96" stroke-width="1.4"/>'
             f'<rect x="0" y="{prat_y + 14}" width="{W}" height="10" fill="#000" opacity=".35"/>')
    # bancada de metal
    g.append(f'<rect x="0" y="{mesa_y}" width="{W}" height="{H - mesa_y}" fill="url(#mesa)"/>'
             f'<path d="M0,{mesa_y} H{W}" stroke="#90a0ab" stroke-width="1.6"/>'
             f'<path d="M0,{mesa_y + 3} H{W}" stroke="#000" stroke-opacity=".5" stroke-width="2"/>')
    return "".join(d), "".join(g)


def poe(pid, gravura_fn, x, base_y, escala, estado="normal", cor="ciano", semente=1, **kw):
    """Põe uma placa com um bicho (ou diagrama) com a base apoiada em base_y."""
    if callable(gravura_fn) and gravura_fn in (B.orca, B.foca, B.jubarte):
        d, g, w, h = gravura_fn(estado, pid=pid)
    else:
        (w, h), g = gravura_fn
        d = ""
    dd, gg = A.placa(pid, 0, 0, w, h, g, cor=cor, semente=semente, extra_defs=d, **kw)
    y = base_y - (h + 24) * escala
    return dd, f'<g transform="translate({A.f(x)},{A.f(y)}) scale({escala})">{gg}</g>'


def cena(layout="desktop", estado="normal"):
    if layout == "desktop":
        W, H = 1440, 860
        janela, prat, mesa = (40, 34, 1360, 520), 556, 790
        itens = [
            ("ciclo", ((250, 190), g_ciclo()), 70, prat, .95, {}),
            ("alerta", ((150, 124), g_alerta()), 300, prat, .95, {"cor": "ambar", "lascas": 2}),
            ("drift", ((210, 150), g_drift()), 1070, prat, .95, {}),
            ("canario", ((180, 150), g_canario()), 1280, prat, .82, {}),
            ("ilha", B.jubarte, 22, mesa, .5, {}),
            ("orca", B.orca, 410, mesa, .92, {}),
            ("dani", B.foca, 1086, mesa, .7, {}),
        ]
    else:  # celular: quadro quadrado, a Orca grande no centro e os outros em volta, sem nada cortado
        W, H = 860, 860
        janela, prat, mesa = (24, 24, 812, 376), 400, 812
        itens = [
            ("ilha", B.jubarte, 18, prat, .36, {}),
            ("alerta", ((150, 124), g_alerta()), 356, prat, .8, {"cor": "ambar", "lascas": 2}),
            ("dani", B.foca, 600, prat, .62, {}),
            ("orca", B.orca, 56, mesa, 1.06, {}),
        ]
    d, g = fundo(W, H, janela, prat, mesa)
    D, G = [A.defs(), d], [g]
    for k, (pid, fn, x, by, esc, kw) in enumerate(itens):
        est = estado if pid == "orca" else "normal"
        dd, gg = poe(pid, fn, x, by, esc, estado=est, semente=7 + k, **kw)
        D.append(dd); G.append(gg)
    return W, H, "".join(D), "".join(G)


if __name__ == "__main__":
    import sys
    from renderizar import png, svg_doc
    saida = sys.argv[1] if len(sys.argv) > 1 else "/tmp/cap"
    for lay in ("desktop", "celular"):
        W, H, D, G = cena(lay)
        svg = svg_doc(W, H, G, D)
        open(f"{saida}/cena-{lay}.svg", "w").write(svg)
        png(svg, W, H, f"{saida}/cena-{lay}.png")
    print("ok")
