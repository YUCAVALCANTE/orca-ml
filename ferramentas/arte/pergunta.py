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


def placa_orca(fala, estado="pensa"):
    d, g, w, h = B.orca(estado, pid="po")
    if not fala:
        dd, gg = A.placa("po", 0, 0, w, h, g, semente=4, extra_defs=d, brilho=.72)
        return svg_doc(w + 40, h + 34, f'<g transform="translate(14,4)">{gg}</g>', A.defs() + dd), w + 40, h + 34
    # a fala da Orca gravada no alto da placa dela, em letras de laser
    linhas = fala
    txt = "".join(f'<text x="36" y="{58 + i * 42}" font-family="IBM Plex Sans" font-weight="600" font-size="34" fill="currentColor" stroke="none">{t}</text>'
                  for i, t in enumerate(linhas))
    g2 = f'<g transform="translate(0,60)">{g}</g>' + txt
    dd, gg = A.placa("po", 0, 0, w, h + 60, g2, semente=4, extra_defs=d, brilho=.8)
    return svg_doc(w + 40, h + 60 + 34, f'<g transform="translate(14,4)">{gg}</g>', A.defs() + dd), w + 40, h + 94


def histograma(rot, series):
    w, h = 560, 190
    x0, base, bw = 30, 150, (560 - 60) / len(rot)
    g = [f'<path d="M20,{base} H{w - 20}" stroke-width="1.2"/>']
    mx = max(max(s["v"]) for s in series)
    for i, r in enumerate(rot):
        x = x0 + i * bw
        a, b = series[0]["v"][i], series[1]["v"][i]
        ha, hb = a / mx * 118, b / mx * 118
        g.append(f'<rect x="{x + bw * .5}" y="{base - hb}" width="{bw * .38}" height="{hb}" fill="currentColor" stroke="none" opacity=".5"/>')
        g.append("".join(f'<path d="M{x + bw * .5},{base - k * 4 - 2} h{bw * .38}" stroke-width=".6" opacity=".7"/>' for k in range(int(hb / 4))))
        g.append(f'<path d="M{x + bw * .1},{base} V{base - ha} H{x + bw * .46} V{base}" stroke-width="1.3" stroke-dasharray="4 2"/>')
        g.append(f'<text x="{x + bw * .48}" y="{base + 20}" font-size="13" text-anchor="middle" font-family="IBM Plex Mono" fill="currentColor" stroke="none">{r}</text>')
    gg = f'<g filter="url(#gv)" fill="none" stroke="{A.NUCLEO}" color="{A.NUCLEO}">{"".join(g)}</g>'
    return "", gg, w, h


def html(largura):
    cel = largura < 600
    J = json.loads((RAIZ / "conteudo" / "jogo.json").read_text(encoding="utf-8"))
    m = J["missoes"]["m07c"]
    e = m["etapas"][0]
    ctx = e["contexto"][0]
    po, pw, ph = placa_orca([] if cel else ["Separe o que foi medido", "do que foi suposto."])
    dd, gg, hw, hh = histograma(ctx["rotulos"], ctx["series"])
    hist = svg_doc(hw, hh, gg, A.defs() + dd)
    opcoes = "".join(
        f'<label class="etiqueta{" escolhida" if i == 1 else ""}"><span class="vidro"><b class="letra">{"ABC"[i]}</b>'
        f'<span>{o["texto"]["pt"]}</span></span><span class="base" aria-hidden="true"><i></i></span></label>'
        for i, o in enumerate(e["opcoes"]))
    fonte = lambda n: (FONTES / n).as_uri()
    return f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{{font-family:"Chakra Petch";src:url({fonte('chakra-petch-latin-700-normal.woff2')}) format('woff2');font-weight:700}}
@font-face{{font-family:"IBM Plex Sans";src:url({fonte('ibm-plex-sans-latin-400-normal.woff2')}) format('woff2');font-weight:400}}
@font-face{{font-family:"IBM Plex Sans";src:url({fonte('ibm-plex-sans-latin-600-normal.woff2')}) format('woff2');font-weight:600}}
@font-face{{font-family:"IBM Plex Mono";src:url({fonte('ibm-plex-mono-latin-400-normal.woff2')}) format('woff2');font-weight:400}}
@font-face{{font-family:"IBM Plex Mono";src:url({fonte('ibm-plex-mono-latin-600-normal.woff2')}) format('woff2');font-weight:600}}
:root{{--fundo:#06182a;--nucleo:#d9fff4;--halo:#3ee8b5;--ambar:#ffb36b;--tinta:#e8f4ff;--suave:#b9c9d8}}
*{{box-sizing:border-box}}
body{{margin:0;min-height:100vh;color:var(--tinta);font:400 17px/1.5 "IBM Plex Sans",system-ui,sans-serif;overflow-x:hidden;
  background:linear-gradient(#0b2a42 0,#071d31 38%,#06182a 39%,#05121f 100%)}}
/* a janela do mar atrás de tudo: faixa de cima */
.mar{{position:fixed;inset:0 0 auto 0;height:{'100%' if cel else '534px'};background:linear-gradient(#0f3a58,#0a2a42 60%,#08223a);overflow:hidden;{'' if cel else 'border-bottom:14px solid #1a2833;box-shadow:0 2px 0 #7d8b96'}}}
.mar::before{{content:"";position:absolute;inset:0;background:
  radial-gradient(1.4px 1.4px at 12% 30%,#bfe8ff88,transparent),radial-gradient(1.2px 1.2px at 32% 60%,#bfe8ff66,transparent),
  radial-gradient(1.6px 1.6px at 58% 22%,#bfe8ff77,transparent),radial-gradient(1.2px 1.2px at 78% 50%,#bfe8ff55,transparent),
  radial-gradient(1.4px 1.4px at 90% 18%,#bfe8ff66,transparent),radial-gradient(1px 1px at 44% 80%,#bfe8ff66,transparent),
  linear-gradient(105deg,transparent 30%,#6aa8ff14 34%,transparent 40%,transparent 62%,#6aa8ff12 66%,transparent 72%)}}
.mesa{{position:fixed;inset:auto 0 0 0;height:{'96px' if cel else '198px'};background:linear-gradient(#22303b,#121d26 8%,#081018);border-top:1.6px solid #90a0ab}}
header{{position:relative;z-index:3;display:flex;align-items:center;gap:14px;padding:12px {'14px' if cel else '28px'};background:#06182ae6;border-bottom:1px solid #e8f4ff1f}}
.voltar-cf{{color:var(--tinta);text-decoration:none;font-weight:600;font-size:15px;border:1px solid #e8f4ff38;border-radius:999px;padding:6px 12px}}
.marca{{font:700 20px "Chakra Petch";color:var(--tinta)}} .marca b{{color:var(--halo)}}
.fechar{{margin-left:auto;width:40px;height:40px;border-radius:50%;border:1px solid #e8f4ff38;background:none;color:var(--tinta);font-size:18px}}
/* barra de progresso = trilho de alumínio com a fita de LED acesa até onde você chegou */
.trilho{{position:relative;z-index:3;margin:10px {'14px' if cel else '28px'} 0;height:12px;border-radius:3px;background:linear-gradient(#b9c4cd,#55626d 55%,#2a343d);padding:3px 6px}}
.trilho i{{display:block;height:100%;width:60%;border-radius:2px;background:var(--nucleo);box-shadow:0 0 8px 2px var(--halo),0 0 18px var(--halo)}}
.trilho span{{position:absolute;right:6px;top:-22px;font:600 12px "IBM Plex Mono";color:var(--suave)}}
main{{position:relative;z-index:2;display:grid;grid-template-columns:{'1fr' if cel else '390px 1fr'};column-gap:{'14px' if cel else '22px'};padding:{'10px 14px 120px' if cel else '18px 28px 140px'};max-width:1280px;margin:auto}}
.linha-placas{{display:contents}} .opcoes{{grid-column:1/-1}}
.orca{{align-self:end;{'width:46%;float:left;margin:0 10px 0 -6px' if cel else 'margin:0 0 -16px -12px'}}} .orca svg{{width:100%;height:auto;display:block}}
/* a pergunta gravada numa placa grande */
.placa{{position:relative;padding:{'18px 16px 16px' if cel else '24px 28px 22px'};color:var(--nucleo);
  background:linear-gradient(0deg,#3ee8b524,#3ee8b50a 40%,#3ee8b505);
  clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%,0 10px);
  box-shadow:inset 0 2px 0 #d9fff4e6,inset 0 0 0 1px #d9fff455}}
.placa::before{{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 52%,#cfe9ff0d 56%,transparent 64%)}}
.kicker{{margin:0 0 6px;font:600 12px "IBM Plex Mono";letter-spacing:.14em;text-transform:uppercase;color:var(--halo)}}
h1{{margin:0 0 8px;font:700 {'20px' if cel else '28px'}/1.2 "Chakra Petch";color:#fff;text-shadow:0 0 10px #3ee8b5aa}}
.placa p.leg{{margin:6px 0 0;font-size:14px;color:var(--suave)}}
.hist svg{{width:100%;height:auto;display:block;margin-top:4px;{'max-height:120px' if cel else ''}}}
.topo-cel{{display:flow-root;margin-bottom:6px}}
.fala{{margin:10px 0 0;font:600 15px/1.35 "IBM Plex Sans";color:var(--nucleo);text-shadow:0 0 8px #3ee8b599;border-left:2px solid var(--halo);padding-left:10px}}
.pe{{height:16px;margin:0 -14px;border-radius:3px;background:linear-gradient(#b9c4cd,#7f8c97 18%,#55626d 55%,#2a343d);position:relative}}
.pe::before{{content:"";position:absolute;left:14px;right:14px;top:3px;height:3px;background:var(--nucleo);box-shadow:0 0 8px 2px var(--halo)}}
/* as opções: etiquetas de acrílico em pé, cada uma com a sua base; a escolhida acende a fita de LED */
.opcoes{{display:grid;grid-template-columns:{'1fr' if cel else 'repeat(3,1fr)'};gap:{'10px' if cel else '22px'};margin-top:{'12px' if cel else '30px'}}}
.etiqueta{{display:flex;flex-direction:column;cursor:pointer}}
.etiqueta .vidro{{position:relative;display:flex;gap:12px;align-items:flex-start;padding:{'10px 12px' if cel else '16px 16px 18px'};min-height:{'0' if cel else '118px'};color:#d4ecef;
  background:linear-gradient(0deg,#3ee8b514,#3ee8b505);clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%,0 8px);
  box-shadow:inset 0 1.5px 0 #d9fff499,inset 0 0 0 1px #d9fff433;font-size:{'15px' if cel else '16px'};line-height:1.4}}
.letra{{flex:none;display:grid;place-items:center;width:30px;height:30px;border:1.5px solid #d9fff4aa;border-radius:4px;font:600 14px "IBM Plex Mono";color:var(--nucleo)}}
.etiqueta .base{{height:12px;margin:0 -8px;border-radius:3px;background:linear-gradient(#b9c4cd,#55626d 55%,#2a343d);position:relative}}
.etiqueta .base i{{position:absolute;left:12px;right:12px;top:2px;height:3px;background:#0b141b}}
.escolhida .vidro{{color:#fff;background:linear-gradient(0deg,#3ee8b54d,#3ee8b514 60%,#3ee8b508);box-shadow:inset 0 2px 0 #fff,inset 0 0 0 1.5px #d9fff4cc,inset 0 -20px 30px -10px #3ee8b566;text-shadow:0 0 8px #3ee8b5}}
.escolhida .letra{{background:var(--nucleo);color:#06182a;box-shadow:0 0 12px var(--halo)}}
.escolhida .base i{{background:var(--nucleo);box-shadow:0 0 8px 2px var(--halo),0 -6px 16px var(--halo)}}
footer{{position:fixed;z-index:4;inset:auto 0 0 0;display:flex;gap:12px;justify-content:flex-end;align-items:center;padding:{'12px 14px calc(12px + env(safe-area-inset-bottom))' if cel else '18px 28px'};background:linear-gradient(transparent,#05121f 40%)}}
.btn{{font:600 17px "IBM Plex Sans";border-radius:10px;padding:14px 22px;border:0}}
.pista{{background:none;color:var(--tinta);border:1px solid #e8f4ff55}}
.verificar{{position:relative;{'flex:1' if cel else 'min-width:240px'};color:#06182a;background:linear-gradient(#e7eef3,#aebbc5 45%,#8b98a4);box-shadow:inset 0 -5px 0 #3ee8b5,0 0 18px #3ee8b566}}
</style></head><body>
<div class="mar" aria-hidden="true"></div><div class="mesa" aria-hidden="true"></div>
<header><a class="voltar-cf" href="#">‹ {'' if cel else 'Code Fauna'}</a><span class="marca">Orca<b>.ml</b></span><button class="fechar" aria-label="Sair">✕</button></header>
<div class="trilho" role="progressbar" aria-valuenow="3" aria-valuemax="5"><span>3 / 5</span><i></i></div>
<main>
  {'' if cel else f'<figure class="orca">{po}</figure>'}
  <section>
    {f'<div class="topo-cel"><figure class="orca" style="margin:0">{po}</figure><p class="fala">Separe o que foi medido do que foi suposto.</p></div>' if cel else ''}
    <div class="placa">
      <p class="kicker">Mundo 7 · Monitor · {'Incidente' if cel else 'Incidente: o modelo silencioso'}</p>
      <h1>{e["enunciado"]["pt"]}</h1>
      <div class="hist">{hist}</div>
      <p class="leg">- - treino &nbsp; ▮ últimos 7 dias · {ctx["legenda"]["pt"]}</p>
    </div>
    <div class="pe" aria-hidden="true"></div>
  </section>
  <div class="opcoes" role="radiogroup">{opcoes}</div>
</main>
<footer><button class="btn pista">Pista</button><button class="btn verificar">Verificar</button></footer>
</body></html>"""


if __name__ == "__main__":
    import subprocess
    saida = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/cap")
    for nome, w, h in (("pergunta-desktop", 1280, 900), ("pergunta-celular", 390, 844)):
        arq = saida / f"{nome}.html"
        arq.write_text(html(w), encoding="utf-8")
        subprocess.run(["node", str(Path(__file__).parent / "render.cjs"), str(arq), str(saida / f"{nome}.png"), str(w), str(h), "1"], check=True)
    print("ok")
