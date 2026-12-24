"""Orca.ml · os bichos gravados no acrílico: a orca (Orcinus orca), a foca-comum filhote (Phoca vitulina) e a jubarte
(Megaptera novaeangliae). Cada função devolve (defs, gravura, largura, altura) em coordenadas locais, pronta para
acrilico.placa().

estado: 'normal' (neutro), 'feliz' (corpo arqueado para cima, cauda erguida, olho em arco, bolhas ou borrifo) ou 'pensa'
(cabeça baixa, olhar para cima). A placa de quem pensa ganha ainda o contorno âmbar e um "?" gravado (ver pecas.py),
para os três estados se distinguirem mesmo a 120 px.

A técnica é a mesma nos três: gravação a laser. O que é BRANCO no bicho é a área mais gravada (fosca, mais acesa); o
escuro fica com hachura fina que segue o volume do corpo, mais densa no dorso, que pega a luz de cima, e rala na
barriga. Manchas são hachura mais densa (nunca preto sólido). Contorno partido, como o laser deixa.

Cada bicho tem um detalhe só dele: a Orca tem um entalhe na dorsal (como as orcas reais, que se reconhecem por ele);
a Comandante Ilha tem cracas no queixo e cicatrizes no dorso; a Dani tem o olhar grande e curioso de filhote.
"""
import math, random
from acrilico import suave, amostrar, polilinha, pontilhar, interp, f

ESCURO = "#06182a"


def _hachura_corpo(top, bot, x0, x1, vs, rnd, peso_op, larg=.9, passo=3):
    """Linhas que seguem o corpo de ponta a ponta (entre o perfil de cima e o de baixo), como hachura de gravura."""
    out = []
    xs = [x0 + i * passo for i in range(int((x1 - x0) / passo) + 1)]
    for v in vs:
        pts = [(x, interp(top, x) + v * (interp(bot, x) - interp(top, x))) for x in xs]
        tr = rnd.choice(["34 2.5 12 2", "22 3 40 2.5", "50 2 9 3", "16 2 26 2"])
        out.append(f'<path d="{polilinha(pts)}" stroke-width="{f(larg)}" stroke-dasharray="{tr}" opacity="{f(peso_op(v))}"/>')
    return "".join(out)


def _hachura_reta(poly, ang, passo, opac, cid, larg=.8):
    """Hachura de linhas retas num ângulo, recortada pelo polígono (nadadeiras, lobos da cauda)."""
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    r = max(max(xs) - min(xs), max(ys) - min(ys))
    linhas = "".join(f'<path d="M{f(cx - r)},{f(cy + k)} H{f(cx + r)}" stroke-width="{larg}" opacity="{f(opac(k / r))}" '
                     f'transform="rotate({ang} {f(cx)} {f(cy)})"/>' for k in [i * passo - r for i in range(int(2 * r / passo) + 1)])
    return f'<clipPath id="{cid}"><path d="{polilinha(poly)} Z"/></clipPath><g clip-path="url(#{cid})">{linhas}</g>'


def _caminho_fechado(top_pts, bot_pts, meio):
    """Contorno único: perfil de cima até a ponta do lobo de cima, o entalhe da cauda (meio = lista de pontos) e o perfil
    de baixo de volta ao focinho. Sem costura entre o corpo e a cauda."""
    d = suave(top_pts)
    d += "".join(f" L{f(x)},{f(y)}" for x, y in meio)
    d += " " + suave(bot_pts[::-1]).replace("M", "L", 1)
    return d + " Z"


def _olho(g, ex, ey, rx, ry, estado, brilho_r=2.4):
    """Olho escuro (área não gravada) com aro gravado e o ponto de luz. feliz = arco fechado; pensa = pupila e brilho
    para cima, com a pálpebra baixando por cima."""
    if estado == "feliz":
        g.append(f'<path d="M{f(ex - rx - 1)},{f(ey + 1)} Q{f(ex)},{f(ey - ry - 3)} {f(ex + rx + 1)},{f(ey + 1)}" stroke-width="2.2" stroke-linecap="round"/>')
        return
    g.append(f'<ellipse cx="{f(ex)}" cy="{f(ey)}" rx="{f(rx)}" ry="{f(ry)}" fill="{ESCURO}" stroke-width="1.6"/>')
    sobe = ry * .45 if estado == "pensa" else 0
    g.append(f'<circle cx="{f(ex - rx * .3)}" cy="{f(ey - ry * .3 - sobe)}" r="{f(brilho_r)}" fill="currentColor" stroke="none"/>')
    g.append(f'<circle cx="{f(ex + rx * .35)}" cy="{f(ey + ry * .3 - sobe * .6)}" r="{f(brilho_r * .45)}" fill="currentColor" stroke="none" opacity=".7"/>')
    if estado == "pensa":  # pálpebra de cima baixa, como quem desconfia e olha para o alto
        g.append(f'<path d="M{f(ex - rx - 1.5)},{f(ey - ry * .1)} Q{f(ex)},{f(ey - ry - 2)} {f(ex + rx + 1.5)},{f(ey - ry * .1)}" stroke-width="2"/>')


# ============================== ORCA ==============================
def orca(estado="normal", pid="orca", semente=11):
    """Orca de perfil, cabeça para a esquerda. Caixa 700 × 400."""
    rnd = random.Random(semente)
    ox, oy = 40, 236
    feliz, pensa = estado == "feliz", estado == "pensa"
    ergue = -16 if feliz else (5 if pensa else 0)   # a cauda sobe na alegria e cai quando pensa

    def T(pts):
        return [(ox + x, oy + y + (ergue * max(0, (x - 300) / 240) ** 2 if x > 300 else 0)) for x, y in pts]
    # corpo + pedúnculo que afina sem costura até os lobos da cauda (vista de leve por cima: o lobo de baixo, mais perto,
    # é maior; o entalhe do meio separa os dois)
    top_c = T([(0, 5), (4, -12), (16, -28), (40, -44), (76, -58), (126, -69), (186, -76), (246, -75), (306, -66),
               (366, -50), (416, -34), (458, -21), (494, -13), (528, -9), (560, -9), (592, -12), (622, -16), (648, -19)])
    bot_c = T([(0, 5), (4, 17), (16, 29), (42, 43), (88, 57), (148, 69), (208, 74), (270, 70), (330, 58), (382, 42),
               (426, 28), (462, 18), (496, 11), (528, 8), (560, 8), (592, 11), (622, 14), (650, 18)])
    entalhe = T([(642, -12), (633, -5), (629, 0), (633, 5), (644, 11)])
    d_corpo = _caminho_fechado(top_c, bot_c, entalhe)
    top, bot = amostrar(top_c[:14], 12), amostrar(bot_c[:14], 12)

    # nadadeira dorsal: alta e triangular, borda de trás levemente côncava, com o ENTALHE que identifica esta orca
    frente = amostrar(T([(196, -75), (210, -112), (228, -158), (242, -192), (252, -208)]), 8)
    tras_cima = amostrar(T([(252, -208), (258, -188), (264, -166), (268, -154)]), 6)
    tras_baixo = amostrar(T([(268, -140), (276, -114), (288, -88), (302, -68)]), 6)
    dorsal = frente + tras_cima + T([(262, -149), (268, -140)]) + tras_baixo
    # peitoral em forma de remo: larga e arredondada na ponta
    pei_c = T([(146, 36), (144, 66), (156, 100), (178, 126), (204, 134), (222, 124), (216, 98), (198, 66), (184, 44)])
    peit = amostrar(pei_c + [pei_c[0]], 8)
    # região da cauda (para a hachura própria dela)
    cauda = amostrar(T([(528, -9), (560, -9), (592, -12), (622, -16), (648, -19)]), 6) + entalhe + \
        amostrar(T([(650, 18), (622, 14), (592, 11), (560, 8), (528, 8)]), 6)

    # manchas: a do olho ATRÁS e ACIMA do olho; o branco do ventre vem do queixo e sobe pelo flanco atrás da dorsal;
    # a SELA, cinza, logo atrás da base da dorsal
    olho = T([(82, -4)])[0]
    mancha_olho = amostrar(T([(98, -18), (114, -30), (142, -37), (168, -33), (172, -24), (152, -17), (124, -12), (102, -11)]) + T([(98, -18)]), 8)
    ventre = amostrar(T([(3, 8), (34, 10), (70, 11), (104, 22), (150, 40), (182, 50), (232, 56), (288, 56), (318, 46),
                         (338, 16), (360, -8), (384, -18), (408, -12), (422, 2), (426, 18), (416, 30), (382, 42),
                         (330, 58), (270, 70), (208, 74), (148, 69), (88, 57), (42, 43), (16, 29), (4, 17)]) + T([(3, 8)]), 6)
    sela = amostrar(T([(292, -68), (322, -64), (354, -57), (388, -46), (406, -34), (384, -30), (352, -36), (318, -44), (298, -54)]) + T([(292, -68)]), 8)

    d = [f'<clipPath id="{pid}-corpo"><path d="{d_corpo}"/></clipPath>',
         f'<mask id="{pid}-preto" maskUnits="userSpaceOnUse" x="0" y="0" width="700" height="400"><rect width="700" height="400" fill="#000"/>'
         f'<path d="{d_corpo}" fill="#fff"/><path d="{polilinha(ventre)} Z" fill="#000"/><path d="{polilinha(mancha_olho)} Z" fill="#000"/>'
         f'<path d="{polilinha(sela)} Z" fill="#000"/></mask>']
    g = []
    # ---- preto: hachura seguindo o corpo; o dorso pega a luz ----
    vs = [i / 34 for i in range(1, 34)]
    op = lambda v: .95 if v < .1 else .72 if v < .2 else .5 if v < .38 else .32 if v < .6 else .22
    g.append(f'<g mask="url(#{pid}-preto)">{_hachura_corpo(top, bot, ox, ox + 530, vs, rnd, op, .85)}'
             + _hachura_reta(cauda, 4, 3.2, lambda t: .7 if t < 0 else .4, f"{pid}-cau")
             + "".join(f'<path d="M{f(ox + 10 + i * 7)},{f(oy - 30 + i * 1.2)} q-6,16 1,34" stroke-width=".7" opacity="{f(.5 - i * .05)}"/>' for i in range(7))
             + '</g>')
    # ---- branco: áreas foscas (gravadas por inteiro) com pontilhado que adensa na borda ----
    for poly, n, dens in ((ventre, 1300, .55), (mancha_olho, 260, .62)):
        g.append(f'<path d="{polilinha(poly)} Z" fill="currentColor" stroke="none" opacity="{dens}"/>')
        g.append(f'<g clip-path="url(#{pid}-corpo)">{pontilhar(rnd, poly, n, borda=10, base=.3)}</g>')
        g.append(f'<path d="{polilinha(poly)} Z" stroke-width="1.1" opacity=".9"/>')
    # sela: cinza = meio-tom (área fosca fraca + pontilhado médio + borda suave), bem visível atrás da dorsal
    g.append(f'<path d="{polilinha(sela)} Z" fill="currentColor" stroke="none" opacity=".34"/>')
    g.append(pontilhar(rnd, sela, 900, borda=6, base=.55, op=(.45, .9)))
    g.append(f'<path d="{polilinha(sela)} Z" stroke-width="1" opacity=".8" stroke-dasharray="4 2"/>')
    # ---- nadadeiras ----
    g.append(_hachura_reta(dorsal + [dorsal[0]], -72, 3.4, lambda t: .75 if t < -.15 else .42, f"{pid}-dor"))
    g.append(f'<path d="{polilinha(dorsal)} Z" stroke-width="1.3" opacity=".95"/>')
    g.append(_hachura_reta(peit, 62, 3.6, lambda t: .55 if t < 0 else .3, f"{pid}-pei"))
    g.append(f'<path d="{polilinha(peit)} Z" stroke-width="1.2" opacity=".9"/>')
    # contorno único (corpo, pedúnculo e cauda), risco fino partido como o laser deixa
    g.append(f'<path d="{d_corpo}" stroke-width="1.5" opacity=".95" stroke-dasharray="120 2 60 1.5"/>')
    # a borda do lobo do outro lado aparece de leve acima do entalhe
    g.append(f'<path d="{suave(T([(560, -6), (600, -4), (626, -2), (636, -1)]))}" stroke-width=".9" opacity=".6" stroke-dasharray="6 3"/>')  # a borda de ataque do lobo de lá, vista de lado
    # boca: sobe um pouco e termina embaixo do olho; no feliz curva mais
    bx, by = ox, oy
    g.append(f'<path d="M{f(bx + 3)},{f(by + 8)} C{f(bx + 26)},{f(by + 12)} {f(bx + 52)},{f(by + (8 if feliz else 10))} {f(bx + 72)},{f(by + (2 if feliz else 7))}" stroke-width="1.5"/>')
    _olho(g, olho[0], olho[1], 6, 4.4, estado, 2)
    g.append(f'<path d="M{f(ox + 128)},{f(oy - 70)} q5,-3 10,0" stroke-width="1.1"/>')   # respiradouro
    giro = -7 if feliz else (5 if pensa else 0)
    corpo_g = f'<g transform="rotate({giro} 330 236)">{"".join(g)}</g>'
    if feliz:  # bolhas saindo do respiradouro, subindo
        bx2, by2 = ox + 124, oy - 78
        corpo_g += "".join(f'<circle cx="{f(bx2 + k * 11)}" cy="{f(by2 - k * 28)}" r="{f(3.5 + k * 2)}" stroke-width="1.3" opacity="{f(.95 - k * .14)}"/>'
                           f'<path d="M{f(bx2 + k * 11 - 1.5 - k * .5)},{f(by2 - k * 28 - 1.5 - k * .6)} a{f(1.8 + k * .8)},{f(1.8 + k * .8)} 0 0 1 {f(2 + k)},-{f(1 + k * .4)}" stroke-width="1" opacity=".8"/>'
                           for k in range(4))
    return "".join(d), corpo_g, 700, 400


# ============================== FOCA-COMUM (filhote) ==============================
def foca(estado="normal", pid="foca", semente=21):
    """Foca-comum filhote deitada de barriga, de perfil, cabeça redonda erguida à esquerda, curiosa. Caixa 400 × 240."""
    X = lambda x: x if x <= 150 else 150 + (x - 150) * .78     # o corpo encurta; a cabeça fica do mesmo tamanho
    XY = lambda pts: [(X(x), y) for x, y in pts]
    rnd = random.Random(semente)
    feliz, pensa = estado == "feliz", estado == "pensa"
    # perfil de cima (focinho → testa redonda → nuca → dorso → base das nadadeiras traseiras)
    top_c = XY([(38, 112), (42, 96), (52, 74), (70, 52), (98, 40), (126, 44), (146, 62), (158, 86), (184, 100), (228, 112),
             (272, 126), (306, 140), (334, 154)])
    # perfil de baixo (queixo → peito → barriga reta no chão → base das traseiras)
    bot_c = XY([(38, 112), (44, 122), (56, 134), (72, 154), (92, 174), (124, 190), (170, 200), (222, 202), (270, 196),
             (308, 186), (334, 172)])
    top, bot = amostrar(top_c, 10), amostrar(bot_c, 10)
    traseira = [(X(332) + (x - 332), y) for x, y in [(332, 154), (346, 146), (364, 138), (380, 134), (376, 148), (362, 158), (378, 166), (388, 178), (370, 182),
                (352, 178), (334, 172)]]
    d_corpo = suave(top_c) + "".join(f" L{f(x)},{f(y)}" for x, y in []) + " " + suave(bot_c[::-1]).replace("M", "L", 1) + " Z"
    d = [f'<clipPath id="{pid}-c"><path d="{d_corpo}"/></clipPath>']
    g = []
    # pelagem: hachura que segue o corpo, acesa no dorso (luz de cima) e rala na barriga, que é mais clara de pelo mas
    # fica na sombra do próprio corpo
    op = lambda v: .9 if v < .12 else .66 if v < .3 else .44 if v < .55 else .3 if v < .8 else .5
    g.append(f'<g clip-path="url(#{pid}-c)">{_hachura_corpo(top, bot, 38, X(336), [i / 30 for i in range(1, 30)], rnd, op, .8, 2.5)}</g>')
    # a cabeça redonda ganha arcos concêntricos de volume (testa e bochecha), como a gravura de um globo
    cx, cy = 100, 90
    g.append(f'<g clip-path="url(#{pid}-c)">' + "".join(
        f'<path d="M{f(cx - r * .95)},{f(cy - r * .1)} A{r},{r} 0 0 1 {f(cx + r * .6)},{f(cy - r * .78)}" stroke-width=".7" opacity="{f(.55 - k * .07)}"/>'
        for k, r in enumerate((14, 22, 30, 38, 46, 52))) + '</g>')
    # pintas da foca-comum: pequenas, irregulares, mais densas no dorso; cada uma é um tufo de hachura cruzada mais
    # densa (gravura), nunca preto sólido
    pintas = []
    for _ in range(60):
        for _t in range(80):
            px = rnd.uniform(120, X(330))
            yt, yb = interp(top, px), interp(bot, px)
            v = rnd.random() ** 1.6                           # mais perto do dorso
            py = yt + 6 + v * (yb - yt - 16)
            if all(math.hypot(px - a, py - b) > 10 for a, b in pintas):
                pintas.append((px, py)); break
    for px, py in pintas + [(118, 66), (132, 80), (110, 52)]:
        rr = rnd.uniform(2, 4.2)
        ang = rnd.uniform(0, math.pi)
        tufo = []
        for k in range(-2, 3):
            for a in (ang, ang + 1.2):
                c, s = math.cos(a), math.sin(a)
                ln = rr * (1 - abs(k) * .22)
                ox_, oy_ = -s * k * 1.2, c * k * 1.2
                tufo.append(f'<path d="M{f(px + ox_ - c * ln)},{f(py + oy_ - s * ln)} L{f(px + ox_ + c * ln)},{f(py + oy_ + s * ln)}" stroke-width=".9"/>')
        g.append(f'<g clip-path="url(#{pid}-c)" opacity="{f(rnd.uniform(.65, .95))}">{"".join(tufo)}</g>')
    # contorno fino partido
    g.append(f'<path d="{d_corpo}" stroke-width="1.5" opacity=".95" stroke-dasharray="90 2 40 1.5"/>')
    # nadadeiras traseiras: duas, juntas, apontando para trás, presas ao fim do corpo, com dedos marcados
    trs = amostrar(traseira, 4)
    g.append(_hachura_reta(trs, -12, 2.6, lambda t: .7 if t < 0 else .5, f"{pid}-tr"))
    g.append(f'<path d="{polilinha(trs)}" stroke-width="1.3"/>')
    dx = X(332) - 332
    g.append(f'<path d="M{f(336 + dx)},163 C{f(350 + dx)},160 {f(360 + dx)},160 {f(372 + dx)},163" stroke-width=".9" opacity=".8"/>')   # divisão entre as duas
    g.append("".join(f'<path d="M{f(348 + dx + i * 7)},{150 - i * 3} l7,-4" stroke-width=".7" opacity=".7"/>' for i in range(4)))
    # nadadeira dianteira: curta, presa ao flanco, apoiada no chão, com as unhas à mostra
    fr = amostrar(XY([(146, 168), (142, 184), (148, 200), (164, 208), (180, 206), (174, 194), (168, 180), (164, 168)]), 4)
    g.append(_hachura_reta(fr, 70, 2.4, lambda t: .75, f"{pid}-fr"))
    g.append(f'<path d="{polilinha(fr)}" stroke-width="1.3"/>')
    g.append("".join(f'<path d="M{f(X(164) + i * 3.4)},{207 - i * .5} l1.5,4" stroke-width="1.2" stroke-linecap="round"/>' for i in range(4)))
    # rosto: focinho curto e definido, almofadas dos bigodes, narinas em V no alto do focinho, olho grande e escuro
    g.append(f'<path d="M40,100 q-6,8 -1,15" stroke-width="1.4"/>')
    g.append(f'<path d="M45,92 l-4,6 M51,91 l1,6" stroke-width="1.5" stroke-linecap="round"/>')        # narinas em V
    for k, (ax, ay) in enumerate(((50, 106), (62, 110))):                                            # almofadas
        g.append(f'<ellipse cx="{ax}" cy="{ay}" rx="9" ry="7" stroke-width=".9" opacity=".85"/>')
        g.append("".join(f'<circle cx="{f(ax - 5 + (i % 3) * 4)}" cy="{f(ay - 2 + (i // 3) * 4)}" r=".9" fill="currentColor" stroke="none"/>' for i in range(6)))
    for k in range(7):                                                                                # bigodes saem das almofadas
        sy = 104 + k * 2
        g.append(f'<path d="M{46 - (k % 2) * 3},{sy} q-14,{-4 + k * 1.4} -30,{-6 + k * 3.2}" stroke-width=".7" opacity=".85"/>')
    g.append(f'<path d="M48,{122 if not feliz else 121} q8,{5 if feliz else 2} 16,{-1 if feliz else 0}" stroke-width="1.2"/>')  # boca
    _olho(g, 88, 78, 10.5, 11.5, estado, 3.4)
    g.append(f'<path d="M80,64 q6,-4 12,-1 M84,58 l2,-5" stroke-width=".8" opacity=".8"/>')          # pelos de sobrancelha
    g.append(f'<circle cx="118" cy="86" r="1.8" fill="currentColor" stroke="none"/>')                # ouvido sem orelha
    giro = -6 if feliz else (4 if pensa else 0)
    corpo_g = f'<g transform="rotate({giro} 260 200)">{"".join(g)}</g>'
    if feliz:  # filhote feliz: as traseiras sobem e solta bolhinhas
        corpo_g += "".join(f'<circle cx="{f(70 + k * 9)}" cy="{f(36 - k * 14)}" r="{f(2.5 + k * 1.4)}" stroke-width="1.1" opacity="{f(.9 - k * .15)}"/>' for k in range(3))
    return "".join(d), corpo_g, 400, 240


# ============================== JUBARTE ==============================
def jubarte(estado="normal", pid="jub", semente=31):
    """Jubarte de perfil, cabeça à esquerda: corpo robusto de cabeça larga, peitorais muito longas e brancas com a borda
    de ataque ondulada, tubérculos, pregas ventrais e a cauda com a borda de fuga serrilhada. Caixa 820 × 380."""
    rnd = random.Random(semente)
    feliz, pensa = estado == "feliz", estado == "pensa"
    ox, oy = 26, 150
    ergue = -14 if feliz else (4 if pensa else 0)
    T = lambda pts: [(ox + x, oy + y + (ergue * max(0, (x - 420) / 300) ** 2 if x > 420 else 0)) for x, y in pts]
    top_c = T([(0, 4), (14, -20), (50, -46), (108, -68), (180, -82), (256, -88), (330, -86), (392, -78), (436, -70),
               (478, -60), (522, -40), (566, -23), (604, -13), (640, -10), (676, -12), (712, -15), (742, -17)])
    bot_c = T([(0, 4), (10, 30), (44, 62), (100, 90), (172, 106), (250, 108), (322, 98), (388, 78), (448, 52), (506, 30),
               (556, 17), (600, 10), (640, 8), (676, 10), (712, 13), (746, 16)])
    # entalhe com a borda de fuga serrilhada dos dois lobos (marca da jubarte)
    serra = []
    for (x0, y0), (x1, y1) in (((742, -17), (722, -2)), ((722, 2), (746, 16))):
        n = 7
        for k in range(1, n + 1):
            t = k / (n + 1)
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            serra.append((x + (2.6 if k % 2 else -.6), y))
        if (x1, y1) == (722, -2):
            serra.append((722, -2)); serra.append((718, 0)); serra.append((722, 2))
    entalhe = T(serra)
    d_corpo = _caminho_fechado(top_c, bot_c, entalhe)
    top, bot = amostrar(top_c[:14], 12), amostrar(bot_c[:14], 12)
    d = [f'<clipPath id="{pid}-c"><path d="{d_corpo}"/></clipPath>']
    g = []
    op = lambda v: .9 if v < .1 else .62 if v < .25 else .42 if v < .5 else .26
    g.append(f'<g clip-path="url(#{pid}-c)">{_hachura_corpo(top, bot, ox, ox + 640, [i / 32 for i in range(1, 32)], rnd, op, .8)}'
             + _hachura_reta([(ox + 630, oy - 24), (ox + 760, oy - 24), (ox + 760, oy + 24), (ox + 630, oy + 24)], 4, 3.2, lambda t: .55, f"{pid}-cau")
             + '</g>')
    # pregas ventrais: muitas linhas do queixo até o umbigo, a barriga é clara
    g.append(f'<path d="M{ox + 8},{oy + 14} C{ox + 120},{oy + 60} {ox + 250},{oy + 84} {ox + 360},{oy + 104} L{ox + 360},{oy + 140} L{ox},{oy + 140} Z" fill="currentColor" stroke="none" opacity=".16" clip-path="url(#{pid}-c)"/>')
    for k in range(16):
        y0 = 14 + k * 4.6
        g.append(f'<path d="M{ox + 12 + k * 2.6},{oy + y0} C{ox + 110},{oy + y0 + 22 + k * 1.6} {ox + 230},{oy + y0 + 30 + k * .8} {ox + 350 - k * 5},{oy + 62 + k * 2.6}" '
                 f'stroke-width="1.25" opacity=".95" clip-path="url(#{pid}-c)"/>')
    # tubérculos: calombos grandes, em fileiras no alto da cabeça e na mandíbula
    for k in range(12):
        tx, ty = ox + 16 + k * 12, oy - 15 - k * 4.8 + (k % 2) * 5
        g.append(f'<circle cx="{f(tx)}" cy="{f(ty)}" r="4.4" fill="currentColor" fill-opacity=".4" stroke-width="1.3"/>'
                 f'<circle cx="{f(tx - .8)}" cy="{f(ty - .8)}" r="1" fill="currentColor" stroke="none"/>')
    for k in range(8):
        g.append(f'<circle cx="{f(ox + 16 + k * 12)}" cy="{f(oy + 20 + k * 4.4)}" r="3.6" fill="currentColor" fill-opacity=".3" stroke-width="1"/>')
    # cracas no queixo (anéis com o furo no meio) e cicatrizes claras no dorso: a Comandante tem história
    for _ in range(14):
        cx_, cy_ = ox + rnd.uniform(14, 52), oy + rnd.uniform(24, 46)
        r = rnd.uniform(2.2, 4)
        g.append(f'<circle cx="{f(cx_)}" cy="{f(cy_)}" r="{f(r)}" stroke-width="1.1" fill="currentColor" fill-opacity=".45"/>'
                 f'<circle cx="{f(cx_)}" cy="{f(cy_)}" r="{f(r * .35)}" fill="{ESCURO}" stroke="none"/>')
    for k in range(3):
        sx, sy = ox + 300 + k * 26, oy - 80 + k * 5
        g.append(f'<path d="M{sx},{sy} l34,14 M{sx + 4},{sy - 4} l30,13" stroke-width="1.3" opacity=".85" clip-path="url(#{pid}-c)"/>')
    # dorsal pequena sobre a corcova
    dor = T([(436, -70), (452, -84), (468, -98), (478, -93), (490, -62)])
    g.append(f'<path d="{suave(dor)}" stroke-width="1.3" fill="currentColor" fill-opacity=".2"/>')
    # peitoral: MUITO longa (um terço do corpo), branca, com a borda de ataque ondulada por nódulos
    ataque = []
    a0, a1 = (ox + 150, oy + 76), (ox + 420, oy + 196)
    for k in range(41):
        t = k / 40
        x, y = a0[0] + (a1[0] - a0[0]) * t, a0[1] + (a1[1] - a0[1]) * t
        nx, ny = -.4, .9                       # para fora (frente/baixo)
        b = 4.2 * abs(math.sin(t * math.pi * 10)) * (1 - t * .5)
        ataque.append((x + nx * b, y + ny * b))
    fuga = amostrar([(ox + 420, oy + 196), (ox + 404, oy + 182), (ox + 352, oy + 150), (ox + 296, oy + 120), (ox + 240, oy + 96), (ox + 190, oy + 80)], 6)
    pei = ataque + fuga
    g.append(f'<path d="{polilinha(pei)} Z" fill="currentColor" stroke="none" opacity=".55"/>')
    g.append(pontilhar(rnd, pei, 520, borda=8, base=.35))
    g.append(f'<path d="{polilinha(pei)} Z" stroke-width="1.3"/>')
    g.append(f'<path d="{d_corpo}" stroke-width="1.5" opacity=".95" stroke-dasharray="140 2 70 1.5"/>')
    # boca longa que sobe até perto do olho; olho nítido logo acima do canto da boca
    g.append(f'<path d="M{ox + 2},{oy + 6} C{ox + 60},{oy + 12} {ox + 130},{oy + 16} {ox + 170},{oy + (8 if feliz else 14)}" stroke-width="1.5"/>')
    _olho(g, ox + 182, oy + 4, 7, 5.4, estado, 2.4)
    if not feliz:  # sobrancelha séria de comandante
        g.append(f'<path d="M{ox + 170},{oy - 9} Q{ox + 180},{oy - 14} {ox + 192},{oy - 9}" stroke-width="1.3" opacity=".85"/>')
    g.append(f'<path d="M{ox + 150},{oy - 80} q6,-4 12,0 M{ox + 152},{oy - 76} q5,-3 10,0" stroke-width="1"/>')   # respiradouro duplo
    giro = -5 if feliz else (4 if pensa else 0)
    corpo_g = f'<g transform="rotate({giro} 420 200)">{"".join(g)}</g>'
    if feliz:  # o borrifo da jubarte: coluna larga e espessa de gotas, gravada em pontos
        bx, by = ox + 150, oy - 88
        gotas = []
        for _ in range(260):
            h = rnd.random() ** .7
            larg = 5 + 26 * h * h
            gotas.append(f'<circle cx="{f(bx + rnd.uniform(-larg, larg) + h * 8)}" cy="{f(by - 2 - h * 40)}" r="{f(rnd.uniform(.6, 1.7))}" fill="currentColor" stroke="none" opacity="{f(rnd.uniform(.4, .95) * (1 - h * .4))}"/>')
        corpo_g += f'<g transform="rotate(-5 420 200)">{"".join(gotas)}</g>'
    return "".join(d), corpo_g, 820, 380
