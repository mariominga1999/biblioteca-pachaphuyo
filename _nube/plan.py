#!/usr/bin/env python3
"""Arma _nube/plan.json una sola vez: orden de grabación y en qué sitio de Surge va cada libro (máx ~400 MB por sitio)."""
import json, os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
idx = json.load(open(f"{R}/biblia/index.json"))
BPC, TOPE = 760, 400e6          # bytes por carácter medidos (40 kbps) con margen; tope por sitio
caps = {e["c"]: json.load(open(f"{R}/biblia/{e['c']}.json"))["caps"] for e in idx}
sitio, uso, n = {}, 15e6, 1      # votd ~15 MB en el sitio 1
sitio["votd"] = 1
for e in idx:
    b = sum(len(" ".join(c)) for c in caps[e["c"]]) * BPC
    if uso + b > TOPE: n += 1; uso = 0
    sitio[e["c"]] = n; uso += b
prio = ["PRO", "PSA", "MAT", "MRK", "LUK", "JHN"]
orden = [f"votd/{i}" for i in range(90)]
for c in prio + [e["c"] for e in idx if e["c"] not in prio]:
    orden += [f"{c}/{k+1}" for k in range(len(caps[c]))]
json.dump({"sitios": sitio, "orden": orden}, open(f"{R}/_nube/plan.json", "w"), separators=(",", ":"))
print("sitios:", n, "pistas:", len(orden))
