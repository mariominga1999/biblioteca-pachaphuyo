const C="biblio-v60",D="biblio-descargas";   // D: audios descargados para escuchar sin internet (no se borra al actualizar)
const FILES=["./","index.html","firme.js","terminado.js","copia.js","hoy.css","hoy.js","algoritmo.js","app2.css","app2.js","app3.css","app3.js","app4.css","app4.js","app5.js","app6.js","app6.css","biblia.js","biblia.css","movil.js","movil.css","inicio7.js","inicio7.css","moderno.css","animado.css","animado.js","lectura.css","lectura.js","spotify.js","continuo.js","reanudar.js","cuenta.js","siguiente.js","pulido.css","orden.css","orden.js","spotify.css","biblia2.css","biblia2.js","audiolibros.css","audiolibros.js","privado.css","privado.js","pd.js","biblia/index.json","nube.js","manifest.webmanifest","icon-192.png","icon-512.png","icon-mask-512.png","lib/jszip.min.js","lib/pdf.min.js","lib/pdf.worker.min.js","libros/arte-hacer-dinero.epub","libros/como-piensa-el-hombre.epub","libros/tonicos-voluntad.epub"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
// al actualizar se conservan los textos ya guardados (resúmenes, Biblia), para no perderlos sin internet
async function heredar(){const n=await caches.open(C);for(const k of (await caches.keys()).filter(k=>k!==C&&k!==D&&k.startsWith("biblio-v"))){const v=await caches.open(k);
  for(const r of await v.keys())if(/\.(json|md)(\?|$)/.test(r.url)&&!(await n.match(r)))await n.put(r,await v.match(r))}}
self.addEventListener("activate",e=>{e.waitUntil(heredar().catch(()=>{}).then(()=>caches.keys()).then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==D).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* Audio descargado: se sirve desde el celular (con soporte de "Range" para adelantar y retroceder) */
async function audio(r){const g=BAJ&&BAJ.get(RUTA(r.url.split("?")[0]));const m=await caches.match(g||r.url,{ignoreSearch:true,ignoreVary:true});if(!m)return fetch(r);
  const rg=r.headers.get("range");if(!rg)return m;
  const b=await m.blob(),t=b.size,x=/bytes=(\d*)-(\d*)/.exec(rg)||[];let s=x[1]?+x[1]:0,f=x[2]?+x[2]:t-1;if(!x[1]&&x[2]){s=Math.max(0,t-+x[2]);f=t-1}f=Math.min(f,t-1);
  if(s>=t||s>f)return new Response(null,{status:416,statusText:"Range Not Satisfiable",headers:{"Content-Range":`bytes */${t}`}});
  return new Response(b.slice(s,f+1),{status:206,statusText:"Partial Content",headers:{"Content-Type":m.headers.get("Content-Type")||"audio/mpeg","Content-Range":`bytes ${s}-${f}/${t}`,"Content-Length":String(f-s+1),"Accept-Ranges":"bytes"}})}
const deCacheD=u=>caches.match(u.split("?")[0],{ignoreSearch:true,ignoreVary:true});
const deCache=r=>caches.match(r,{ignoreSearch:true,ignoreVary:true}).then(m=>m||Response.error());
// Lista en memoria de los audios descargados: lo que NO está descargado pasa directo a internet, igual que antes
/* 07/12 audios pasan de Surge a GitHub Pages: lo descargado se reconoce por su ruta (sin el sitio), así sigue sonando sin internet */
const RUTA=u=>{try{return new URL(u).pathname.replace(/^\/(bib-[a-z]+-\d+|biblioteca-pachaphuyo)\//,"/")}catch(e){return u}};
let BAJ=null,EPN=new Map();const cargarBAJ=()=>caches.open(D).then(c=>c.keys()).then(ks=>{BAJ=new Map(ks.map(k=>[RUTA(k.url.split("?")[0]),k.url]));EPN=new Map(ks.filter(k=>/\.epub(\?|$)/i.test(k.url)).map(k=>[k.url.split("?")[0].split("/").pop(),k.url]))}).catch(()=>{});cargarBAJ();
self.addEventListener("message",e=>{if(e.data&&e.data.descargas)e.waitUntil(cargarBAJ())});
/* Red con tiempo límite: si en 3 s no contesta (sin saldo, señal débil) se usa lo guardado en el celular.
   Si contesta, se guarda la copia nueva. Así la app abre al instante aunque la red esté colgada. */
function red(r,clave,ms,ya){return new Promise(ok=>{let hecho=false;const fin=x=>{if(!hecho&&x){hecho=true;ok(x)}};
  const op={ignoreSearch:true,ignoreVary:true},propio=()=>caches.open(C).then(c=>c.match(clave||r,op)),guardado=()=>propio().then(m=>m||caches.match(clave||r,op));   // primero lo de esta versión: en "descargas" puede haber un mapa de audios viejo
  if(ya)propio().then(fin);
  const t=setTimeout(()=>guardado().then(fin),navigator.onLine===false?0:ms||3000);
  fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(clave||r,cp))}clearTimeout(t);fin(res)})
    .catch(()=>guardado().then(m=>{clearTimeout(t);hecho||(hecho=true,ok(m||Response.error()))}))})}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=r.url;
  if(/\.(mp3|m4a)(\?|$)/.test(u)||/\/audio\/.*\.bin(\?|$)/.test(u)){if(BAJ&&!BAJ.has(RUTA(u.split("?")[0])))return;e.respondWith(audio(r));return}
  if(u.includes("/privado/")){e.respondWith(new Promise(ok=>{let hecho=false;const fin=x=>{if(!hecho&&x){hecho=true;ok(x)}};
    const t=setTimeout(()=>deCacheD(u).then(fin),navigator.onLine===false?0:3000);
    fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(D).then(c=>c.put(u.split("?")[0],cp))}clearTimeout(t);fin(res)})
      .catch(()=>deCacheD(u).then(m=>{clearTimeout(t);hecho||(hecho=true,ok(m||Response.error()))}))}));return}
  if(/\/capitulos\.json(\?|$)/.test(u)){e.respondWith(fetch(r).then(x=>{if(!x.ok)throw 0;return x}).catch(()=>caches.match((BAJ&&BAJ.get(RUTA(u.split("?")[0])))||u,{ignoreSearch:true}).then(m=>m||Response.error())));return}
  // 24/12: la app abre al instante desde el celular; las versiones nuevas llegan completas con el cambio de "biblio-vN"
  if(r.mode==="navigate"){e.respondWith(caches.open(C).then(c=>c.match("index.html")).then(m=>m||red(r,"index.html")));return}
  if(/\.(js|css)(\?|$)/.test(u)&&!u.includes("/lib/")&&u.startsWith(self.location.origin)){e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true})).then(m=>m||red(r)));return}
  if(u.startsWith(self.location.origin)&&/\/version\.json(\?|$)/.test(u))return;
  if(/\.json(\?|$)/.test(u)&&!u.includes("/lib/")&&u.startsWith(self.location.origin)){e.respondWith(red(r,null,0,true));return}   // lo guardado al toque y se refresca por detrás
  if(/\.(epub|pdf)(\?|$)/i.test(u)||u.includes("-libros.surge.sh/")){const vie=EPN.get(u.split("?")[0].split("/").pop());e.respondWith(caches.match(u.split("?")[0],{ignoreSearch:true}).then(m=>m||(vie?caches.match(vie,{ignoreSearch:true}):null)).then(m=>m||fetch(r).then(res=>{if(res.status===200){const cp=res.clone();caches.open(D).then(c=>c.put(u.split("?")[0],cp)).catch(()=>{})}return res})));return}
  if(/\/guias\/.*\.md(\?|$)/.test(u)){e.respondWith(red(r));return}
  e.respondWith(caches.match(r).then(m=>m||Promise.race([fetch(r).then(res=>{if(res.ok&&(u.startsWith(self.location.origin)||u.includes("fonts.g"))){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}),
    new Promise(ok=>{if(u.includes("fonts.g"))setTimeout(()=>ok(Response.error()),3000)})])))});
