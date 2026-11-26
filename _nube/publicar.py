#!/usr/bin/env python3
"""Sube a Surge lo grabado hoy: arma cada sitio biblioteca-pachaphuyo-bibliaN con TODO lo que le toca
(baja de internet lo que ya estaba publicado), actualiza audio-map.json y biblia/audio.json y publica la app."""
import os, json, shutil, subprocess, urllib.request, time, glob
R = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
NUEVOS = f"{R}/_nube/nuevos"; DIST = f"{R}/_nube/dist"
APP = "biblioteca-pachaphuyo.surge.sh"
sitio_url = lambda n: f"https://biblioteca-pachaphuyo-biblia{n}.surge.sh"

def surge(carpeta, dominio):
    for i in range(4):
        r = subprocess.run(["surge", carpeta, dominio], capture_output=True, text=True)
        if r.returncode == 0: print("subido", dominio, flush=True); return
        print("surge falló, reintento", r.stdout[-300:], r.stderr[-300:], flush=True); time.sleep(20 * (i + 1))
    raise SystemExit(f"no se pudo subir {dominio}")

def bajar(url, dest):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    for i in range(4):
        try:
            with urllib.request.urlopen(url, timeout=120) as r, open(dest, "wb") as f: shutil.copyfileobj(r, f)
            return
        except Exception as e: print("  reintento bajar", url, e, flush=True); time.sleep(5 * (i + 1))
    raise SystemExit(f"no se pudo bajar {url}")

plan = json.load(open(f"{R}/_nube/plan.json")); S = plan["sitios"]
amap = json.load(open(f"{R}/audio-map.json")); hechas = json.load(open(f"{R}/biblia/audio.json"))
nuevas = sorted(os.path.relpath(p, NUEVOS)[:-4] for p in glob.glob(f"{NUEVOS}/*/*.mp3") if not p.endswith(".tmp.mp3"))
def publicar_app():
    app = f"{DIST}/app"; shutil.rmtree(app, ignore_errors=True)
    shutil.copytree(R, app, ignore=shutil.ignore_patterns(".git", ".github", "_nube", "README.md", ".DS_Store"))
    surge(app, APP)
if not nuevas: print("nada nuevo hoy: solo publico la app"); publicar_app(); raise SystemExit(0)
libro = lambda k: k.split("/")[0]
tocados = sorted({S[libro(k)] for k in nuevas})
todas = sorted(set(hechas) | set(nuevas))
for n in tocados:
    d = f"{DIST}/b{n}"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    open(f"{d}/CORS", "w").write("*")
    for k in todas:
        if S[libro(k)] != n: continue
        dest = f"{d}/biblia/audio/{k}.mp3"
        if k in nuevas: os.makedirs(os.path.dirname(dest), exist_ok=True); shutil.copy(f"{NUEVOS}/{k}.mp3", dest)
        else:
            host = amap.get(f"biblia/audio/{libro(k)}", f"https://{APP}")
            bajar(f"{host}/biblia/audio/{k}.mp3", dest)
    tam = sum(os.path.getsize(p) for p in glob.glob(f"{d}/**/*", recursive=True) if os.path.isfile(p))
    print(f"sitio {n}: {tam/1e6:.0f} MB", flush=True)
    if tam > 440e6: raise SystemExit(f"sitio {n} pasa de 440 MB: revisar plan")
    surge(d, sitio_url(n).replace("https://", ""))
    for k in todas:
        if S[libro(k)] == n: amap[f"biblia/audio/{libro(k)}"] = sitio_url(n)
json.dump(amap, open(f"{R}/audio-map.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(todas, open(f"{R}/biblia/audio.json", "w"), separators=(",", ":"))
# publicar la app (sin las carpetas de trabajo)
publicar_app()
print(f"listo: {len(nuevas)} pistas nuevas, total {len(todas)} de {len(plan['orden'])}")
