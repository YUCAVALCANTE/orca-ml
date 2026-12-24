"""Orca.ml · placas dos bichos com o estado lido de longe (testado a 120 px):
normal: luz gelo, um LED gelo.
feliz:  corpo arqueado (em bichos.py), borda mais acesa e halo, LED verde de "certo", brilhos gravados no canto.
pensa:  cabeça baixa (em bichos.py), contorno inteiro em âmbar, LED âmbar, balão de pensamento com "?" gravado.
Cada placa tem caixa fixa por bicho, então a linha de base (o pé da base de alumínio) é a mesma nos três estados."""
import acrilico as A, bichos as B

FN = {"orca": B.orca, "dani": B.foca, "ilha": B.jubarte}
MARGEM_X, MARGEM_Y = 24, 14      # folga em volta da placa para o halo
BASE_H = 30


def _interrogacao(w, h, escala=1.0):
    """Balão de pensamento com "?", gravado no canto de cima à direita (traço grosso, lê a 120 px)."""
    s = escala
    cx, cy, r = w - 46 * s, 44 * s, 26 * s
    q = (f'<g stroke-width="{f(3.4 * s)}" stroke-linecap="round" fill="none">'
         f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" stroke-width="{f(2 * s)}"/>'
         f'<circle cx="{f(cx - r * .95)}" cy="{f(cy + r * 1.15)}" r="{f(5 * s)}" stroke-width="{f(1.8 * s)}"/>'
         f'<circle cx="{f(cx - r * 1.45)}" cy="{f(cy + r * 1.7)}" r="{f(3 * s)}" stroke-width="{f(1.6 * s)}"/>'
         f'<path d="M{f(cx - 8 * s)},{f(cy - 7 * s)} c0,-11 16,-11 16,0 c0,8 -8,7 -8,15"/>'
         f'<circle cx="{f(cx)}" cy="{f(cy + 15 * s)}" r="{f(2 * s)}" fill="currentColor" stroke="none"/></g>')
    return q


def _brilhos(w, h, escala=1.0):
    """Três estrelinhas de quatro pontas gravadas no canto de cima à direita (acerto)."""
    s = escala
    out = []
    for dx, dy, r in ((-40, 34, 14), (-74, 22, 8), (-22, 66, 7)):
        x, y, r = w + dx * s, dy * s, r * s
        out.append(f'<path d="M{f(x)},{f(y - r)} Q{f(x)},{f(y)} {f(x + r)},{f(y)} Q{f(x)},{f(y)} {f(x)},{f(y + r)} '
                   f'Q{f(x)},{f(y)} {f(x - r)},{f(y)} Q{f(x)},{f(y)} {f(x)},{f(y - r)} Z" stroke-width="{f(1.6 * s)}" '
                   f'fill="currentColor" fill-opacity=".35"/>')
    return "".join(out)


def f(v):
    return A.f(v)


def placa_bicho(nome, estado, pid=None, semente=3, fundo=False):
    """Devolve (defs, corpo, W, H, base_y): SVG da placa do bicho no estado, já com margem; base_y = linha de base."""
    pid = pid or f"{nome}-{estado}"
    d, g, w, h = FN[nome](estado, pid=pid)
    esc = w / 700
    if estado == "pensa":
        g += _interrogacao(w, h, max(.8, esc * 1.2))
        kw = dict(leds=(None, None, "gelo"), brilho=.8)   # pensar não é alerta: a borda fica gelo, o "?" e a cabeça baixa dizem o estado
    elif estado == "feliz":
        g += _brilhos(w, h, max(.8, esc * 1.2))
        kw = dict(leds=(None, "certo", None), brilho=1.4)
    else:
        kw = dict(leds=("gelo", None, None))
    dd, gg = A.placa(pid, MARGEM_X, MARGEM_Y, w, h, g, semente=semente, extra_defs=d, base_h=BASE_H, **kw)
    W = w + 2 * MARGEM_X
    base_y = MARGEM_Y + h - 6 + BASE_H
    H = base_y + 12
    if fundo:
        gg = f'<rect width="{W}" height="{H}" fill="{A.FUNDO}"/>' + gg
    return dd, gg, W, H, base_y
