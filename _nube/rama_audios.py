"""Audios nuevos → rama "audios" de este repo, publicada con GitHub Pages (07/12).
Surge era lento (~5 KB/s y cortaba); GitHub Pages da MB/s. Lo usan el robot (Actions) y la Mac.
Clon liviano: sin bajar los audios que ya están (solo se suben los nuevos)."""
import os, shutil, subprocess, time
BASE = "https://mariominga1999.github.io/biblioteca-pachaphuyo"
def _url():
    tok = os.environ.get("GITHUB_TOKEN")
    return (f"https://x-access-token:{tok}@" if tok else "https://") + "github.com/mariominga1999/biblioteca-pachaphuyo.git"
def _cab():
    """En GitHub Actions, checkout deja el permiso en la config del repo: se reutiliza para el clon de audios."""
    R = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    r = subprocess.run(["git", "-C", R, "config", "--get", "http.https://github.com/.extraheader"], capture_output=True, text=True)
    return ["-c", "http.https://github.com/.extraheader=" + r.stdout.strip()] if r.stdout.strip() else []
def subir(archivos, mensaje, trabajo):
    """archivos: {ruta en el sitio: archivo local}. Devuelve BASE."""
    if not archivos: return BASE
    c = _cab(); g = lambda *a: subprocess.run(["git", *c, "-C", trabajo, *a], capture_output=True, text=True)
    if not os.path.isdir(f"{trabajo}/.git"):
        shutil.rmtree(trabajo, ignore_errors=True)
        subprocess.run(["git", *c, "clone", "-q", "--depth", "1", "--filter=blob:none", "--sparse", "-b", "audios", _url(), trabajo], check=True)
    g("remote", "set-url", "origin", _url())
    g("config", "user.name", "robot-biblia"); g("config", "user.email", "robot-biblia@users.noreply.github.com")
    for i in range(6):
        g("fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", "audios"); g("reset", "-q", "--soft", "origin/audios"); g("reset", "-q")
        for rel, src in archivos.items():
            d = f"{trabajo}/{rel}"; os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(src, d)
        g("add", "--sparse", *archivos.keys())
        if g("diff", "--cached", "--quiet").returncode == 0: return BASE
        g("commit", "-q", "-m", mensaje)
        r = g("push", "-q", "origin", "HEAD:audios")
        if r.returncode == 0:
            for rel in archivos: os.remove(f"{trabajo}/{rel}")   # no guardar copia doble en disco
            return BASE
        print("push de audios rechazado, reintento", r.stderr[-200:], flush=True); time.sleep(10 * (i + 1))
    raise SystemExit("no se pudieron subir los audios a GitHub")
