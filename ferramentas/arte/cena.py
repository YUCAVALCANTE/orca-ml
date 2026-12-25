"""Orca.ml · a sala de controle da Estação Pelágica: janela grande para o mar escuro, prateleira com placas de diagramas
do ciclo de vida do modelo (ciclo, histograma de drift, curva do canário, alerta em âmbar) e, na bancada, as placas da
Comandante Ilha, da Orca e da Dani. Uso: python3 cena.py  (grava img/cena-*.png na pasta de saída)."""
import math, random
import acrilico as A
import bichos as B

TXT = 'font-family="IBM Plex Mono, monospace" fill="currentColor" stroke="none"'


# ---------------- gravuras dos diagramas ----------------
# Texto gravado em português, igual às lições (DADOS, TREINO, REGISTRO, NO AR, MONITOR, DRIFT, CANÁRIO, ALERTA),
# sempre com 14 px ou mais na tela do computador. Rótulos de gráfico e legendas ficam no HTML do jogo.
def g_ciclo(w=420, h=270, texto=True):
    """Ciclo de vida do modelo: as seis etapas da lição (CONTRATO → DADOS → TREINO → REGISTRO → NO AR → MONITOR → CONTRATO)
    numa elipse, com uma seta entre cada par."""
    cx, cy, rx, ry = w / 2, h / 2 + 4, 146, 98
    nomes = ["CONTRATO", "DADOS", "TREINO", "REGISTRO", "NO AR", "MONITOR"]
    larg = {"CONTRATO": 142, "DADOS": 100, "TREINO": 112, "REGISTRO": 142, "NO AR": 100, "MONITOR": 126} if texto else {n: 40 for n in nomes}
    N = len(nomes)
    ang = [-math.pi / 2 + k * 2 * math.pi / N for k in range(N)]
    caixas = [(cx + rx * math.cos(a), cy + ry * math.sin(a), larg[n]) for a, n in zip(ang, nomes)]
    fora = lambda p: all(abs(p[0] - x) > lw / 2 + 9 or abs(p[1] - y) > 16 + 9 for x, y, lw in caixas)
    g = []
    for k in range(N):   # trecho da elipse entre a caixa k e a seguinte, só fora das caixas, com ponta de seta
        a0, a1 = ang[k], ang[k] + 2 * math.pi / N
        pts = [(cx + rx * math.cos(a0 + (a1 - a0) * t / 80), cy + ry * math.sin(a0 + (a1 - a0) * t / 80)) for t in range(81)]
        pts = [p for p in pts if fora(p)]
        if len(pts) < 3: continue
        g.append(f'<path d="{A.polilinha(pts)}" stroke-width="1.6"/>')
        (xa, ya), (xb, yb) = pts[-3], pts[-1]
        dl = math.hypot(xb - xa, yb - ya) or 1; t = ((xb - xa) / dl, (yb - ya) / dl); n = (-t[1], t[0])
        bx, by = xb - t[0] * 9, yb - t[1] * 9
        g.append(f'<path d="M{A.f(bx + n[0] * 6)},{A.f(by + n[1] * 6)} L{A.f(xb)},{A.f(yb)} L{A.f(bx - n[0] * 6)},{A.f(by - n[1] * 6)}" stroke-width="2" stroke-linejoin="round"/>')
    for (x, y, lw), nm in zip(caixas, nomes):
        if texto:
            g.append(f'<rect x="{A.f(x - lw / 2)}" y="{A.f(y - 16)}" width="{lw}" height="32" rx="5" fill="#06182a" fill-opacity=".9" stroke-width="1.6"/>')
            g.append(f'<text x="{A.f(x)}" y="{A.f(y + 6)}" font-size="17" text-anchor="middle" letter-spacing=".5" {TXT}>{nm}</text>')
        else:  # no celular o texto ficaria pequeno demais: só os nós acesos
            g.append(f'<circle cx="{A.f(x)}" cy="{A.f(y)}" r="16" fill="currentColor" fill-opacity=".25" stroke-width="2.4"/>')
    # no miolo, o modelo: um nó com três ligações (gravado, sem texto)
    g.append(f'<g stroke-width="1.4"><circle cx="{cx}" cy="{cy}" r="7"/><circle cx="{cx - 22}" cy="{cy - 14}" r="4"/><circle cx="{cx + 22}" cy="{cy - 14}" r="4"/><circle cx="{cx}" cy="{cy + 24}" r="4"/>'
             f'<path d="M{cx - 6},{cy - 4} L{cx - 18},{cy - 12} M{cx + 6},{cy - 4} L{cx + 18},{cy - 12} M{cx},{cy + 7} V{cy + 20}"/></g>')
    return "".join(g)


def g_drift(w=240, h=180, texto=True):
    """Histograma de referência (contorno tracejado) e o de hoje (barras hachuradas), deslocado: drift."""
    ref = [2, 6, 13, 20, 16, 9, 4, 1, 0]
    hoje = [0, 1, 4, 9, 15, 19, 14, 8, 3]
    bw, x0, base, k_ = 21, 26, h - 24, 5.4
    g = [f'<path d="M16,{base} H{w - 16}" stroke-width="1.4"/>']
    for i, (a, b) in enumerate(zip(ref, hoje)):
        x = x0 + i * bw
        g.append(f'<rect x="{x}" y="{A.f(base - b * k_)}" width="{bw - 5}" height="{A.f(b * k_)}" fill="currentColor" stroke="none" opacity=".5"/>')
        for k in range(int(b * k_ / 4)):
            g.append(f'<path d="M{x},{base - k * 4 - 2} h{bw - 5}" stroke-width=".6" opacity=".6"/>')
        g.append(f'<path d="M{x - 1},{base} V{A.f(base - a * k_)} H{x + bw - 4} V{base}" stroke-width="1.4" stroke-dasharray="4 2.5"/>')
    g.append(f'<path d="M{x0 + 3.5 * bw},{base + 10} H{x0 + 5.5 * bw}" stroke-width="1.6"/><path d="M{x0 + 5.5 * bw - 6},{base + 5} L{x0 + 5.5 * bw},{base + 10} L{x0 + 5.5 * bw - 6},{base + 15}" stroke-width="1.6"/>')
    g.append(f'<text x="18" y="28" font-size="17" letter-spacing="1" {TXT}>DRIFT</text>')
    return "".join(g)


def g_canario(w=220, h=180, texto=True):
    """Curva do canário: fatia de tráfego da versão nova em degraus, cada degrau aprovado com um visto."""
    x0, y0, x1, y1 = 22, h - 22, w - 16, 46
    g = [f'<path d="M{x0},{y1 - 6} V{y0} H{x1}" stroke-width="1.4"/>']
    passos = [(0, .04), (.25, .12), (.5, .4), (.75, 1)]
    pts = []
    for (t, v), nx in zip(passos, [p[0] for p in passos[1:]] + [1]):
        xa, xb = x0 + t * (x1 - x0), x0 + nx * (x1 - x0)
        y = y0 - v * (y0 - y1)
        pts += [(xa, y), (xb, y)]
    g.append(f'<path d="{A.polilinha(pts)}" stroke-width="2.4"/>')
    for t in (.25, .5, .75):
        x = x0 + t * (x1 - x0)
        g.append(f'<path d="M{x},{y0} V{y1 - 4}" stroke-width=".8" stroke-dasharray="2 3" opacity=".6"/>')
    g.append(f'<text x="{x0}" y="28" font-size="17" letter-spacing="1" {TXT}>CANÁRIO</text>')
    return "".join(g)


def g_alerta(w=170, h=150, texto=True):
    """Placa do alerta: gravada em gelo como as outras (nada está alertando agora); só o LED pequeno fica âmbar."""
    cx = w / 2
    g = [f'<path d="M{cx},20 L{cx + 40},88 H{cx - 40} Z" stroke-width="2.6" stroke-linejoin="round" fill="currentColor" fill-opacity=".16"/>',
         f'<path d="M{cx},42 V68" stroke-width="4" stroke-linecap="round"/><circle cx="{cx}" cy="78" r="2.8" fill="currentColor" stroke="none"/>',
         f'<text x="{cx}" y="124" font-size="18" text-anchor="middle" letter-spacing="2" {TXT}>ALERTA</text>' if texto else '']
    return "".join(g)


# ---------------- sala ----------------
def _ala(ax, ay, e=1.0, ti=None, pe=150):
    """Outra ala da Estação Pelágica, inteira e longe: módulo cilíndrico com cúpula, pernas no fundo, mastro com luz
    e o tubo de passagem que sai do quadro pela esquerda (vem até a sala onde estamos)."""
    # silhueta mais escura que a água iluminada (lê como casco de metal, não como disco voador), com a borda de cima
    # pegando luz; o tubo de passagem e as pernas também ganham o fio de luz, e as pernas pisam no fundo
    c = "#0a2133"
    g = [f'<g transform="translate({A.f(ax)},{A.f(ay)}) scale({e})" fill="{c}">',
         '<path d="M-900,58 C-600,56 -420,53 -300,48 C-170,46 -60,44 -60,44 L-60,62 C-170,64 -300,66 -420,71 C-600,75 -900,77 -900,77 Z" stroke="#3f6d8c" stroke-width="1.6"/>'
         if ti is None else
         # no celular o tubo não sai do quadro: começa num nó de junção apoiado no fundo, por uma perna própria
         f'<path d="M{ti},50 C{(ti - 60) / 2},46.5 -60,44 -60,44 L-60,62 C{(ti - 60) / 2},65 {ti},69 {ti},70 Z" stroke="#3f6d8c" stroke-width="1.6"/>'
         f'<path d="M{ti - 6},70 L{ti - 16},{pe} h10 L{ti + 4},72 Z M{ti + 8},70 L{ti + 18},{pe} h-10 L{ti - 2},72 Z" stroke="#3f6d8c" stroke-width="1.4"/>'
         + (f'<path d="M{ti - 48},{pe + 14} C{ti - 40},{pe - 4} {ti - 12},{pe - 6} {ti},{pe - 2} C{ti + 18},{pe - 6} {ti + 40},{pe - 2} {ti + 50},{pe + 14} Z" fill="#081c2c" stroke="#3f6d8c" stroke-width="1.2"/>' if pe < 150 else '')
         + f'<path d="M{ti - 24},{pe} h20 M{ti + 4},{pe} h20" stroke="#4f7d9c" stroke-width="3" stroke-linecap="round"/>'
         f'<circle cx="{ti}" cy="61" r="22" stroke="#4f7d9c" stroke-width="2"/><circle cx="{ti}" cy="61" r="12" stroke="#3f6d8c" stroke-width="1.4"/>'
         f'<path d="M{ti - 16},48 A22,22 0 0 1 {ti + 16},46" stroke="#7fb0cf" stroke-width="1.4" fill="none" opacity=".7"/>'
         # a válvula de onde o tubo nasce: volante no alto do nó
         f'<path d="M{ti},39 V30" stroke="#4f7d9c" stroke-width="3"/><circle cx="{ti}" cy="25" r="8" fill="none" stroke="#7fb0cf" stroke-width="2"/>'
         f'<path d="M{ti - 8},25 H{ti + 8} M{ti},17 V33" stroke="#4f7d9c" stroke-width="1.4"/>',
         '<path d="' + " ".join(f"M{jx},{jy} v{jl}" for jx, jy, jl in ((-400, 51, 18), (-300, 48.5, 17), (-200, 46.5, 17), (-110, 45, 17))
                                if ti is None or jx > ti + 26) + '" stroke="#3f6d8c" stroke-width="2.5"/>',   # juntas do tubo             # tubo de passagem
         '<rect x="-60" y="18" width="240" height="70" rx="35" stroke="#4f7d9c" stroke-width="2"/>',      # módulo (casco com a borda pegando luz)
         '<path d="M-40,26 H160" stroke="#7fb0cf" stroke-width="1.6" opacity=".7"/>',                       # reflexo no alto do casco
         '<path d="M10,20 C14,-18 106,-18 110,20 Z" stroke="#4f7d9c" stroke-width="2"/>',                  # cúpula
         '<rect x="56" y="-58" width="6" height="44"/><path d="M48,-58 h22 v-4 h-22 Z"/>',              # mastro
         '<path d="M-36,84 L-58,150 h10 L-24,86 Z M156,84 L178,150 h-10 L144,86 Z M50,86 L46,150 h10 L60,86 Z" stroke="#3f6d8c" stroke-width="1.4"/>',  # pernas
         '<path d="M-66,150 h26 M160,150 h26 M40,150 h22" stroke="#4f7d9c" stroke-width="3" stroke-linecap="round"/>',     # sapatas
         '<path d="M-900,170 C-700,158 -500,168 -300,160 C-200,154 -90,156 10,152 C120,148 220,156 320,136 C400,122 470,146 560,156 V240 H-900 Z" fill="#071a2a" opacity=".85"/>',   # fundo do mar
         '</g>']
    for k in range(6):
        g.append(f'<circle cx="{A.f(ax + (-28 + k * 36) * e)}" cy="{A.f(ay + 52 * e)}" r="{A.f(7 * e)}" fill="#dff3ff" opacity=".55"/>'
                 f'<circle cx="{A.f(ax + (-28 + k * 36) * e)}" cy="{A.f(ay + 52 * e)}" r="{A.f(14 * e)}" fill="#a9d8f0" opacity=".12"/>')
    g.append(f'<circle cx="{A.f(ax + 59 * e)}" cy="{A.f(ay - 64 * e)}" r="{A.f(3.5 * e)}" fill="#e6f6ff" opacity=".9"/>'
             f'<circle cx="{A.f(ax + 59 * e)}" cy="{A.f(ay - 64 * e)}" r="{A.f(12 * e)}" fill="#8fc8ea" opacity=".25"/>')
    return "".join(g)


def _cardume(rnd, x0, y0, n, larg, alt, e=1.0):
    """Cardume gravado no vidro da janela, na mesma técnica das placas: contorno partido em branco-gelo e duas ou três
    linhas de hachura seguindo o corpo, sem silhueta preta chapada."""
    g = []
    for _ in range(n):
        fx, fy = x0 + rnd.uniform(0, larg), y0 + rnd.uniform(0, alt)
        sx = rnd.uniform(.85, 1.25) * e
        op = rnd.uniform(.45, .7)
        g.append(f'<g transform="translate({A.f(fx)},{A.f(fy)}) scale({A.f(sx)})" fill="none" stroke="#cdeaff" stroke-linecap="round" opacity="{A.f(op)}">'
                 f'<path d="M0,0 q14,-8 30,0 l11,-8 v16 l-11,-8 q-16,8 -30,0 Z" fill="#0a2a42" fill-opacity=".55" stroke-width="1.2" stroke-dasharray="26 1.6 14 1.4"/>'
                 f'<path d="M4,-2.6 q12,-5 24,-.4 M5,0 q12,-1.6 24,0 M6,2.4 q11,3 22,.6" stroke-width=".7" opacity=".75"/>'
                 f'<path d="M30,-5 v10" stroke-width=".8" opacity=".7"/>'
                 f'<circle cx="6" cy="-1" r="1.2" fill="#cdeaff" stroke="none"/></g>')
    return "".join(g)


def fundo(W, H, janela, prat, mesa_y, semente=5, ala=None, cardume=None):
    """prat = (x0, x1, y): prateleira de metal só embaixo das placas de diagrama, presa por mãos-francesas."""
    rnd = random.Random(semente)
    jx, jy, jw, jh = janela
    d = [f'<linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f3a58"/><stop offset=".55" stop-color="#0a2a42"/><stop offset="1" stop-color="#05131f"/></linearGradient>',
         f'<radialGradient id="facho" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#6aa8ff" stop-opacity=".22"/><stop offset="1" stop-color="#6aa8ff" stop-opacity="0"/></radialGradient>',
         f'<linearGradient id="mesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22303b"/><stop offset=".08" stop-color="#121d26"/><stop offset="1" stop-color="#081018"/></linearGradient>',
         f'<linearGradient id="parede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081d31"/><stop offset="1" stop-color="#05121f"/></linearGradient>',
         f'<clipPath id="vidro"><rect x="{jx}" y="{jy}" width="{jw}" height="{jh}" rx="38"/></clipPath>']
    g = [f'<rect width="{W}" height="{H}" fill="url(#parede)"/>']
    for k in range(0, W, 180):
        g.append(f'<path d="M{k},0 V{H}" stroke="#0b2338" stroke-width="2"/>')
    # duto horizontal na parede, entre a janela e a bancada
    dy = jy + jh + 70
    if dy < mesa_y - 60:
        g.append(f'<rect x="0" y="{dy}" width="{W}" height="16" rx="8" fill="#0d2234"/><path d="M0,{dy + 3} H{W}" stroke="#2b4458" stroke-width="1.2"/>')
        for k in range(1, int(W / 240) + 1):
            g.append(f'<rect x="{k * 240 - 6}" y="{dy - 3}" width="12" height="22" rx="2" fill="#1a2f40"/>')
    g.append(f'<g clip-path="url(#vidro)"><rect x="{jx}" y="{jy}" width="{jw}" height="{jh}" fill="url(#mar)"/>')
    for k in range(5):
        x = jx + 120 + k * jw / 5 + rnd.uniform(-40, 40)
        g.append(f'<path d="M{x},{jy} l{rnd.uniform(60, 120)},{jh} h{rnd.uniform(40, 90)} L{x + rnd.uniform(30, 60)},{jy} Z" fill="url(#facho)" opacity=".7"/>')
    for _ in range(int(jw * jh / 2600)):
        g.append(f'<circle cx="{A.f(rnd.uniform(jx, jx + jw))}" cy="{A.f(rnd.uniform(jy, jy + jh))}" r="{A.f(rnd.uniform(.6, 2))}" fill="#bfe8ff" opacity="{A.f(rnd.uniform(.12, .5))}"/>')
    if ala: g.append(_ala(*ala))
    if cardume: g.append(_cardume(rnd, *cardume))
    g.append('</g>')
    g.append(f'<rect x="{jx}" y="{jy}" width="{jw}" height="{jh}" rx="38" fill="none" stroke="#1c2c38" stroke-width="22"/>'
             f'<rect x="{jx - 9}" y="{jy - 9}" width="{jw + 18}" height="{jh + 18}" rx="44" fill="none" stroke="#3c4c58" stroke-width="2"/>'
             f'<rect x="{jx + 9}" y="{jy + 9}" width="{jw - 18}" height="{jh - 18}" rx="30" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/>')
    nb = int(jw / 90)
    for k in range(nb + 1):
        bx = jx + 30 + k * (jw - 60) / nb
        for by in (jy, jy + jh):
            g.append(f'<circle cx="{A.f(bx)}" cy="{by}" r="3.4" fill="#5a6a76"/><circle cx="{A.f(bx - 1)}" cy="{by - 1}" r="1.2" fill="#a9b6c0"/>')
    g.append(f'<path d="M{jx + jw * .08},{jy + 20} L{jx + jw * .2},{jy + 20} L{jx + jw * .1},{jy + jh - 20} L{jx - 10},{jy + jh - 20} Z" fill="#cfe9ff" opacity=".03" clip-path="url(#vidro)"/>')
    for (px0, px1, py) in prat:
        g.append(f'<rect x="{px0}" y="{py}" width="{px1 - px0}" height="12" rx="2" fill="#1a2833"/><path d="M{px0 + 2},{py} H{px1 - 2}" stroke="#7d8b96" stroke-width="1.4"/>'
                 f'<rect x="{px0}" y="{py + 12}" width="{px1 - px0}" height="6" fill="#000" opacity=".35"/>')
        for bx in (px0 + 30, px1 - 30):
            g.append(f'<path d="M{bx - 4},{py + 12} h8 v6 l-22,28 h-8 Z" fill="#141f28" transform="translate({0 if bx < (px0 + px1) / 2 else 26},0)"/>')
    g.append(f'<rect x="0" y="{mesa_y}" width="{W}" height="{H - mesa_y}" fill="url(#mesa)"/>'
             f'<path d="M0,{mesa_y} H{W}" stroke="#90a0ab" stroke-width="1.6"/>'
             f'<path d="M0,{mesa_y + 3} H{W}" stroke="#000" stroke-opacity=".5" stroke-width="2"/>')
    return "".join(d), "".join(g)


def poe_diagrama(pid, gravura, x, base_y, escala, semente=1, **kw):
    """Uma placa de diagrama com o pé da base apoiado em base_y."""
    (w, h), g = gravura
    dd, gg = A.placa(pid, 0, 0, w, h, g, semente=semente, **kw)
    y = base_y - (h + 24) * escala
    return dd, f'<g transform="translate({A.f(x)},{A.f(y)}) scale({escala})">{gg}</g>'


# Onde ficam os bichos: x da esquerda da imagem, linha de base (pé da base de alumínio) e largura da imagem.
LAYOUT = {
    "desktop": dict(W=1440, H=860, janela=(40, 30, 1360, 392), prat=[(40, 640, 450), (930, 1400, 450)], mesa=812,
                    ala=(690, 196, 1.0, -196, 92), cardume=(110, 56, 16, 330, 70, 1.15),
                    diagramas=[("ciclo", (420, 270), "g_ciclo", 72, .8, {}),
                               ("alerta", (170, 150), "g_alerta", 450, .86, {}),
                               ("drift", (240, 180), "g_drift", 944, .86, {}),
                               ("canario", (220, 180), "g_canario", 1170, .86, {})],
                    bichos={"ilha": (24, 812, 590), "orca": (632, 812, 480), "dani": (1128, 812, 292)}),
    "celular": dict(W=860, H=760, janela=(24, 24, 812, 470), prat=[(10, 850, 500)], mesa=734,
                    ala=(580, 146, .7, -440), cardume=(90, 80, 14, 300, 70, 1.0),
                    # no celular o ciclo ficaria com letra miúda: entram o ALERTA ampliado e o DRIFT, com texto legível
                    # a Dani desce para a fileira das personagens (menor que a Ilha e a Orca); no lugar dela, o CANÁRIO
                    diagramas=[("alerta", (170, 150), "g_alerta", 30, 1.2, {}),
                               ("drift", (240, 180), "g_drift", 262, .84, {}),
                               ("canario", (220, 180), "g_canario", 492, .9, {})],
                    # (rodada 11: a fileira das personagens sobe 100 px; a faixa escura entre a prateleira e os hologramas encolhe)
                    bichos={"ilha": (12, 734, 316), "orca": (336, 734, 290), "dani": (640, 734, 210)}),
}


def lugares():
    """Para o jogo: em cada layout, x (esquerda da imagem), base (linha de base) e largura de cada bicho, mais o y do
    topo e a altura que a imagem fica com essa largura (as imagens de img/bichos/ têm a base na mesma linha)."""
    import pecas as P
    out = {}
    for lay, L in LAYOUT.items():
        o = {"largura": L["W"], "altura": L["H"]}
        for nome, (x, base, larg) in L["bichos"].items():
            _, _, W, H, by = P.placa_bicho(nome, "normal")
            e = larg / W
            o[nome] = {"x": x, "base": base, "largura": larg, "y": round(base - by * e, 1), "altura": round(H * e, 1),
                       "baseNaImagem": round(by / H, 4)}
        # as seis vigias acesas do módulo da outra ala (x, y, raio, na escala da imagem): o jogo pode acender uma a
        # cada dois conveses concluídos, por cima da cena
        ax, ay, e = L["ala"][:3]
        o["luzes"] = [[round(ax + (-28 + k * 36) * e, 1), round(ay + 52 * e, 1), round(7 * e, 1)] for k in range(6)]
        out[lay] = o
    return out


def cena(layout="desktop", estado="normal", com_bichos=True):
    import pecas as P
    L = LAYOUT[layout]
    W, H = L["W"], L["H"]
    d, g = fundo(W, H, L["janela"], L["prat"], L["mesa"], ala=L["ala"], cardume=L["cardume"])
    D, G = [A.defs(), d], [g]
    for k, (pid, (w, h), fn, x, esc, kw) in enumerate(L["diagramas"]):
        dd, gg = poe_diagrama(f"{layout}-{pid}", ((w, h), globals()[fn](w, h, texto=True)), x, L["prat"][0][2] if x < L["prat"][0][1] else L["prat"][-1][2], esc, semente=7 + k, **kw)
        D.append(dd); G.append(gg)
    if com_bichos:
        for nome, (x, base, larg) in L["bichos"].items():
            dd, gg, Wb, Hb, by = P.placa_bicho(nome, estado if nome == "orca" else "normal", pid=f"{layout}-{nome}")
            e = larg / Wb
            D.append(dd); G.append(f'<g transform="translate({A.f(x)},{A.f(base - by * e)}) scale({e:.4f})">{gg}</g>')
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
