"""Orca.ml · gera as peças que o jogo usa, com os nomes exatos, em img/ (ou na pasta dada).
Uso: python3 pecas_jogo.py [pasta-img]
  cena-fundo.webp (1440×860) e cena-fundo-cel.webp (860×860): a sala sem os bichos; cena-lugares.json diz onde pô-los
  bichos/{orca,dani,ilha}-{normal,feliz,pensa}.webp: fundo transparente, mesma linha de base; orca 640 px, outros 420 px
  bichos/{...}-fundo.webp: as mesmas com o fundo da placa (para fundos claros ou e-mail)
  bichos/retrato-{orca,dani,ilha}.webp: 160×160 com o fundo da placa
  mapa-fundo.webp (1440×1100), mapa-fundo-cel.webp (780×2000), mapa-paradas.json (em mapa.py)
  icones/*.svg, favicon.svg, icone-512.png, apple-touch-icon.png, og.jpg (em marca.py)"""
import json, sys, tempfile
from pathlib import Path
from PIL import Image
import acrilico as A, bichos as B, cena as C, pecas as P
from renderizar import png, svg_doc

AQUI = Path(__file__).resolve().parent
IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI.parents[1] / "img"
TMP = Path(tempfile.mkdtemp())


def webp(src, dst, largura=None, alto=None, q=90):
    im = Image.open(src)
    if largura:
        im = im.resize((largura, alto or round(im.height * largura / im.width)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=q, method=6)


def cenas():
    for lay, nome in (("desktop", "cena-fundo"), ("celular", "cena-fundo-cel")):
        W, H, D, G = C.cena(lay, com_bichos=False)
        png(svg_doc(W, H, G, D), W, H, TMP / f"{nome}.png")
        webp(TMP / f"{nome}.png", IMG / f"{nome}.webp", q=88)
    (IMG / "cena-lugares.json").write_text(json.dumps(C.lugares(), ensure_ascii=False, indent=1), encoding="utf-8")


LARG = {"orca": 640, "dani": 420, "ilha": 420}


def bichos():
    (IMG / "bichos").mkdir(parents=True, exist_ok=True)
    base = {}
    for nome in ("orca", "dani", "ilha"):
        for est in ("normal", "feliz", "pensa"):
            for fundo in (False, True):
                d, g, W, H, by = P.placa_bicho(nome, est, fundo=fundo)
                arq = TMP / f"{nome}-{est}-{int(fundo)}.png"
                png(svg_doc(W, H, g, A.defs() + d), W, H, arq, escala=2, transparente=not fundo)
                sufixo = "-fundo" if fundo else ""
                webp(arq, IMG / "bichos" / f"{nome}-{est}{sufixo}.webp", LARG[nome], round(H * LARG[nome] / W))
            base[nome] = {"largura": LARG[nome], "altura": round(H * LARG[nome] / W), "base": round(by * LARG[nome] / W, 1)}
    (IMG / "bichos" / "medidas.json").write_text(json.dumps(base, indent=1), encoding="utf-8")


# recorte da cabeça de cada bicho para o retrato: (x, y, lado) na caixa da gravura
CABECA = {"orca": (6, 92, 300), "dani": (4, 30, 230), "ilha": (-8, 40, 320)}


def retratos():
    for nome in ("orca", "dani", "ilha"):
        d, g, w, h = P.FN[nome]("normal", pid=f"rt-{nome}")
        cx, cy, lado = CABECA[nome]
        pw, ph = 140, 122
        e = pw / lado
        grav = f'<g transform="scale({e}) translate({-cx},{-cy})">{g}</g>'
        dd, gg = A.placa(f"rt-{nome}", 10, 8, pw, ph, grav, semente=5, extra_defs=d, base_h=22, leds=("gelo", None, None), lascas=0)
        corpo = f'<rect width="160" height="160" fill="{A.FUNDO}"/>' + gg
        arq = TMP / f"retrato-{nome}.png"
        png(svg_doc(160, 160, corpo, A.defs() + dd), 160, 160, arq, escala=2)
        webp(arq, IMG / "bichos" / f"retrato-{nome}.webp", 160, 160)


# fichas da ementa: as três placas no MESMO tamanho (a gravura de cada bicho cabe dentro, centrada e pousada na base)
FICHA_W, FICHA_H, FICHA_PX = 600, 330, 480


def fichas():
    (IMG / "bichos").mkdir(parents=True, exist_ok=True)
    for nome in ("orca", "dani", "ilha"):
        d, g, w, h = P.FN[nome]("normal", pid=f"ficha-{nome}")
        esc = min((FICHA_W - 56) / w, (FICHA_H - 34) / h)
        if nome == "dani":
            esc *= .82   # filhote: menor que a jubarte e a orca, como na cena
        tx, ty = (FICHA_W - w * esc) / 2, FICHA_H - h * esc - 10
        grav = f'<g transform="translate({tx:.1f},{ty:.1f}) scale({esc:.4f})">{g}</g>'
        dd, gg = A.placa(f"ficha-{nome}", P.MARGEM_X, P.MARGEM_Y, FICHA_W, FICHA_H, grav, semente=3, extra_defs=d, base_h=P.BASE_H, leds=("gelo", None, None))
        W = FICHA_W + 2 * P.MARGEM_X
        H = P.MARGEM_Y + FICHA_H - 6 + P.BASE_H + 12
        arq = TMP / f"ficha-{nome}.png"
        png(svg_doc(W, H, gg, A.defs() + dd), W, H, arq, escala=2, transparente=True)
        webp(arq, IMG / "bichos" / f"{nome}-ficha.webp", FICHA_PX, round(H * FICHA_PX / W))


if __name__ == "__main__":
    (IMG / "bichos").mkdir(parents=True, exist_ok=True)
    quais = sys.argv[2:] or ["cenas", "bichos", "retratos"]
    for q in quais:
        globals()[q]()
    print("peças em", IMG)
