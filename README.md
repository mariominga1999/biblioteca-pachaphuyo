# Mario 360 Libros (biblioteca-pachaphuyo.surge.sh)

Copia completa de la app publicada. Todo vive en la nube; no depende de ninguna computadora.

- La app: los archivos de esta carpeta se publican en https://biblioteca-pachaphuyo.surge.sh
- Audios grandes: en sitios aparte de Surge (audio-map.json dice dónde está cada carpeta).
- **Robot "Grabar Biblia"** (pestaña Actions): todos los días a las 3:41 am y 3:41 pm (Lima) graba con Gemini (voz Charon)
  los capítulos que faltan, hasta que se acaba la cuota gratis, y los sube solo a la app.
  - Secretos que usa (Settings → Secrets → Actions): GEMINI_KEYS (claves separadas por coma), SURGE_LOGIN, SURGE_TOKEN.
  - Para más velocidad: agregar más claves de Gemini a GEMINI_KEYS o activar pago en Google AI Studio.
  - Orden y sitio de cada libro: _nube/plan.json (se arma con _nube/plan.py).
