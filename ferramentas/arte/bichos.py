"""Orca.ml · os bichos gravados no acrílico: a orca (Orcinus orca), a foca-comum filhote (Phoca vitulina) e a jubarte
(Megaptera novaeangliae). Cada função devolve (defs, gravura, largura, altura) em coordenadas locais, pronta para
acrilico.placa(). estado: 'normal', 'feliz' (olho em arco, cauda erguida, gravura mais acesa) ou 'pensa' (olhar para
cima, pálpebra baixa).

Na gravura, o que é BRANCO no bicho é a área mais gravada (mais acesa); o preto fica com hachura fina que segue o
volume do corpo, mais densa no dorso, que pega a luz de cima, e rala na barriga em sombra.
"""
import math, random
from acrilico import suave, amostrar, polilinha, pontilhar, pontos, interp, f


def _hachura_corpo(top, bot, x0, x1, vs, rnd, peso_op, larg=.9, passo=3):
    """Linhas que seguem o corpo de ponta a ponta (entre o perfil de cima e o de baixo), como hachura de gravura."""
    out = []
    xs = [x0 + i * passo for i in range(int((x1 - x0) / passo) + 1)]
    for v in vs:
        pts = [(x, interp(top, x) + v * (interp(bot, x) - interp(top, x))) for x in xs]
        tr = rnd.choice(["34 2.5 12 2", "22 3 40 2.5", "50 2 9 3", "16 2 26 2"])
        out.append(f'<path d="{polilinha(pts)}" stroke-width="{f(larg)}" stroke-dasharray="{tr}" opacity="{f(peso_op(v))}"/>')
    return "".join(out)


# ============================== ORCA ==============================
def orca(estado="normal", pid="orca", semente=11):
    """Orca de perfil, cabeça para a esquerda. Caixa 700 × 400."""
    rnd = random.Random(semente)
    ox, oy = 46, 236                    # onde fica o eixo do corpo (x da ponta do focinho, y da linha média)
    feliz, pensa = estado == "feliz", estado == "pensa"
    ergue = -14 if feliz else (4 if pensa else 0)  # a cauda sobe na alegria
    def T(pts):
        return [(ox + x, oy + y + (ergue * max(0, (x - 300) / 220) ** 2 if x > 300 else 0)) for x, y in pts]
    top_c = T([(0, 5), (4, -12), (16, -28), (40, -44), (76, -58), (126, -69), (186, -76), (246, -75), (306, -66),
               (366, -50), (416, -34), (458, -21), (492, -13), (520, -10)])
    bot_c = T([(0, 5), (4, 17), (16, 29), (42, 43), (88, 57), (148, 69), (208, 74), (270, 70), (330, 58), (382, 42),
               (426, 28), (462, 18), (494, 11), (520, 8)])
    top, bot = amostrar(top_c, 12), amostrar(bot_c, 12)
    corpo = top + bot[::-1]
    d_corpo = suave(top_c) + " " + suave(bot_c[::-1]).replace("M", "L", 1) + " Z"
    # nadadeira dorsal: alta e triangular (macho adulto), borda de trás levemente côncava
    dor_c = T([(196, -75), (214, -120), (236, -170), (250, -206), (262, -170), (276, -120), (300, -68)])
    dorsal = amostrar(dor_c, 8)
    # peitoral em forma de remo: larga e arredondada na ponta
    pei_c = T([(146, 36), (144, 66), (156, 100), (178, 126), (204, 134), (222, 124), (216, 98), (198, 66), (184, 44)])
    peit = amostrar(pei_c + [pei_c[0]], 8)
    # nadadeira caudal vista de leve por cima: lobo perto (embaixo) e lobo longe (em cima), com o entalhe no meio
    cau_c = T([(512, -9), (548, -11), (590, -12), (622, -9), (640, -3), (628, 4), (596, 10), (556, 11), (514, 8)])
    cauda = amostrar(cau_c + [cau_c[0]], 8)

    # manchas brancas: a do olho fica ATRÁS e ACIMA do olho; a do ventre vem do queixo e sobe pelo flanco
    olho = T([(80, -3)])[0]
    mancha_olho = amostrar(T([(96, -18), (112, -30), (140, -36), (166, -32), (170, -24), (150, -17), (122, -12), (100, -11)]) + T([(96, -18)]), 8)
    ventre = amostrar(T([(3, 8), (34, 10), (70, 11), (104, 22), (150, 40), (182, 50), (232, 56), (288, 56), (318, 46),
                         (338, 16), (360, -8), (384, -18), (408, -12), (422, 2), (426, 18), (416, 30), (382, 42),
                         (330, 58), (270, 70), (208, 74), (148, 69), (88, 57), (42, 43), (16, 29), (4, 17)]) + T([(3, 8)]), 6)
    sela = amostrar(T([(282, -68), (300, -56), (326, -50), (352, -52), (372, -48), (350, -60), (318, -66)]) + T([(282, -68)]), 8)

    d = []
    d.append(f'<clipPath id="{pid}-corpo"><path d="{d_corpo}"/></clipPath>')
    d.append(f'<mask id="{pid}-preto" maskUnits="userSpaceOnUse" x="0" y="0" width="700" height="400"><rect width="700" height="400" fill="#000"/>'
             f'<path d="{d_corpo}" fill="#fff"/><path d="{polilinha(ventre)} Z" fill="#000"/><path d="{polilinha(mancha_olho)} Z" fill="#000"/>'
             f'<path d="{polilinha(sela)} Z" fill="#000"/></mask>')
    g = []
    # ---- preto: hachura seguindo o corpo; o dorso pega a luz ----
    vs = [i / 34 for i in range(1, 34)]
    op = lambda v: .95 if v < .1 else .72 if v < .2 else .5 if v < .38 else .32 if v < .6 else .22
    g.append(f'<g mask="url(#{pid}-preto)">{_hachura_corpo(top, bot, ox, ox + 522, vs, rnd, op, .85)}'
             # marcas curtas que dão a curva da cabeça (o melão)
             + "".join(f'<path d="M{f(ox + 10 + i * 7)},{f(oy - 30 + i * 1.2)} q-6,16 1,34" stroke-width=".7" opacity="{f(.5 - i * .05)}"/>' for i in range(7))
             + '</g>')
    # ---- branco: áreas foscas (gravadas por inteiro) com pontilhado que adensa na borda ----
    for poly, n, dens in ((ventre, 1300, .55), (mancha_olho, 260, .62)):
        g.append(f'<path d="{polilinha(poly)} Z" fill="currentColor" stroke="none" opacity="{dens}"/>')
        g.append(f'<g clip-path="url(#{pid}-corpo)">{pontilhar(rnd, poly, n, borda=10, base=.3)}</g>')
        g.append(f'<path d="{polilinha(poly)} Z" stroke-width="1.1" opacity=".9"/>')
    # sela: cinza = pontilhado médio, sem área fosca
    g.append(pontilhar(rnd, sela, 220, borda=6, base=.45, op=(.35, .8)))
    # ---- nadadeiras: hachura na direção da nadadeira ----
    def nadadeira(poly, ang, passo, opac, cid):
        xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
        cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
        r = max(max(xs) - min(xs), max(ys) - min(ys))
        linhas = "".join(f'<path d="M{f(cx - r)},{f(cy + k)} H{f(cx + r)}" stroke-width=".8" opacity="{f(opac(k / r))}" '
                         f'transform="rotate({ang} {f(cx)} {f(cy)})"/>' for k in [i * passo - r for i in range(int(2 * r / passo) + 1)])
        return (f'<clipPath id="{cid}"><path d="{polilinha(poly)} Z"/></clipPath>'
                f'<g clip-path="url(#{cid})">{linhas}</g><path d="{polilinha(poly)} Z" stroke-width="1.2" opacity=".9"/>')
    g.append(nadadeira(dorsal + [dorsal[0]], -72, 3.4, lambda t: .75 if t < -.15 else .4, f"{pid}-dor"))
    g.append(nadadeira(peit, 62, 3.6, lambda t: .55 if t < 0 else .3, f"{pid}-pei"))
    g.append(nadadeira(cauda, 4, 3.2, lambda t: .6 if t < 0 else .35, f"{pid}-cau"))
    # o lobo do outro lado aparece só como uma borda, um pouco acima: a cauda é horizontal, não de peixe
    lobo = T([(552, -11), (590, -17), (620, -18), (634, -12)])
    g.append(f'<path d="{suave(lobo)}" stroke-width="1.1" opacity=".75"/>')
    # contorno: risco fino, partido como o laser deixa
    g.append(f'<path d="{d_corpo}" stroke-width="1.5" opacity=".95" stroke-dasharray="120 2 60 1.5"/>')
    # boca: a linha sobe um pouco e termina embaixo do olho
    bx, by = ox, oy
    g.append(f'<path d="M{f(bx + 3)},{f(by + 8)} C{f(bx + 26)},{f(by + 12)} {f(bx + 52)},{f(by + 10)} {f(bx + 72)},{f(by + (4 if feliz else 7))}" stroke-width="1.4"/>')
    # olho no preto, à frente e abaixo da mancha
    ex, ey = olho
    if feliz:
        g.append(f'<path d="M{f(ex - 6)},{f(ey + 1)} Q{f(ex)},{f(ey - 6)} {f(ex + 6)},{f(ey + 1)}" stroke-width="1.8"/>')
    else:
        g.append(f'<ellipse cx="{f(ex)}" cy="{f(ey)}" rx="5.6" ry="4" stroke-width="1.3"/>')
        py = ey - 1.6 if pensa else ey
        g.append(f'<circle cx="{f(ex - .6)}" cy="{f(py)}" r="2.2" fill="currentColor" stroke="none"/>')
        if pensa:
            g.append(f'<path d="M{f(ex - 6.5)},{f(ey - 1.8)} Q{f(ex)},{f(ey - 4.2)} {f(ex + 6.5)},{f(ey - 1.8)}" stroke-width="1.6"/>')
    # respiradouro (blowhole) no alto da cabeça
    g.append(f'<path d="M{f(ox + 128)},{f(oy - 70)} q5,-3 10,0" stroke-width="1.1"/>')
    # a reação também está no corpo inteiro: sobe o focinho na alegria, baixa quando pensa
    giro = -6 if feliz else (4 if pensa else 0)
    corpo_g = f'<g transform="rotate({giro} 330 236)">{"".join(g)}</g>'
    if feliz:  # bolhas gravadas saindo do respiradouro
        bx2, by2 = ox + 121, oy - 62
        corpo_g += "".join(f'<circle cx="{f(bx2 + k * 9)}" cy="{f(by2 - k * 26)}" r="{f(3 + k * 1.6)}" stroke-width="1.1" opacity="{f(.9 - k * .15)}"/>' for k in range(4))
    return "".join(d), corpo_g, 700, 400


# ============================== FOCA-COMUM (filhote) ==============================
def foca(estado="normal", pid="foca", semente=21):
    """Foca-comum filhote deitada de lado na postura de "banana", cabeça erguida à esquerda. Caixa 380 × 260."""
    rnd = random.Random(semente)
    feliz, pensa = estado == "feliz", estado == "pensa"
    lev = -10 if feliz else 0
    # corpo roliço; cabeça redonda erguida, pescoço curto; nadadeiras traseiras juntas para trás
    # cabeça redonda erguida, pescoço que afina, dorso em curva de "banana" e barriga reta no chão
    corpo_c = [(46, 88 + lev), (54, 62 + lev), (78, 46 + lev), (106, 48 + lev), (126, 64 + lev), (134, 90 + lev * .6), (150, 110),
               (184, 120), (228, 122), (268, 128), (298, 140), (318, 156), (316, 174), (294, 188), (250, 200), (198, 206),
               (150, 202), (112, 186), (90, 160), (72, 132), (52, 112)]
    corpo = amostrar(corpo_c + [corpo_c[0]], 8)
    d_corpo = suave(corpo_c, fechar=True)
    d = [f'<clipPath id="{pid}-c"><path d="{d_corpo}"/></clipPath>']
    g = []
    # pelagem cinza clara: pontilhado médio, mais denso no dorso (luz) e na borda
    g.append(f'<g clip-path="url(#{pid}-c)">' + pontilhar(rnd, corpo, 1500, borda=12, base=.32, op=(.4, .9),
             peso=lambda x, y: 1.15 - (y - 50) / 300) + '</g>')
    # manchas da foca-comum: pintas escuras irregulares (não gravadas) com um anel aceso em volta
    pintas = []
    for _ in range(34):
        for _t in range(60):
            px, py = rnd.uniform(100, 310), rnd.uniform(128, 198)
            if all(math.hypot(px - a, py - b) > 13 for a, b in pintas):
                break
        pintas.append((px, py))
    for px, py in pintas + [(100, 100 + lev), (112, 124), (92, 140), (130, 150)]:
        rx, ry = rnd.uniform(1.8, 4.2), rnd.uniform(1.4, 3)
        rot = f'transform="rotate({f(rnd.uniform(-40, 40))} {f(px)} {f(py)})"'
        g.append(f'<g clip-path="url(#{pid}-c)"><ellipse cx="{f(px)}" cy="{f(py)}" rx="{f(rx + 1.6)}" ry="{f(ry + 1.4)}" fill="#06182a" stroke="none" opacity=".7" {rot}/>'
                 f'<ellipse cx="{f(px)}" cy="{f(py)}" rx="{f(rx + 2.4)}" ry="{f(ry + 2.2)}" stroke-width=".6" opacity=".55" {rot}/></g>')
    # barriga mais clara embaixo
    g.append(f'<path d="M120,192 C170,204 240,204 296,190" stroke-width=".8" opacity=".6" stroke-dasharray="3 2"/>')
    # dobra do pescoço quando a cabeça sobe
    g.append(f'<path d="M122,{100 + lev} q10,14 6,30" stroke-width=".9" opacity=".7"/>')
    # contorno fino
    g.append(f'<path d="{d_corpo}" stroke-width="1.5" opacity=".95" stroke-dasharray="90 2 40 1.5"/>')
    # nadadeira dianteira curta, com unhas, apoiada no chão
    g.append(f'<path d="M118,172 C122,190 132,202 150,208 C142,196 138,186 138,170" stroke-width="1.3" fill="#06182a" fill-opacity=".55"/>')
    g.append("".join(f'<path d="M{141 + i * 3},{203 - i} l2,4" stroke-width=".9"/>' for i in range(4)))
    # nadadeiras traseiras: duas, juntas, apontando para trás, com dedos marcados
    g.append(f'<path d="M310,152 C324,138 338,132 350,132 C346,146 336,156 322,164 Z" stroke-width="1.2" fill="#06182a" fill-opacity=".4"/>'
             f'<path d="M314,170 C330,164 346,166 356,172 C342,180 328,180 314,178 Z" stroke-width="1.2" fill="#06182a" fill-opacity=".4"/>'
             + "".join(f'<path d="M{322 + i * 4},{152 - i * 4} l10,-6" stroke-width=".6" opacity=".7"/>' for i in range(4)))
    # rosto: focinho curto, narinas em V, olhos grandes escuros, sem orelha (só um furinho)
    hx, hy = 64, 70 + lev
    g.append(f'<path d="M{hx - 12},{hy + 12} q-5,7 1,12" stroke-width="1.2"/>')                          # focinho
    g.append(f'<path d="M{hx - 12},{hy + 12} l4,3 M{hx - 7},{hy + 10} l-1,5" stroke-width="1.3"/>')      # narinas em V
    g.append(f'<path d="M{hx - 8},{hy + 25} q6,{3 if feliz else 1} 12,0" stroke-width="1.1"/>')          # boca
    for k in range(6):                                                                                    # bigodes
        g.append(f'<path d="M{hx - 8},{hy + 18 + k * 1.5} q-10,{-3 + k * 1.6} -20,{-4 + k * 2.6}" stroke-width=".6" opacity=".8"/>')
    ex, ey = hx + 18, hy - 2
    if feliz:
        g.append(f'<path d="M{ex - 7},{ey + 2} Q{ex},{ey - 6} {ex + 7},{ey + 2}" stroke-width="2"/>')
    else:
        g.append(f'<ellipse cx="{ex}" cy="{ey}" rx="7.5" ry="8.5" fill="#06182a" stroke-width="1.6"/>')
        g.append(f'<circle cx="{ex - 2}" cy="{ey - (5 if pensa else 3)}" r="2.2" fill="currentColor" stroke="none"/>')
        if pensa:
            g.append(f'<path d="M{ex - 8},{ey - 3} Q{ex},{ey - 8} {ex + 8},{ey - 3}" stroke-width="1.6"/>')
    g.append(f'<circle cx="{hx + 32}" cy="{hy + 4}" r="1.6" fill="currentColor" stroke="none"/>')           # ouvido, sem orelha
    return "".join(d), "".join(g), 380, 230


# ============================== JUBARTE ==============================
def jubarte(estado="normal", pid="jub", semente=31):
    """Jubarte de perfil, cabeça à esquerda, com as peitorais muito longas. Caixa 760 × 330."""
    rnd = random.Random(semente)
    feliz, pensa = estado == "feliz", estado == "pensa"
    ox, oy = 30, 150
    top_c = [(0, 4), (18, -8), (60, -22), (120, -36), (190, -50), (260, -58), (330, -60), (400, -56), (450, -48),
             (500, -34), (548, -20), (590, -11), (620, -8)]
    bot_c = [(0, 4), (12, 18), (46, 40), (104, 62), (176, 74), (250, 74), (320, 64), (390, 46), (450, 30), (510, 16),
             (560, 9), (600, 6), (620, 6)]
    T = lambda pts: [(ox + x, oy + y) for x, y in pts]
    top, bot = amostrar(T(top_c), 12), amostrar(T(bot_c), 12)
    d_corpo = suave(T(top_c)) + " " + suave(T(bot_c)[::-1]).replace("M", "L", 1) + " Z"
    d = [f'<clipPath id="{pid}-c"><path d="{d_corpo}"/></clipPath>']
    g = []
    op = lambda v: .9 if v < .1 else .6 if v < .25 else .4 if v < .5 else .25
    g.append(f'<g clip-path="url(#{pid}-c)">{_hachura_corpo(top, bot, ox, ox + 622, [i / 26 for i in range(1, 26)], rnd, op, .8)}</g>')
    # pregas ventrais: muitas linhas do queixo até o meio da barriga
    for k in range(9):
        y0 = 10 + k * 4.2
        g.append(f'<path d="M{ox + 16 + k * 3},{oy + y0} C{ox + 110},{oy + y0 + 22 + k * 2} {ox + 220},{oy + y0 + 30 + k * 1} {ox + 300 - k * 6},{oy + 44 + k * 1.6}" '
                 f'stroke-width=".9" opacity=".85" clip-path="url(#{pid}-c)"/>')
    # tubérculos na cabeça (os "calombos" da jubarte), em fileiras na mandíbula e no alto
    for k in range(11):
        tx, ty = ox + 12 + k * 10.5, oy - 7 - k * 2.6 + (k % 2) * 3
        g.append(f'<circle cx="{f(tx)}" cy="{f(ty)}" r="2.1" stroke-width="1"/>')
    for k in range(6):
        g.append(f'<circle cx="{f(ox + 18 + k * 12)}" cy="{f(oy + 12 + k * 2.4)}" r="1.8" stroke-width=".9"/>')
    # dorsal pequena sobre a corcova
    dor = T([(424, -51), (442, -62), (458, -74), (468, -70), (478, -46)])
    g.append(f'<path d="{suave(dor)}" stroke-width="1.3" fill="currentColor" fill-opacity=".18"/>')
    # peitoral: MUITO longa (um terço do corpo), branca, com a borda de ataque recortada (tubérculos)
    pei_c = T([(150, 56), (176, 86), (220, 126), (272, 160), (318, 182), (346, 186), (332, 170), (298, 144), (254, 110), (214, 78), (192, 60)])
    pei = amostrar(pei_c + [pei_c[0]], 8)
    g.append(f'<path d="{polilinha(pei)} Z" fill="currentColor" stroke="none" opacity=".55"/>')
    g.append(pontilhar(rnd, pei, 420, borda=8, base=.35))
    g.append(f'<path d="{polilinha(pei)} Z" stroke-width="1.2"/>')
    for k in range(10):  # tubérculos na borda de ataque: pequenos calombos para fora
        t = .06 + k * .09
        px = ox + 150 + t * 196; py = oy + 56 + t * 130
        g.append(f'<path d="M{f(px - 5)},{f(py + 4)} q-4,-6 3,-8" stroke-width="1.1"/>')
    # cauda vista de leve por cima, borda de fuga serrilhada
    cau = T([(612, -8), (650, -10), (696, -11), (730, -7), (748, -1), (734, 6), (700, 11), (656, 11), (614, 6)])
    cau_d = amostrar(cau + [cau[0]], 6)
    g.append(f'<path d="{polilinha(cau_d)} Z" stroke-width="1.2" fill="currentColor" fill-opacity=".22"/>')
    g.append(f'<path d="{suave(T([(650, -10), (692, -17), (726, -17), (744, -10)]))}" stroke-width="1" opacity=".7"/>')
    g.append("".join(f'<path d="M{f(ox + 704 + k * 5)},{f(oy + 11 - k * 1.6)} l1.5,2.5" stroke-width=".8"/>' for k in range(8)))  # borda serrilhada
    g.append(f'<path d="{d_corpo}" stroke-width="1.4" opacity=".95" stroke-dasharray="140 2 70 1.5"/>')
    # boca longa e olho pequeno logo acima do fim da boca
    g.append(f'<path d="M{ox + 2},{oy + 4} C{ox + 60},{oy + 8} {ox + 120},{oy + 12} {ox + 150},{oy + (6 if feliz else 10)}" stroke-width="1.4"/>')
    ex, ey = ox + 160, oy + 0
    if feliz:
        g.append(f'<path d="M{ex - 6},{ey + 1} Q{ex},{ey - 5} {ex + 6},{ey + 1}" stroke-width="1.8"/>')
    else:
        g.append(f'<ellipse cx="{ex}" cy="{ey}" rx="5" ry="3.6" stroke-width="1.2"/><circle cx="{ex}" cy="{ey - (1.4 if pensa else 0)}" r="2" fill="currentColor" stroke="none"/>')
        g.append(f'<path d="M{ex - 7},{ey - 4} Q{ex},{ey - 8} {ex + 7},{ey - 4}" stroke-width="1.1" opacity=".8"/>')  # sobrancelha séria
    return "".join(d), "".join(g), 800, 360
