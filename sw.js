const C="biblio-v25";
const FILES=["./","index.html","hoy.css","hoy.js","app2.css","app2.js","app3.css","app3.js","app4.css","app4.js","app5.js","app6.js","app6.css","biblia.js","biblia.css","movil.js","movil.css","inicio7.js","inicio7.css","moderno.css","biblia/index.json","nube.js","manifest.webmanifest","icon-192.png","icon-512.png","icon-mask-512.png","lib/jszip.min.js","lib/pdf.min.js","lib/pdf.worker.min.js","libros/arte-hacer-dinero.epub","libros/como-piensa-el-hombre.epub","libros/tonicos-voluntad.epub"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||(r.url.includes("/audio/")||r.url.includes("/privado/")))return;
  if(r.mode==="navigate"){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put("index.html",cp));return res}).catch(()=>caches.match("index.html")));return}
  if(/\.(json|js|css)(\?|$)/.test(r.url)&&!r.url.includes("/lib/")&&r.url.startsWith(self.location.origin)){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r)));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&(r.url.startsWith(self.location.origin)||r.url.includes("fonts.g"))){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})))});
