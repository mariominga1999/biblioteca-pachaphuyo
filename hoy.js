/* Estilo Headway: idea del día, racha, resúmenes de 15 min (leer/escuchar) y tarjetas de repaso */
"use strict";
/* Audios en sitios aparte (Surge máx. 450 MB por sitio): audio-map.json dice dónde está cada carpeta */
let AMAP={};fetch("audio-map.json",{cache:"no-cache"}).then(r=>r.ok?r.json():{}).then(j=>AMAP=j).catch(()=>{});
const AUD=p=>{const k=p.split("/").slice(0,3).join("/");return AMAP[k]?AMAP[k]+"/"+p:p};
const H={res:[],det:{},cat:"Todos",s:null,i:0,playing:false,rate:1,au:null};
const hoyStr=(d=new Date())=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const sumaDias=(s,n)=>{const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+n);return hoyStr(d)};

function racha(){const ds=new Set(LS.get("dias",[]));let n=0,d=hoyStr();if(!ds.has(d))d=sumaDias(d,-1);while(ds.has(d)){n++;d=sumaDias(d,-1)}return n}
function marcarHoy(){const ds=LS.get("dias",[]);const h=hoyStr();if(!ds.includes(h)){ds.push(h);LS.set("dias",ds.slice(-400));toast("🔥 ¡Meta de hoy cumplida! Racha: "+racha()+(racha()===1?" día":" días"),3400)}pintarHoy()}

async function cargarRes(){
  try{const r=await fetch("resumenes/index.json",{cache:"no-cache"});H.res=await r.json()}catch(e){H.res=[]}
  pintarHoy();const pc=LS.get("privCode",null);if(pc)await abrirPrivado(pc,true);
}
async function detalle(id){if(H.det[id])return H.det[id];const r0=H.res.find(r=>r.id===id);
  if(r0&&r0.priv){return H.det[id]=JSON.parse(new TextDecoder().decode(await descifrar(await (await fetch("privado/"+id+".bin")).arrayBuffer())))}
  const r=await fetch("resumenes/"+id+".json");return H.det[id]=await r.json()}
/* ---------- Sección privada (cifrada con la clave de Mario) ---------- */
async function llavePriv(code){const sal=(await (await fetch("privado/sal.txt",{cache:"no-cache"})).text()).trim();
  const b=new Uint8Array(sal.match(/../g).map(h=>parseInt(h,16)));
  const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(code.trim().toUpperCase()),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt:b,iterations:250000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"])}
async function descifrar(buf){const u=new Uint8Array(buf);return crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},H.key,u.slice(12))}
async function abrirPrivado(code,silencio){
  try{H.key=await llavePriv(code);const idx=JSON.parse(new TextDecoder().decode(await descifrar(await (await fetch("privado/indice.bin",{cache:"no-cache"})).arrayBuffer())));
    LS.set("privCode",code.trim().toUpperCase());H.res=H.res.filter(r=>!r.priv).concat(idx);if(!silencio)toast("🔓 Sección privada abierta: "+idx.length+" resúmenes");pintarHoy();return true}
  catch(e){H.key=null;const clave=e&&e.name==="OperationError";
    if(!silencio)toast(clave?"Clave incorrecta":"El servidor está lento. Intenta otra vez en unos segundos.",3500);
    else if(!clave&&(abrirPrivado.n=(abrirPrivado.n||0)+1)<6)setTimeout(()=>{if(!H.key)abrirPrivado(code,true)},6000);   // no perder la sección privada por un corte
    return false}}

function pintarHoy(){
  const box=$("#hoy");if(!box)return;
  const ds=new Set(LS.get("dias",[]));const n=racha();const h=hoyStr();
  let dias="";const L=["D","L","M","M","J","V","S"];
  for(let k=6;k>=0;k--){const d=sumaDias(h,-k);const wd=new Date(d+"T12:00:00").getDay();dias+=`<i class="${ds.has(d)?"on":""} ${k===0?"hoy":""}">${ds.has(d)?"✓":L[wd]}</i>`}
  $("#rachaBox").innerHTML=`<span class="fuego">${n?"🔥":"🌱"}</span><div class="rt"><b>${n===1?"1 día seguido":n+" días seguidos"}</b><span>${ds.has(h)?"Meta de hoy cumplida ✓":"Meta de hoy: 1 resumen o repasar tus tarjetas"}</span></div><div class="dias">${dias}</div>`;
  // idea del día
  const todas=[];for(const r of H.res)for(const f of (r.frases||[]))todas.push({f,r});
  if(todas.length){const k=Math.floor(Date.now()/864e5)%todas.length;H.idea=todas[(k*7919)%todas.length];
    $("#ideaBox").hidden=false;$("#ideaTxt").textContent=H.idea.f;$("#ideaDe").textContent=H.idea.r.titulo+" — "+H.idea.r.autor}
  else $("#ideaBox").hidden=true;
  // filtros
  const cats=["Todos",...(LS.get("resFav",[]).length?["❤️ Favoritos"]:[]),...(H.res.some(r=>r.priv)?["🔒 Privados"]:[]),...new Set(H.res.map(r=>r.cat))];
  $("#filtros").innerHTML=cats.map(c=>`<button class="${c===H.cat?"on":""}">${esc(c)}</button>`).join("");
  [...$("#filtros").children].forEach((b,i)=>b.onclick=()=>{H.cat=cats[i];H.lim=48;pintarHoy()});
  const ok=LS.get("resOk",{});const c=$("#resList");c.innerHTML="";
  if(!$("#resBusca")){c.insertAdjacentHTML("beforebegin",'<input id="resBusca" type="search" placeholder="Buscar libro o autor…" style="width:100%;box-sizing:border-box;margin:6px 0 10px;padding:11px 14px;border-radius:12px;border:1px solid var(--line,#ccc);font:16px var(--ui,inherit);background:var(--card,#fff);color:inherit">');
    $("#resBusca").oninput=()=>{H.lim=48;clearTimeout(H.tb);H.tb=setTimeout(pintarHoy,250)}}
  const nq=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");const q=nq($("#resBusca")&&$("#resBusca").value).trim();
  const lista=H.res.filter(r=>H.cat==="Todos"||r.cat===H.cat||(H.cat==="🔒 Privados"&&r.priv)||(H.cat==="❤️ Favoritos"&&LS.get("resFav",[]).includes(r.id))).filter(r=>!q||nq(r.titulo+" "+r.autor+" "+r.cat).includes(q));
  H.lim=H.lim||48;
  for(const r of lista.slice(0,H.lim)){
    const el=document.createElement("button");el.className="rc";
    el.appendChild(coverEl({title:r.titulo,author:r.autor,c:r.c,type:"res"}));
        el.insertAdjacentHTML("beforeend",`${ok[r.id]?'<span class="min ok">✓ Leído</span>':`<span class="min">⏱ ${r.minutos} min</span>`}${vozTag(r)}<span class="bt">${esc(r.titulo)}</span><span class="ba">${esc(r.autor)}</span>`);
    el.onclick=()=>abrirRes(r.id);c.appendChild(el)}
  if(lista.length>H.lim){const mb=document.createElement("button");mb.className="rc-mas";mb.style.cssText="grid-column:1/-1;padding:14px;border-radius:12px;border:1px dashed var(--line,#bbb);background:none;color:inherit;font:600 15px var(--ui,inherit)";mb.textContent=`Ver más (${lista.length-H.lim} libros más)`;mb.onclick=()=>{H.lim+=48;pintarHoy()};c.appendChild(mb)}
  if(!lista.length)c.insertAdjacentHTML("beforeend",'<p style="grid-column:1/-1;opacity:.7">No encontré libros con esa búsqueda.</p>');
  const pend=pendientes().length;
  $("#privBtn").innerHTML=H.key?`<span class="ic">🔓</span><div><b>Mi sección privada</b><span>${H.res.filter(r=>r.priv).length} resúmenes solo para ti</span></div><span style="font-size:20px">›</span>`:`<span class="ic">🔒</span><div><b>Mi sección privada</b><span>Toca y pon tu clave</span></div><span style="font-size:20px">›</span>`;
  $("#repBtn").innerHTML=`<span class="ic">🧠</span><div><b>Tarjetas de repaso</b><span>${pend?pend+" por repasar hoy":Object.keys(LS.get("cards",{})).length?"Al día. Vuelve mañana":"Termina un resumen y aquí aparecen sus tarjetas"}</span></div><span style="font-size:20px">›</span>`;
}

/* ---------- Visor de resumen ---------- */
function slides(d){
  const s=[{tipo:"portada"}];d.ideas.forEach((x,i)=>s.push({tipo:"idea",i}));s.push({tipo:"accion"});s.push({tipo:"fin"});return s}
function textoSlide(d,sl){
  if(sl.tipo==="portada")return `${d.titulo}, de ${d.autor}. ${d.gancho} ${d.para_quien||""}`;
  if(sl.tipo==="idea"){const x=d.ideas[sl.i];return `Idea ${sl.i+1}. ${x.t}. ${String(x.txt).replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/\*+/g,"")}`}
  if(sl.tipo==="accion")return "Para aplicar esta semana. "+(d.accion||[]).join(". ");
  return "Terminaste el resumen. ¡Bien hecho!"}
async function abrirRes(id){
  if(H.s&&H.s.id===id&&sonandoRes()){$("#sum").hidden=false;document.body.style.overflow="hidden";pintarSlide();history.pushState({sum:1},"");window.spMini&&spMini();return}
  if(H.s&&H.s.id!==id){pararVoz();pararEp()}
  let d;const av=setTimeout(()=>toast("Abriendo…",6000),500);try{d=await detalle(id)}catch(e){clearTimeout(av);toast(navigator.onLine===false?"Sin internet: este resumen todavía no se guardó en tu celular. Ábrelo una vez con internet.":"No se pudo abrir. Revisa tu internet.",4500);return}
  clearTimeout(av);{const tt=$("#toast");if(tt&&tt.textContent==="Abriendo…")tt.hidden=true}
  H.s=d;H.sl=slides(d);H.i=Math.min(LS.get("rp:"+id,0),H.sl.length-1);
  $("#sumT").textContent=d.titulo;$("#sum").hidden=false;document.body.style.overflow="hidden";pintarSlide();
  history.pushState({sum:1},"");
}
function sonandoRes(){return !!(H.s&&H.playing&&(H.cont||H.ep||!AU.paused))}
function cerrarRes(){if(!sonandoRes()){pararVoz();pararEp()}$("#sum").hidden=true;document.body.style.overflow="";pintarHoy()}
/* libro completo de un resumen: dentro de la app si es de dominio público; si no, dónde conseguirlo legal */
const nTit=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\(.*?\)/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
function libroDe(d){const r=H.res.find(x=>x.id===d.id)||{};
  if(r.libro){const l=CLASSICS.find(c=>c.id===r.libro);if(l)return l}
  const t=nTit(d.titulo),au=nTit(d.autor).split(" ").filter(w=>w.length>3);
  return CLASSICS.find(c=>{const ct=nTit(c.title);return (ct===t||(ct.length>6&&(t.startsWith(ct+" ")||ct.startsWith(t+" "))))&&au.some(w=>nTit(c.author).includes(w))})}
function botonesLibro(d){const l=libroDe(d);
  if(l)return `<div class="btns" style="margin-top:14px"><button class="btn" id="resLib">📖 Leer el libro completo</button></div>`;
  const q=encodeURIComponent(d.titulo+" "+(d.autor||""));
  return `<div style="margin-top:14px"><div class="num" style="margin-bottom:6px">📚 Libro original completo (tiene derechos de autor)</div><div class="btns" style="margin-top:6px">
  <a class="btn ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=bks&q=${q}">Vista previa en Google Libros</a>
  <a class="btn ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.buscalibre.pe/libros/search?q=${q}">Comprarlo en Buscalibre Perú</a>
  <a class="btn ghost" style="text-decoration:none" target="_blank" rel="noopener" href="https://archive.org/search?query=${q}&sin=TXT">Préstamo gratis en Internet Archive</a></div></div>`}
function abrirLibroCompleto(d){if(!d)return;const l=libroDe(d);
  if(l){cerrarRes();openBook({...l,type:"epub"});return}
  let h=document.getElementById("libHoja");if(h)h.remove();
  document.body.insertAdjacentHTML("beforeend",`<div id="libHoja" style="position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center"><div style="background:var(--bg);color:var(--fg);width:100%;max-width:560px;border-radius:20px 20px 0 0;padding:20px 18px 26px;box-sizing:border-box"><h3 style="margin:0 0 6px">📖 ${esc(d.titulo)}</h3><p style="margin:0 0 4px;color:var(--muted);font-size:14px">Este libro tiene derechos de autor, por eso no puede ir completo dentro de la app. Aquí lo consigues legal:</p>${botonesLibro(d).replace('<div class="num" style="margin-bottom:6px">📚 Libro original completo (tiene derechos de autor)</div>','')}<button class="btn ghost" id="libHojaX" style="width:100%;justify-content:center;margin-top:10px">Cerrar</button></div></div>`);
  h=document.getElementById("libHoja");h.onclick=e=>{if(e.target===h||e.target.id==="libHojaX")h.remove()}}
function pintarSlide(){
  const d=H.s,sl=H.sl[H.i],b=$("#sumBody");LS.set("rp:"+d.id,H.i);
  $("#sumProg").innerHTML=H.sl.map((_,k)=>`<i class="${k<=H.i?"on":""}"></i>`).join("");
  const para=t=>String(t||"").split(/\n\s*\n/).filter(x=>x.trim()).map(p=>`<p>${p.split("\n").map(l=>esc(l).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,"<i>$1</i>").replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,(m,a,u)=>`<a href="${u.replace(/"/g,"%22")}" target="_blank" rel="noopener">${a}</a>`)).join("<br>")}</p>`).join("");
  if(sl.tipo==="portada"){b.innerHTML=`<div class="portada"></div>`;const p=b.firstChild;p.appendChild(coverEl({title:d.titulo,author:d.autor,c:(H.res.find(r=>r.id===d.id)||{}).c,type:"res"}));
    p.insertAdjacentHTML("beforeend",`<h2>${esc(d.titulo)}</h2><div class="num">${esc(d.autor)}</div><div><span class="chip">⏱ ${d.minutos} min</span><span class="chip">💡 ${d.ideas.length} ideas clave</span><span class="chip">🧠 ${d.tarjetas.length} tarjetas</span></div><p style="margin-top:8px">${esc(d.gancho)}</p><p style="color:var(--muted);font-size:16px">${esc(d.para_quien||"")}</p>${botonesLibro(d)}`);const bl=$("#resLib");if(bl)bl.onclick=()=>{const l=libroDe(d);cerrarRes();openBook({...l,type:"epub"})}}
  else if(sl.tipo==="idea"){const x=d.ideas[sl.i];b.innerHTML=`<div class="num">Idea clave ${sl.i+1} de ${d.ideas.length}</div><h2>${esc(x.t)}</h2>${para(x.txt)}`}
  else if(sl.tipo==="accion"){b.innerHTML=`<div class="num">Para aplicar</div><h2>Tu plan de esta semana</h2><ul>${(d.accion||[]).map(a=>`<li>${esc(a)}</li>`).join("")}</ul>`}
  else{const libro=libroDe(d);
    b.innerHTML=`<div class="fin"><div class="big">🏆</div><h2>¡Resumen terminado!</h2><p>Sus ${d.tarjetas.length} tarjetas ya están en tu repaso para que no se te olvide.</p><div class="btns"><button class="btn" id="finRep">🧠 Repasar tarjetas ahora</button>${libro?'<button class="btn ghost" id="finLib">📖 Leer el libro completo</button>':""}<button class="btn ghost" id="finVolver">Volver al inicio</button></div></div>`;
    terminarRes(d);$("#finRep").onclick=()=>{cerrarRes();abrirTarjetas()};$("#finVolver").onclick=()=>history.back();
    if(libro)$("#finLib").onclick=()=>{cerrarRes();openBook({...libro,type:"epub"})}}
  b.scrollTop=0;$("#sumPrev").disabled=H.i===0;$("#sumNext").textContent=H.i>=H.sl.length-1?"Listo":"Siguiente";
  if(H.playing&&!H.ep&&!H.cont)hablar();
}
function terminarRes(d){const ok=LS.get("resOk",{});ok[d.id]=hoyStr();LS.set("resOk",ok);
  const cs=LS.get("cards",{});d.tarjetas.forEach((t,k)=>{const key=d.id+"#"+k;if(!cs[key])cs[key]={b:0,due:hoyStr()}});LS.set("cards",cs);marcarHoy()}
function irParte(n){if(n<0)return;if(H.cont&&H.contIds){const j=H.contIds.indexOf(n);if(j>=0){try{AU.currentTime=H.contIni[j]+0.01}catch(e){}H.i=n;pintarSlide();return}}irSlide(n)}
function irSlide(n){if(n<0)return;if(n>=H.sl.length){history.back();return}pararAudio();H.i=n;pintarSlide()}

/* voz: UN solo reproductor reutilizado (sigue sonando con la pantalla apagada) + controles en la pantalla de bloqueo */
const AU=(()=>{const e=document.createElement("audio");e.preload="auto";e.setAttribute("playsinline","");document.body.appendChild(e);return e})();
const BLOBS={};// partes ya descifradas: id#n -> url
async function urlParte(d,n){const m=d.audios&&d.audios[n];if(!m)return null;if(!m.endsWith(".bin"))return AUD("resumenes/"+m);
  const k=d.id+"#"+n;if(!BLOBS[k])BLOBS[k]=fetch(AUD(m)).then(r=>r.arrayBuffer()).then(descifrar).then(b=>URL.createObjectURL(new Blob([b],{type:"audio/mpeg"}))).catch(e=>{delete BLOBS[k];throw e});return BLOBS[k]}
function tocar(src,desde,alFinal){const tk=tocar.tk={},nuevo=AU.src!==new URL(src,location.href).href;AU.onended=null;AU.ontimeupdate=null;
  AU.defaultPlaybackRate=H.rate||1;if(nuevo)AU.src=src;
  const falla=e=>{if(tocar.tk===tk&&!(e&&e.name==="AbortError"))pararVoz()};
  // tk: si ya se pidió otro audio, este no debe mover el minuto del nuevo
  const ir=()=>{if(tocar.tk!==tk)return;let t=desde||0;if(isFinite(AU.duration)&&t>AU.duration-15)t=0;
    try{if(t||AU.currentTime>1)AU.currentTime=t}catch(e){}AU.playbackRate=H.rate;AU.play().catch(falla)};
  if(!nuevo&&AU.readyState>0)ir();else{AU.addEventListener("loadedmetadata",ir,{once:true});if(!desde)AU.play().catch(()=>{})}   // play inmediato: Android no suelta el audio entre libros
  AU.onended=alFinal;medios()}
function medios(){if(!("mediaSession" in navigator)||!H.s)return;const d=H.s;
  navigator.mediaSession.metadata=new MediaMetadata({title:H.ep?d.titulo+" · episodio":d.titulo,artist:d.autor||"Mario 360 Libros",album:"Mario 360 Libros",artwork:[{src:(window.spArte&&spArte(d))||"icon-512.png",sizes:"512x512",type:"image/png"}]});
  const h={play:()=>{H.playing=true;iconoPlay();AU.play()},pause:()=>{H.playing=false;iconoPlay();AU.pause()},
    seekbackward:()=>{AU.currentTime=Math.max(0,AU.currentTime-15)},seekforward:()=>{AU.currentTime=AU.currentTime+15},
    seekto:e=>{if(e.seekTime!=null)AU.currentTime=e.seekTime},
    nexttrack:H.ep?()=>window.sigLibroRes&&sigLibroRes():()=>{if(H.i<H.sl.length-1)irParte(H.i+1)},previoustrack:H.ep?()=>window.antLibroRes&&antLibroRes():()=>{if(H.i>0)irParte(H.i-1)}};
  for(const k in h){try{navigator.mediaSession.setActionHandler(k,h[k])}catch(e){}}}
function pararAudio(){try{speechSynthesis.cancel()}catch(e){}H.cont=null;if(!H.ep){AU.onended=null;AU.ontimeupdate=null;AU.pause()}}
// Episodio completo (podcast de 2 voces): sigue sonando aunque cambies de pantalla o apagues el celular, y recuerda el minuto
function episodio(d){const k="ep:"+d.id;
  if(H.ep&&H.epId===d.id){AU.playbackRate=H.rate;AU.play().catch(()=>pararVoz());return}
  H.ep=true;H.epId=d.id;toast("🎧 Episodio completo con 2 voces. Sigue sonando aunque apagues la pantalla.",2600);
  const ir=src=>{if(!H.playing||H.epId!==d.id)return;tocar(src,LS.get(k,0)||0,()=>{try{localStorage.setItem(k,"0")}catch(e){}pararEp();pararVoz()});
    let t0=0;AU.ontimeupdate=()=>{const t=Math.floor(AU.currentTime);if(t-t0>=5){t0=t;try{localStorage.setItem(k,JSON.stringify(AU.currentTime))}catch(e){}}}};
  if(d.episodio.endsWith(".bin"))fetch(AUD(d.episodio)).then(r=>r.arrayBuffer()).then(descifrar).then(b=>ir(URL.createObjectURL(new Blob([b],{type:"audio/mpeg"})))).catch(()=>{pararEp();pararVoz()});
  else ir(AUD("resumenes/"+d.episodio))}
function pararEp(){if(H.ep){AU.pause();AU.ontimeupdate=null;AU.onended=null}H.ep=false;H.epId=null}
function pararVoz(){H.playing=false;H.cont=null;try{speechSynthesis.cancel()}catch(e){}AU.pause();iconoPlay()}
function iconoPlay(){$("#sumPlay").innerHTML=H.playing?'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  if("mediaSession" in navigator)try{navigator.mediaSession.playbackState=H.playing?"playing":"paused"}catch(e){}}
function sig(){if(!H.playing)return;if(H.i<H.sl.length-1){H.i++;pintarSlide()}else pararVoz()}
function hablar(){
  const d=H.s,n=H.i;
  if(d.episodio){episodio(d);return}   // 24/12: si hay episodio completo se usa siempre (un solo audio, sin cortes)
  if(!(d.audios&&d.audios[n])){pararVoz();toast(vozMsg(d),5200);return}
  continuo(d,n).catch(()=>{if(!H.playing||H.i!==n||H.s!==d)return;
    urlParte(d,n).then(u=>{if(!H.playing||H.i!==n||H.s!==d)return;tocar(u,0,sig);urlParte(d,n+1).catch(()=>{})}).catch(()=>pararVoz())});
}
/* Un solo audio continuo con todas las partes seguidas: en Android no se corta al apagar la pantalla
   (antes cada parte era un audio distinto y el celular congelaba la app en el silencio entre partes). */
const durDe=u=>new Promise(ok=>{const a=new Audio();a.preload="metadata";a.onloadedmetadata=()=>ok(isFinite(a.duration)?a.duration:0);a.onerror=()=>ok(0);a.src=u});
async function continuo(d,n){
  const ids=[];for(let k=n;k<H.sl.length&&d.audios&&d.audios[k];k++)ids.push(k);
  if(ids.length<2)throw 0;
  const tok={};H.cont=tok;
  const urls=await Promise.all(ids.map(k=>urlParte(d,k)));
  const bufs=await Promise.all(urls.map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})));
  if(H.cont!==tok||!H.playing||H.s!==d||H.i!==n)return;
  const durs=await Promise.all(bufs.map(b=>durDe(URL.createObjectURL(new Blob([b],{type:"audio/mpeg"})))));
  if(H.cont!==tok||!H.playing||H.s!==d||H.i!==n)return;
  if(durs.some(x=>!x))throw 0;
  const ini=[];let acc=0;for(const x of durs){ini.push(acc);acc+=x}
  if(H.contUrl)URL.revokeObjectURL(H.contUrl);H.contUrl=URL.createObjectURL(new Blob(bufs,{type:"audio/mpeg"}));
  const ultimo=ids[ids.length-1];H.contIds=ids;H.contIni=ini;H.contDur=acc;
  tocar(H.contUrl,0,()=>{if(H.cont!==tok)return;H.cont=null;if(ultimo<H.sl.length-1&&H.playing){H.i=ultimo+1;pintarSlide()}else pararVoz()});
  AU.ontimeupdate=()=>{if(H.cont!==tok)return;const t=AU.currentTime;let j=0;while(j+1<ini.length&&t>=ini[j+1]-0.05)j++;
    const k=ids[j];if(k!==H.i&&H.s===d){H.i=k;pintarSlide()}};
}
function vozDe(id){const r=(H.res||[]).find(x=>x.id===id);return (r&&r.voz)||{}}
function vozTag(r){const v=r.voz||{};if(v.ep&&!(v.n&&v.a>=v.n))return '<span class="vz on">🎧 Episodio</span>';if(v.n&&v.a>=v.n)return '<span class="vz on">🎧 Con voz</span>';
  if(v.a)return `<span class="vz med">🎙️ Voz ${v.a}/${v.n}</span>`;return v.pos?`<span class="vz">⏳ En cola #${v.pos}</span>`:'<span class="vz">📖 Solo lectura</span>'}
function vozMsg(d){const v=vozDe(d.id),dias=v.pos?Math.max(1,Math.ceil(v.pos/5)):0;
  if(v.a&&v.a<v.n)return `🎙️ Esta parte aún no tiene voz: van ${v.a} de ${v.n} partes grabadas. El resto llega pronto; por ahora léela.`;
  if(v.pos)return `⏳ Este resumen todavía NO tiene voz. Está en la cola de grabación, puesto ${v.pos}${v.cola?" de "+v.cola:""} (aprox. ${dias} día${dias>1?"s":""}). Por ahora puedes leerlo.`;
  return "📖 Este resumen por ahora es solo de lectura."}

/* ---------- Tarjetas (repetición espaciada) ---------- */
const CAJAS=[1,3,7,16,35,90];
function pendientes(){const cs=LS.get("cards",{}),h=hoyStr();return Object.entries(cs).filter(([k,v])=>v.due<=h).map(([k])=>k)}
async function abrirTarjetas(){
  const p=pendientes();if(!p.length){toast("No tienes tarjetas pendientes hoy 👌");return}
  H.cola=p.sort(()=>Math.random()-.5);H.hechas=0;$("#tarj").hidden=false;document.body.style.overflow="hidden";history.pushState({tarj:1},"");await pintarTarjeta()}
function cerrarTarjetas(){$("#tarj").hidden=true;document.body.style.overflow="";pintarHoy()}
async function pintarTarjeta(){
  if(!H.cola.length){$("#tarjBody").innerHTML=`<div style="text-align:center"><div style="font-size:64px">🎉</div><h2>¡Repaso terminado!</h2><p class="cuenta">Repasaste ${H.hechas} tarjetas. Las que sabes vuelven en unos días; las difíciles, mañana.</p><button class="btn" onclick="history.back()">Volver</button></div>`;$("#tarjBtns").hidden=true;if(H.hechas>=3)marcarHoy();return}
  const key=H.cola[0];const [id,k]=key.split("#");let d;try{d=await detalle(id)}catch(e){H.cola.shift();return pintarTarjeta()}
  const t=d.tarjetas[+k];if(!t){H.cola.shift();return pintarTarjeta()}
  $("#tarjBtns").hidden=true;
  $("#tarjBody").innerHTML=`<p class="cuenta">${H.cola.length} por repasar · ${esc(d.titulo)}</p><button class="flip" id="flip"><div class="in"><div class="cara f1"><small>Pregunta</small><p>${esc(t.q)}</p><span class="hint">Toca para ver la respuesta</span></div><div class="cara f2"><small>Respuesta</small><p>${esc(t.a)}</p></div></div></button>`;
  $("#flip").onclick=()=>{$("#flip").classList.add("vuelta");$("#tarjBtns").hidden=false};
}
function responder(sabe){const key=H.cola.shift();const cs=LS.get("cards",{});const c=cs[key]||{b:0};
  c.b=sabe?Math.min(c.b+1,CAJAS.length-1):0;c.due=sumaDias(hoyStr(),sabe?CAJAS[c.b]:1);cs[key]=c;LS.set("cards",cs);H.hechas++;pintarTarjeta()}

/* ---------- Arranque ---------- */
(function(){
  $("#sumClose").onclick=()=>history.back();$("#tarjClose").onclick=()=>history.back();
  $("#sumPrev").onclick=()=>irParte(H.i-1);$("#sumNext").onclick=()=>H.i>=H.sl.length-1?irSlide(H.i+1):irParte(H.i+1);
  $("#sumPlay").onclick=()=>{H.playing=!H.playing;iconoPlay();if(H.ep&&H.epId===H.s.id){H.playing?(AU.playbackRate=H.rate,AU.play()):AU.pause();return}if(H.cont&&!H.playing){AU.pause();return}if(H.cont&&H.playing){AU.playbackRate=H.rate;AU.play().catch(()=>pararVoz());return}H.playing?hablar():AU.pause()};
  $("#sumVel").onclick=()=>{const v=[1,1.25,1.5,0.85];H.rate=v[(v.indexOf(H.rate)+1)%v.length];$("#sumVel").textContent=H.rate+"×";AU.playbackRate=H.rate};
  $("#repBtn").onclick=abrirTarjetas;
  $("#privBtn").onclick=async()=>{if(LS.get("privCode",null)&&H.key){H.cat="🔒 Privados";pintarHoy();$("#filtros").scrollIntoView({behavior:"smooth"});return}
    const c=prompt("Clave de tu sección privada:");if(c)await abrirPrivado(c)};$("#tSabe").onclick=()=>responder(true);$("#tNo").onclick=()=>responder(false);
  $("#ideaFav").onclick=()=>{const f=LS.get("favs",[]);if(!f.includes(H.idea.f)){f.push(H.idea.f);LS.set("favs",f)}toast("❤️ Guardada en tus frases")};
  $("#ideaShare").onclick=()=>{const t=`"${H.idea.f.replace(/^["“]|["”]$/g,"")}" — ${H.idea.r.autor}`;if(navigator.share)navigator.share({text:t}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(t);toast("Copiada")}};
  $("#ideaVer").onclick=()=>abrirRes(H.idea.r.id);
  window.addEventListener("popstate",()=>{if(window.spAtras&&spAtras())return;if(!$("#sum").hidden)cerrarRes();if(!$("#tarj").hidden)cerrarTarjetas()});
  let x0=null;$("#sumBody").addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});
  $("#sumBody").addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70)irSlide(H.i+(dx<0?1:-1))});
  try{speechSynthesis.getVoices()}catch(e){}
  cargarRes().then(()=>{const m=location.hash.match(/^#resumen\/([\w-]+)(?:\/(\d+))?/);
    if(m){LS.set("rp:"+m[1],+(m[2]||0));abrirRes(m[1])}else if(location.hash==="#tarjetas")abrirTarjetas()});
})();
