"""Orca.ml · amostra da tela de pergunta: a sala de controle continua em volta; a pergunta é uma placa de acrílico
gravada (com o histograma gravado nela), as opções são etiquetas de acrílico em pé na bancada, cada uma com a sua
fita de LED, e a Orca (pensando) está na placa dela com a fala gravada no alto. Uso: python3 pergunta.py <saida>"""
import json, sys
from pathlib import Path
import acrilico as A
import bichos as B
from renderizar import svg_doc

RAIZ = Path(__file__).resolve().parents[2]
FONTES = RAIZ / "fontes"


def placa_orca(estado="pensa"):
    """A placa da Orca, sem texto nenhum gravado (a fala vai num balão de HTML ao lado)."""
    import pecas as P
    dd, gg, W, H, by = P.placa_bicho("orca", estado, pid="po")
    return svg_doc(W, H, gg, A.defs() + dd), W, H


def histograma(rot, series, w=640, cel=False):
    """Histograma gravado: contorno tracejado = treino; barras hachuradas = últimos 7 dias. Desenhado na largura em
    que aparece (sem escala), para os rótulos do eixo terem tamanho real: 13 px no computador, 12 px no celular."""
    fs = 12 if cel else 13
    h = 190 if cel else 230
    x0, base = 34, h - 44
    bw = (w - x0 - 12) / len(rot)
    alto = base - 14
    g = [f'<path d="M{x0 - 6},{base} H{w - 8}" stroke-width="1.3"/><path d="M{x0 - 6},{base} V10" stroke-width="1" opacity=".7"/>']
    mx = max(max(s["v"]) for s in series)
    for t in (10, 20, 30):
        y = base - t / mx * alto
        g.append(f'<path d="M{x0 - 10},{y} h4" stroke-width="1"/><text x="{x0 - 13}" y="{y + 4}" font-size="{fs}" text-anchor="end" font-family="IBM Plex Mono" fill="currentColor" stroke="none">{t}</text>')
    for i, r in enumerate(rot):
        x = x0 + i * bw
        a, b = series[0]["v"][i], series[1]["v"][i]
        ha, hb = a / mx * alto, b / mx * alto
        g.append(f'<rect x="{x + bw * .5}" y="{base - hb}" width="{bw * .38}" height="{hb}" fill="currentColor" stroke="none" opacity=".45"/>')
        g.append("".join(f'<path d="M{x + bw * .5},{base - k * 4 - 2} h{bw * .38}" stroke-width=".7" opacity=".8"/>' for k in range(int(hb / 4))))
        g.append(f'<path d="M{x + bw * .1},{base} V{base - ha} H{x + bw * .46} V{base}" stroke-width="1.5" stroke-dasharray="5 3"/>')
        g.append(f'<text x="{x + bw * .48}" y="{base + 19}" font-size="{fs}" text-anchor="middle" font-family="IBM Plex Mono" fill="currentColor" stroke="none">{r}</text>')
    g.append(f'<text x="{(x0 + w) / 2}" y="{h - 4}" font-size="{fs}" text-anchor="middle" font-family="IBM Plex Sans" fill="currentColor" stroke="none" opacity=".9">velocidade relatada (nós)</text>')
    g.append(f'<text x="{x0 + 6}" y="12" font-size="{fs}" font-family="IBM Plex Sans" fill="currentColor" stroke="none" opacity=".9">% dos registros</text>')
    gg = f'<g filter="url(#gv)" fill="none" stroke="{A.NUCLEO}" color="{A.NUCLEO}">{"".join(g)}</g>'
    return gg, w, h


AMOSTRA_TRACEJADO = '<svg width="26" height="16" aria-hidden="true"><path d="M2,15 V2 H24 V15" fill="none" stroke="#e6f6ff" stroke-width="1.6" stroke-dasharray="4 2.5"/></svg>'
AMOSTRA_HACHURA = ('<svg width="26" height="16" aria-hidden="true"><rect x="2" y="2" width="22" height="14" fill="#e6f6ff" opacity=".45"/>'
                   + "".join(f'<path d="M2,{3 + k * 4} h22" stroke="#e6f6ff" stroke-width=".8"/>' for k in range(4)) + '</svg>')


def html(largura):
    cel = largura < 600
    J = json.loads((RAIZ / "conteudo" / "jogo.json").read_text(encoding="utf-8"))
    m = J["missoes"]["m07c"]
    e = m["etapas"][0]
    ctx = e["contexto"][0]
    po, pw, ph = placa_orca("pensa")
    gg, hw, hh = histograma(ctx["rotulos"], ctx["series"], w=330 if cel else 660, cel=cel)
    hist = svg_doc(hw, hh, gg, A.defs())
    s0, s1 = ctx["series"][0]["nome"]["pt"], ctx["series"][1]["nome"]["pt"]
    opcoes = "".join(
        f'<label class="etiqueta{" escolhida" if i == 1 else ""}"><span class="vidro"><b class="letra">{"ABC"[i]}</b>'
        f'<span>{o["texto"]["pt"]}</span></span><span class="base" aria-hidden="true"><i></i></span></label>'
        for i, o in enumerate(e["opcoes"]))
    fonte = lambda n: (FONTES / n).as_uri()
    pista = e["pistas"][0]["pt"]
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{{font-family:"Chakra Petch";src:url({fonte('chakra-petch-latin-700-normal.woff2')}) format('woff2');font-weight:700}}
@font-face{{font-family:"IBM Plex Sans";src:url({fonte('ibm-plex-sans-latin-400-normal.woff2')}) format('woff2');font-weight:400}}
@font-face{{font-family:"IBM Plex Sans";src:url({fonte('ibm-plex-sans-latin-600-normal.woff2')}) format('woff2');font-weight:600}}
@font-face{{font-family:"IBM Plex Mono";src:url({fonte('ibm-plex-mono-latin-400-normal.woff2')}) format('woff2');font-weight:400}}
@font-face{{font-family:"IBM Plex Mono";src:url({fonte('ibm-plex-mono-latin-600-normal.woff2')}) format('woff2');font-weight:600}}
:root{{--fundo:#06182a;--nucleo:#dff3ff;--halo:#a9d8f0;--ambar:#ffb36b;--certo:#7fe0c4;--tinta:#e8f4ff;--suave:#b9c9d8;--alu:#8b98a4}}
*{{box-sizing:border-box}}
body{{margin:0;min-height:100vh;color:var(--tinta);font:400 17px/1.5 "IBM Plex Sans",system-ui,sans-serif;overflow-x:hidden;background:#06182a}}
.mar{{position:fixed;inset:0;background:linear-gradient(#0f3a58,#0a2a42 45%,#06182a 85%);overflow:hidden}}
.mar::before{{content:"";position:absolute;inset:0;background:
  radial-gradient(1.4px 1.4px at 12% 30%,#bfe8ff88,transparent),radial-gradient(1.2px 1.2px at 32% 60%,#bfe8ff66,transparent),
  radial-gradient(1.6px 1.6px at 58% 22%,#bfe8ff77,transparent),radial-gradient(1.2px 1.2px at 78% 50%,#bfe8ff55,transparent),
  linear-gradient(105deg,transparent 30%,#6aa8ff14 34%,transparent 40%,transparent 62%,#6aa8ff12 66%,transparent 72%)}}
.mesa{{position:fixed;inset:auto 0 0 0;height:{'84px' if cel else '120px'};background:linear-gradient(#22303b,#121d26 8%,#081018);border-top:1.6px solid #90a0ab}}
header{{position:relative;z-index:3;display:flex;align-items:center;gap:14px;padding:10px {'14px' if cel else '28px'};background:#06182ae6;border-bottom:1px solid #e8f4ff1f}}
.voltar-cf{{color:var(--tinta);text-decoration:none;font-weight:600;font-size:15px;border:1px solid #e8f4ff38;border-radius:999px;padding:6px 12px}}
.marca{{font:700 20px "Chakra Petch";color:var(--tinta)}} .marca b{{color:var(--halo)}}
.fechar{{margin-left:auto;width:40px;height:40px;border-radius:50%;border:1px solid #e8f4ff38;background:none;color:var(--tinta);font-size:18px}}
.progresso{{position:relative;z-index:3;display:flex;align-items:center;gap:12px;margin:10px {'14px' if cel else '28px'} 0}}
.trilho{{flex:1;height:12px;border-radius:3px;background:linear-gradient(#b9c4cd,#55626d 55%,#2a343d);padding:3px 6px}}
.trilho i{{display:block;height:100%;width:60%;border-radius:2px;background:var(--nucleo);box-shadow:0 0 8px 2px var(--halo),0 0 18px #a9d8f099}}
.contador{{flex:none;font:600 14px "IBM Plex Mono";color:var(--tinta);min-width:3.2em;text-align:right}}
main{{position:relative;z-index:2;display:grid;grid-template-columns:{'1fr' if cel else '340px 1fr'};gap:{'12px' if cel else '20px 28px'};align-items:center;
  padding:{'12px 14px 104px' if cel else '22px 28px 150px'};max-width:1180px;margin:auto}}
.lado{{display:flex;flex-direction:{'row' if cel else 'column'};gap:{'10px' if cel else '14px'};align-items:{'center' if cel else 'stretch'}}}
.orca{{margin:0;{'flex:0 0 124px' if cel else ''}}} .orca svg{{width:100%;height:auto;display:block}}
/* o balão da Orca: texto do jogo (não gravado), contraste 13:1 */
.balao{{position:relative;margin:0;padding:{'10px 12px' if cel else '14px 18px'};background:#0b2a3f;border:1.5px solid var(--ambar);border-radius:12px;
  font:600 {'16px' if cel else '17px'}/1.4 "IBM Plex Sans";color:#fff4e8}}
.balao::after{{content:"";position:absolute;{'left:-9px;top:50%;margin-top:-8px;border-width:8px 9px 8px 0;border-color:transparent var(--ambar)' if cel else 'left:40px;bottom:-10px;border-width:10px 9px 0;border-color:var(--ambar) transparent'};border-style:solid}}
.balao b{{display:block;font:600 13px "IBM Plex Mono";letter-spacing:.1em;text-transform:uppercase;color:var(--ambar);margin-bottom:2px}}
.placa{{position:relative;padding:{'14px 14px 12px' if cel else '22px 26px 18px'};color:var(--nucleo);
  background:linear-gradient(0deg,#a9d8f024,#a9d8f00a 40%,#a9d8f005);
  clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%,0 10px);
  box-shadow:inset 0 2px 0 #dff3ffe6,inset 0 0 0 1px #dff3ff55}}
.kicker{{margin:0 0 6px;font:600 13px "IBM Plex Mono";letter-spacing:.12em;text-transform:uppercase;color:var(--halo)}}
h1{{margin:0 0 8px;font:700 {'19px' if cel else '26px'}/1.25 "Chakra Petch";color:#fff;text-shadow:0 0 10px #a9d8f088}}
.hist svg{{width:100%;height:auto;display:block;margin-top:4px}}
.legenda{{display:flex;flex-wrap:wrap;gap:6px 18px;margin:6px 0 0;font-size:{'14px' if cel else '15px'};color:var(--tinta)}}
.legenda span{{display:inline-flex;align-items:center;gap:8px}}
.pe{{height:16px;margin:0 -14px;border-radius:3px;background:linear-gradient(#b9c4cd,#7f8c97 18%,#55626d 55%,#2a343d);position:relative}}
.pe::before{{content:"";position:absolute;left:14px;right:14px;top:3px;height:3px;background:var(--nucleo);box-shadow:0 0 8px 2px var(--halo)}}
.opcoes{{grid-column:1/-1;display:grid;grid-template-columns:{'1fr' if cel else 'repeat(3,1fr)'};gap:{'10px' if cel else '22px'};margin-top:{'2px' if cel else '8px'}}}
.etiqueta{{display:flex;flex-direction:column;cursor:pointer}}
.etiqueta .vidro{{position:relative;display:flex;gap:12px;align-items:flex-start;padding:{'9px 12px' if cel else '16px 16px 18px'};color:#dbe9f3;
  background:linear-gradient(0deg,#a9d8f014,#a9d8f005);clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%,0 8px);
  box-shadow:inset 0 1.5px 0 #dff3ff99,inset 0 0 0 1px #dff3ff33;font-size:{'15px' if cel else '16px'};line-height:1.4}}
.letra{{flex:none;display:grid;place-items:center;width:30px;height:30px;border:1.5px solid #dff3ffaa;border-radius:4px;font:600 14px "IBM Plex Mono";color:var(--nucleo)}}
.etiqueta .base{{height:12px;margin:0 -8px;border-radius:3px;background:linear-gradient(#b9c4cd,#55626d 55%,#2a343d);position:relative}}
.etiqueta .base i{{position:absolute;left:12px;right:12px;top:2px;height:3px;background:#0b141b}}
.escolhida .vidro{{color:#fff;background:linear-gradient(0deg,#a9d8f04d,#a9d8f014 60%,#a9d8f008);box-shadow:inset 0 2px 0 #fff,inset 0 0 0 1.5px #dff3ffcc,inset 0 -20px 30px -10px #a9d8f066}}
.escolhida .letra{{background:var(--nucleo);color:#06182a;box-shadow:0 0 12px var(--halo)}}
.escolhida .base i{{background:var(--nucleo);box-shadow:0 0 8px 2px var(--halo),0 -6px 16px var(--halo)}}
footer{{position:fixed;z-index:4;inset:auto 0 0 0;display:flex;gap:12px;justify-content:flex-end;align-items:center;padding:{'10px 14px calc(10px + env(safe-area-inset-bottom))' if cel else '18px 28px'};background:linear-gradient(#05121f00,#05121f 30%)}}
.btn{{font:600 17px "IBM Plex Sans";border-radius:10px;padding:{'12px 18px' if cel else '14px 22px'};border:0}}
.pista{{background:none;color:var(--tinta);border:1px solid #e8f4ff55}}
/* Verificar: alumínio apagado sem escolha; com uma opção escolhida, acende no gelo (a cor de destaque) */
.verificar{{{'flex:1' if cel else 'min-width:240px'};color:#4b5863;background:linear-gradient(#5b6873,#3c4851);box-shadow:inset 0 -4px 0 #2a343d}}
.verificar.pronto{{color:#06182a;background:linear-gradient(#ffffff,#dff3ff 50%,#b6dcf2);box-shadow:inset 0 -4px 0 #a9d8f0,0 0 0 2px #dff3ff55,0 0 22px #a9d8f099}}
</style></head><body>
<div class="mar" aria-hidden="true"></div><div class="mesa" aria-hidden="true"></div>
<header><a class="voltar-cf" href="#">‹ {'' if cel else 'Code Fauna'}</a><span class="marca">Orca<b>.ml</b></span><button class="fechar" aria-label="Sair">✕</button></header>
<div class="progresso"><div class="trilho" role="progressbar" aria-valuenow="3" aria-valuemin="0" aria-valuemax="5" aria-label="Etapa 3 de 5"><i></i></div><span class="contador">3/5</span></div>
<main>
  <div class="lado">
    {'' if cel else f'<p class="balao"><b>Pista</b>{pista}</p>'}
    <figure class="orca">{po}</figure>
    {f'<p class="balao"><b>Pista</b>{pista}</p>' if cel else ''}
  </div>
  <section>
    <div class="placa">
      <p class="kicker">Mundo 7 · Monitor{'' if cel else ' · o modelo silencioso'}</p>
      <h1>{e["enunciado"]["pt"]}</h1>
      <div class="hist">{hist}</div>
      <p class="legenda"><span>{AMOSTRA_TRACEJADO}{s0}</span><span>{AMOSTRA_HACHURA}{s1}</span></p>
    </div>
    <div class="pe" aria-hidden="true"></div>
  </section>
  <div class="opcoes" role="radiogroup">{opcoes}</div>
</main>
<footer><button class="btn pista">Pista</button><button class="btn verificar pronto">Verificar</button></footer>
</body></html>"""


if __name__ == "__main__":
    import subprocess
    saida = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/cap")
    for nome, w, h in (("pergunta-desktop", 1280, 900), ("pergunta-celular", 390, 844), ("pergunta-celular-longa", 390, 1300)):
        arq = saida / f"{nome}.html"
        arq.write_text(html(w), encoding="utf-8")
        subprocess.run(["node", str(Path(__file__).parent / "render.cjs"), str(arq), str(saida / f"{nome}.png"), str(w), str(h), "1"], check=True)
    print("ok")
