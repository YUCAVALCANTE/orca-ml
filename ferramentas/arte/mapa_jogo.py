"""Orca.ml · o mapa do jogo (a descida da tela inicial). Variante de mapa.py (que continua servindo a ementa):
filas com as viradas por fora das etiquetas, sem módulos no cabo nem bichos sobre os nomes e, no celular, uma espinha reta
à esquerda com os nomes à direita. Gera mapa-jogo.webp, mapa-jogo-cel.webp e mapa-jogo-paradas.json.
Base: uma placa grande gravada com a descida da Estação Pelágica, da superfície ao fundo
(faixas de 0–200 m, 200–1000 m, 1000–3000 m e o fundo), e a trilha gravada pelas 13 paradas (12 mundos + projeto
final). Nenhum texto gravado: os nomes e as profundidades ficam no HTML. Gera mapa-fundo.webp (1440×1100),
mapa-fundo-cel.webp (780×2600) e mapa-paradas.json {desktop:[[x,y]×13], celular:[[x,y]×13]} em pixels da imagem."""
import json, math, random
import acrilico as A
from acrilico import f, suave

# profundidade de cada parada (fração da altura da gravura): mundos 1–3 perto da superfície, 4–7 na penumbra,
# 8–11 na zona escura, 12 e o projeto final no fundo, junto do módulo mais fundo da estação
def paradas(layout, w, h):
    if layout == "desktop":
        filas = [(.15, [.16, .42, .70]), (.365, [.83, .61, .38, .17]), (.58, [.18, .41, .63, .82]), (.80, [.73, .40])]
        pts = []
        for fy, xs in filas:
            for k, fx in enumerate(xs):
                pts.append((fx * w, fy * h + (8 if k % 2 else -8)))
        return pts
    # celular: uma espinha reta à esquerda, do raso ao fundo; os nomes ficam todos à direita (nada cruza as etiquetas)
    ys = [.07 + i * (.875 - .07) / 12 for i in range(13)]
    return [(.13 * w, y * h) for y in ys]


def faixas(layout):
    """y (fração) das linhas de profundidade: superfície, 200 m, 1000 m, 3000 m (fundo)."""
    # no celular as linhas de profundidade (depois do mundo 4 e do 8) caem na faixa livre entre o fim da descrição de
    # uma parada e o anel da seguinte, para nunca cortar texto
    if layout == "desktop":
        return [.06, .285, .5, .935]
    ys = [.07 + i * (.875 - .07) / 12 for i in range(13)]
    return [.035, ys[3] + .034, ys[7] + .042, .925]


def gravura(layout, w, h, semente=21):
    rnd = random.Random(semente)
    g = []
    sup, l200, l1000, l3000 = [y * h for y in faixas(layout)]
    # superfície: ondas e o sol filtrado
    for k in range(3):
        y = sup - 10 + k * 7
        pts = [(x, y + 4 * math.sin(x / 38 + k)) for x in range(10, int(w) - 10, 12)]
        g.append(f'<path d="{suave(pts)}" stroke-width="{1.6 - k * .4}" opacity="{1 - k * .25}"/>')
    for k in range(9):
        x = w * (.1 + k * .1) + rnd.uniform(-20, 20)
        g.append(f'<path d="M{f(x)},{f(sup + 6)} L{f(x + 40 + k * 4)},{f(l200 - 20)}" stroke-width=".8" opacity=".35" stroke-dasharray="1 6"/>')
    # boia de superfície e o cabo do elevador que desce até o fundo (a espinha da estação)
    # no celular a boia fica sobre a espinha das paradas (o cabo central cruzaria os nomes)
    bx = w * .5 if layout == "desktop" else w * .13
    g.append(f'<path d="M{f(bx - 26)},{f(sup - 4)} h52 l-8,14 h-36 Z" stroke-width="1.6"/><path d="M{f(bx)},{f(sup - 4)} v-30 m-10,6 h20" stroke-width="1.4"/>'
             f'<circle cx="{f(bx)}" cy="{f(sup - 38)}" r="3" fill="currentColor"/>')
    # o cabo da âncora: no computador desce pelo meio só até acima da última fila (não corta "Projeto final");
    # no celular a própria trilha das paradas faz esse papel
    if layout == "desktop":
        # o cabo termina numa ÂNCORA gravada (argola, cepo, haste e braços com unhas), acima da trilha da 3ª fila
        ay = .524 * h
        g.append(f'<path d="M{f(bx)},{f(sup + 10)} V{f(ay - 5)}" stroke-width="1" stroke-dasharray="2 5" opacity=".6"/>'
                 f'<g stroke-width="1.6" opacity=".85" stroke-linecap="round" stroke-linejoin="round">'
                 f'<circle cx="{f(bx)}" cy="{f(ay)}" r="4.5"/>'
                 f'<path d="M{f(bx - 11)},{f(ay + 10)} H{f(bx + 11)}"/>'
                 f'<path d="M{f(bx)},{f(ay + 4.5)} V{f(ay + 36)}"/>'
                 f'<path d="M{f(bx - 17)},{f(ay + 24)} Q{f(bx - 15)},{f(ay + 36)} {f(bx)},{f(ay + 37)} Q{f(bx + 15)},{f(ay + 36)} {f(bx + 17)},{f(ay + 24)}"/>'
                 f'<path d="M{f(bx - 21)},{f(ay + 27)} L{f(bx - 17)},{f(ay + 22)} L{f(bx - 13)},{f(ay + 27)} M{f(bx + 13)},{f(ay + 27)} L{f(bx + 17)},{f(ay + 22)} L{f(bx + 21)},{f(ay + 27)}"/>'
                 f'</g>')
    # linhas de profundidade: régua tracejada com marcas (1, 2 e 3 traços = 200 m, 1000 m, 3000 m), sem texto
    for k, y in enumerate((l200, l1000, l3000)):
        g.append(f'<path d="M16,{f(y)} H{f(w - 16)}" stroke-width="1" stroke-dasharray="10 6" opacity=".55"/>')
        for j in range(k + 1):
            g.append(f'<path d="M{16 + j * 7},{f(y - 9)} v18 M{f(w - 16 - j * 7)},{f(y - 9)} v18" stroke-width="2"/>')
    # módulos da estação presos no cabo, um em cada faixa
    for y, r in ():  # (os módulos no cabo cobriam as etiquetas: saíram)
        g.append(f'<rect x="{f(bx - r * 1.8)}" y="{f(y - r * .6)}" width="{f(r * 3.6)}" height="{f(r * 1.2)}" rx="{f(r * .6)}" stroke-width="1.6" fill="currentColor" fill-opacity=".08"/>'
                 + "".join(f'<circle cx="{f(bx - r * 1.2 + i * r * .6)}" cy="{f(y)}" r="{f(r * .16)}" stroke-width="1.2"/>' for i in range(5)))
    # vida em cada faixa (gravuras pequenas, só contorno)
    def peixe(x, y, s=1, vira=False):
        sx = -s if vira else s
        return f'<path transform="translate({f(x)},{f(y)}) scale({f(sx)},{f(s)})" d="M0,0 q12,-7 26,0 l9,-7 v14 l-9,-7 q-14,7 -26,0 Z M6,-1 h.1" stroke-width="1.2"/>'
    teto = (.10 if layout == "desktop" else .045) * h   # acima das etiquetas da primeira fila
    for _ in range(14 if layout == "desktop" else 7):
        x = rnd.uniform(.05, .95) * w if layout == "desktop" else rnd.uniform(.4, .95) * w
        g.append(peixe(x, rnd.uniform(sup + 22, max(sup + 30, teto)), rnd.uniform(.6, 1), rnd.random() < .5))
    # água-viva na penumbra
    for x, y in ((.035, .02), (.965, .02)) if layout == "desktop" else ():
        x, y = x * w, l200 + (l1000 - l200) * y + 40
        g.append(f'<path d="M{f(x - 18)},{f(y)} q18,-30 36,0 Z" stroke-width="1.4"/>'
                 + "".join(f'<path d="M{f(x - 12 + i * 8)},{f(y)} q4,14 0,28 q-4,12 0,22" stroke-width=".9" opacity=".8"/>' for i in range(4)))
    # lula na zona escura
    sx, sy = (w * .975, l1000 + (l3000 - l1000) * .62) if layout == "desktop" else (-999, -999)
    if False: g.append(f'<path d="M{f(sx)},{f(sy - 40)} q14,20 0,52 q-14,-32 0,-52 Z" stroke-width="1.4"/>'
             + "".join(f'<path d="M{f(sx - 6 + i * 4)},{f(sy + 10)} q{(-1) ** i * 6},20 0,{40 + i * 4}" stroke-width=".9"/>' for i in range(4)))
    # fundo do mar: relevo, fontes hidrotermais e o módulo mais fundo
    pts = [(x, l3000 + 26 + 14 * math.sin(x / 90) + 8 * math.sin(x / 31)) for x in range(0, int(w) + 12, 12)]
    g.append(f'<path d="{suave(pts)}" stroke-width="1.8"/>')
    for k in range(int(w / 9)):
        x = 6 + k * 9
        y = l3000 + 26 + 14 * math.sin(x / 90) + 8 * math.sin(x / 31)
        g.append(f'<path d="M{f(x)},{f(y + 6)} l-6,{f(h - y)}" stroke-width=".6" opacity=".45"/>')
    for vx in ((.2, .82) if layout == "desktop" else (.5, .84)):
        x = vx * w; y = l3000 + 26 + 14 * math.sin(x / 90) + 8 * math.sin(x / 31)
        g.append(f'<path d="M{f(x - 12)},{f(y)} l6,-34 h12 l6,34" stroke-width="1.4"/>'
                 + "".join(f'<circle cx="{f(x + rnd.uniform(-8, 8))}" cy="{f(y - 40 - i * 12)}" r="{f(3 + i * 1.4)}" stroke-width=".8" opacity="{f(.8 - i * .14)}"/>' for i in range(5)))
    return g, sup, l3000


def trilha(pts, caminho=None, sem_raio=None):
    """A trilha gravada: dupla linha tracejada pelas paradas, com um anel em cada uma (o jogo põe o botão por cima)."""
    caminho = caminho or pts
    g = [f'<path d="{suave(caminho)}" stroke-width="5" opacity=".18"/>',
         f'<path d="{suave(caminho)}" stroke-width="1.8" stroke-dasharray="9 6"/>']
    for i, (x, y) in enumerate(pts):
        final = i == len(pts) - 1
        r = 34 if final else 26
        g.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{r}" fill="#06182a" fill-opacity=".9" stroke-width="2"/>'
                 f'<circle cx="{f(x)}" cy="{f(y)}" r="{r + 7}" stroke-width=".9" opacity=".55" stroke-dasharray="3 4"/>')
        if final:  # o projeto final: estrela gravada em volta do anel; sem o raio do lado do rótulo, para não tocar o texto
            for k in range(8):
                if k == sem_raio: continue
                a = k * math.pi / 4
                g.append(f'<path d="M{f(x + math.cos(a) * (r + 12))},{f(y + math.sin(a) * (r + 12))} L{f(x + math.cos(a) * (r + 24))},{f(y + math.sin(a) * (r + 24))}" stroke-width="2"/>')
    return g


def mapa(layout):
    W, H = (1440, 1100) if layout == "desktop" else (780, 2600)
    mx, my, base_h = (30, 20, 34) if layout == "desktop" else (16, 16, 30)
    w, h = W - 2 * mx, H - my - base_h - 12
    g, _, _ = gravura(layout, w, h)
    pts = paradas(layout, w, h)
    caminho = pts
    if layout == "desktop":  # as viradas entre as filas passam por fora, longe das etiquetas
        caminho = pts[:3] + [(.985 * w, (pts[2][1] + pts[3][1]) / 2)] + pts[3:7] + [(.015 * w, (pts[6][1] + pts[7][1]) / 2)] + pts[7:11] + [(.985 * w, (pts[10][1] + pts[11][1]) / 2)] + pts[11:]
    g += trilha(pts, caminho, sem_raio=2 if layout == "desktop" else 0)
    dd, gg = A.placa(f"mapa-{layout}", mx, my, w, h, "".join(g), semente=9, base_h=base_h, lascas=2, brilho=1.0, reflexo=False)
    # (sem a faixa diagonal de reflexo: na placa alta do celular ela virava uma faixa clara de borda dura)
    # a placa grande é acesa por baixo e também por uma régua de LED em cima (senão a superfície ficaria apagada)
    corpo = f'<rect width="{W}" height="{H}" fill="{A.FUNDO}"/>' + gg
    pos = [[round(x + mx, 1), round(y + my, 1)] for x, y in pts]
    return W, H, A.defs() + dd, corpo, pos


if __name__ == "__main__":
    import sys
    from pathlib import Path
    from PIL import Image
    from renderizar import png, svg_doc
    IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "img"
    out = {}
    for lay, nome in (("desktop", "mapa-jogo"), ("celular", "mapa-jogo-cel")):
        W, H, D, G, pos = mapa(lay)
        png(svg_doc(W, H, G, D), W, H, f"/tmp/{nome}.png")
        Image.open(f"/tmp/{nome}.png").save(IMG / f"{nome}.webp", "WEBP", quality=88, method=6)
        out[lay] = pos
    (IMG / "mapa-jogo-paradas.json").write_text(json.dumps(out), encoding="utf-8")
    print("ok")
