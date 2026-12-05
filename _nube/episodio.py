#!/usr/bin/env python3
"""Episodio en formato podcast (Jori y Cleo) a partir de un resumen de la app (03/12).
1) Gemini (texto, cuota gratis) convierte el resumen en un diálogo natural, SOLO con lo que dice el resumen.
2) grabar.voz_dialogo lo graba con las voces Jori (Mario) y Cleo (Andrea) y a_mp3 lo une en un mp3.
Lo usan el robot de la nube (resúmenes públicos) y la Mac (privados, que van cifrados)."""
import json, re, time
from google import genai
import grabar as G

MODELOS_TXT = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.5-flash", "gemini-3.6-flash", "gemini-3-flash-preview"]  # si uno está saturado (503), el siguiente
PROMPT = """Eres guionista de un podcast peruano de libros para UNA sola persona: Mario, mecánico y perito automotriz de Arequipa, dueño del taller Pachaphuyo Motors, papá de Benjamín. Lo escucha en moto o trabajando, con audífonos.
Convierte el RESUMEN de abajo en un diálogo entre dos conductores:
- "J": voz masculina, cálida y cercana. "C": voz femenina, dulce y segura. Se turnan de forma natural (no un párrafo larguísimo cada uno; turnos de 1 a 6 frases).
- Le hablan a Mario por su nombre de vez en cuando ("Mira, Mario…"), sin exagerar. Nunca dicen sus propios nombres ni el nombre del taller.
- Recorren TODAS las ideas del resumen en orden, explicadas con palabras simples, y aterrizan cada una con un ejemplo corto del taller, los clientes, los carros o la familia. Al final repasan las acciones para esta semana y cierran con una frase del libro.
- PROHIBIDO inventar datos, cifras, fechas, citas o anécdotas del autor que no estén en el resumen. Si algo no está, no lo digas.
- Español latino con sabor peruano suave (sin jerga exagerada, sin "causa"), cero relleno, cero saludos largos: arranca directo con el gancho.
- Escribe números y siglas como se leen en voz alta.
- Largo total: entre {min_c} y {max_c} caracteres de diálogo.
Responde SOLO con JSON: una lista de turnos, cada turno [voz, texto, indicacion], donde voz es "J" o "C" e indicacion es 1 a 3 palabras de tono ("animada", "riendo", "reflexivo", "") .

RESUMEN:
{resumen}"""

def guion(d, claves):
    res = {k: d.get(k) for k in ("titulo", "autor", "gancho", "para_quien", "ideas", "accion", "frases")}
    largo = sum(len(json.dumps(i, ensure_ascii=False)) for i in d.get("ideas", []))
    min_c, max_c = max(5000, int(largo * 0.8)), max(8000, int(largo * 1.15))
    p = PROMPT.format(min_c=min_c, max_c=max_c, resumen=json.dumps(res, ensure_ascii=False))
    err = None
    for intento in range(len(claves) * 2):
        k = claves[intento % len(claves)]
        try:
            cli = genai.Client(api_key=k, http_options={"timeout": 240000})   # guardar el cliente: si no, se cierra solo
            r = cli.models.generate_content(model=MODELOS_TXT[(intento // 2) % len(MODELOS_TXT)], contents=p,
                config={"response_mime_type": "application/json", "temperature": 0.8})
            t = json.loads(r.text)
            t = [[x[0], re.sub(r"\s+", " ", x[1]).strip(), (x[2] if len(x) > 2 else "") or ""] for x in t
                 if isinstance(x, list) and len(x) >= 2 and x[0] in ("J", "C") and str(x[1]).strip()]
            total = sum(len(x[1]) for x in t)
            if total < min_c * 0.6: raise ValueError(f"guion corto ({total} car.)")
            return t
        except Exception as e:
            err = e; print("  guion reintento:", str(e)[:140], flush=True); time.sleep(4)
    raise RuntimeError(f"no salió el guion: {err}")

def grabar_episodio(turnos, salida, cache=None):
    """cache: carpeta donde guardar cada bloque ya grabado (si algo falla después, no se gasta la cuota otra vez)."""
    import hashlib, os
    partes = []
    for b in G.bloques_dialogo(turnos):
        f = None
        if cache:
            os.makedirs(cache, exist_ok=True)
            f = f"{cache}/{hashlib.sha1(json.dumps(b, ensure_ascii=False).encode()).hexdigest()[:16]}.pcm"
            if os.path.exists(f): partes.append(open(f, "rb").read()); continue
        x = G.voz_dialogo(b); partes.append(x)
        if f: open(f, "wb").write(x)
    G.a_mp3(partes, salida, pausa=0.3)
