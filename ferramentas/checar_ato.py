"""Confere um ato sozinho (para quem está escrevendo): estrutura, simuladores e gabarito sem padrão.
Uso: python3 ferramentas/checar_ato.py 1   (grava /tmp/orca-ato1.json e roda node testes/simulador.mjs nele)"""
import json, subprocess, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import conferir_respostas as CR
n = sys.argv[1]
mod = __import__(f"ato{n}")
ms = mod.M
ids = [m["id"] for m in ms]
assert len(ids) == len(set(ids)), "ids repetidos"
por = {}
for m in ms:
    por.setdefault(m["mundo"], []).append(m["id"])
    assert m["etapas"] and m["transf"], m["id"]
for mu, l in por.items():
    assert len(l) == 3, (mu, l)
dados = {"missoes": {m["id"]: m for m in ms}}
arq = Path(f"/tmp/orca-ato{n}.json"); arq.write_text(json.dumps(dados, ensure_ascii=False))
t, pos, longa = CR.medir(dados)
print(f"ato {n}: {len(ms)} missões, {t} perguntas de escolha; posições {dict(pos)}; certa mais longa pt {longa['pt']}/{t} en {longa['en']}/{t}")
tipos = {}
for m in ms:
    for e in m["etapas"] + [m["transf"]]:
        tipos[e["tipo"]] = tipos.get(e["tipo"], 0) + 1
print("tipos:", tipos)
if longa["pt"] > 0.35 * t or longa["en"] > 0.35 * t:
    print("ATENÇÃO: a certa é a mais longa em mais de 35% das perguntas deste ato; equilibre os distratores")
if any(e["tipo"] == "sim" for m in ms for e in m["etapas"] + [m["transf"]]):
    r = subprocess.run(["node", str(AQUI.parent / "testes" / "simulador.mjs"), str(arq), "--mostrar"])
    sys.exit(r.returncode)
