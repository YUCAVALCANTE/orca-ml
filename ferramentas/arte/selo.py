"""Orca.ml · selo do certificado (img/selo-orca.svg), gravado a laser como as placas: só traço, nada chapado.
Anel duplo com o texto "ESTAÇÃO PELÁGICA · ORCA.ML" gravado ao redor; no miolo a orca (Orcinus orca) de perfil:
o preto é hachura que segue o corpo, o branco (mancha do olho, ventre e flanco) fica em pontilhado, a sela cinza em
pontos ralos atrás da dorsal alta com o entalhe; a caudal horizontal em perspectiva, com o lobo de lá encurtado.
Uso: python3 selo.py [pasta img]"""
import sys, random
from pathlib import Path

GELO, ESCURO = "#dff3ff", "#06182a"
f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")


def selo():
    rnd = random.Random(7)
    corpo = ("M38,82 C38,76 46,70 58,68 L66,67.5 L71,48 L73.5,47 L76,54 L74.8,56 L77.5,57 L80.5,68 "
             "C90,69 99,72.5 106,76 L113,78.4 L113,83.6 C106,85.5 98,88.5 88,90.5 C76,93 60,93 50,90.5 C43,88.6 38,86 38,82 Z")
    ventre = "M39,83 C45,84.6 52,85.6 58,88 C66,90.2 75,90.2 82,88.4 C86,84.5 89,79.5 93,77.2 C96.5,76.4 99,78 98.6,81 C98,84 95.5,86.5 92,88 C84,90.8 72,92.6 58,91.8 C48,91 41,88 39,83 Z"
    olho_m = "M47.5,76 C50,74 55,73.2 58,74.2 C57,76 53,77 49.5,77.2 Z"
    sela = "M82,68.6 C88,69.4 94,71 99,73.4 C95,74.4 89,74 84,72.6 Z"
    lobo_ca = "M112,80.5 C114,84 116.5,90 120,95.5 C121.5,97.5 123.5,98.5 125,98.6 C123.5,95.5 122.6,92.5 122.6,89.5 C122,86 121.5,83.5 122.5,81.6 C119,81.6 115.5,81.2 112,80.5 Z"
    lobo_la = "M112.5,80 C114.5,77.5 117,74 120,71.5 C121.2,70.6 122.4,70.3 123.2,70.4 C122,72.5 121.6,74.5 121.8,76.6 C122,78.6 122.4,80 122.8,81 C119.5,80.8 116,80.5 112.5,80 Z"
    peit = "M58,88 C57,92 58.5,96.5 62,99 C64.5,100.5 66.5,100 66.5,98 C65.5,94.5 63.5,91 61.5,88.6 Z"

    hach = "".join(f'<path d="M30,{f(y)} H128" stroke-width=".55" opacity="{f(.95 if y < 74 else .7 if y < 82 else .5)}"/>' for y in [44 + i * 1.6 for i in range(36)])
    pontos = []
    def pontilhar(xmin, xmax, ymin, ymax, n, op):
        for _ in range(n):
            pontos.append(f'<circle cx="{f(rnd.uniform(xmin, xmax))}" cy="{f(rnd.uniform(ymin, ymax))}" r="{f(rnd.uniform(.3, .6))}" opacity="{f(op)}"/>')
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="Selo da Estação Pelágica, Orca.ml">
  <!-- Gerado por ferramentas/arte/selo.py. Gravado como as placas: só traço e pontilhado, nada chapado. -->
  <defs>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="sc"><path d="{corpo}"/></clipPath>
    <mask id="sp" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160"><rect width="160" height="160" fill="#fff"/><path d="{ventre}" fill="#000"/><path d="{olho_m}" fill="#000"/><path d="{sela}" fill="#000"/></mask>
    <clipPath id="sv"><path d="{ventre}"/><path d="{olho_m}"/></clipPath>
    <clipPath id="ss"><path d="{sela}"/></clipPath>
    <path id="arco" d="M19,84 A61,61 0 0,1 141,84"/>
  </defs>
  <g fill="none" stroke="{GELO}" stroke-linecap="round" stroke-linejoin="round" filter="url(#sh)">
    <circle cx="80" cy="80" r="74" stroke-width="1.5"/>
    <circle cx="80" cy="80" r="70.5" stroke-width=".6" stroke-dasharray="1.2 2.2" opacity=".75"/>
    <circle cx="80" cy="80" r="48" stroke-width="1.1"/>
    <text font-family="IBM Plex Mono, monospace" font-size="8.6" letter-spacing="1.3" fill="{GELO}" stroke="none" text-anchor="middle">
      <textPath href="#arco" startOffset="50%">ESTAÇÃO PELÁGICA · ORCA.ML</textPath>
    </text>
    <path d="M80,134.5 l1.6,3.4 3.6,.4 -2.7,2.4 .8,3.6 -3.3,-1.9 -3.3,1.9 .8,-3.6 -2.7,-2.4 3.6,-.4 Z" stroke-width=".8"/>
    <circle cx="64" cy="137" r="1"/><circle cx="96" cy="137" r="1"/><path d="M50,131 Q57,136 60,136.6 M110,131 Q103,136 100,136.6" stroke-width=".7" opacity=".8"/>
    <g transform="translate(80,80) scale(.97) translate(-80,-80) translate(-4,4)">
      <path d="{lobo_la}" stroke-width=".9" opacity=".7"/>
      <g clip-path="url(#sc)"><g mask="url(#sp)">{hach}</g></g>
      <g clip-path="url(#sv)" fill="{GELO}" stroke="none" id="pv"></g>
      <path d="{corpo}" stroke-width="1.2"/>
      <path d="{ventre}" fill="{GELO}" fill-opacity=".16" stroke-width=".7" opacity=".9"/>
      <path d="{olho_m}" fill="{GELO}" fill-opacity=".16" stroke-width=".7"/>
      <path d="{sela}" stroke-width=".6" stroke-dasharray="1.4 1" opacity=".85"/>
      <path d="{peit}" stroke-width=".9"/>
      <path d="M59.5,90 L64,98 M61,89.5 L65.5,97" stroke-width=".45" opacity=".7"/>
      <path d="{lobo_ca}" stroke-width="1"/>
      <path d="M114.5,83 L122,95 M117,82.5 L123,94.5 M119.5,82.2 L122.5,89" stroke-width=".45" opacity=".75"/>
      <path d="M115,79.5 L121.5,72.5 M118,80 L122,74.5" stroke-width=".4" opacity=".6"/>
      <path d="M40,84.5 C46,86 52,85.5 57,83" stroke-width=".7"/>
      <circle cx="52" cy="79.4" r="1.1" fill="{ESCURO}" stroke-width=".7"/>
    </g>
  </g>
</svg>
'''
    pontilhar(38, 100, 72, 93, 520, .95)
    vdots = "".join(pontos); pontos.clear()
    pontilhar(82, 100, 68, 75, 40, .6)
    sdots = "".join(pontos)
    s = s.replace('<g clip-path="url(#sv)" fill="' + GELO + '" stroke="none" id="pv"></g>',
                  f'<g clip-path="url(#sv)" fill="{GELO}" stroke="none">{vdots}</g><g clip-path="url(#ss)" fill="{GELO}" stroke="none">{sdots}</g>')
    return s


if __name__ == "__main__":
    IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "img"
    (IMG / "selo-orca.svg").write_text(selo(), encoding="utf-8")
    print("ok")
