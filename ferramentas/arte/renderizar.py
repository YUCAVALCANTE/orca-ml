"""Renderiza SVGs do Orca.ml em PNG/WEBP com o Chromium (Playwright). Uso como módulo: png(svg, w, h, saida)."""
import subprocess, tempfile, os
from pathlib import Path
AQUI = Path(__file__).resolve().parent

def png(svg, w, h, saida, escala=1, transparente=False):
    html = f'<!doctype html><html><body style="margin:0;background:{"transparent" if transparente else "#06182a"}">{svg}</body></html>'
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as t:
        t.write(html); nome = t.name
    subprocess.run(["node", str(AQUI / "render.cjs"), nome, str(saida), str(w), str(h), str(escala), "1" if transparente else "0"], check=True)
    os.unlink(nome)

def svg_doc(w, h, corpo, defs=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{defs}</defs>{corpo}</svg>'
