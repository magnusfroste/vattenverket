#!/usr/bin/env python3
"""mp3.py – röstfiler till Vattenverket. Röst: omni (Shipholm). Kör: python3 mp3.py"""
import hashlib, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, "/opt/data/projects/skolappar-next/notkollen")
from omni import speak

HERE = os.path.dirname(os.path.abspath(__file__))
LJUD = os.path.join(HERE, "public", "ljud")
os.makedirs(LJUD, exist_ok=True)

D = json.loads(subprocess.check_output(["node", "-e",
    "global.window={};require('./public/data.js');process.stdout.write(JSON.stringify(window.VATTEN))"],
    cwd=HERE).decode())

lines = [n["intro"] for n in D["NIVAER"]]
for u in D["UPPGIFTER"]:
    lines.append(u["fraga"])
    lines.append(D["RATT"] + " " + u["forklaring"])
lines += [D["FEL1"], D["FEL2"], D["NIVA_KLAR"], D["ALLA_KLARA"], D["SLUT_RAD"]]
lines = list(dict.fromkeys(lines))


def synth(text):
    fid = hashlib.sha1(("omni|" + text).encode("utf-8")).hexdigest()[:10]
    path = os.path.join(LJUD, fid + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 400:
        return text, fid
    return (text, fid) if speak(text, path) else (text, None)


with ThreadPoolExecutor(max_workers=4) as ex:
    res = list(ex.map(synth, lines))

mapp = {t: f for t, f in res if f}
saknas = [t for t, f in res if not f]
open(os.path.join(LJUD, "lines.js"), "w", encoding="utf-8").write(
    "window.__ROST = " + json.dumps(mapp, ensure_ascii=False, indent=1) + ";\n")
print(f"{len(mapp)}/{len(lines)} repliker med mp3, {len(saknas)} saknas")
for t in saknas:
    print("  SAKNAS:", t)
