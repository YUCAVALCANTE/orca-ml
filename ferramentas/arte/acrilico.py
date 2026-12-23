"""Orca.ml · material: placas de acrílico gravadas a laser e iluminadas pela borda (edge-lit).

Como o material funciona e como o desenho imita:
- a placa é transparente: quase não se vê; só a gravura (linha, hachura, pontilhado, área fosca) acende com a luz
  que entra pela borda de baixo, vinda da fita de LED na base de alumínio;
- a luz é mais forte perto da base e cai para cima (máscara em gradiente);
- a borda cortada espalha luz: o filete de cima e as laterais brilham, e cada lasca na borda é um ponto mais aceso;
- a superfície tem reflexo frio, riscos finos e poeira que também acende.

Paleta (6 cores, tiradas do material): fundo azul-petróleo, mar, núcleo da gravura (branco-gelo), halo gelo-azulado,
âmbar só para alerta e alumínio. Um verde-água único (CERTO) só para "certo/concluído". Fica longe do ciano-menta e
do roxo do Axolotl.dl: aqui a luz do LED é branca fria, como a de uma placa de acrílico de verdade. Tudo em SVG; renderizar.py transforma em PNG/WEBP com o Chromium.
"""
import math, random

FUNDO = "#06182a"
MAR = "#0b2a3f"
NUCLEO = "#e6f6ff"      # o risco gravado, onde a luz sai (branco-gelo)
HALO = "#8fc8ea"        # o brilho em volta do risco (gelo azulado)
CERTO = "#7fe0c4"       # verde-água: só para certo/concluído
AMBAR = "#ffb36b"       # LED de alerta
ALU = "#8b98a4"         # alumínio escovado
LED = {"ciano": (NUCLEO, HALO), "gelo": (NUCLEO, HALO), "ambar": ("#fff1df", AMBAR), "certo": ("#e9fff7", CERTO)}


def f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def defs():
    """Filtros e gradientes comuns. Vai uma vez no <defs> de cada SVG."""
    return f"""
<filter id="gv" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="h2"/>
  <feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="h1"/>
  <feComponentTransfer in="h2" result="h2b"><feFuncA type="linear" slope="1.1"/></feComponentTransfer>
  <feMerge><feMergeNode in="h2b"/><feMergeNode in="h1"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<filter id="poeira" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="1" seed="7" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 .85  0 0 0 0 1  0 0 0 0 .95  0 0 0 9 -7.6"/>
</filter>
<filter id="escovado" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency=".002 .7" numOctaves="2" seed="3" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 -.18" result="r"/>
  <feComposite in="r" in2="SourceGraphic" operator="in" result="ri"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ri"/></feMerge>
</filter>
<filter id="borrao" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="borrao2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<linearGradient id="alu" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#b9c4cd"/><stop offset=".18" stop-color="#7f8c97"/><stop offset=".55" stop-color="#55626d"/><stop offset="1" stop-color="#2a343d"/>
</linearGradient>
<linearGradient id="alu-lado" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".08" stop-color="#000" stop-opacity="0"/>
  <stop offset=".92" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/>
</linearGradient>
<linearGradient id="queda" x1="0" y1="1" x2="0" y2="0">
  <stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".82"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/>
</linearGradient>
"""


def _queda_mask(pid, w, h):
    return (f'<mask id="m-{pid}" maskUnits="userSpaceOnUse" x="-40" y="-40" width="{w + 80}" height="{h + 80}">'
            f'<rect x="-40" y="-40" width="{w + 80}" height="{h + 80}" fill="url(#queda)"/></mask>')


def placa(pid, x, y, w, h, gravura, cor="ciano", base=True, semente=1, chanfro=10, lascas=1, reflexo=True, extra_defs="",
          brilho=1.0, borda=None, base_h=30, leds=None, vaza=True):
    """Uma placa de acrílico de w × h com a gravura (SVG em coordenadas locais 0..w, 0..h) acesa pela base.
    Devolve (defs, corpo). A base de alumínio fica embaixo, com a fenda de LED e três LEDs de estado à esquerda.
    borda: cor do filete da borda (None = a da luz); 'ambar' acende o contorno inteiro em âmbar (pensando/alerta).
    leds: (cor do LED de estado, ...) ex. ('certo',) ; por padrão os três apagados com o primeiro na cor da luz."""
    rnd = random.Random(semente)
    nucleo, halo = LED[cor]
    bn, bh_ = LED[borda] if borda else (nucleo, halo)
    c = chanfro
    contorno = f"M{c},0 H{w - c} L{w},{c} V{h} H0 V{c} Z"
    d = [extra_defs, _queda_mask(pid, w, h),
         f'<clipPath id="c-{pid}"><path d="{contorno}"/></clipPath>',
         f'<linearGradient id="vd-{pid}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="{halo}" stop-opacity=".13"/>'
         f'<stop offset=".35" stop-color="{halo}" stop-opacity=".045"/><stop offset="1" stop-color="{halo}" stop-opacity=".02"/></linearGradient>']
    g = [f'<g transform="translate({f(x)},{f(y)})">']
    if base and vaza:
        g.append(f'<ellipse cx="{w / 2}" cy="{h + base_h * .9}" rx="{w * .55}" ry="{base_h * .8}" fill="{halo}" opacity=".13" filter="url(#borrao)"/>')
    g.append(f'<path d="{contorno}" fill="url(#vd-{pid})"/>')
    if brilho > 1:
        g.append(f'<g clip-path="url(#c-{pid})" opacity="{f(min(.6, (brilho - 1) * 1.2))}"><g filter="url(#borrao)" fill="none" stroke="{halo}" stroke-width="3" color="{halo}">{gravura}</g></g>')
    g.append(f'<g mask="url(#m-{pid})" clip-path="url(#c-{pid})" opacity="{f(min(1, brilho))}"><g filter="url(#gv)" color="{nucleo}" fill="none" stroke="{nucleo}">{gravura}</g></g>')
    g.append(f'<rect width="{w}" height="{h}" filter="url(#poeira)" clip-path="url(#c-{pid})" opacity=".45"/>')
    for _ in range(5 + int(w * h / 40000)):
        sx, sy = rnd.uniform(8, w - 8), rnd.uniform(8, h - 8)
        ang, comp = rnd.uniform(-.5, .5) + (math.pi / 5 if rnd.random() < .5 else 0), rnd.uniform(14, 60)
        g.append(f'<path d="M{f(sx)},{f(sy)} l{f(math.cos(ang) * comp)},{f(math.sin(ang) * comp)}" stroke="{nucleo}" stroke-width=".6" opacity=".14" clip-path="url(#c-{pid})"/>')
    if reflexo:
        g.append(f'<path d="M{w * .58},0 L{w * .74},0 L{w * .36},{h} L{w * .2},{h} Z" fill="#cfe9ff" opacity=".04" clip-path="url(#c-{pid})"/>')
    # a borda cortada espalha a luz por igual em todo o contorno; o filete de cima é o mais aceso
    forte = brilho > 1 or borda
    g.append(f'<path d="{contorno}" fill="none" stroke="{bn}" stroke-width="{1.8 if forte else 1.4}" opacity="{.95 if forte else .6}"/>')
    if borda or brilho > 1:
        g.append(f'<path d="{contorno}" fill="none" stroke="{bh_}" stroke-width="5" opacity=".45" filter="url(#borrao2)"/>')
    g.append(f'<path d="M{c},0 H{w - c}" stroke="{bn}" stroke-width="2.2" filter="url(#gv)" opacity=".9"/>')
    # uma lasca num canto de cima: um entalhe pequeno onde a luz escapa mais
    for k in range(lascas):
        lx = (c + 14) if k % 2 == 0 else (w - c - 18)
        g.append(f'<path d="M{f(lx)},0 l4,0 l-2,3.5 Z" fill="{FUNDO}"/>'
                 f'<circle cx="{f(lx + 2)}" cy="1.8" r="1.8" fill="{nucleo}" opacity=".7"/>')
    if base:
        bw, bh = w + 28, base_h
        u = bh / 30
        cores = list(leds) if leds else [cor] + [None, None]
        while len(cores) < 3: cores.append(None)
        g.append(f'<g transform="translate(-14,{h - 6 * u})">'
                 f'<rect width="{bw}" height="{bh}" rx="{3 * u}" fill="url(#alu)" filter="url(#escovado)"/>'
                 f'<rect width="{bw}" height="{bh}" rx="{3 * u}" fill="url(#alu-lado)"/>'
                 f'<rect x="{12 * u}" y="{2 * u}" width="{bw - 24 * u}" height="{5 * u}" rx="{2 * u}" fill="#0b141b"/>'
                 f'<rect x="{16 * u}" y="{3 * u}" width="{bw - 32 * u}" height="{2.6 * u}" rx="{1.3 * u}" fill="{halo}" filter="url(#borrao2)"/>'
                 f'<rect x="{16 * u}" y="{3.6 * u}" width="{bw - 32 * u}" height="{1.4 * u}" fill="{nucleo}"/>'
                 f'<path d="M2,{bh - 1} H{bw - 2}" stroke="#000" stroke-opacity=".5" stroke-width="{2 * u}"/>'
                 f'<path d="M3,1 H{bw - 3}" stroke="#e7eef3" stroke-opacity=".5" stroke-width="{u}"/>')
        # três LEDs de estado iguais, à esquerda da base
        for k, cc in enumerate(cores):
            lx, ly = (16 + k * 12) * u, (bh / u / 2 + 4) * u
            if cc:
                ln, lh = LED[cc]
                g.append(f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f(4.5 * u)}" fill="{lh}" opacity=".55" filter="url(#borrao2)"/>'
                         f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f(2.6 * u)}" fill="{ln}"/>')
            else:
                g.append(f'<circle cx="{f(lx)}" cy="{f(ly)}" r="{f(2.6 * u)}" fill="#1b252e" stroke="#0b141b" stroke-width="{f(.8 * u)}"/>')
        g.append(f'<circle cx="{f(bw - 10 * u)}" cy="{f(bh / 2 + 3 * u)}" r="{f(2.2 * u)}" fill="#2a343d"/></g>')
    g.append("</g>")
    return "".join(d), "".join(g)


# ---------- ferramentas de gravura (coordenadas locais) ----------

def dentro(pt, poly):
    x, y = pt; ok = False
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
            ok = not ok
    return ok


def dist_borda(pt, poly):
    x, y = pt; m = 1e9
    for (x0, y0), (x1, y1) in zip(poly, poly[1:] + poly[:1]):
        dx, dy = x1 - x0, y1 - y0
        t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy or 1)))
        m = min(m, math.hypot(x - x0 - t * dx, y - y0 - t * dy))
    return m


def pontilhar(rnd, poly, n, borda=14, base=.25, r=(.55, 1.25), op=(.55, 1), peso=None):
    """Pontilhado dentro de um polígono, mais denso perto da borda (como a gravura de pontos adensa no contorno).
    peso(x, y) opcional multiplica a chance (luz e sombra)."""
    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    caixa = (min(xs), min(ys), max(xs), max(ys))
    out, tent = [], 0
    while len(out) < n and tent < n * 40:
        tent += 1
        pt = (rnd.uniform(caixa[0], caixa[2]), rnd.uniform(caixa[1], caixa[3]))
        if not dentro(pt, poly):
            continue
        w = base + (1 - base) * max(0, 1 - dist_borda(pt, poly) / borda)
        if peso: w *= peso(*pt)
        if rnd.random() < w:
            out.append(f'<circle cx="{f(pt[0])}" cy="{f(pt[1])}" r="{f(rnd.uniform(*r))}" stroke="none" fill="currentColor" opacity="{f(rnd.uniform(*op))}"/>')
    return "".join(out)


def pontos(rnd, n, caixa, rmin=.5, rmax=1.3, op=(.4, 1)):
    x0, y0, x1, y1 = caixa
    return "".join(f'<circle cx="{f(rnd.uniform(x0, x1))}" cy="{f(rnd.uniform(y0, y1))}" r="{f(rnd.uniform(rmin, rmax))}" '
                   f'stroke="none" fill="currentColor" opacity="{f(rnd.uniform(*op))}"/>' for _ in range(n))


def suave(pts, fechar=False):
    """Catmull-Rom → curvas de Bézier."""
    if fechar:
        p = [pts[-1]] + pts + [pts[0], pts[1]]
    else:
        p = [pts[0]] + pts + [pts[-1]]
    d = f"M{f(p[1][0])},{f(p[1][1])}"
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p2[0])},{f(p2[1])}"
    return d + (" Z" if fechar else "")


def interp(pts, x):
    """y de uma polilinha (x crescente) em x."""
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= x <= x1:
            t = (x - x0) / (x1 - x0) if x1 != x0 else 0
            t = t * t * (3 - 2 * t)
            return y0 + (y1 - y0) * t
    return pts[-1][1] if x > pts[-1][0] else pts[0][1]


def amostrar(pts, por_seg=10):
    """Pontos densos da mesma curva Catmull-Rom de suave() (aberta)."""
    p = [pts[0]] + pts + [pts[-1]]
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for k in range(por_seg):
            t = k / por_seg; t2, t3 = t * t, t * t * t
            out.append(tuple(.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                   + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    out.append(pts[-1])
    return out


def polilinha(pts):
    return "M" + " L".join(f"{f(x)},{f(y)}" for x, y in pts)
