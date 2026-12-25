"""Orca.ml · as janelas dos conveses e o console da parede, para as telas de dentro.
Cada convés (mundo) tem a SUA escotilha: o mesmo aro de alumínio rebitado da sala, e no vidro o mar daquela
profundidade (mais claro nos conveses rasos, escuro no fundo) com a cena do mundo gravada a laser em branco-gelo,
como as placas: a boia e o hidrofone, a bancada de amostras, o navio do AIS, a turbina de maré, o farol, o robô de
manutenção... Nenhum texto (os nomes ficam no HTML).
Gera img/janelas/mundo-01.webp … mundo-12.webp (520×520, fundo transparente fora do aro) e img/janelas/console.webp
(520×360, um painel de instrumentos com LEDs para a coluna de baixo). Uso: python3 janelas.py [pasta img]"""
import math, random, sys, tempfile
from pathlib import Path
from PIL import Image
import acrilico as A
from renderizar import png, svg_doc
import bichos as B

f = A.f
S = 520
CX = CY = 260
R = 206                                    # raio do vidro
GELO = "#dff3ff"


def peixe(x, y, s=1.0, vira=False, op=.8):
    sx = -s if vira else s
    return (f'<g transform="translate({f(x)},{f(y)}) scale({f(sx)},{f(s)})" opacity="{f(op)}">'
            f'<path d="M0,0 q14,-8 30,0 l11,-8 v16 l-11,-8 q-16,8 -30,0 Z" stroke-width="1.3" stroke-dasharray="26 1.6 14 1.4"/>'
            f'<path d="M5,-2.4 q12,-5 23,-.4 M6,2.2 q11,3 21,.6" stroke-width=".7" opacity=".7"/>'
            f'<circle cx="6" cy="-1" r="1.3" fill="{GELO}" stroke="none"/></g>')


def ondas(y, amp=5, n=3):
    out = []
    for k in range(n):
        pts = [(x, y + k * 8 + amp * math.sin(x / 26 + k * 1.3)) for x in range(30, 492, 8)]
        out.append(f'<path d="{A.suave(pts)}" stroke-width="{f(1.8 - k * .4)}" opacity="{f(.9 - k * .25)}"/>')
    return "".join(out)


def fundo_mar(y, rnd, op=.9):
    pts = [(x, y + 10 * math.sin(x / 70) + 6 * math.sin(x / 23)) for x in range(20, 504, 10)]
    hach = "".join(f'<path d="M{x},{f(y + 12 + 10 * math.sin(x / 70))} l-8,80" stroke-width=".6" opacity=".35"/>' for x in range(30, 500, 9))
    return f'<path d="{A.suave(pts)}" stroke-width="1.8" opacity="{op}"/>' + hach


def hach_area(x0, y0, x1, y1, passo=4, ang=-35, op=.45, forma=None):
    """Hachura reta numa caixa (preenchimento gravado de casco, chapa etc.); forma = caminho SVG que recorta a hachura
    (sem forma, recorta pela própria caixa)."""
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    r = max(x1 - x0, y1 - y0)
    cid = f"h{int(x0)}{int(y0)}{int(x1)}{int(y1)}"
    linhas = "".join(f'<path d="M{f(cx - r)},{f(cy + k)} H{f(cx + r)}" stroke-width=".7" transform="rotate({ang} {f(cx)} {f(cy)})"/>' for k in range(-int(r), int(r), passo))
    recorte = f'<path d="{forma}"/>' if forma else f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}"/>'
    return f'<clipPath id="{cid}">{recorte}</clipPath><g clip-path="url(#{cid})" opacity="{op}">{linhas}</g>'


# ---------------- as cenas (coordenadas da janela 520×520; o vidro é o círculo de raio 206 no centro) ----------------
def c01(rnd):   # Lifecycle: a boia com o hidrofone ouvindo a baleia (o problema do caso começa aqui)
    g = [ondas(112)]
    g.append('<path d="M232,104 h56 l-8,22 h-40 Z" stroke-width="2"/><path d="M260,104 v-34 m-12,8 h24" stroke-width="1.8"/>'
             f'<circle cx="260" cy="66" r="4" fill="{GELO}"/>')
    g.append('<path d="M260,126 V226" stroke-width="1.2" stroke-dasharray="3 5"/>'
             '<rect x="250" y="226" width="20" height="36" rx="9" stroke-width="1.8"/>'
             + "".join(f'<path d="M{252 - k * 14},{348} a{20 + k * 14},{20 + k * 14} 0 0 0 0,0" stroke-width="1"/>' for k in range(1)))
    for k in range(4):  # ondas sonoras chegando ao hidrofone
        g.append(f'<path d="M{238 - k * 18},{224 - k * 4} q-12,22 0,44" stroke-width="{f(1.4 - k * .2)}" opacity="{f(.9 - k * .18)}"/>')
    # a jubarte ao longe, em silhueta gravada
    # a jubarte passando embaixo: corpo longo, peitoral comprida, caudal horizontal (lobo de cá maior)
    bal = "M96,410 C108,384 170,370 236,380 C262,385 284,396 302,402 L302,414 C284,418 262,426 236,430 C176,440 116,434 96,410 Z"
    g.append('<g transform="translate(18,-36)">')
    la, ca = B._caudal(300, 408, 62, 50, "j1cau", lambda p: p)
    g.append(la)
    g.append(f'<path d="{bal}" stroke-width="1.7"/>' + hach_area(96, 368, 306, 442, 4, -12, .38, bal)
             + '<path d="M156,424 C162,442 178,456 204,462 C196,450 184,436 176,426" stroke-width="1.5"/>'
             + ''.join(f'<path d="M{104 + k * 5},{414 + k * 2} C140,{424 + k * 2} 170,{428 + k} 200,{428 + k}" stroke-width=".7" opacity=".7"/>' for k in range(3))
             + f'<circle cx="122" cy="404" r="2.4" fill="{GELO}"/>'
             + '<path d="M98,412 C130,416 150,416 166,410" stroke-width="1.3"/>'                       # boca longa
             + '<path d="M246,382 C252,374 258,372 262,376 L266,386" stroke-width="1.4"/>'            # dorsal pequena na corcova
             + ca + '</g>')
    return g


def c02(rnd):   # Data: o cabo de hidrofones gravando o espectrograma (os dados versionados)
    g = [ondas(96, 4, 2)]
    g.append('<path d="M60,250 C160,236 330,262 460,246" stroke-width="1.6"/>')
    for k in range(6):
        x = 90 + k * 64
        y = 250 + 6 * math.sin(k)
        g.append(f'<rect x="{x - 8}" y="{f(y - 6)}" width="16" height="12" rx="5" stroke-width="1.5" fill="#0b2b44"/>')
    for i in range(22):     # o espectrograma gravado embaixo, em barras
        x = 120 + i * 13
        h = 18 + 60 * abs(math.sin(i * .55)) * (1 - abs(i - 11) / 16)
        g.append(f'<rect x="{x}" y="{f(392 - h)}" width="8" height="{f(h)}" stroke-width="1.1" opacity=".85"/>'
                 + hach_area(x, 392 - h, x + 8, 392, 3, -45, .5))
    g.append('<path d="M112,396 H410" stroke-width="1.4"/>')
    return g


def c03(rnd):   # Experiments: o sonar contando o cardume, três varreduras lado a lado (três execuções comparadas)
    g = [ondas(100, 4, 2)]
    for j, cx in enumerate((150, 260, 370)):
        g.append(f'<path d="M{cx},170 L{cx - 46},330 A60,60 0 0 0 {cx + 46},330 Z" stroke-width="1.3" opacity=".75" stroke-dasharray="4 4"/>'
                 f'<rect x="{cx - 12}" y="152" width="24" height="18" rx="4" stroke-width="1.6"/>')
        for k in range(3 + j):
            g.append(peixe(cx - 22 + rnd.uniform(-8, 20), 230 + k * 22 + rnd.uniform(-4, 4), .55, k % 2 == 0, .85))
    return g


def c04(rnd):   # Registry: o depósito no fundo, contêineres etiquetados (os artefatos versionados)
    g = [fundo_mar(400, rnd)]
    for j, (x, y, w, h) in enumerate(((96, 330, 110, 64), (214, 330, 110, 64), (332, 330, 96, 64), (150, 260, 110, 64), (270, 260, 110, 64))):
        g.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" stroke-width="1.7"/>'
                 + "".join(f'<path d="M{x + 10 + k * 14},{y + 6} v{h - 12}" stroke-width=".9" opacity=".7"/>' for k in range(int((w - 14) / 14)))
                 + f'<rect x="{x + w / 2 - 14}" y="{y + 18}" width="28" height="16" fill="#0b2b44" stroke-width="1.3"/>'
                 + f'<path d="M{x + w / 2 - 8},{y + 26} h16" stroke-width="1.6"/>')
    g.append('<path d="M330,120 v140 M318,130 h24 M300,250 h60" stroke-width="1.4" stroke-dasharray="3 4"/>')   # o guincho
    return g


def c05(rnd):   # Serving: o navio na superfície visto de baixo, com o sinal do AIS (a Rota responde em tempo real)
    g = [ondas(170, 4, 2)]
    g.append('<path d="M120,172 L400,172 L372,214 L150,214 Z" stroke-width="2"/>' + hach_area(120, 172, 400, 214, 4, -30, .45, "M120,172 L400,172 L372,214 L150,214 Z")
             + '<path d="M190,172 V120 H300 V172 M220,120 V92 H262 V120 M240,92 V60" stroke-width="1.6"/>')
    for k in range(4):   # o sinal subindo do mastro
        g.append(f'<path d="M{226 - k * 12},{52 - k * 9} a{18 + k * 14},{18 + k * 14} 0 0 1 {28 + k * 24},0" stroke-width="{f(1.6 - k * .25)}" opacity="{f(.95 - k * .2)}"/>')
    g.append('<path d="M290,214 l20,40 l-6,6" stroke-width="1.2"/>')     # hélice
    for k in range(5):
        g.append(peixe(140 + k * 52, 330 + 16 * math.sin(k), .6, k % 2 == 1, .7))
    return g


def c06(rnd):   # Deploy: o módulo novo descendo ao lado do antigo, ligado por um cabo só a um canal (o canário)
    g = [fundo_mar(410, rnd)]
    g.append('<path d="M40,358 H86 M40,376 H86" stroke-width="1.5"/>')     # o tubo que liga o módulo antigo à estação
    for x, y, novo in ((150, 340, False), (340, 250, True)):
        g.append(f'<rect x="{x - 64}" y="{y}" width="128" height="52" rx="26" stroke-width="1.9"/>'
                 + "".join(f'<circle cx="{x - 40 + k * 20}" cy="{y + 26}" r="5" stroke-width="1.2"{(" fill=" + chr(34) + GELO + chr(34)) if (novo and k == 0) else ""}/>' for k in range(5)))
    g.append('<path d="M340,250 V80" stroke-width="1.3" stroke-dasharray="3 4"/>'
             '<path d="M150,392 V410 M118,392 l-10,18 M182,392 l10,18" stroke-width="1.6"/>'
             '<path d="M214,366 C260,366 270,290 276,288" stroke-width="1.4" stroke-dasharray="6 4"/>')
    return g


def c07(rnd):   # Monitor: a turbina de maré, com a corrente que muda (o drift)
    g = [fundo_mar(420, rnd)]
    g.append('<path d="M260,420 V250" stroke-width="3"/><rect x="236" y="232" width="48" height="36" rx="10" stroke-width="2"/>')
    for k in range(3):
        a = k * 2 * math.pi / 3 - math.pi / 2
        x2, y2 = 260 + 120 * math.cos(a), 250 + 120 * math.sin(a)
        g.append(f'<path d="M260,250 Q{f(260 + 70 * math.cos(a + .25))},{f(250 + 70 * math.sin(a + .25))} {f(x2)},{f(y2)}" stroke-width="2.2"/>')
    for k in range(5):   # setas da corrente, que viram de direção embaixo
        y = 130 + k * 56
        dirx = 1 if k < 3 else -1
        x0 = 80 if dirx > 0 else 440
        g.append(f'<path d="M{x0},{y} h{dirx * 70} m{-dirx * 10},-6 l{dirx * 10},6 l{-dirx * 10},6" stroke-width="1.3" opacity=".7"/>')
    return g


def c08(rnd):   # Features: a Boia com a corrente de sensores medindo a temperatura em cada profundidade
    g = [ondas(110)]
    g.append('<path d="M226,104 h68 l-10,26 h-48 Z" stroke-width="2"/><path d="M260,104 v-38" stroke-width="1.8"/>'
             f'<circle cx="260" cy="62" r="4" fill="{GELO}"/><path d="M260,130 V430" stroke-width="1.3"/>')
    for k in range(5):
        y = 170 + k * 54
        g.append(f'<rect x="248" y="{y}" width="24" height="18" rx="6" stroke-width="1.6" fill="#0b2b44"/>'
                 f'<path d="M278,{y + 9} H{330 + k * 18}" stroke-width="1" stroke-dasharray="2 3" opacity=".8"/>'
                 f'<path d="M{334 + k * 18},{y + 2} v14" stroke-width="2"/>')
    return g


def c09(rnd):   # Retrieval: o farol no rochedo, com o facho varrendo (achar o trecho certo no meio de tudo)
    g = []
    g.append('<path d="M60,250 C140,230 200,236 236,214 L284,214 C320,236 390,230 470,250" stroke-width="1.6"/>' + ondas(250, 4, 2))
    g.append('<path d="M244,214 L252,96 H268 L276,214 Z" stroke-width="2"/>' + hach_area(244, 96, 276, 214, 4, 20, .4, "M244,214 L252,96 H268 L276,214 Z")
             + '<path d="M246,96 h28 l-4,-22 h-20 Z M256,74 v-10 h8 v10" stroke-width="1.6"/>')
    g.append('<path d="M264,84 L470,40 L470,128 Z" stroke-width="1" opacity=".55" stroke-dasharray="2 5"/>'
             '<path d="M256,84 L60,56 L60,112 Z" stroke-width="1" opacity=".3" stroke-dasharray="2 6"/>')
    for k in range(6):   # páginas (trechos) afundando: só um aceso
        x, y = 110 + k * 58, 330 + 18 * math.sin(k * 1.7)
        g.append(f'<g transform="rotate({(-1) ** k * 12} {x} {y})"><rect x="{x - 16}" y="{f(y - 20)}" width="32" height="40" stroke-width="{2 if k == 3 else 1.2}" opacity="{1 if k == 3 else .55}"/>'
                 + "".join(f'<path d="M{x - 10},{f(y - 12 + j * 7)} h20" stroke-width=".8" opacity=".7"/>' for j in range(4)) + '</g>')
    return g


def c10(rnd):   # Agents: o robô de manutenção com o braço na válvula (ferramenta com permissão e alguém olhando)
    g = [fundo_mar(420, rnd)]
    g.append('<path d="M60,360 H470" stroke-width="5" opacity=".9"/><path d="M60,352 H470" stroke-width="1" opacity=".5"/>'
             '<circle cx="330" cy="356" r="16" stroke-width="2"/><path d="M330,340 v-12 m-14,0 h28" stroke-width="2"/>')
    g.append('<rect x="130" y="190" width="120" height="74" rx="12" stroke-width="2"/>' + hach_area(130, 190, 250, 264, 4, -30, .4, "M142,190 H238 Q250,190 250,202 V252 Q250,264 238,264 H142 Q130,264 130,252 V202 Q130,190 142,190 Z")
             + '<circle cx="166" cy="226" r="14" stroke-width="1.6"/><circle cx="166" cy="226" r="5" fill="#dff3ff"/>'
             '<path d="M250,240 L300,276 L326,318" stroke-width="3"/><path d="M318,316 l-6,14 M334,316 l6,14" stroke-width="2"/>'
             '<path d="M190,190 V150" stroke-width="1.2" stroke-dasharray="3 4"/>')
    for k in range(3):
        g.append(f'<path d="M{200 + k * 14},{140 - k * 10} a{10 + k * 8},{10 + k * 8} 0 0 1 {20 + k * 16},0" stroke-width="1.2" opacity="{f(.9 - k * .25)}"/>')
    return g


def c11(rnd):   # Evaluate: a caudal da jubarte mergulhando sob a régua da câmera de medição (medir antes de acreditar)
    g = []
    for k in range(9):
        g.append(f'<path d="M{100 + k * 40},96 v{14 if k % 2 else 26}" stroke-width="1.4"/>')
    g.append('<path d="M100,96 H420" stroke-width="1.6"/>')
    g.append(ondas(300, 4, 2))
    cau = ("M260,300 C258,270 256,246 254,226 C236,214 198,200 160,196 C150,195 146,198 152,204 C170,210 188,222 200,238 "
           "C214,232 236,230 254,234 Z")
    cau2 = ("M262,300 C264,270 266,246 268,226 C286,214 324,200 362,196 C372,195 376,198 370,204 C352,210 334,222 322,238 "
            "C308,232 286,230 268,234 Z")
    for c in (cau, cau2):
        g.append(f'<path d="{c}" stroke-width="1.8"/>' + hach_area(140, 190, 380, 300, 4, -15, .35, c))
    g.append('<path d="M254,226 C258,236 264,236 268,226" stroke-width="1.6"/>')          # o entalhe do meio
    g.append(''.join(f'<path d="M{164 + k * 26},{f(204 + k * 1.5)} l4,-6 l4,6" stroke-width="1" opacity=".7"/>' for k in range(4)))  # borda serrilhada
    g.append('<path d="M160,170 V194 M362,170 V194 M160,180 H362" stroke-width="1" stroke-dasharray="3 3" opacity=".75"/>')
    for k in range(10):
        g.append(f'<circle cx="{f(rnd.uniform(200, 330))}" cy="{f(rnd.uniform(240, 296))}" r="{f(rnd.uniform(1.2, 2.6))}" stroke-width=".9" opacity=".7"/>')
    return g


def c12(rnd):   # Operate: o módulo mais fundo da estação, com a âncora, as fontes e o registro de cada mudança
    g = [fundo_mar(400, rnd)]
    g.append('<path d="M40,282 H140 M40,300 H140" stroke-width="1.6"/>' + ''.join(f'<path d="M{60 + k * 26},280 v22" stroke-width="2.2"/>' for k in range(3)))   # o tubo que vem da sala
    g.append('<rect x="140" y="250" width="240" height="78" rx="38" stroke-width="2"/>' + hach_area(140, 250, 380, 328, 4, -25, .3, "M179,250 H341 A39,39 0 0 1 341,328 H179 A39,39 0 0 1 179,250 Z")
             + "".join(f'<circle cx="{176 + k * 36}" cy="289" r="7" stroke-width="1.4"{(" fill=" + chr(34) + GELO + chr(34)) if k == 2 else ""}/>' for k in range(6))
             + '<path d="M200,250 C204,214 316,214 320,250" stroke-width="1.8"/><path d="M260,214 V120" stroke-width="1.3" stroke-dasharray="3 4"/>'
             '<path d="M160,322 L138,400 M360,322 L382,400 M260,328 V400" stroke-width="2"/>')
    for x in (90, 440):
        g.append(f'<path d="M{x - 12},404 l6,-30 h12 l6,30" stroke-width="1.5"/>'
                 + "".join(f'<circle cx="{x + rnd.uniform(-6, 6)}" cy="{364 - i * 16}" r="{f(3 + i * 1.3)}" stroke-width="1" opacity="{f(.85 - i * .15)}"/>' for i in range(5)))
    return g


CENAS = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12]


def janela(i):
    rnd = random.Random(40 + i)
    fundo = i / 11                                   # 0 = raso, 1 = fundo
    claro = (int(26 - 18 * fundo), int(86 - 56 * fundo), int(128 - 80 * fundo))
    meio = (int(12 - 6 * fundo), int(48 - 28 * fundo), int(76 - 44 * fundo))
    hexa = lambda c: "#%02x%02x%02x" % c
    d = (f'<radialGradient id="mar{i}" cx=".45" cy=".22" r=".95"><stop offset="0" stop-color="{hexa(claro)}"/>'
         f'<stop offset=".6" stop-color="{hexa(meio)}"/><stop offset="1" stop-color="#030c15"/></radialGradient>'
         f'<linearGradient id="facho{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ff" stop-opacity="{f(.22 * (1 - fundo))}"/>'
         f'<stop offset="1" stop-color="#bfe3ff" stop-opacity="0"/></linearGradient>'
         f'<clipPath id="vidro{i}"><circle cx="{CX}" cy="{CY}" r="{R}"/></clipPath>'
         f'<filter id="halo{i}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2" result="b"/>'
         f'<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
    g = [f'<g clip-path="url(#vidro{i})"><rect width="{S}" height="{S}" fill="url(#mar{i})"/>']
    for k in range(4):
        x = 80 + k * 110 + rnd.uniform(-20, 20)
        g.append(f'<path d="M{f(x)},40 l{f(90)},{S} h44 L{f(x + 34)},40 Z" fill="url(#facho{i})"/>')
    for _ in range(90):
        g.append(f'<circle cx="{f(rnd.uniform(40, 480))}" cy="{f(rnd.uniform(40, 480))}" r="{f(rnd.uniform(.6, 1.8))}" fill="#bfe8ff" opacity="{f(rnd.uniform(.1, .45))}"/>')
    g.append(f'<g fill="none" stroke="{GELO}" stroke-linecap="round" stroke-linejoin="round" filter="url(#halo{i})">{"".join(CENAS[i](rnd))}</g>')
    # reflexo no vidro
    g.append(f'<path d="M{CX - R * .7},{CY - R * .45} A{R * .85},{R * .85} 0 0 1 {CX + R * .05},{CY - R * .82}" fill="none" stroke="{GELO}" stroke-width="3" opacity=".14"/></g>')
    # o aro: alumínio escuro rebitado, igual à escotilha da sala
    aro = 30
    g.append(f'<circle cx="{CX}" cy="{CY}" r="{R + aro / 2}" fill="none" stroke="#1c2c38" stroke-width="{aro}"/>'
             f'<circle cx="{CX}" cy="{CY}" r="{R + aro - 1}" fill="none" stroke="#4a5b68" stroke-width="2"/>'
             f'<circle cx="{CX}" cy="{CY}" r="{R + 2}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="3"/>'
             f'<path d="M{CX - R - aro + 6},{CY - 30} A{R + aro - 6},{R + aro - 6} 0 0 1 {CX - 40},{CY - R - aro + 8}" fill="none" stroke="#8fa0ad" stroke-width="2" opacity=".5"/>')
    for k in range(12):
        a = k * math.pi / 6 + math.pi / 12
        bx, by = CX + math.cos(a) * (R + aro / 2), CY + math.sin(a) * (R + aro / 2)
        g.append(f'<circle cx="{f(bx)}" cy="{f(by)}" r="4.4" fill="#5a6a76"/><circle cx="{f(bx - 1.2)}" cy="{f(by - 1.2)}" r="1.6" fill="#a9b6c0"/>')
    return d, "".join(g)


def console():
    """Painel de instrumentos preso na parede: chapa com parafusos, três fileiras de LEDs (gelo, um verde de 'ok'),
    um mostrador redondo gravado e a grade de ventilação. Sem texto."""
    W, H = 520, 360
    rnd = random.Random(3)
    d = ('<linearGradient id="chapa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2f40"/><stop offset="1" stop-color="#0b1823"/></linearGradient>'
         '<filter id="hl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>')
    g = [f'<rect x="6" y="6" width="{W - 12}" height="{H - 12}" rx="14" fill="url(#chapa)" stroke="#3c4c58" stroke-width="2"/>',
         f'<path d="M20,8 H{W - 20}" stroke="#8fa0ad" stroke-width="1.6" opacity=".55"/>']
    for x, y in ((24, 24), (W - 24, 24), (24, H - 24), (W - 24, H - 24)):
        g.append(f'<circle cx="{x}" cy="{y}" r="5" fill="#5a6a76"/><path d="M{x - 3},{y} h6" stroke="#1c2c38" stroke-width="1.4"/>')
    # LEDs: três fileiras de 8, todos gelo baixo, um verde aceso e um gelo piscando
    for r_ in range(3):
        for c in range(8):
            x, y = 60 + c * 34, 64 + r_ * 40
            cor, op = ("#46c89a", 1) if (r_, c) == (0, 2) else ("#dff3ff", .9 if (r_, c) in ((1, 5), (2, 1)) else .22)
            if op > .5:
                g.append(f'<circle cx="{x}" cy="{y}" r="9" fill="{cor}" opacity=".35" filter="url(#hl)"/>')
            g.append(f'<circle cx="{x}" cy="{y}" r="7.5" fill="#0a1218" stroke="#4a5b68" stroke-width="1.4"/><circle cx="{x}" cy="{y}" r="4.2" fill="{cor}" opacity="{op}"/>')
    # mostrador gravado (acrílico) à direita
    mx, my, mr = 410, 104, 62
    g.append(f'<circle cx="{mx}" cy="{my}" r="{mr + 8}" fill="#0a1218" stroke="#4a5b68" stroke-width="2"/>'
             f'<circle cx="{mx}" cy="{my}" r="{mr}" fill="#0c2236" stroke="#dff3ff" stroke-opacity=".5" stroke-width="1.2"/>')
    for k in range(11):
        a = math.radians(140 + k * 26)
        r0 = mr - (14 if k % 5 == 0 else 8)
        g.append(f'<path d="M{f(mx + math.cos(a) * r0)},{f(my + math.sin(a) * r0)} L{f(mx + math.cos(a) * (mr - 3))},{f(my + math.sin(a) * (mr - 3))}" stroke="#dff3ff" stroke-width="1.4" opacity=".8"/>')
    a = math.radians(140 + 4 * 26)
    g.append(f'<path d="M{mx},{my} L{f(mx + math.cos(a) * (mr - 16))},{f(my + math.sin(a) * (mr - 16))}" stroke="#dff3ff" stroke-width="2.4" stroke-linecap="round"/>'
             f'<circle cx="{mx}" cy="{my}" r="5" fill="#5a6a76"/>')
    # grade de ventilação e uma régua de chaves
    for k in range(14):
        g.append(f'<rect x="{60 + k * 18}" y="220" width="8" height="54" rx="4" fill="#060e15" stroke="#2c3c48" stroke-width="1"/>')
    for k in range(4):
        x = 360 + k * 34
        up = k in (0, 2)
        g.append(f'<rect x="{x - 9}" y="214" width="18" height="60" rx="9" fill="#0a1218" stroke="#4a5b68" stroke-width="1.4"/>'
                 f'<circle cx="{x}" cy="{230 if up else 258}" r="7" fill="#8fa0ad"/>')
    g.append(f'<path d="M24,300 H{W - 24}" stroke="#2c3c48" stroke-width="1.4"/><path d="M24,302 H{W - 24}" stroke="#04090e" stroke-width="1"/>')
    for k in range(6):
        g.append(f'<rect x="{40 + k * 76}" y="314" width="56" height="12" rx="3" fill="#0a1218" stroke="#3c4c58" stroke-width="1"/>'
                 f'<rect x="{42 + k * 76}" y="316" width="{f(rnd.uniform(12, 50))}" height="8" rx="2" fill="#dff3ff" opacity=".35"/>')
    return W, H, d, "".join(g)


if __name__ == "__main__":
    IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "img"
    pasta = IMG / "janelas"
    pasta.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp())
    so = [int(a) for a in sys.argv[2:]] or range(12)
    for i in so:
        d, g = janela(i)
        png(svg_doc(S, S, g, d), S, S, tmp / f"j{i}.png", transparente=True)
        Image.open(tmp / f"j{i}.png").save(pasta / f"mundo-{i + 1:02d}.webp", "WEBP", quality=88, method=6)
    W, H, d, g = console()
    png(svg_doc(W, H, g, d), W, H, tmp / "console.png", transparente=True)
    Image.open(tmp / "console.png").save(pasta / "console.webp", "WEBP", quality=88, method=6)
    print("ok")
