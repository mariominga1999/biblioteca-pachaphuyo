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
    n404 = 0
    for i in range(10):  # Surge a veces da 504 por varios minutos: esperar hasta ~14 min antes de rendirse
        try:
            with urllib.request.urlopen(url, timeout=120) as r, open(dest, "wb") as f: shutil.copyfileobj(r, f)
            return True
        except Exception as e:
            print("  reintento bajar", url, e, flush=True)
            if "404" in str(e):
                n404 += 1
                if n404 >= 3: print("  no existe: se vuelve a grabar", url, flush=True); return False
            time.sleep(15 * (i + 1))
    raise SystemExit(f"no se pudo bajar {url}")

plan = json.load(open(f"{R}/_nube/plan.json")); S = plan["sitios"]
amap = json.load(open(f"{R}/audio-map.json")); hechas = json.load(open(f"{R}/biblia/audio.json"))
nuevas = sorted(os.path.relpath(p, NUEVOS)[:-4] for p in glob.glob(f"{NUEVOS}/*/*.mp3") if not p.endswith(".tmp.mp3"))
# ---------- Audiolibros Jori y Cleo (reparto 26/11): mover a audio/<libro>/, armar capitulos.json y activar el botón en la app ----------
def libros_nuevos():
    orl = f"{R}/_nube/libros/orden.json"
    if not os.path.exists(orl): return
    import re as _re
    for d in json.load(open(orl))["libros"]:
        nl = sorted(glob.glob(f"{R}/_nube/nuevos_libros/{d['dir']}/*.mp3"))
        nl = [x for x in nl if not x.endswith(".tmp.mp3")]
        dest = f"{R}/audio/{d['dir']}"
        if not nl and not os.path.exists(f"{dest}/capitulos.json"): continue
        os.makedirs(dest, exist_ok=True)
        for x in nl: shutil.move(x, f"{dest}/{os.path.basename(x)}")
        g = json.load(open(f"{R}/_nube/libros/{d['dir']}/guion.json")); caps = []
        for pt in g["partes"]:
            f = f"{dest}/{pt['f']}"
            if not os.path.exists(f): break   # solo en orden, sin huecos
            r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True)
            caps.append({"f": pt["f"], "t": pt["t"], "d": round(float(r.stdout.strip() or 0))})
        if not caps: continue
        json.dump(caps, open(f"{dest}/capitulos.json", "w"), ensure_ascii=False)
        ix = open(f"{R}/index.html").read()
        m = _re.search(r'\{id:"' + _re.escape(d["id"]) + r'",[^\n]*', ix)
        if m and "audio:" not in m.group(0):
            ix = ix.replace(m.group(0), m.group(0).replace('file:', f'audio:"audio/{d["dir"]}/",file:', 1), 1)
            open(f"{R}/index.html", "w").write(ix)
        subprocess.run(["git", "add", f"audio/{d['dir']}", "index.html"], cwd=R)
        print(f"audiolibro {d['dir']}: {len(caps)} partes publicadas ({len(nl)} nuevas)", flush=True)
libros_nuevos()

LIBROS_SITIO = "biblioteca-pachaphuyo-libros.surge.sh"
def publicar_libros_pd():
    """Los libros completos de dominio público (EPUB) van en su propio sitio, y solo se suben cuando cambia la lista."""
    src = f"{R}/libros_pd"
    if not os.path.isdir(src): return
    lista = "\n".join(sorted(f"{x} {os.path.getsize(os.path.join(src, x))}" for x in os.listdir(src) if x.endswith(".epub")))
    try:
        with urllib.request.urlopen(f"https://{LIBROS_SITIO}/lista.txt", timeout=60) as r: remota = r.read().decode()
    except Exception: remota = ""
    if remota.strip() == lista.strip(): print("libros completos: sin cambios"); return
    import rama_audios as RA   # 07/12: los EPUB van a GitHub Pages (rama audios, carpeta libros/); Surge sigue con lista.txt de control
    RA.subir({f"libros/{x}": os.path.join(src, x) for x in os.listdir(src) if x.endswith(".epub")}, "Libros completos (EPUB)", f"{DIST}/rama_audios")
    d = f"{DIST}/libros"; shutil.rmtree(d, ignore_errors=True); shutil.copytree(src, d)
    open(f"{d}/CORS", "w").write("*"); open(f"{d}/lista.txt", "w").write(lista)
    surge(d, LIBROS_SITIO)

def publicar_app():
    try: publicar_libros_pd()
    except SystemExit as e: print("no se pudieron subir los libros completos:", e)
    try:  # si Claude subió cambios a la app mientras esta vuelta grababa, se publica la versión más nueva (no la vieja)
        subprocess.run(["git", "fetch", "-q", "origin", "main"], cwd=R, timeout=180)
        cam = subprocess.run(["git", "diff", "--name-only", "--diff-filter=AMR", "HEAD", "origin/main"], cwd=R, capture_output=True, text=True).stdout.split()
        cod = [f for f in cam if f not in ("audio-map.json", "biblia/audio.json") and not f.startswith(("audio/", "biblia/audio/"))]
        if cod: subprocess.run(["git", "checkout", "origin/main", "--", *cod], cwd=R); print("app al día con lo último:", len(cod), "archivos", flush=True)
    except Exception as e: print("no pude traer la última versión de la app:", e, flush=True)
    app = f"{DIST}/app"; shutil.rmtree(app, ignore_errors=True)
    shutil.copytree(R, app, ignore=shutil.ignore_patterns(".git", ".github", "_nube", "libros_pd", "README.md", ".DS_Store"))
    surge(app, APP)
# ---------- Episodios de resúmenes públicos (03/12): sitios biblioteca-pachaphuyo-resN, máx. ~420 MB cada uno ----------
def resumenes_nuevos():
    nv = sorted(p for p in glob.glob(f"{R}/_nube/nuevos_res/*/episodio.mp3"))
    if not nv: return
    est_f = f"{R}/_nube/res_sitios.json"
    est = json.load(open(est_f)) if os.path.exists(est_f) else {}
    import rama_audios as RA   # 07/12: los episodios nuevos van a GitHub Pages (Surge era lento y cortaba)
    res_url = lambda n: RA.BASE if n == "gh" else f"https://biblioteca-pachaphuyo-res{n}.surge.sh"
    nuevos_ids = {p.split("/")[-2] for p in nv}
    RA.subir({f"resumenes/audio/{i}/episodio.mp3": f"{R}/_nube/nuevos_res/{i}/episodio.mp3" for i in nuevos_ids},
             f"Resúmenes: {len(nuevos_ids)} episodios nuevos", f"{DIST}/rama_audios")
    for i in nuevos_ids: est[i] = ["gh", os.path.getsize(f"{R}/_nube/nuevos_res/{i}/episodio.mp3")]
    # guardar en el repo partiendo SIEMPRE de lo último de GitHub (para no pisar cambios de Claude)
    def git(*a): return subprocess.run(["git", *a], cwd=R, capture_output=True, text=True)
    git("config", "user.name", "robot-biblia"); git("config", "user.email", "robot-biblia@users.noreply.github.com")
    for intento in range(6):
        git("fetch", "-q", "origin", "main")
        ver = lambda f, defecto: json.loads(git("show", f"origin/main:{f}").stdout or defecto)
        idx = ver("resumenes/index.json", "[]"); am = ver("audio-map.json", "{}")
        est_r = ver("_nube/res_sitios.json", "{}"); est_r.update(est)
        for i in nuevos_ids:
            if i not in est: continue
            r = json.loads(git("show", f"origin/main:resumenes/{i}.json").stdout)
            r["episodio"] = f"audio/{i}/episodio.mp3"
            json.dump(r, open(f"{R}/resumenes/{i}.json", "w"), ensure_ascii=False, separators=(",", ":"))
            for e in idx:
                if e["id"] == i: e["voz"] = {"a": 0, "n": len(r.get("ideas", [])), "pos": 0, "ep": 1}
            am[f"resumenes/audio/{i}"] = res_url(est[i][0])
        git("reset", "-q", "--mixed", "origin/main")
        json.dump(idx, open(f"{R}/resumenes/index.json", "w"), ensure_ascii=False, separators=(",", ":"))
        json.dump(am, open(f"{R}/audio-map.json", "w"), ensure_ascii=False, separators=(",", ":"))
        json.dump(est_r, open(est_f, "w"), separators=(",", ":"))
        git("add", "resumenes/index.json", *[f"resumenes/{i}.json" for i in nuevos_ids if i in est], "audio-map.json", "_nube/res_sitios.json", "_nube/guiones_res")   # 11/12: solo lo nuevo; agregar toda la carpeta borraba los episodios de la Mac
        if git("diff", "--cached", "--quiet").returncode == 0: break
        git("commit", "-q", "-m", f"Resúmenes con voz Jori y Cleo: {len(nuevos_ids)} episodios nuevos")
        if git("push", "-q", "origin", "HEAD:main").returncode == 0:
            print(f"resúmenes: {len(nuevos_ids)} episodios publicados", flush=True)
            for p in nv: os.remove(p)
            break
        time.sleep(10 * (intento + 1))
    global amap; amap = json.load(open(f"{R}/audio-map.json"))
try: resumenes_nuevos()
except (SystemExit, Exception) as e: print("no se pudieron publicar los resúmenes:", e, flush=True)

if not nuevas: print("nada nuevo hoy: solo publico la app"); publicar_app(); raise SystemExit(0)
libro = lambda k: k.split("/")[0]
tocados = sorted({S[libro(k)] for k in nuevas})
todas = sorted(set(hechas) | set(nuevas))
perdidas = set()
for n in tocados:
    d = f"{DIST}/b{n}"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    open(f"{d}/CORS", "w").write("*")
    for k in todas:
        if S[libro(k)] != n: continue
        dest = f"{d}/biblia/audio/{k}.mp3"
        if k in nuevas: os.makedirs(os.path.dirname(dest), exist_ok=True); shutil.copy(f"{NUEVOS}/{k}.mp3", dest)
        else:
            host = amap.get(f"biblia/audio/{libro(k)}", f"https://{APP}")
            if not bajar(f"{host}/biblia/audio/{k}.mp3", dest): perdidas.add(k)
    tam = sum(os.path.getsize(p) for p in glob.glob(f"{d}/**/*", recursive=True) if os.path.isfile(p))
    print(f"sitio {n}: {tam/1e6:.0f} MB", flush=True)
    if tam > 440e6: raise SystemExit(f"sitio {n} pasa de 440 MB: revisar plan")
    surge(d, sitio_url(n).replace("https://", ""))
    for k in todas:
        if S[libro(k)] == n and k not in perdidas: amap[f"biblia/audio/{libro(k)}"] = sitio_url(n)
todas = [k for k in todas if k not in perdidas]
json.dump(amap, open(f"{R}/audio-map.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(todas, open(f"{R}/biblia/audio.json", "w"), separators=(",", ":"))
# publicar la app (sin las carpetas de trabajo)
publicar_app()
print(f"listo: {len(nuevas)} pistas nuevas, total {len(todas)} de {len(plan['orden'])}")
# Guardar avance aquí mismo, uniendo con lo que otra vuelta haya subido mientras tanto (evita el "rejected: fetch first")
def git(*a, **k): return subprocess.run(["git", *a], cwd=R, capture_output=True, text=True, **k)
git("config", "user.name", "robot-biblia"); git("config", "user.email", "robot-biblia@users.noreply.github.com")
for i in range(6):
    git("fetch", "-q", "origin", "main")
    try:
        rem_h = json.loads(git("show", "origin/main:biblia/audio.json").stdout or "[]")
        rem_m = json.loads(git("show", "origin/main:audio-map.json").stdout or "{}")
    except Exception: rem_h, rem_m = [], {}
    h2 = sorted(set(todas) | set(rem_h)); m2 = {**rem_m, **amap}
    git("reset", "-q", "--mixed", "origin/main")
    json.dump(m2, open(f"{R}/audio-map.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(h2, open(f"{R}/biblia/audio.json", "w"), separators=(",", ":"))
    git("add", "audio-map.json", "biblia/audio.json", "audio")
    if git("diff", "--cached", "--quiet").returncode == 0: print("avance ya guardado"); break
    git("commit", "-q", "-m", "Biblia: nuevas pistas grabadas")
    r = git("push", "-q", "origin", "HEAD:main")
    if r.returncode == 0: print(f"avance guardado: {len(h2)} capítulos"); break
    print("push rechazado, reintento", r.stderr[-200:], flush=True); time.sleep(10 * (i + 1))
