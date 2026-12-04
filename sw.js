const C="biblio-v44",D="biblio-descargas";   // D: audios descargados para escuchar sin internet (no se borra al actualizar)
const FILES=["./","index.html","hoy.css","hoy.js","app2.css","app2.js","app3.css","app3.js","app4.css","app4.js","app5.js","app6.js","app6.css","biblia.js","biblia.css","movil.js","movil.css","inicio7.js","inicio7.css","moderno.css","animado.css","animado.js","lectura.css","lectura.js","spotify.js","continuo.js","reanudar.js","cuenta.js","siguiente.js","pulido.css","orden.css","orden.js","spotify.css","biblia2.css","biblia2.js","audiolibros.css","audiolibros.js","privado.css","privado.js","pd.js","biblia/index.json","nube.js","manifest.webmanifest","icon-192.png","icon-512.png","icon-mask-512.png","lib/jszip.min.js","lib/pdf.min.js","lib/pdf.worker.min.js","libros/arte-hacer-dinero.epub","libros/como-piensa-el-hombre.epub","libros/tonicos-voluntad.epub"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==D).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* Audio descargado: se sirve desde el celular (con soporte de "Range" para adelantar y retroceder) */
async function audio(r){const m=await caches.match(r.url,{ignoreSearch:true,ignoreVary:true});if(!m)return fetch(r);
  const rg=r.headers.get("range");if(!rg)return m;
  const b=await m.blob(),t=b.size,x=/bytes=(\d*)-(\d*)/.exec(rg)||[];let s=x[1]?+x[1]:0,f=x[2]?+x[2]:t-1;if(!x[1]&&x[2]){s=Math.max(0,t-+x[2]);f=t-1}f=Math.min(f,t-1);
  return new Response(b.slice(s,f+1),{status:206,statusText:"Partial Content",headers:{"Content-Type":m.headers.get("Content-Type")||"audio/mpeg","Content-Range":`bytes ${s}-${f}/${t}`,"Content-Length":String(f-s+1),"Accept-Ranges":"bytes"}})}
const deCache=r=>caches.match(r,{ignoreSearch:true,ignoreVary:true}).then(m=>m||Response.error());
// Lista en memoria de los audios descargados: lo que NO está descargado pasa directo a internet, igual que antes
let BAJ=null;const cargarBAJ=()=>caches.open(D).then(c=>c.keys()).then(ks=>{BAJ=new Set(ks.map(k=>k.url.split("?")[0]))}).catch(()=>{});cargarBAJ();
self.addEventListener("message",e=>{if(e.data&&e.data.descargas)e.waitUntil(cargarBAJ())});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=r.url;
  if(/\.(mp3|m4a)(\?|$)/.test(u)||/\/audio\/.*\.bin(\?|$)/.test(u)){if(BAJ&&!BAJ.has(u.split("?")[0]))return;e.respondWith(audio(r));return}
  if(u.includes("/privado/")){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(D).then(c=>c.put(u.split("?")[0],cp))}return res}).catch(()=>deCache(r)));return}
  if(r.mode==="navigate"){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put("index.html",cp));return res}).catch(()=>caches.match("index.html")));return}
  if(/\.(json|js|css)(\?|$)/.test(u)&&!u.includes("/lib/")&&u.startsWith(self.location.origin)){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>deCache(r)));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&(u.startsWith(self.location.origin)||u.includes("fonts.g"))){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})))});
