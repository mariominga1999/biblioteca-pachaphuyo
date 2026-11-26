#!/usr/bin/env python3
"""Graba en la nube (GitHub Actions) las pistas de la Biblia que faltan, con voz Gemini Charon.
Lee las claves de GEMINI_KEYS (separadas por coma). Para cuando se acaba la cuota de todas o se pasa MINUTOS.
Deja los mp3 nuevos en _nube/nuevos/<LIB>/<cap>.mp3 (o votd/<i>.mp3)."""
import os, re, json, time, base64, wave, subprocess, tempfile, sys
from google import genai
R = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = f"{R}/_nube/nuevos"
KEYS = [k.strip() for k in os.environ["GEMINI_KEYS"].split(",") if k.strip()]
LIMITE = time.time() + 60 * float(os.environ.get("MINUTOS", "70"))
MODEL = os.environ.get("MODELO_TTS", "gemini-3.8-flash-tts")
VOZ = "Charon"
BLOQUE = int(os.environ.get("BLOQUE", "2000"))   # caracteres por pedido (menos pedidos = rinde más la cuota)
ESTILO = ("narrador peruano de voz GRAVE, profunda, serena y cálida, como quien lee la Biblia en voz alta con reverencia y fe; "
          "ritmo pausado natural, sin dramatizar de más; español latino neutro, no de España; lee exactamente el texto")
ki = 0; muertas = set()

class SinCuota(Exception): pass

def pedido(texto):
    c = genai.Client(api_key=KEYS[ki], http_options={"api_version": "v1beta"})
    it = c.interactions.create(model=MODEL, background=True,
        input=[{"type": "user_input", "content": [{"type": "text", "text": texto,
                "annotations": [{"type": "speech_metadata", "style": ESTILO}]}]}],
        response_format={"type": "audio"}, generation_config={"speech_config": [{"voice": VOZ}]})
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
    global ki
    while True:
        for _ in range(len(KEYS)):
            if ki in muertas: ki = (ki + 1) % len(KEYS); continue
            try:
                b = pedido(texto); ESPERAS[0] = 0; return b
            except SinCuota as e: print("  sin cuota clave", ki + 1, str(e)[:90], flush=True); muertas.add(ki); ki = (ki + 1) % len(KEYS)
            except Exception as e:
                if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e): muertas.add(ki); ki = (ki + 1) % len(KEYS)
                else: print("  reintento:", str(e)[:120], flush=True); time.sleep(10)
        # todas sin cuota: puede ser el límite POR MINUTO; esperar y volver a probar
        ESPERAS[0] += 1
        if ESPERAS[0] > int(os.environ.get("RONDAS", "4")) or time.time() > LIMITE: raise SinCuota("todas las claves")
        print(f"  todas sin cuota, espero 70 s (ronda {ESPERAS[0]})", flush=True); time.sleep(70); muertas.clear(); ki = 0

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

if __name__ == "__main__":
    plan = json.load(open(f"{R}/_nube/plan.json"))
    hechas = set(json.load(open(f"{R}/biblia/audio.json")))
    n = 0
    for clave in plan["orden"]:
        if clave in hechas: continue
        if time.time() > LIMITE: print("tiempo cumplido", flush=True); break
        try:
            a_mp3([voz(t) for t in bloques(clave)], f"{OUT}/{clave}.mp3"); n += 1
            print("ok", clave, flush=True)
        except SinCuota: print("cuota agotada en todas las claves", flush=True); break
        except Exception as e: print("ERROR", clave, str(e)[:200], flush=True)
    print("grabadas hoy:", n)
