"""Orca.ml · insígnias gravadas (brasões) do certificado e das conquistas, em img/insignias/.
Mesmo traço das placas: só linha em branco-gelo, hachura fina nas áreas de sombra, nada chapado.
  mundo-01.svg … mundo-12.svg: medalhão de escotilha (aro com rebites) com a cena de cada convés
  primeira, ato-1 … ato-4, transferir, calibrado, revisao, sequencia, projeto: o mesmo medalhão, com o equipamento da estação
Uso: python3 insignias.py [pasta img]"""
import sys
from pathlib import Path

GELO = "#dff3ff"


def hach(cid, forma, ang=-35, passo=2.2, op=.55):
    """Hachura reta presa a uma forma (clipPath). Aberta (passo ≥ 3,4) para não virar borrão a 52 px."""
    passo = max(passo * 1.5, 3.4)
    linhas = "".join(f'<path d="M{-20 + i * passo:.1f},-10 l0,90" />' for i in range(int(110 / passo)))
    return (f'<clipPath id="{cid}">{forma}</clipPath>'
            f'<g clip-path="url(#{cid})"><g transform="rotate({ang} 32 32)" stroke-width=".8" opacity="{min(op, .45)}">{linhas}</g></g>')


def ondas(y, x0=12, x1=52, n=1, op=.6):
    s = ""
    for k in range(n):
        yy = y + k * 3
        pts = " ".join(f"{x:.1f},{yy + (1.1 if (x // 4) % 2 else -1.1):.1f}" for x in range(x0, x1 + 1, 2))
        s += f'<polyline points="{pts}" stroke-width=".7" opacity="{op - k * .15:.2f}"/>'
    return s


# ---------- cenas dos 12 conveses (área útil: círculo de raio ~19 em 32,31) ----------
def m01():  # Lifecycle: boia com hidrofone, jubarte passando embaixo
    boia = '<path d="M26,26 L38,26 L36,32 L28,32 Z"/>'
    return (ondas(24, 13, 51) + boia + hach("h1", boia) + '<path d="M32,26 V17 M29,19 H35"/><circle cx="32" cy="15.5" r="1.4"/>'
            '<path d="M32,32 V40" stroke-dasharray="1.4 1.4"/><rect x="30.6" y="40" width="2.8" height="4" rx="1.2"/>'
            '<path d="M14,46 C20,42 30,42 38,45 L44,46 C46,44 48,43 50,43.6 C48,45.2 47.6,46.8 48.6,48.4 C46.4,48.2 44.8,47.6 43.6,47 C36,49.4 22,50 14,46 Z" stroke-width=".9"/>'
            '<path d="M20,48 L26,52" stroke-width=".8"/>')


def m02():  # Data: cabo de hidrofones e espectrograma
    barras = "".join(f'<path d="M{18.5 + i * 4.5},{40 - h} V40" stroke-width="2.2"/>'
                     for i, h in enumerate((5, 11, 17, 8, 14, 6, 10)))
    return ('<rect x="14" y="17" width="36" height="25" rx="2"/>' + barras
            + '<path d="M12,47 C22,44 42,50 52,46"/>' + "".join(f'<circle cx="{16 + i * 8}" cy="{46.6 - (i % 2) * 1.6:.1f}" r="1.6"/>' for i in range(5)))


def m03():  # Experiments: dois mostradores lado a lado (rodada A contra rodada B), cada um com a sua agulha
    s = ""
    for cx, ang in ((22, -50), (42, 25)):
        import math
        a = math.radians(ang - 90)
        s += (f'<path d="M{cx - 8.5},34 a8.5,8.5 0 0 1 17,0"/><path d="M{cx - 8.5},34 H{cx + 8.5}" opacity=".7"/>'
              f'<path d="M{cx},34 L{cx + 7 * math.cos(a):.1f},{34 + 7 * math.sin(a):.1f}" stroke-width="1.4"/><circle cx="{cx}" cy="34" r="1.3" fill="#dff3ff"/>')
    return (s + '<text x="32" y="22" font-size="6.5" text-anchor="middle" font-family="IBM Plex Mono,monospace" fill="#dff3ff" stroke="none">A·B</text>'
            + '<path d="M14,42 H50" opacity=".7"/>')


def m04():  # Registry: contêineres etiquetados no fundo
    caixas = '<rect x="15" y="31" width="16" height="11"/><rect x="33" y="31" width="16" height="11"/><rect x="24" y="19" width="16" height="11"/>'
    return (caixas + hach("h4", caixas, 90, 2.4, .35)
            + '<path d="M18,35 h6 M36,35 h6 M27,23 h6" stroke-width="1.2"/>'
            + '<path d="M12,44 C22,45 42,43 52,45" opacity=".6"/>')


def m05():  # Serving: navio com o sinal do AIS
    casco = '<path d="M14,36 L50,36 L45,43 L18,43 Z"/>'
    return (casco + hach("h5", casco) + '<path d="M24,36 V29 H36 V36 M30,29 V23"/>'
            + "".join(f'<path d="M{30 + r * .7:.1f},{23 - r * .7:.1f} a{r},{r} 0 0 0 {-r * 1.4:.1f},0" opacity="{1 - r * .08:.2f}"/>' for r in (3, 6, 9))
            + ondas(45, 13, 51))


def m06():  # Deploy: módulo novo descendo ao lado do antigo
    return ('<rect x="14" y="34" width="14" height="10" rx="2"/><path d="M16,44 v3 M26,44 v3"/>'
            '<rect x="35" y="22" width="14" height="10" rx="2" stroke-dasharray="2 1.2"/><path d="M42,13 V22"/>'
            '<path d="M42,34 v5 m-2,-2 l2,2 2,-2" stroke-width=".9"/><path d="M12,48 H52" opacity=".6"/>'
            '<circle cx="18" cy="39" r="1.2" fill="#dff3ff"/><circle cx="39" cy="27" r="1.2"/>')


def m07():  # Monitor: turbina de maré (pás largas, de frente) presa no fundo, com a corrente que virou
    pa = '<path d="M32,27 C29.5,22 30,15 32,12 C34,15 34.5,22 32,27 Z"/>'
    pas = "".join(f'<g transform="rotate({a} 32 27)">{pa}</g>' for a in (0, 120, 240))
    return (pas + '<circle cx="32" cy="27" r="3" fill="#06182a"/><circle cx="32" cy="27" r="1.2" fill="#dff3ff"/>'
            + '<path d="M30.6,30 L29.4,46 H34.6 L33.4,30"/><path d="M14,46.5 C22,45 42,48 50,46" opacity=".7"/>'
            + '<path d="M11,21 h7 m-2.4,-2.4 l2.4,2.4 -2.4,2.4"/>'
            + '<path d="M53,36 h-7 m2.4,-2.4 l-2.4,2.4 2.4,2.4" stroke-dasharray="2.4 1.6"/>')


def m08():  # Features: a Boia com a corrente de sensores
    boia = '<path d="M25,20 a7,7 0 0 1 14,0 Z"/>'
    return (ondas(20, 13, 51) + boia + hach("h8", boia) + '<path d="M32,20 V47" stroke-dasharray="1.6 1"/>'
            + "".join(f'<rect x="{29.4}" y="{y}" width="5.2" height="3.2" rx="1"/><path d="M34.6,{y + 1.6} h{4 + i * 2}" stroke-width=".6" opacity=".7"/>'
                      for i, y in enumerate((26, 33, 40))))


def m09():  # Retrieval: farol com páginas afundando, só uma acesa
    torre = '<path d="M28,40 L30,20 H34 L36,40 Z"/>'
    return (torre + hach("h9", torre, 90, 3, .45) + '<path d="M29,16 H35 L34,20 H30 Z M32,16 V13"/>'
            + '<path d="M35,18 L50,13 M35,18 L50,23" stroke-width=".7" opacity=".7"/>'
            + '<path d="M14,43 C22,41 42,45 50,42" opacity=".6"/>'
            + '<rect x="16" y="45" width="5" height="6" transform="rotate(-14 18 48)" opacity=".5"/>'
            + '<rect x="40" y="46" width="5" height="6" transform="rotate(12 42 49)" opacity=".5"/>'
            + '<rect x="27" y="45.5" width="5" height="6" stroke-width="1.2"/><path d="M28.4,47.5 h2.2 M28.4,49.2 h2.2" stroke-width=".5"/>')


def m10():  # Agents: robô de manutenção girando a válvula
    return ('<rect x="16" y="26" width="12" height="9" rx="2"/><circle cx="20" cy="30.5" r="1.3" fill="#dff3ff"/><circle cx="24.4" cy="30.5" r="1.3"/>'
            '<path d="M22,26 V22 M20,22 H24 M28,31 L36,29 L39,32"/><path d="M18,35 v4 M26,35 v4 M15,39 H29"/>'
            '<path d="M44,18 V46 M37,36 H51"/><circle cx="44" cy="36" r="4.6"/><path d="M44,31.4 V40.6 M39.4,36 H48.6" stroke-width=".7"/>')


def m11():  # Evaluate: caudal da jubarte sob a régua de medição
    caudal = ('<path d="M32,40 C30,36 26,33 18,32 C15,32 13.6,33.4 14.6,34.6 C18,35 22,36.6 25,39 C28,41.4 30.4,43 32,46 '
              'C33.6,43 36,41.4 39,39 C42,36.6 46,35 49.4,34.6 C50.4,33.4 49,32 46,32 C38,33 34,36 32,40 Z"/>')
    return (caudal + hach("h11", caudal, -20, 2.2, .4) + '<path d="M32,46 V50"/>'
            + '<path d="M13,22 H51" stroke-width="1.1"/>' + "".join(f'<path d="M{13 + i * 4},22 v{2.6 if i % 2 else 4}" stroke-width=".7"/>' for i in range(10)))


def m12():  # Operate: módulo do fundo, ancorado, com fontes
    modulo = '<path d="M18,30 a14,10 0 0 1 28,0 V36 H18 Z"/>'
    return (modulo + hach("h12", modulo) + '<path d="M22,36 l-3,8 M42,36 l3,8 M15,44 H49"/>'
            + '<circle cx="26" cy="29" r="2"/><circle cx="32" cy="27" r="2"/><circle cx="38" cy="29" r="2"/>'
            + '<path d="M32,44 v5 m-3,-1.6 q3,3 6,0" stroke-width=".8"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r=".9" opacity=".7"/>' for x, y in ((50, 40), (48, 34), (51, 28))))


MUNDOS = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12]


def _engrossa(svg_txt, k=1.6, minimo=1.15, op_min=.6):
    """Traços e opacidades pensados para 64 px viram fio a 52 px: engrossa e acende por igual."""
    import re
    svg_txt = re.sub(r'stroke-width="([\d.]+)"', lambda m: f'stroke-width="{max(float(m.group(1)) * k, minimo):.2f}"', svg_txt)
    return re.sub(r'opacity="([\d.]+)"', lambda m: f'opacity="{max(float(m.group(1)), op_min):.2f}"', svg_txt)


def medalhao(n, cena, escala=1.0):
    # aro único e fino (o aro duplo comia o espaço da cena a 44 px); os rebites ficam sobre o próprio aro
    rebites = "".join(f'<circle cx="{32 + 30.4 * c:.2f}" cy="{32 + 30.4 * s:.2f}" r="1.25" fill="#dff3ff" stroke="none"/>'
                      for c, s in ((1, 0), (0, 1), (-1, 0), (0, -1)))
    cena_g = _engrossa(cena()).replace('stroke-width="0.8"', 'stroke-width="1.15"')
    return ('<circle cx="32" cy="32" r="30.4" stroke-width="1.6"/><circle cx="32" cy="32" r="28.2" stroke-width=".6" opacity=".45"/>'
            + rebites + f'<clipPath id="mv{n}"><circle cx="32" cy="32" r="27.6"/></clipPath><g clip-path="url(#mv{n})"><g transform="translate(32 32) scale({escala}) translate(-32 -32)">{cena_g}</g></g>'
            )


# ---------- conquistas: placa chanfrada com o equipamento ----------
def c_primeira():  # âncora
    return ('<circle cx="32" cy="18" r="2.6"/><path d="M32,20.6 V46 M25,25 H39"/>'
            '<path d="M18,36 C19,43 25,47 32,47 C39,47 45,43 46,36"/><path d="M16,38 l2,-3 3,2 M48,38 l-2,-3 -3,2"/>')


def c_ato1():  # Reconhecer: hidrofone ouvindo, com as ondas do som chegando
    corpo = '<rect x="28" y="22" width="8" height="15" rx="4"/>'
    return (corpo + hach("ha1", corpo, 90, 1.8, .5)
            + '<path d="M32,22 V15 M27,15 H37" /><path d="M32,37 V41 M26,41 H38 M29,41 V45 M35,41 V45"/>'
            + "".join(f'<path d="M{20 - k * 3.2:.1f},{22 - k * 1.5:.1f} a{9 + k * 3.5:.1f},{9 + k * 3.5:.1f} 0 0 0 0,{15 + k * 3:.1f}" opacity="{.95 - k * .25:.2f}"/>' for k in range(3))
            + "".join(f'<path d="M{44 + k * 3.2:.1f},{22 - k * 1.5:.1f} a{9 + k * 3.5:.1f},{9 + k * 3.5:.1f} 0 0 1 0,{15 + k * 3:.1f}" opacity="{.95 - k * .25:.2f}"/>' for k in range(3)))


def c_ato2():  # Construir: módulo novo descendo pelo guincho e encaixando na estação
    base = '<rect x="15" y="38" width="34" height="9" rx="4.5"/>'
    mod = '<rect x="23" y="22" width="18" height="9" rx="4.5"/>'
    return (base + hach("ha2b", base, 90, 2.2, .4) + mod + hach("ha2m", mod, -35, 1.8, .55)
            + '<path d="M32,9 V17" stroke-dasharray="1.4 1"/><circle cx="32" cy="17.6" r="1.1"/><path d="M31.2,18.4 L25,22 M32.8,18.4 L39,22" stroke-width=".8"/>'
            + '<path d="M27,38 V35 H37 V38" />'
            + '<path d="M32,31.5 V34" stroke-dasharray="1 1"/><path d="M29.6,32.6 L32,35 L34.4,32.6" stroke-width=".9"/>'
            + "".join(f'<circle cx="{x}" cy="42.5" r=".9"/>' for x in (20, 26, 38, 44)))


def c_ato3():  # Diagnosticar: espectrograma com a faixa que fugiu do padrão marcada
    # poucas faixas largas: a 52 px a grade fina virava borrão; a faixa anômala é a única cheia
    linhas = ""
    for i, (y, amp) in enumerate(((22, 2), (28, 2.5), (34, 2), (40, 1.5))):
        pts = " ".join(f"{x},{y + (amp if (x // 4) % 2 else -amp * .3):.1f}" for x in range(15, 50, 4))
        linhas += f'<polyline points="{pts}" stroke-width="1.3" opacity=".6"/>'
    return ('<rect x="13" y="17" width="38" height="27" rx="2" stroke-width="1.2"/>' + linhas
            + '<rect x="33" y="19.5" width="8" height="22" rx="1.5" fill="#dff3ff" fill-opacity=".35" stroke-width="1.6"/>'
            + '<path d="M37,46 v3 m-2.2,-1.4 l2.2,1.8 2.2,-1.8" stroke-width="1.2"/>')


def c_ato4():  # Defender: porta estanque da antepara, travada pelo volante
    porta = '<rect x="20" y="16" width="24" height="32" rx="9"/>'
    return (porta + hach("ha4", porta, 90, 2.2, .3) + '<rect x="22.6" y="18.6" width="18.8" height="26.8" rx="7.6" opacity=".6"/>'
            + '<circle cx="32" cy="32" r="6"/><circle cx="32" cy="32" r="1.4"/>'
            + "".join(f'<path d="M{32 + 1.4 * c:.2f},{32 + 1.4 * s:.2f} L{32 + 6 * c:.2f},{32 + 6 * s:.2f}" stroke-width=".9"/>' for c, s in ((1, 0), (-.5, .866), (-.5, -.866)))
            + '<path d="M17,24 h3 M17,40 h3 M44,24 h3 M44,40 h3" stroke-width="1.6"/>'
            + '<path d="M12,16 V48 M52,16 V48" opacity=".45" stroke-dasharray="2 1.5"/>')


def c_transferir():  # sonar: varredura achando um eco novo
    return ('<circle cx="32" cy="32" r="16"/><circle cx="32" cy="32" r="10.5" opacity=".6"/><circle cx="32" cy="32" r="5" opacity=".45"/>'
            '<path d="M32,32 L44,21" stroke-width="1.4"/><path d="M32,16 A16,16 0 0 1 44,21 L32,32 Z" opacity=".5"/>'
            + hach("hs", '<path d="M32,16 A16,16 0 0 1 44,21 L32,32 Z"/>', -20, 1.6, .5)
            + '<circle cx="39" cy="38" r="1.6" fill="#dff3ff"/><circle cx="39" cy="38" r="3.4" opacity=".6"/>')


def c_calibrado():  # nível de bolha
    return ('<rect x="13" y="27" width="38" height="11" rx="5.5"/><rect x="22" y="29.6" width="20" height="5.8" rx="2.9" opacity=".6"/>'
            '<path d="M29,28 V37 M35,28 V37" stroke-width=".8"/><ellipse cx="32" cy="32.5" rx="2.6" ry="1.8"/><path d="M16,44 H48"/>'
            + "".join(f'<path d="M{16 + i * 4},44 v{2 if i % 2 else 3.4}" stroke-width=".6"/>' for i in range(9)))


def c_revisao():  # vigília: relógio de bordo com a lua na escotilha
    return ('<circle cx="32" cy="32" r="16"/><circle cx="32" cy="32" r="13.6" opacity=".5"/>'
            + "".join(f'<path d="M{32 + 13.6 * c:.1f},{32 + 13.6 * s:.1f} L{32 + 11 * c:.1f},{32 + 11 * s:.1f}" stroke-width=".9"/>'
                      for c, s in ((1, 0), (0, 1), (-1, 0), (0, -1), (.5, .866), (-.5, .866), (.5, -.866), (-.5, -.866), (.866, .5), (-.866, .5), (.866, -.5), (-.866, -.5)))
            + '<path d="M32,32 V22 M32,32 L39,35" stroke-width="1.3"/><circle cx="32" cy="32" r="1.3" fill="#dff3ff"/>'
            + '<path d="M47,14 a5,5 0 1 0 4,8 a4,4 0 1 1 -4,-8 Z" opacity=".8"/>')


def c_sequencia():  # três dias seguidos: três luzes de navegação acesas na mesma linha
    return ('<path d="M14,40 H50"/>' + "".join(
        f'<path d="M{x - 4},40 V30 a4,4 0 0 1 8,0 V40"/><circle cx="{x}" cy="31" r="1.6" fill="#dff3ff"/>'
        f'<path d="M{x},24 v-4 M{x - 4},25.5 l-2,-2.6 M{x + 4},25.5 l2,-2.6" stroke-width=".7" opacity=".8"/>' for x in (20, 32, 44))
            + '<path d="M18,46 H46" opacity=".5"/>')


def c_projeto():  # Rota v4 no ar: navio com o radar girando
    casco = '<path d="M12,38 L52,38 L46,46 L17,46 Z"/>'
    return (casco + hach("hp", casco) + '<path d="M22,38 V31 H38 V38 M26,31 V26 H34 V31 M30,26 V18 M25,18 H35"/>'
            + '<path d="M35,18 a9,9 0 0 1 8,6" stroke-width=".8"/><path d="M35,18 a14,14 0 0 1 12,9" stroke-width=".6" opacity=".7"/>'
            + '<circle cx="28" cy="34.5" r="1"/><circle cx="32" cy="34.5" r="1"/><circle cx="36" cy="34.5" r="1"/>'
            + ondas(49, 13, 51, 1, .55))


CONQ = {"primeira": c_primeira, "ato-1": c_ato1, "ato-2": c_ato2, "ato-3": c_ato3, "ato-4": c_ato4, "transferir": c_transferir,
        "calibrado": c_calibrado, "revisao": c_revisao, "sequencia": c_sequencia, "projeto": c_projeto}


def placa(cid, cena):
    contorno = "M14,4 H50 L60,14 V50 L50,60 H14 L4,50 V14 Z"
    return (f'<path d="{contorno}" stroke-width="1.4"/><path d="M15.6,8 H48.4 L56,15.6 V48.4 L48.4,56 H15.6 L8,48.4 V15.6 Z" stroke-width=".6" stroke-dasharray="1.2 1.8" opacity=".7"/>'
            + "".join(f'<circle cx="{x}" cy="{y}" r=".9"/>' for x, y in ((10.5, 10.5), (53.5, 10.5), (10.5, 53.5), (53.5, 53.5)))
            + f'<g id="{cid}">{cena()}</g>')


def svg(corpo, rotulo):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="{rotulo}">'
            '<!-- Gerado por ferramentas/arte/insignias.py: gravado como as placas, só traço. -->'
            f'<g fill="none" stroke="{GELO}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{corpo}</g></svg>\n')


if __name__ == "__main__":
    IMG = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[2] / "img"
    pasta = IMG / "insignias"
    pasta.mkdir(parents=True, exist_ok=True)
    for i, fn in enumerate(MUNDOS, 1):
        (pasta / f"mundo-{i:02d}.svg").write_text(svg(medalhao(i, fn, 1.26), f"Brasão do convés {i:02d}"), encoding="utf-8")
    for nome, fn in CONQ.items():
        (pasta / f"{nome}.svg").write_text(svg(medalhao(f"c-{nome}", fn, 1.12), f"Insígnia {nome}"), encoding="utf-8")
    print("insígnias em", pasta)
