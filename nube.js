/* Guardar avance en la nube con un código secreto (M360-XXXX-XXXX-XXXX), sin correo ni contraseña.
   Todo va CIFRADO en el celular con el código (AES-GCM): el servidor solo guarda un bloque ilegible. */
"use strict";
const NB={url:"https://utynveywzjsddftmaewf.supabase.co",key:"sb_publishable_nb9q14BDXeJKNZG5Mjfe7A_mWd-TyO7",t:0,ocup:false};
const NB_KEYS=["notas","notasBorr","favs","cards","dias","resOk","privCode","tab"];
const NB_PREF=["pos:","apos:","rp:","ep:"];
// 07/12: también terminados, logros, favoritos y la Biblia (se suman sin borrar lo que haya en el celular)
const NB_EXTRA=["libFin","libOk","logros","resFav","bbFav","bbPlanes","bbUlt"];NB_KEYS.push(...NB_EXTRA);
const nubeLS=()=>LS.get("nube",{});const nubeSet=o=>{const n=Object.assign(nubeLS(),o);try{localStorage.setItem("nube",JSON.stringify(n))}catch(e){}};
async function nbRpc(f,b){const r=await fetch(`${NB.url}/rest/v1/rpc/${f}`,{method:"POST",headers:{apikey:NB.key,"Content-Type":"application/json"},body:JSON.stringify(b)});if(!r.ok)throw new Error("nube "+r.status);return r.json()}
async function nbLlave(c){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(c),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt:new TextEncoder().encode("mario360-libros-nube"),iterations:150000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
const b64=u=>{let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function nbCifrar(c,obj){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},await nbLlave(c),new TextEncoder().encode(JSON.stringify(obj))));const o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return b64(o)}
async function nbDescifrar(c,s){const u=unb64(s);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},await nbLlave(c),u.slice(12))))}
function nbPaquete(){const o={};for(const k of NB_KEYS){const v=LS.get(k,null);if(v!==null)o[k]=v}
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(NB_PREF.some(p=>k.startsWith(p)))o[k]=LS.get(k,null)}return o}
function nbMezclar(b,nubeManda){if(!b)return;const g=(k,d)=>LS.get(k,d);const uni=(x,y)=>[...new Set([...(x||[]),...(y||[])])];
  const borr=uni(g("notasBorr",[]),b.notasBorr);const nm={};for(const n of [...(b.notas||[]),...g("notas",[])])if(!nm[n.id]||(n.ed||n.ts)>(nm[n.id].ed||nm[n.id].ts))nm[n.id]=n;
  const set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  set("notasBorr",borr);set("notas",Object.values(nm).filter(n=>!borr.includes(n.id)));
  set("dias",uni(g("dias",[]),b.dias).sort());set("favs",uni(g("favs",[]),b.favs));
  set("resOk",Object.assign({},b.resOk||{},g("resOk",{})));
  const cs=Object.assign({},g("cards",{}));for(const [k,v] of Object.entries(b.cards||{}))if(!cs[k]||v.due>cs[k].due)cs[k]=v;set("cards",cs);
  if(b.privCode&&!g("privCode",null))set("privCode",b.privCode);
  for(const k of NB_EXTRA){const v=b[k],l=g(k,null);if(v==null)continue;
    if(k==="bbUlt"){if(l==null||nubeManda)set(k,v)}else if(Array.isArray(v))set(k,Array.isArray(l)?uni(l,v):v);else if(typeof v==="object"&&l&&typeof l==="object"&&!Array.isArray(l))set(k,Object.assign({},v,l));else if(l==null||nubeManda)set(k,v)}
  for(const [k,v] of Object.entries(b))if(NB_PREF.some(p=>k.startsWith(p))){const l=g(k,null);
    if(!l||nubeManda||(k.startsWith("pos:")&&(v&&v.pct||0)>(l.pct||0)))set(k,v)}}
async function nbSubir(){const n=nubeLS();if(!n.codigo)return;if(NB.ocup){NB.otra=true;return}NB.ocup=true;NB.otra=false;
  try{const t=await nbRpc("m360_guardar",{codigo:n.codigo,datos:await nbCifrar(n.codigo,nbPaquete())});nubeSet({ult:t,pend:false})}
  catch(e){nubeSet({pend:true})}finally{NB.ocup=false;if(NB.otra){NB.otra=false;nbProgramar()}}if(!$("#nubeHoja")?.hidden)nbPintar()}
async function nbBajar(c,nubeManda){const r=await nbRpc("m360_leer",{codigo:c});if(!r)return false;nbMezclar(await nbDescifrar(c,r.datos),nubeManda);return true}
function nbProgramar(){if(!nubeLS().codigo)return;clearTimeout(NB.t);NB.t=setTimeout(nbSubir,4000)}
// cada vez que la app guarda algo, se programa la subida
const _lsSet=LS.set.bind(LS);LS.set=(k,v)=>{_lsSet(k,v);if(NB_KEYS.includes(k)||NB_PREF.some(p=>k.startsWith(p)))nbProgramar()};
function nbCodigo(){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",v=crypto.getRandomValues(new Uint8Array(12));const c=[...v].map(x=>A[x%32]).join("");return `M360-${c.slice(0,4)}-${c.slice(4,8)}-${c.slice(8)}`}
function nbLimpiar(t){const c=(t||"").toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/^M360/,"");return c.length===12?`M360-${c.slice(0,4)}-${c.slice(4,8)}-${c.slice(8)}`:null}
function nbHace(t){if(!t)return"todavía no";const m=Math.round((Date.now()-new Date(t))/6e4);return m<1?"hace un momento":m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:new Date(t).toLocaleDateString("es-PE")}
function nbPintar(){const n=nubeLS(),h=$("#nubeCuerpo");if(!h)return;
  h.innerHTML=!n.codigo?`<p>Guarda en la nube <b>tus ideas, tu racha, tus tarjetas y en qué página vas</b>. Si cambias de celular o lo abres en la Mac, lo recuperas con tu código. Sin correo ni contraseña, y todo va cifrado: ni siquiera el servidor lo puede leer.</p>
    <button class="btn" id="nbCrear" style="justify-content:center">☁️ Crear mi código</button><button class="btn ghost" id="nbEntrar" style="justify-content:center">🔑 Ya tengo un código</button>`
  :`<p style="margin:0">Tu código (guárdalo bien):</p><div class="nb-codigo">${n.codigo}</div>
    <p class="nb-est">${n.pend?"⏳ Pendiente de guardar (sin internet)":n.ult?"✅ Guardado "+nbHace(n.ult):"⏳ Guardando…"}</p>
    <button class="btn" id="nbWa" style="justify-content:center">💬 Enviármelo por WhatsApp</button><button class="btn ghost" id="nbCopiar" style="justify-content:center">📋 Copiar código</button>
    <button class="btn ghost" id="nbYa" style="justify-content:center">🔄 Guardar ahora</button><button class="btn ghost" id="nbSalir" style="justify-content:center;color:#c0392b">Desconectar este celular</button>`;
  const on=(id,f)=>{const e=$("#"+id);if(e)e.onclick=f};
  on("nbCrear",async()=>{nubeSet({codigo:nbCodigo(),ult:null,pend:true});await nbSubir();nbPintar();toast(nubeLS().pend?"☁️ Código creado. Se guarda cuando haya internet":"☁️ ¡Listo! Tu avance ya está en la nube")});
  on("nbEntrar",async()=>{const c=nbLimpiar(prompt("Escribe tu código (M360-XXXX-XXXX-XXXX):"));if(!c){toast("Ese código no está completo");return}
    try{if(!(await nbBajar(c,true))){toast("No encontré ese código. Revísalo letra por letra");return}}catch(e){toast("No se pudo: revisa el código o tu internet");return}
    nubeSet({codigo:c});await nbSubir();nbPintar();toast("🎉 ¡Avance recuperado!");setTimeout(()=>location.reload(),900)});
  on("nbWa",()=>open("https://wa.me/?text="+encodeURIComponent(`Mi código de Mario 360 Libros: ${n.codigo}\nCon este código recupero mis ideas y mi avance en otro celular: ☁️ → Ya tengo un código.`),"_blank"));
  on("nbCopiar",()=>{(navigator.clipboard?navigator.clipboard.writeText(n.codigo):Promise.reject()).then(()=>toast("📋 Código copiado"),()=>prompt("Copia tu código:",n.codigo))});
  on("nbYa",()=>nbSubir().then(()=>toast(nubeLS().pend?"Sin conexión, se guarda luego":"✅ Guardado")));
  on("nbSalir",()=>{if(confirm("¿Desconectar este celular? Tu avance se queda aquí y en la nube. Para volver necesitas el código.")){localStorage.removeItem("nube");nbPintar()}})}
(function(){
  document.body.insertAdjacentHTML("beforeend",`<div id="nubeHoja" hidden><div class="hoja"><h3>☁️ Guardar mi avance</h3><div id="nubeCuerpo"></div><button class="btn ghost" id="nbCerrar" style="justify-content:center">Cerrar</button></div></div>`);
  $("#nbCerrar").onclick=()=>$("#nubeHoja").hidden=true;$("#nubeHoja").onclick=e=>{if(e.target.id==="nubeHoja")$("#nubeHoja").hidden=true};
  $(".top > div:last-of-type").insertAdjacentHTML("afterbegin",'<button class="btn ghost" id="nubeBtn" aria-label="Guardar mi avance en la nube" style="padding:10px 13px">☁️</button>');
  $("#nubeBtn").onclick=()=>{$("#nubeHoja").hidden=false;nbPintar()};
  addEventListener("online",()=>{if(nubeLS().pend)nbSubir()});
  const n=nubeLS();if(n.codigo)nbBajar(n.codigo,false).then(()=>{nbSubir();if(typeof pintarHoy==="function")pintarHoy()}).catch(()=>{});
})();

// 07/12: si una subida falló (sin señal), se reintenta al volver internet y al abrir la app
addEventListener("online",()=>{if(nubeLS().pend)nbSubir()});setTimeout(()=>{if(nubeLS().codigo&&nubeLS().pend)nbSubir()},8000);
