"""Orca.ml · a parede da sala de controle, fundo das telas de dentro (mundo, missão, simulador, projeto, certificado).
Mesma estação da cena da capa, de perto: chapas de metal escuro com emendas e rebites, um duto que corre pelo alto e
desce pela margem, uma ESCOTILHA redonda numa lateral com o mar, fachos de luz e um cardume gravado no vidro, e o
trilho de alumínio da bancada embaixo, onde as placas se apoiam. O miolo fica calmo e escuro (o texto mora ali).
Gera img/sala-fundo.webp (1600×1000) e img/sala-fundo-cel.webp (800×1600). Uso: python3 sala.py [pasta img]"""
import math, random, sys, tempfile
from pathlib import Path
from PIL import Image
import acrilico as A
import cena as C
from renderizar import png, svg_doc

f = A.f


def sala(W, H, escotilha, duto_y, duto_x, trilho_y, semente=8):
    """escotilha = (cx, cy, r); duto_y = altura do duto do alto; duto_x = x do duto que desce pela margem;
    trilho_y = topo do trilho da bancada."""
    rnd = random.Random(semente)
    cx, cy, r = escotilha
    d = [f'<linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081d31"/><stop offset=".6" stop-color="#06182a"/><stop offset="1" stop-color="#040f1b"/></linearGradient>',
         # o miolo mais escuro que as bordas: o texto fica sobre a parte calma
         f'<radialGradient id="calmo" cx=".5" cy=".5" r=".62"><stop offset="0" stop-color="#030b14" stop-opacity=".55"/><stop offset="1" stop-color="#030b14" stop-opacity="0"/></radialGradient>',
         f'<radialGradient id="marE" cx=".42" cy=".3" r=".9"><stop offset="0" stop-color="#14496d"/><stop offset=".55" stop-color="#0b2d48"/><stop offset="1" stop-color="#05131f"/></radialGradient>',
         f'<radialGradient id="luzE" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6aa8ff" stop-opacity=".16"/><stop offset="1" stop-color="#6aa8ff" stop-opacity="0"/></radialGradient>',
         f'<linearGradient id="fachoE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3ff" stop-opacity=".2"/><stop offset="1" stop-color="#bfe3ff" stop-opacity="0"/></linearGradient>',
         f'<linearGradient id="trilho" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa0ad"/><stop offset=".12" stop-color="#3c4a55"/><stop offset=".5" stop-color="#1a252e"/><stop offset="1" stop-color="#0b131a"/></linearGradient>',
         f'<linearGradient id="tubo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3f50"/><stop offset=".35" stop-color="#16293a"/><stop offset="1" stop-color="#0a1724"/></linearGradient>',
         f'<linearGradient id="tuboV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3f50"/><stop offset=".35" stop-color="#16293a"/><stop offset="1" stop-color="#0a1724"/></linearGradient>',
         f'<clipPath id="vidroE"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>']
    g = [f'<rect width="{W}" height="{H}" fill="url(#sp)"/>']
    # chapas: emendas verticais e horizontais, com uma fileira de rebites em cada emenda
    passo = 200
    for x in range(passo, W, passo):
        g.append(f'<path d="M{x},0 V{trilho_y}" stroke="#0c2439" stroke-width="2"/><path d="M{x + 2},0 V{trilho_y}" stroke="#041019" stroke-width="1"/>')
        for y in range(40, trilho_y - 20, 60):
            g.append(f'<circle cx="{x - 8}" cy="{y}" r="2.2" fill="#13304a"/><circle cx="{x - 8.6}" cy="{y - .6}" r=".8" fill="#2c4a62"/>')
    for y in range(int(H * .38), trilho_y, int(H * .38)):
        g.append(f'<path d="M0,{y} H{W}" stroke="#0c2439" stroke-width="2"/>')
    g.append(f'<rect width="{W}" height="{H}" fill="url(#calmo)"/>')
    # duto do alto e o que desce pela margem, com braçadeiras
    t = 22
    g.append(f'<rect x="0" y="{duto_y}" width="{W}" height="{t}" rx="{t / 2}" fill="url(#tubo)"/><path d="M0,{duto_y + 4} H{W}" stroke="#46627a" stroke-width="1.2" opacity=".7"/>')
    for x in range(120, W, 260):
        g.append(f'<rect x="{x - 7}" y="{duto_y - 4}" width="14" height="{t + 8}" rx="2" fill="#1c3244"/><circle cx="{x}" cy="{duto_y + t / 2}" r="2" fill="#5a7488"/>')
    g.append(f'<path d="M{duto_x - t / 2},{duto_y + t / 2} V{trilho_y}" stroke="url(#tuboV)" stroke-width="{t}"/>'
             f'<path d="M{duto_x - t / 2 + 4},{duto_y + t} V{trilho_y}" stroke="#46627a" stroke-width="1.2" opacity=".6"/>'
             f'<rect x="{duto_x - t - 4}" y="{duto_y - 2}" width="{t + 8}" height="{t + 6}" rx="4" fill="#1c3244"/>')
    for y in range(duto_y + 140, trilho_y - 40, 220):
        g.append(f'<rect x="{duto_x - t - 4}" y="{y}" width="{t + 8}" height="12" rx="2" fill="#1c3244"/><circle cx="{duto_x - t / 2}" cy="{y + 6}" r="2" fill="#5a7488"/>')
    # a escotilha: halo do mar na parede, o vidro com o mar, fachos, partículas e um cardume gravado, o aro grosso
    # com parafusos
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 2.1}" fill="url(#luzE)"/>')
    g.append(f'<g clip-path="url(#vidroE)"><rect x="{cx - r}" y="{cy - r}" width="{2 * r}" height="{2 * r}" fill="url(#marE)"/>')
    for k in range(4):
        x = cx - r * .9 + k * r * .5 + rnd.uniform(-10, 10)
        g.append(f'<path d="M{f(x)},{cy - r} l{f(r * .5)},{2 * r} h{f(r * .25)} L{f(x + r * .18)},{cy - r} Z" fill="url(#fachoE)" opacity=".8"/>')
    for _ in range(int(r * r / 260)):
        g.append(f'<circle cx="{f(rnd.uniform(cx - r, cx + r))}" cy="{f(rnd.uniform(cy - r, cy + r))}" r="{f(rnd.uniform(.6, 1.8))}" fill="#bfe8ff" opacity="{f(rnd.uniform(.12, .5))}"/>')
    g.append(C._cardume(rnd, cx - r * .7, cy - r * .35, 6, r * 1.1, r * .45, r / 170))
    g.append(f'<path d="M{f(cx - r)},{f(cy + r * .62)} C{f(cx - r * .4)},{f(cy + r * .48)} {f(cx + r * .2)},{f(cy + r * .7)} {f(cx + r)},{f(cy + r * .55)} V{cy + r} H{cx - r} Z" fill="#05121d" opacity=".9"/>')
    g.append('</g>')
    aro = max(18, r * .14)
    g.append(f'<circle cx="{cx}" cy="{cy}" r="{f(r + aro / 2)}" fill="none" stroke="#1c2c38" stroke-width="{f(aro)}"/>'
             f'<circle cx="{cx}" cy="{cy}" r="{f(r + aro + 4)}" fill="none" stroke="#3c4c58" stroke-width="2"/>'
             f'<circle cx="{cx}" cy="{cy}" r="{f(r + 2)}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="2"/>'
             f'<path d="M{f(cx - r * .62)},{f(cy - r * .5)} A{f(r * .8)},{f(r * .8)} 0 0 1 {f(cx + r * .1)},{f(cy - r * .78)}" fill="none" stroke="#dff3ff" stroke-width="2" opacity=".18"/>')
    for k in range(12):
        a = k * math.pi / 6
        bx, by = cx + math.cos(a) * (r + aro / 2), cy + math.sin(a) * (r + aro / 2)
        g.append(f'<circle cx="{f(bx)}" cy="{f(by)}" r="3.6" fill="#5a6a76"/><circle cx="{f(bx - 1)}" cy="{f(by - 1)}" r="1.3" fill="#a9b6c0"/>')
    # o trilho da bancada: alumínio com a fenda de LED gelo, e a sombra da bancada embaixo
    g.append(f'<rect x="0" y="{trilho_y}" width="{W}" height="{H - trilho_y}" fill="#050d14"/>'
             f'<rect x="0" y="{trilho_y}" width="{W}" height="30" fill="url(#trilho)"/>'
             f'<path d="M0,{trilho_y + 1} H{W}" stroke="#c4d2dc" stroke-width="1.4"/>'
             f'<path d="M0,{trilho_y + 15} H{W}" stroke="#dff3ff" stroke-width="1.6" opacity=".55"/>'
             f'<path d="M0,{trilho_y + 15} H{W}" stroke="#a9d8f0" stroke-width="7" opacity=".12"/>')
    for x in range(40, W, 160):
        g.append(f'<circle cx="{x}" cy="{trilho_y + 24}" r="2.2" fill="#0a1218"/><circle cx="{x - .6}" cy="{trilho_y + 23.4}" r=".8" fill="#56636d"/>')
    return "".join(d), "".join(g)


if __name__ == "__main__":
    IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "img"
    tmp = Path(tempfile.mkdtemp())
    for nome, W, H, kw in (("sala-fundo", 1600, 1000, dict(escotilha=(1408, 330, 150), duto_y=46, duto_x=60, trilho_y=930)),
                           ("sala-fundo-cel", 800, 1600, dict(escotilha=(676, 250, 92), duto_y=34, duto_x=34, trilho_y=1540))):
        d, g = sala(W, H, **kw)
        png(svg_doc(W, H, g, d), W, H, tmp / f"{nome}.png")
        Image.open(tmp / f"{nome}.png").convert("RGB").save(IMG / f"{nome}.webp", "WEBP", quality=86, method=6)
    print("ok")
