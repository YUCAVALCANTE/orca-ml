"""Orca.ml · ícones de traço (currentColor), favicon, ícone do app (512 e 180) e a imagem de compartilhamento (og.jpg).
Uso: python3 marca.py [pasta-img]"""
import sys, subprocess, tempfile
from pathlib import Path
from PIL import Image
import acrilico as A, pecas as P
from renderizar import png, svg_doc

AQUI = Path(__file__).resolve().parent
IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI.parents[1] / "img"

# 24×24, traço 1.75, pontas redondas, sem preenchimento: herdam a cor do texto (currentColor)
ICONES = {
    "alvo": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    "banco": '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13"/><path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
    "tabela": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14.5h18M9 9v11M15 9v11"/>',
    "pacote": '<path d="M12 2.8 20.5 7.3v9.4L12 21.2 3.5 16.7V7.3z"/><path d="M3.5 7.3 12 11.8l8.5-4.5M12 11.8v9.4M7.8 5l8.5 4.6"/>',
    "raio": '<path d="M13.5 2.5 5 13.5h6l-1.5 8 8.5-11h-6z"/>',
    "foguete": '<path d="M12 2.5c3.6 2.3 5.4 6 5 10.5l-2.6 3.2H9.6L7 13c-.4-4.5 1.4-8.2 5-10.5z"/><circle cx="12" cy="9.5" r="2"/><path d="M7 13l-2.5 2.8 1 3.2 4.1-2.8M17 13l2.5 2.8-1 3.2-4.1-2.8M10.5 19.5 12 22l1.5-2.5"/>',
    "pulso": '<path d="M2.5 12.5h4.2l2.1-5.5 3.6 11 2.6-7.5 1.4 2h5.1"/>',
    "engrenagens": '<circle cx="9" cy="10" r="2.6"/><path d="M9 3.8v2M9 14.2v2M2.8 10h2M13.2 10h2M4.6 5.6l1.4 1.4M12 13l1.4 1.4M4.6 14.4 6 13M12 7l1.4-1.4"/><circle cx="17" cy="17" r="1.8"/><path d="M17 13.2v1.4M17 19.4v1.4M13.2 17h1.4M19.4 17h1.4"/>',
    "lupa": '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.3 15.3 5.7 5.7"/><path d="M7.8 9a3.2 3.2 0 0 1 2.7-1.8"/>',
    "chave": '<circle cx="8" cy="15.5" r="4.5"/><circle cx="8" cy="15.5" r="1.3"/><path d="m11.3 12.3 8.7-8.8M16.5 7l2.5 2.5M14.3 9.2l1.8 1.8"/>',
    "balanca": '<path d="M12 3v17M7 20.5h10M4 7.5h16M12 3.8l-.1 0"/><path d="M6.5 7.5 3.5 14h6zM17.5 7.5 14.5 14h6z"/><path d="M3.5 14a3 2 0 0 0 6 0M14.5 14a3 2 0 0 0 6 0"/>',
    "farol": '<path d="M9.5 21 10.5 9h3l1 12z"/><path d="M8.5 9h7M10 6.5h4V9h-4zM12 6.5V4"/><path d="M15.5 5.5 21 3.5M15.5 7.8 21 9.3M8.5 5.5 3 3.5M8.5 7.8 3 9.3"/><path d="M7 21h10"/>',
    "estrela": '<path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"/>',
}


def icone_svg(corpo):
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{corpo}</svg>\n')


# a orca do favicon: silhueta lateral simplificada, mancha do olho e ventre em vazado; lê bem a 16 px
ORCA_GLIFO = ('<path d="M3.2 17.6c1.6-3.3 5.4-5.4 10.1-5.6l2-5.2c.3-.7 1.2-.6 1.3.2l.5 5.3c2.3.4 4.4 1.3 6 2.6l2.7-2.3c.5-.4 1.2.1.9.7l-1.3 3 1.3 3c.3.6-.4 1.1-.9.7l-2.7-2.2c-3.6 2.8-9.4 3.9-14.4 2.7-2.3-.5-4.1-1.4-4.9-2.3z" fill="#dff3ff"/>'
              '<ellipse cx="9.7" cy="15.4" rx="1.9" ry=".9" fill="#06182a" transform="rotate(-8 9.7 15.4)"/>'
              '<path d="M4.4 18.4c2.4 1.2 5.6 1.5 8.6 1-1.4-.6-2.4-1.3-3-2.2-1.8.6-3.7.9-5.6 1.2z" fill="#06182a"/>')


def favicon():
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#06182a"/>'
            '<rect x="1" y="1" width="30" height="30" rx="6" fill="none" stroke="#a9d8f0" stroke-opacity=".55"/>'
            f'<g transform="translate(1.2 -1.2) scale(1.02)">{ORCA_GLIFO}</g>'
            '<path d="M5 27h22" stroke="#dff3ff" stroke-width="1.6" stroke-linecap="round"/></svg>\n')


def icone_app(lado):
    """Ícone de app: uma placa quadrada que ocupa quase todo o ícone, com a Orca gravada de ponta a ponta."""
    import bichos as B
    d, g, w, h = B.orca("normal", pid="app")
    pw, ph = lado * .9, lado * .74
    e = pw * 1.02 / w
    grav = f'<g transform="translate({-pw * .01},{(ph - h * e) / 2 + ph * .04}) scale({e})">{g}</g>'
    dd, gg = A.placa("app", lado * .05, lado * .05, pw, ph, grav, semente=2, extra_defs=d, base_h=lado * .12 / (lado / 512) * (lado / 512), lascas=0, leds=("gelo", None, None))
    corpo = f'<rect width="{lado}" height="{lado}" fill="url(#mar-app)"/>' + gg
    defs = (A.defs() + dd + '<radialGradient id="mar-app" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#0f3a58"/>'
            '<stop offset="1" stop-color="#06182a"/></radialGradient>')
    return svg_doc(lado, lado, corpo, defs)


def og():
    F = (AQUI.parents[1] / "fontes").as_uri()
    d, g, W, H, by = P.placa_bicho("orca", "feliz", pid="og")
    e = 640 / W
    orca = svg_doc(round(W * e), round(H * e), f'<g transform="scale({e})">{g}</g>', A.defs() + d)
    return f"""<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:CP;src:url({F}/chakra-petch-latin-700-normal.woff2)}}
@font-face{{font-family:PX;src:url({F}/ibm-plex-sans-latin-400-normal.woff2)}}
body{{margin:0;width:1200px;height:630px;overflow:hidden;background:radial-gradient(ellipse at 70% 30%,#0f3a58,#06182a 70%);color:#e8f4ff;font-family:PX}}
.t{{position:absolute;left:70px;top:150px;width:470px}}
h1{{margin:0;font:700 104px/1 CP;color:#fff;text-shadow:0 0 18px #a9d8f099}} h1 b{{color:#a9d8f0}}
p{{margin:22px 0 0;font-size:30px;line-height:1.3;color:#dbe9f3}}
.o{{position:absolute;right:30px;bottom:56px}}
.m{{position:absolute;left:0;right:0;bottom:0;height:70px;background:linear-gradient(#22303b,#081018);border-top:2px solid #90a0ab}}
</style><div class=m></div><div class=t><h1>Orca<b>.ml</b></h1><p>Colocar e manter modelos de IA no ar: MLOps e LLMOps, na prática.</p></div>
<div class=o>{orca}</div>"""


if __name__ == "__main__":
    (IMG / "icones").mkdir(parents=True, exist_ok=True)
    for nome, corpo in ICONES.items():
        (IMG / "icones" / f"{nome}.svg").write_text(icone_svg(corpo), encoding="utf-8")
    (IMG / "favicon.svg").write_text(favicon(), encoding="utf-8")
    tmp = Path(tempfile.mkdtemp())
    png(icone_app(512), 512, 512, tmp / "i512.png")
    Image.open(tmp / "i512.png").convert("RGB").save(IMG / "icone-512.png", optimize=True)
    Image.open(tmp / "i512.png").convert("RGB").resize((180, 180), Image.LANCZOS).save(IMG / "apple-touch-icon.png", optimize=True)
    (tmp / "og.html").write_text(og(), encoding="utf-8")
    subprocess.run(["node", str(AQUI / "render.cjs"), str(tmp / "og.html"), str(tmp / "og.png"), "1200", "630", "1"], check=True)
    Image.open(tmp / "og.png").convert("RGB").save(IMG / "og.jpg", quality=88, optimize=True)
    print("ok")
