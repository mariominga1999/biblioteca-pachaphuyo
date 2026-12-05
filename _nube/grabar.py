#!/usr/bin/env python3
"""Graba en la nube (GitHub Actions) las pistas de la Biblia que faltan, con voz Gemini Charon.
Lee las claves de GEMINI_KEYS (separadas por coma). Para cuando se acaba la cuota de todas o se pasa MINUTOS.
Deja los mp3 nuevos en _nube/nuevos/<LIB>/<cap>.mp3 (o votd/<i>.mp3)."""
import os, re, json, time, base64, wave, subprocess, tempfile, sys
from google import genai
# Mantener despierta la nube gratis de "Mi cuenta" (Supabase pausa los proyectos sin uso en 7 días)
try:
    import urllib.request
    urllib.request.urlopen(urllib.request.Request("https://utynveywzjsddftmaewf.supabase.co/rest/v1/rpc/m360_leer",
        data=b'{"codigo":"M360-PING-PING-PING"}', method="POST",
        headers={"apikey": "sb_publishable_nb9q14BDXeJKNZG5Mjfe7A_mWd-TyO7", "Content-Type": "application/json"}), timeout=20).read()
    print("nube despierta")
except Exception as e:
    print("ping nube:", e)
R = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = f"{R}/_nube/nuevos"
KEYS = [k.strip() for k in os.environ["GEMINI_KEYS"].split(",") if k.strip()]
LIMITE = time.time() + 60 * float(os.environ.get("MINUTOS", "70"))
MODEL = os.environ.get("MODELO_TTS", "gemini-3.8-flash-tts")
MODELOS = [MODEL] + [m for m in os.environ.get("MODELOS_RELEVO", "gemini-3.8-flash-lite-tts").split(",") if m and m != MODEL]   # relevo: misma voz, cuota aparte
mi = 0; t_relevo = 0
VOZ = "Charon"
BLOQUE = int(os.environ.get("BLOQUE", "2000"))   # caracteres por pedido (menos pedidos = rinde más la cuota)
ESTILO = ("narrador peruano de voz GRAVE, profunda, serena y cálida, como quien lee la Biblia en voz alta con reverencia y fe; "
          "ritmo pausado natural, sin dramatizar de más; español latino neutro, no de España; lee exactamente el texto")
ki = 0; muertas = set()

class SinCuota(Exception): pass

def pedido(content, sc):
    c = genai.Client(api_key=KEYS[ki], http_options={"api_version": "v1beta"})
    it = c.interactions.create(model=MODEL, background=True,
        input=[{"type": "user_input", "content": content}],
        response_format={"type": "audio"}, generation_config={"speech_config": sc})
    t0 = time.time()
    while True:
        g = c.interactions.get(it.id); st = getattr(g, "status", None)
        if st == "completed" and getattr(g, "output_audio", None): return base64.b64decode(g.output_audio.data)
        if st not in ("in_progress", "queued", "pending", None):
            er = str(getattr(g, "errors", "") or getattr(g, "error", ""))
            if "RESOURCE_EXHAUSTED" in er or "429" in er: raise SinCuota(er[:120])
            raise RuntimeError(f"{st}: {er[:200]}")
        if time.time() - t0 > 420: raise RuntimeError("timeout")
        time.sleep(4)

ESPERAS = [0]   # rondas seguidas sin cuota (la de por minuto se libera en ~1 min; la del día no)
def voz(texto):
    return llamar([{"type": "text", "text": texto, "annotations": [{"type": "speech_metadata", "style": ESTILO}]}], [{"voice": VOZ}])

def llamar(content, sc):
    global ki, MODEL, mi, t_relevo
    fallos = 0
    if mi and time.time() - t_relevo > 7200: mi = 0; MODEL = MODELOS[0]; muertas.clear()   # cada 2 h vuelve a probar el modelo principal
    while True:
        for _ in range(len(KEYS)):
            if ki in muertas: ki = (ki + 1) % len(KEYS); continue
            try:
                b = pedido(content, sc); ESPERAS[0] = 0; return b
            except SinCuota as e: print("  sin cuota clave", ki + 1, str(e)[:90], flush=True); muertas.add(ki); ki = (ki + 1) % len(KEYS)
            except Exception as e:
                if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e): muertas.add(ki); ki = (ki + 1) % len(KEYS)
                else:
                    fallos += 1; print("  reintento:", str(e)[:160], flush=True)
                    if fallos >= 3: raise RuntimeError("falla que no es de cuota: " + str(e)[:160])
                    time.sleep(10)
        # todas sin cuota: puede ser el límite POR MINUTO; esperar y volver a probar
        ESPERAS[0] += 1
        if ESPERAS[0] >= 2 and mi + 1 < len(MODELOS):   # cuota del día agotada: pasa al modelo de relevo
            mi += 1; MODEL = MODELOS[mi]; t_relevo = time.time(); muertas.clear(); ki = 0; ESPERAS[0] = 0
            print("  → relevo: sigo con", MODEL, flush=True); continue
        if ESPERAS[0] > int(os.environ.get("RONDAS", "4")) or time.time() > LIMITE: mi = 0; MODEL = MODELOS[0]; raise SinCuota("todas las claves")
        print(f"  todas sin cuota, espero 70 s (ronda {ESPERAS[0]})", flush=True); time.sleep(70); muertas.clear(); ki = 0

# ---------- Audiolibros con Jori (Mario) y Cleo (Andrea) ----------
NAME = {"J": "Mario", "C": "Andrea"}; VJ, VC = "Jori", "Cleo"
SJ = ("lector de audiolibro peruano: voz cálida, cercana y encantadora; cuando comenta habla espontáneo, como conversando con un amigo, "
      "con sonrisa en la voz; ritmo natural y tranquilo (ni rápido ni lento); español latino con acento peruano natural, no de España; lee exactamente el texto")
SC = ("lectora de audiolibro peruana: voz cálida, dulce y cautivadora; cuando comenta habla espontánea, cercana y segura, "
      "con sonrisa en la voz; ritmo natural y tranquilo (ni rápido ni lento); español latino con acento peruano natural, no de España; lee exactamente el texto")
def voz_dialogo(turnos):
    dos = len({t[0] for t in turnos}) > 1
    content = []
    for v, tx, it in turnos:
        ann = {"type": "speech_metadata", "style": (SJ if v == "J" else SC) + (("; " + it) if it else "")}
        if dos: ann["speaker"] = NAME[v]
        content.append({"type": "text", "text": tx, "annotations": [ann]})
    sc = {"speakers": [{"speaker": NAME["J"], "voice": VJ}, {"speaker": NAME["C"], "voice": VC}]} if dos else [{"voice": VJ if turnos[0][0] == "J" else VC}]
    return llamar(content, sc)

def bloques_dialogo(turnos):
    out, cur, n = [], [], 0
    for t in turnos:
        if cur and n + len(t[1]) > BLOQUE: out.append(cur); cur, n = [], 0
        cur.append(t); n += len(t[1])
    return out + ([cur] if cur else [])

def pendientes_libros():
    orden = json.load(open(f"{R}/_nube/libros/orden.json"))
    out = []
    for d in orden["libros"]:
        g = json.load(open(f"{R}/_nube/libros/{d['dir']}/guion.json"))
        for p in g["partes"]:
            if not os.path.exists(f"{R}/audio/{d['dir']}/{p['f']}"): out.append((d["dir"], p))
    return out

def a_mp3(partes, out, pausa=0.45):
    d = tempfile.mkdtemp(); lst = []
    sil = f"{d}/s.wav"
    with wave.open(sil, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b"\0\0" * int(24000 * pausa))
    for i, b in enumerate(partes):
        p = f"{d}/{i:03d}.wav"
        with wave.open(p, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b)
        lst += [p, sil]
    open(f"{d}/l.txt", "w").write("".join(f"file '{x}'\n" for x in lst))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{d}/l.txt",
                    "-af", "loudnorm=I=-19", "-ar", "24000", "-ac", "1", "-b:a", "40k", out + ".tmp.mp3"], check=True)
    os.rename(out + ".tmp.mp3", out)

IDX = {e["c"]: e["n"] for e in json.load(open(f"{R}/biblia/index.json"))}
_L = {}
def libro(c):
    if c not in _L: _L[c] = json.load(open(f"{R}/biblia/{c}.json"))["caps"]
    return _L[c]
VOTD = json.loads(re.search(r"const VOTD=(\[.*?\]\]);", open(f"{R}/biblia.js").read(), re.S).group(1))

def bloques(clave):
    lim = lambda s: re.sub(r"\s+", " ", s).strip()
    a, b = clave.split("/")
    if a == "votd":
        v = VOTD[int(b)]; c, ch, v1 = v[0], v[1], v[2]; v2 = v[3] if len(v) > 3 else None
        tx = " ".join(libro(c)[ch - 1][v1 - 1:(v2 or v1)])
        ref = f"{IDX[c]} {ch}:{v1}" + (f"–{v2}" if v2 else "")
        return [lim(tx + ". " + ref)]
    vs = libro(a)[int(b) - 1]; out, cur = [], f"{IDX[a]}, capítulo {b}."
    for v in vs:
        v = lim(v)
        if len(cur) + len(v) > BLOQUE: out.append(cur); cur = ""
        cur = (cur + " " + v).strip()
    return out + ([cur] if cur else [])

PRIO = ["Dinero y negocios", "Mentalidad y desarrollo personal", "Emprendimiento y empresa", "Hábitos y productividad",
        "Liderazgo y gestión", "Ventas, marketing y comunicación", "Familia, pareja y crianza", "Fe y espiritualidad", "Psicología y mente"]
def pendientes_res():
    """Resúmenes públicos sin voz, por prioridad de tema (primero dinero, mentalidad, negocios…)."""
    idx = json.load(open(f"{R}/resumenes/index.json"))
    pr = lambda r: (PRIO.index(r.get("cat")) if r.get("cat") in PRIO else len(PRIO), -(r.get("minutos") or 0))
    return [r["id"] for r in sorted(idx, key=pr) if not (r.get("voz") or {}).get("ep") and not (r.get("voz") or {}).get("a")
            and os.path.exists(f"{R}/resumenes/{r['id']}.json") and not os.path.exists(f"{R}/_nube/nuevos_res/{r['id']}/episodio.mp3")]

if __name__ == "__main__":
    # Reparto (Mario 26/11): se alternan un capítulo de la Biblia y una parte de audiolibro, hasta que se acabe la cuota o el tiempo.
    plan = json.load(open(f"{R}/_nube/plan.json"))
    hechas = set(json.load(open(f"{R}/biblia/audio.json")))
    bib = [c for c in plan["orden"] if c not in hechas]
    lib = pendientes_libros() if os.path.exists(f"{R}/_nube/libros/orden.json") else []
    print(f"pendiente: Biblia {len(bib)} · audiolibros {len(lib)} partes", flush=True)
    n = nl = 0; turno = "L"
    while bib or lib:
        if time.time() > LIMITE: print("tiempo cumplido", flush=True); break
        if not lib: turno = "B"
        elif not bib: turno = "L"
        try:
            if turno == "B":
                clave = bib.pop(0)
                a_mp3([voz(t) for t in bloques(clave)], f"{OUT}/{clave}.mp3"); n += 1; print("ok", clave, flush=True)
            else:
                d, p = lib.pop(0)
                a_mp3([voz_dialogo(b) for b in bloques_dialogo(p["turnos"])], f"{R}/_nube/nuevos_libros/{d}/{p['f']}", pausa=0.3); nl += 1
                print("ok audiolibro", d, p["f"], flush=True)
        except SinCuota: print("cuota agotada en todas las claves", flush=True); break
        except Exception as e:
            print("ERROR", turno, str(e)[:200], flush=True)
            if turno == "L": lib.clear(); print("audiolibros en pausa por esta vez; sigo con la Biblia", flush=True)
        turno = "L" if turno == "B" else "B"
    # Resúmenes públicos en formato podcast (03/12): con lo que quede de cuota y tiempo
    nr = 0
    if not bib and time.time() < LIMITE and os.environ.get("RESUMENES", "1") == "1":
        sys.modules.setdefault("grabar", sys.modules[__name__]); import episodio as E
        for i in pendientes_res():
            if time.time() > LIMITE: print("tiempo cumplido", flush=True); break
            gp = f"{R}/_nube/guiones_res/{i}.json"; out = f"{R}/_nube/nuevos_res/{i}/episodio.mp3"
            try:
                if os.path.exists(gp): t = json.load(open(gp))
                else:
                    t = E.guion(json.load(open(f"{R}/resumenes/{i}.json")), KEYS)
                    os.makedirs(os.path.dirname(gp), exist_ok=True); json.dump(t, open(gp, "w"), ensure_ascii=False, indent=0)
                E.grabar_episodio(t, out, cache=f"{R}/_nube/bloques_res/{i}"); nr += 1; print("ok resumen", i, flush=True)
            except SinCuota: print("cuota agotada en todas las claves", flush=True); break
            except Exception as e: print("ERROR resumen", i, str(e)[:200], flush=True)
    print("grabadas hoy: Biblia", n, "· audiolibros", nl, "· resúmenes", nr)
