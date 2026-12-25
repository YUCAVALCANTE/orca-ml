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
        # uma fila por ato (3 mundos cada); a 4ª fila leva também o projeto final. As colunas deixam livre o x=.35,
        # por onde desce o cabo da âncora sem cruzar nenhum nome
        filas = [(.14, [.2, .5, .8]), (.36, [.8, .5, .2]), (.58, [.2, .5, .8]), (.80, [.86, .64, .42, .16])]
        pts = []
        for fy, xs in filas:
            for k, fx in enumerate(xs):
                pts.append((fx * w, fy * h + (8 if k % 2 else -8)))
        return pts
    # celular: uma espinha reta à esquerda, do raso ao fundo; os nomes ficam todos à direita (nada cruza as etiquetas)
    return [(.13 * w, y * h) for y in _ys_cel()]


# celular: cada parada que abre um ato desce um pouco mais (E), para a divisória do ato nunca encostar no título dela
E_ATO = .012


# a placa do celular foi encurtada embaixo (H_CEL); as paradas guardam a mesma posição em pixels da versão de 2600 px
H_CEL, H_CEL_REF = 2490, 2600
K_CEL = (H_CEL_REF - 58) / (H_CEL - 58)


def _ys_cel():
    passo = (.895 - .07 - 3 * E_ATO) / 12
    return [(.07 + i * passo + E_ATO * (i // 3 if i < 12 else 3)) * K_CEL for i in range(13)]


def faixas(layout):
    """y (fração): superfície, as 3 divisórias de ato (depois dos mundos 3, 6 e 9) e o fundo."""
    # no celular as divisórias caem na faixa livre entre o fim da descrição de uma parada e o anel da seguinte,
    # para nunca cortar texto; no computador, no meio do vão entre duas filas
    if layout == "desktop":
        return [.06, .28, .50, .72, .935]   # logo depois dos pontos de progresso da fila de cima
    ys = _ys_cel()
    return [.035 * K_CEL, ys[2] + .047 * K_CEL, ys[5] + .047 * K_CEL, ys[8] + .047 * K_CEL, ys[12] + .040 * K_CEL]


def gravura(layout, w, h, semente=21):
    rnd = random.Random(semente)
    g = []
    sup, d1, d2, d3, l3000 = [y * h for y in faixas(layout)]
    l200, l1000 = d1, d2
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
    bx = w * .35 if layout == "desktop" else w * .13
    g.append(f'<path d="M{f(bx - 26)},{f(sup - 4)} h52 l-8,14 h-36 Z" stroke-width="1.6"/><path d="M{f(bx)},{f(sup - 4)} v-30 m-10,6 h20" stroke-width="1.4"/>'
             f'<circle cx="{f(bx)}" cy="{f(sup - 38)}" r="3" fill="currentColor"/>')
    # o cabo da âncora: no computador desce pelo meio só até acima da última fila (não corta "Projeto final");
    # no celular a própria trilha das paradas faz esse papel
    if layout == "desktop":
        # o cabo termina numa ÂNCORA gravada (argola, cepo, haste e braços com unhas), acima da trilha da 3ª fila
        ay = .615 * h   # entre os nomes da 3ª fila, acima da divisória do ATO 4
        g.append(f'<path d="M{f(bx)},{f(sup + 10)} V{f(ay - 5)}" stroke-width="1" stroke-dasharray="2 5" opacity=".6"/>'
                 f'<g stroke-width="1.6" opacity=".85" stroke-linecap="round" stroke-linejoin="round">'
                 f'<circle cx="{f(bx)}" cy="{f(ay)}" r="4.5"/>'
                 f'<path d="M{f(bx - 11)},{f(ay + 10)} H{f(bx + 11)}"/>'
                 f'<path d="M{f(bx)},{f(ay + 4.5)} V{f(ay + 36)}"/>'
                 f'<path d="M{f(bx - 17)},{f(ay + 24)} Q{f(bx - 15)},{f(ay + 36)} {f(bx)},{f(ay + 37)} Q{f(bx + 15)},{f(ay + 36)} {f(bx + 17)},{f(ay + 24)}"/>'
                 f'<path d="M{f(bx - 21)},{f(ay + 27)} L{f(bx - 17)},{f(ay + 22)} L{f(bx - 13)},{f(ay + 27)} M{f(bx + 13)},{f(ay + 27)} L{f(bx + 17)},{f(ay + 22)} L{f(bx + 21)},{f(ay + 27)}"/>'
                 f'</g>')
    # divisórias de ato: régua tracejada e o nome do ato gravado na própria linha
    TXT = 'font-family="IBM Plex Mono, monospace" fill="currentColor" stroke="none"'
    fs = 15 if layout == "desktop" else 26
    tx0 = 76 if layout == "desktop" else 150   # longe das viradas da trilha (que passam pelas pontas): 14 px de folga da curva
    for k, y in enumerate((d1, d2, d3)):
        rot = f"ATO {k + 2}"
        larg = len(rot) * fs * .62 + 14
        if layout == "desktop":
            g.append(f'<path d="M{f(tx0 + larg)},{f(y)} H{f(w - 16)}" stroke-width="1" stroke-dasharray="10 6" opacity=".55"/>'
                     f'<text x="{f(tx0 + 4)}" y="{f(y + fs * .36)}" font-size="{fs}" letter-spacing="1.5" opacity=".9" {TXT}>{rot}</text>')
        else:   # no celular o nome vai à direita (à esquerda ficam os pontos de progresso da parada de cima)
            g.append(f'<path d="M16,{f(y)} H{f(w - 24 - larg)}" stroke-width="1" stroke-dasharray="10 6" opacity=".55"/>'
                     f'<text x="{f(w - 24)}" y="{f(y + fs * .36)}" font-size="{fs}" letter-spacing="1.5" opacity=".9" text-anchor="end" {TXT}>{rot}</text>')
    # o ATO 1 começa na superfície: o nome gravado logo abaixo das ondas, à esquerda
    # (no celular fica à direita, logo abaixo das ondas: à esquerda o nome da parada 01 começa colado)
    if layout == "desktop":
        g.append(f'<text x="{f(tx0 + 4)}" y="{f(sup + 32 + fs * .36)}" font-size="{fs}" letter-spacing="1.5" opacity=".9" {TXT}>ATO 1</text>')
    else:
        g.append(f'<text x="{f(w - 24)}" y="{f(sup + 30 + fs * .36)}" font-size="{fs}" letter-spacing="1.5" opacity=".9" text-anchor="end" {TXT}>ATO 1</text>')
    # o fundo: só a régua com 1 traço (a linha do relevo vem logo abaixo)
    g.append(f'<path d="M16,{f(l3000)} H{f(w - 16)}" stroke-width="1" stroke-dasharray="10 6" opacity=".35"/>')
    # módulos da estação presos no cabo, um em cada faixa
    for y, r in ():  # (os módulos no cabo cobriam as etiquetas: saíram)
        g.append(f'<rect x="{f(bx - r * 1.8)}" y="{f(y - r * .6)}" width="{f(r * 3.6)}" height="{f(r * 1.2)}" rx="{f(r * .6)}" stroke-width="1.6" fill="currentColor" fill-opacity=".08"/>'
                 + "".join(f'<circle cx="{f(bx - r * 1.2 + i * r * .6)}" cy="{f(y)}" r="{f(r * .16)}" stroke-width="1.2"/>' for i in range(5)))
    # vida em cada faixa (gravuras pequenas, só contorno)
    def peixe(x, y, s=1, vira=False):
        sx = -s if vira else s
        return f'<path transform="translate({f(x)},{f(y)}) scale({f(sx)},{f(s)})" d="M0,0 q12,-7 26,0 l9,-7 v14 l-9,-7 q-14,7 -26,0 Z M6,-1 h.1" stroke-width="1.2"/>'
    teto = (.10 if layout == "desktop" else .045 * K_CEL) * h   # acima das etiquetas da primeira fila
    if layout == "desktop":
        # o cardume fica nos vãos entre as paradas da 1ª fila: o marcador "você está aqui" (acima do anel) nunca cai em cima
        vagas = [.30, .335, .375, .60, .64, .68, .905, .945]
        for k, fx in enumerate(vagas):
            g.append(peixe(fx * w, sup + 20 + (k % 3) * 8, .6 + (k % 2) * .25, k % 2 == 0))
    else:
        for _ in range(7):
            g.append(peixe(rnd.uniform(.32, .72) * w, rnd.uniform(sup + 22, max(sup + 30, teto)), rnd.uniform(.6, 1), rnd.random() < .5))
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
    for vx in ((.29, .762) if layout == "desktop" else (.82, .94)):   # fontes nos vãos entre os nomes da última fila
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
    W, H = (1440, 1100) if layout == "desktop" else (780, H_CEL)
    mx, my, base_h = (30, 20, 34) if layout == "desktop" else (16, 16, 30)
    w, h = W - 2 * mx, H - my - base_h - 12
    g, _, _ = gravura(layout, w, h)
    pts = paradas(layout, w, h)
    caminho = pts
    if layout == "desktop":  # as viradas entre as filas passam por fora, longe das etiquetas
        caminho = pts[:3] + [(.985 * w, (pts[2][1] + pts[3][1]) / 2)] + pts[3:6] + [(.004 * w, (pts[5][1] + pts[6][1]) / 2)] + pts[6:9] + [(.985 * w, (pts[8][1] + pts[9][1]) / 2)] + pts[9:]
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
        # um ruído leve (±1,5 nível) desfaz as faixas do degradê da placa, que viravam bordas duras no celular
        import numpy as np
        im = np.asarray(Image.open(f"/tmp/{nome}.png").convert("RGB")).astype(np.int16)
        im += np.random.default_rng(3).integers(-2, 3, im.shape[:2], dtype=np.int16)[..., None]
        Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(IMG / f"{nome}.webp", "WEBP", quality=90, method=6)
        out[lay] = pos
    (IMG / "mapa-jogo-paradas.json").write_text(json.dumps(out), encoding="utf-8")
    print("ok")
