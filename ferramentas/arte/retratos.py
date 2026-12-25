"""Orca.ml · retratos (miniaturas) dos três personagens: a cabeça e a dorsal enquadradas numa plaquinha 4:3 com a base
de alumínio, recortadas das gravações grandes de img/bichos (normal, feliz, pensa). Gera img/bichos/cabeca-{quem}.webp
(o estado normal, 240×180) e cabeca-{quem}-{feliz,pensa}.webp, mais ilha-placa-assinatura.webp (300×150, certificado) (os retrato-*.webp quadrados continuam servindo a ementa). Uso: python3 retratos.py [pasta img]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

# recorte (x0, y0, x1, y1) em frações da gravação grande: o bicho INTEIRO (focinho, nadadeiras e cauda) dentro do quadro;
# a arte encaixa na plaquinha sem distorcer, centrada
RECORTE = {"orca": (.05, .03, .95, .88), "dani": (.07, .12, .90, .85), "ilha": (.05, .06, .95, .885)}
W, H, BASE = 240, 180, 14


def retrato(src, caixa, W=W, H=H):
    im = Image.open(src).convert("RGBA")
    x0, y0, x1, y1 = caixa
    arte = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
    cw, ch = W - 16, H - BASE - 14
    e = min(cw / arte.width, ch / arte.height)
    arte = arte.resize((round(arte.width * e), round(arte.height * e)), Image.LANCZOS)
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    # a plaquinha: acrílico quase invisível, filete aceso em cima e nas laterais
    d.rounded_rectangle((2, 2, W - 3, H - BASE), radius=5, fill=(10, 36, 56, 235), outline=(169, 216, 240, 150), width=1)
    d.line((8, 3, W - 9, 3), fill=(223, 243, 255, 230), width=1)
    out.alpha_composite(arte, ((W - arte.width) // 2, 6 + (ch - arte.height) // 2 + 2))
    # brilho da luz que sobe da base
    luz = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(luz).rectangle((10, H - BASE - 10, W - 10, H - BASE - 2), fill=(169, 216, 240, 90))
    out.alpha_composite(luz.filter(ImageFilter.GaussianBlur(5)))
    # a base de alumínio com a fita de LED
    for i in range(BASE):
        t = i / BASE
        c = int(185 - 120 * t)
        d.line((0, H - BASE + i, W - 1, H - BASE + i), fill=(c, c + 8, c + 14, 255))
    d.line((14, H - BASE + 2, W - 15, H - BASE + 2), fill=(230, 246, 255, 255), width=2)
    return out


if __name__ == "__main__":
    IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "img"
    for quem, caixa in RECORTE.items():
        for est in ("normal", "feliz", "pensa"):
            r = retrato(IMG / "bichos" / f"{quem}-{est}.webp", caixa)
            nome = f"cabeca-{quem}.webp" if est == "normal" else f"cabeca-{quem}-{est}.webp"
            r.save(IMG / "bichos" / nome, "WEBP", quality=90, method=6)
    # a Comandante Ilha junto da assinatura do certificado: plaquinha baixa e larga, do mesmo acrílico das outras
    retrato(IMG / "bichos" / "ilha-normal.webp", RECORTE["ilha"], 300, 150).save(IMG / "bichos" / "ilha-placa-assinatura.webp", "WEBP", quality=90, method=6)
    print("ok")
