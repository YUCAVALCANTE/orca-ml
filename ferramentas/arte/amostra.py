"""Orca.ml · monta a amostra de arte: cena (computador e celular), placas dos três bichos em três estados, tela de
pergunta, e as pranchas de revisão amostra-desktop.png e amostra-celular.png. Uso: python3 amostra.py <pasta-de-saída>"""
import subprocess, sys
from pathlib import Path
from PIL import Image
import acrilico as A, bichos as B, cena as C, pergunta as P
from renderizar import png, svg_doc

AQUI = Path(__file__).resolve().parent
S = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/cap/amostra"); S.mkdir(parents=True, exist_ok=True)
(S / "bichos").mkdir(exist_ok=True)

# 1) cena
for lay in ("desktop", "celular"):
    W, H, D, G = C.cena(lay)
    svg = svg_doc(W, H, G, D)
    (S / f"cena-{lay}.svg").write_text(svg, encoding="utf-8")
    png(svg, W, H, S / f"cena-{lay}.png")
    Image.open(S / f"cena-{lay}.png").save(S / f"cena-{lay}.webp", quality=86)

# 2) placas dos bichos, fundo transparente, nos três estados
for nome, fn in (("orca", B.orca), ("dani", B.foca), ("ilha", B.jubarte)):
    for est in ("normal", "feliz", "pensa"):
        d, g, w, h = fn(est, pid=f"{nome}-{est}")
        dd, gg = A.placa(f"{nome}-{est}", 24, 10, w, h, g, semente=3, extra_defs=d, brilho={"feliz": 1.4, "pensa": .72}.get(est, 1))
        W, Hh = w + 60, h + 80
        svg = svg_doc(W, Hh, gg, A.defs() + dd)
        (S / "bichos" / f"{nome}-{est}.svg").write_text(svg, encoding="utf-8")
        arq = S / "bichos" / f"{nome}-{est}.png"
        png(svg, W, Hh, arq, escala=1, transparente=True)
        Image.open(arq).save(S / "bichos" / f"{nome}-{est}.webp", quality=88)

# 3) tela de pergunta
for nome, w, h in (("pergunta-desktop", 1280, 900), ("pergunta-celular", 390, 844)):
    arq = S / f"{nome}.html"
    arq.write_text(P.html(w), encoding="utf-8")
    subprocess.run(["node", str(AQUI / "render.cjs"), str(arq), str(S / f"{nome}.png"), str(w), str(h), "1"], check=True)

# 4) pranchas de revisão
F = (AQUI.parents[1] / "fontes").as_uri()
css = f"""@font-face{{font-family:'Chakra Petch';src:url({F}/chakra-petch-latin-700-normal.woff2)}}
@font-face{{font-family:'Plex';src:url({F}/ibm-plex-sans-latin-400-normal.woff2)}}
body{{margin:0;background:#06182a;color:#e8f4ff;font:15px Plex,sans-serif}} h2{{font:700 22px 'Chakra Petch';margin:22px 28px 8px;color:#fff}}
.fila{{display:flex;gap:18px;padding:0 28px;align-items:flex-end}} figure{{margin:0;text-align:center}} figcaption{{color:#b9c9d8;font-size:14px;margin-top:4px}}
img{{display:block}}"""
u = lambda p: (S / p).as_uri()
desk = f"""<!doctype html><meta charset=utf-8><style>{css}</style>
<h2>Orca.ml · acrílico gravado a laser, aceso pela borda · sala de controle da Estação Pelágica</h2>
<img src="{u('cena-desktop.png')}" width="1440" height="860">
<h2>Os bichos, cada um numa placa</h2>
<div class="fila">
<figure><img src="{u('bichos/orca-normal.png')}" width="520"><figcaption>Guia · orca (<i>Orcinus orca</i>)</figcaption></figure>
<figure><img src="{u('bichos/ilha-normal.png')}" width="500"><figcaption>Comandante Ilha, mentora de campo · jubarte (<i>Megaptera novaeangliae</i>)</figcaption></figure>
<figure><img src="{u('bichos/dani-normal.png')}" width="300"><figcaption>Dani, aprendiz · foca-comum filhote (<i>Phoca vitulina</i>)</figcaption></figure>
</div>
<h2>A Orca reage: normal, feliz (acerto) e pensando (erro ou dica)</h2>
<div class="fila">
<figure><img src="{u('bichos/orca-normal.png')}" width="420"><figcaption>normal</figcaption></figure>
<figure><img src="{u('bichos/orca-feliz.png')}" width="420"><figcaption>feliz</figcaption></figure>
<figure><img src="{u('bichos/orca-pensa.png')}" width="420"><figcaption>pensando</figcaption></figure>
</div>
<h2>Tela de pergunta (mundo 7, incidente "o modelo silencioso")</h2>
<div style="padding:0 80px 30px"><img src="{u('pergunta-desktop.png')}" width="1280" height="900"></div>"""
(S / "prancha-desktop.html").write_text(desk, encoding="utf-8")
cel = f"""<!doctype html><meta charset=utf-8><style>{css} .col{{display:flex;flex-direction:column;gap:10px}}</style>
<h2>Orca.ml no celular</h2>
<div class="fila" style="align-items:flex-start">
<div class="col"><img src="{u('cena-celular.png')}" width="390" height="390"><figcaption>Abertura (cena quadrada própria do celular)</figcaption>
<img src="{u('bichos/orca-feliz.png')}" width="390"><figcaption>Orca feliz no acerto</figcaption>
<div style="display:flex;gap:8px"><img src="{u('bichos/ilha-normal.png')}" width="220"><img src="{u('bichos/dani-normal.png')}" width="160"></div></div>
<div class="col"><img src="{u('pergunta-celular.png')}" width="390" height="844" style="border:1px solid #e8f4ff33"><figcaption>Pergunta, 390 × 844</figcaption></div>
</div>"""
(S / "prancha-celular.html").write_text(cel, encoding="utf-8")
subprocess.run(["node", str(AQUI / "render.cjs"), str(S / "prancha-desktop.html"), str(S / "amostra-desktop.png"), "1440", "2620", "1"], check=True)
subprocess.run(["node", str(AQUI / "render.cjs"), str(S / "prancha-celular.html"), str(S / "amostra-celular.png"), "870", "960", "1"], check=True)
print("amostra pronta em", S)
