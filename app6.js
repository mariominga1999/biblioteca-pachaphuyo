/* Mario 360 Libros: tema día/noche automático, ajustes, minutos de lectura, niveles y logros, y actualización sola */
"use strict";
(function(){
  const AJ=()=>Object.assign({tema:"hora",lectorAuto:true,meta:15,anim:true,letraApp:"normal"},LS.get("ajustes",{}));
  const setAJ=o=>{LS.set("ajustes",Object.assign(AJ(),o));aplicarTodo()};
  const root=document.documentElement;

  // ---------- Tema automático: claro de día, oscuro de noche ----------
  const esNoche=()=>{const d=new Date(),m=d.getHours()*60+d.getMinutes();return m<6*60||m>=18*60};
  function oscuroAhora(){const t=AJ().tema;if(t==="oscuro")return true;if(t==="claro")return false;if(t==="sistema")return matchMedia("(prefers-color-scheme: dark)").matches;return esNoche()}
  function aplicarTema(){const a=AJ(),osc=oscuroAhora();
    if(a.tema==="sistema")delete root.dataset.theme;else root.dataset.theme=osc?"dark":"light";
    const mc=document.querySelector('meta[name="theme-color"]');if(mc)mc.content=osc?"#09090b":"#f4f4f6";
    root.classList.toggle("sin-anim",!a.anim);root.classList.toggle("letra-grande",a.letraApp==="grande");
    // el lector de libros también cambia solo (de noche "Noche", de día vuelve al tema claro que elegiste)
    if(a.lectorAuto&&typeof S!=="undefined"&&typeof applySettings==="function"){
      if(osc&&S.theme!=="noche"&&S.theme!=="gris"){LS.set("temaDia",S.theme);S.theme="noche";applySettings()}
      else if(!osc&&(S.theme==="noche"||S.theme==="gris")){S.theme=LS.get("temaDia","claro");applySettings()}}}
  function aplicarTodo(){aplicarTema();pintarProgreso()}
  window.cambiarTema=t=>setAJ({tema:t});window.temaActual=()=>AJ().tema;
  setInterval(aplicarTema,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)aplicarTema()});
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",aplicarTema);

  // ---------- Minutos de lectura (libros, resúmenes y audio) ----------
  const hoyK=()=>"min:"+hoyStr();
  setInterval(()=>{if(document.hidden)return;
    const leyendo=(!$("#reader").hidden)||($("#sum")&&!$("#sum").hidden);const audio=(typeof AU!=="undefined"&&!AU.paused)||(($("#pAudio")||{}).paused===false)||(typeof BB!=="undefined"&&BB.au&&!BB.au.paused)||!!($("#bbLector")&&!$("#bbLector").hidden);
    if(!leyendo&&!audio)return;const s=(LS.get(hoyK(),0)||0)+10;try{localStorage.setItem(hoyK(),JSON.stringify(s))}catch(e){}
    const meta=AJ().meta*60;if(s>=meta&&s-10<meta){toast(`🎯 ¡Meta de hoy cumplida! ${AJ().meta} minutos de lectura`,3500);typeof confeti==="function"&&confeti(160);typeof marcarHoy==="function"&&marcarHoy()}
    if(s%60===0)pintarProgreso()},10000);
  const minTotal=()=>{let t=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith("min:"))t+=+localStorage.getItem(k)||0}return Math.floor(t/60)};

  // ---------- Puntos, niveles y logros ----------
  const NIV=[[0,"Aprendiz"],[200,"Lector"],[500,"Lector constante"],[1000,"Estudioso"],[1800,"Pensador"],[3000,"Estratega"],[4500,"Mentor"],[6500,"Sabio"],[9000,"Maestro"],[12000,"Leyenda"]];
  function datos(){const ok=Object.keys(LS.get("resOk",{})).length,notas=LS.get("notas",[]).length,cards=Object.values(LS.get("cards",{})).filter(c=>c.b>0).length,
    dias=LS.get("dias",[]).length,libros=(typeof CLASSICS!=="undefined"?CLASSICS:[]).filter(b=>progressOf(b.id)>=.97).length,min=minTotal(),r=racha();
    return {ok,notas,cards,dias,libros,min,r,xp:ok*100+libros*300+notas*20+cards*10+dias*15+min*2}}
  function nivel(xp){let i=0;while(i<NIV.length-1&&xp>=NIV[i+1][0])i++;const a=NIV[i][0],b=(NIV[i+1]||[a+5000])[0];return {i,n:NIV[i][1],sig:(NIV[i+1]||[0,"Leyenda+"])[1],pct:Math.min(1,(xp-a)/(b-a)),falta:b-xp}}
  const LOGROS=[["primero","📘","Primer resumen",d=>d.ok>=1],["cinco","📚","5 resúmenes",d=>d.ok>=5],["diez","🏛️","10 resúmenes",d=>d.ok>=10],["veinte","👑","20 resúmenes",d=>d.ok>=20],
    ["r3","🔥","3 días seguidos",d=>d.r>=3],["r7","⚡","Una semana seguida",d=>d.r>=7],["r30","🏆","30 días seguidos",d=>d.r>=30],
    ["libro","📖","Primer libro completo",d=>d.libros>=1],["ideas","✍️","10 ideas anotadas",d=>d.notas>=10],["repaso","🧠","20 tarjetas aprendidas",d=>d.cards>=20],
    ["hora","⏱️","1 hora leyendo",d=>d.min>=60],["diez_h","🎓","10 horas leyendo",d=>d.min>=600],
    ["madrugador","🌅","Lector madrugador",()=>new Date().getHours()<7&&((LS.get(hoyK(),0)||0)>=300)],["nocturno","🌙","Lector de noche",()=>new Date().getHours()>=22&&((LS.get(hoyK(),0)||0)>=300)]];
  function revisarLogros(d){const g=new Set(LS.get("logros",[]));let nuevo=null;for(const [id,ic,t,f] of LOGROS)if(!g.has(id)&&f(d)){g.add(id);nuevo=[ic,t]}
    if(nuevo){LS.set("logros",[...g]);setTimeout(()=>{toast(`${nuevo[0]} ¡Logro desbloqueado! ${nuevo[1]}`,4000);typeof confeti==="function"&&confeti(140)},600)}return g}
  function pintarProgreso(){const hoy=$("#hoy");if(!hoy)return;let box=$("#progBox");
    if(!box){box=document.createElement("div");box.id="progBox";const rb=$("#rachaBox");rb&&rb.after?rb.after(box):hoy.appendChild(box)}
    const d=datos(),nv=nivel(d.xp),g=revisarLogros(d),antes=LS.get("nivelVisto",0);
    if(nv.i>antes){LS.set("nivelVisto",nv.i);if(antes||nv.i>0)setTimeout(()=>{toast(`⭐ ¡Subiste de nivel! Ahora eres ${nv.n}`,4500);typeof confeti==="function"&&confeti(200)},900)}
    const meta=AJ().meta,hoyMin=Math.floor((LS.get(hoyK(),0)||0)/60),pm=Math.min(1,hoyMin/meta),C=2*Math.PI*34;
    box.innerHTML=`<div class="pg-anillo"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" class="pg-f"/><circle cx="40" cy="40" r="34" class="pg-v" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-pm)}"/></svg><div class="pg-n"><b>${hoyMin}</b><small>de ${meta} min</small></div></div>
      <div class="pg-info"><small>Nivel ${nv.i+1}</small><b>${nv.n}</b><div class="pg-bar"><i style="width:${Math.round(nv.pct*100)}%"></i></div><span>${d.xp} puntos · te faltan ${Math.max(0,nv.falta)} para <b>${nv.sig}</b></span>
      <div class="pg-logros">${LOGROS.map(([id,ic,t])=>`<i class="${g.has(id)?"on":""}" title="${t}">${ic}</i>`).join("")}</div></div>`;
    box.onclick=verLogros}
  function verLogros(){const d=datos(),g=new Set(LS.get("logros",[])),nv=nivel(d.xp);
    hoja(`<h3>🏅 Tu progreso</h3><p>Nivel ${nv.i+1}: <b>${nv.n}</b> · ${d.xp} puntos</p>
      <div class="lg-grid">${LOGROS.map(([id,ic,t])=>`<div class="lg ${g.has(id)?"on":""}"><span>${ic}</span><small>${t}</small></div>`).join("")}</div>
      <p class="lg-nota">Ganas puntos así: resumen terminado +100, libro completo +300, idea anotada +20, tarjeta aprendida +10, día leído +15 y cada minuto de lectura +2.</p>
      <p class="lg-nota">${d.ok} resúmenes · ${d.libros} libros · ${d.min} minutos leídos · ${d.notas} ideas · racha de ${d.r} días</p>`)}

  // ---------- Hoja de ajustes ----------
  function hoja(html){let h=$("#ajHoja");if(!h){document.body.insertAdjacentHTML("beforeend",`<div id="ajHoja" hidden><div class="hoja"><div id="ajCuerpo"></div><button class="btn ghost" id="ajCerrar" style="justify-content:center">Cerrar</button></div></div>`);
      h=$("#ajHoja");$("#ajCerrar").onclick=()=>h.hidden=true;h.onclick=e=>{if(e.target===h)h.hidden=true}}
    $("#ajCuerpo").innerHTML=html;h.hidden=false;return h}
  function opc(clave,val,txt){return `<button data-k="${clave}" data-v="${val}" class="${String(AJ()[clave])===String(val)?"on":""}">${txt}</button>`}
  function ajustes(){const S2=typeof S!=="undefined"?S:{};
    hoja(`<h3>⚙️ Ajustes</h3>
    <div class="aj"><span>Tema de la app</span><div class="aj-seg">${opc("tema","hora","🌗 Automático (día/noche)")}${opc("tema","sistema","📱 Como el celular")}${opc("tema","claro","☀️ Siempre claro")}${opc("tema","oscuro","🌙 Siempre oscuro")}</div><small>Automático: claro de 6:00 a 18:00 y oscuro de noche.</small></div>
    <div class="aj"><span>Libros de noche</span><div class="aj-seg">${opc("lectorAuto",true,"Cambiar solo a modo Noche")}${opc("lectorAuto",false,"Dejar como lo elegí")}</div></div>
    <div class="aj"><span>Meta diaria de lectura</span><div class="aj-seg">${[10,15,20,30,45].map(m=>opc("meta",m,m+" min")).join("")}</div></div>
    <div class="aj"><span>Tamaño de letra de la app</span><div class="aj-seg">${opc("letraApp","normal","Normal")}${opc("letraApp","grande","Grande")}</div></div>
    <div class="aj"><span>Animaciones</span><div class="aj-seg">${opc("anim",true,"Con animaciones")}${opc("anim",false,"Sin animaciones")}</div></div>
    <div class="aj"><span>Pantalla</span><div class="aj-seg"><button data-s="wake" data-v="1" class="${(S2.wake??"1")!=="0"?"on":""}">Siempre encendida</button><button data-s="wake" data-v="0" class="${S2.wake==="0"?"on":""}">Normal</button></div></div>
    <div class="aj"><span>Lo que ya leí</span><div class="aj-seg"><button data-l="1" class="${LS.get("ocultarLeidos",false)?"on":""}">Ocultarlo</button><button data-l="0" class="${LS.get("ocultarLeidos",false)?"":"on"}">Mostrarlo al final</button></div></div>
    <div class="aj"><span>Versión</span><button class="btn ghost" id="ajAct" style="justify-content:center;width:100%">🔄 Buscar actualización ahora</button><small id="ajVer">Versión ${window.__ver||"—"}</small></div>`);
    $("#ajCuerpo").onclick=e=>{const b=e.target.closest("button");if(!b)return;
      if(b.dataset.k){let v=b.dataset.v;v=v==="true"?true:v==="false"?false:isNaN(v)?v:+v;setAJ({[b.dataset.k]:v});ajustes()}
      else if(b.dataset.s&&typeof S!=="undefined"){S.wake=b.dataset.v;applySettings();ajustes()}
      else if(b.dataset.l){LS.set("ocultarLeidos",b.dataset.l==="1");pintarHoy();typeof renderLibrary==="function"&&renderLibrary();ajustes()}
      else if(b.id==="ajAct")buscarVersion(true)}}
  const top=document.querySelector(".top > div:last-of-type");
  if(top){top.insertAdjacentHTML("afterbegin",`<button class="btn ghost" id="ajBtn" aria-label="Ajustes" style="padding:10px 13px">⚙️</button>`);$("#ajBtn").onclick=ajustes}

  // ---------- Se actualiza sola en todos los celulares ----------
  async function buscarVersion(aMano){try{const v=(await (await fetch("version.json?"+Date.now(),{cache:"no-store"})).json()).v;
    if(!window.__ver){window.__ver=v;if(aMano)toast("✅ Ya tienes la última versión");return}
    if(v!==window.__ver){const ocupado=document.hidden||(Date.now()-(window.__ultAudio||0)<30*60000)||(!$("#reader").hidden)||($("#sum")&&!$("#sum").hidden)||(typeof AU!=="undefined"&&!AU.paused)||(($("#pAudio")||{}).paused===false)||(typeof BB!=="undefined"&&BB.au&&!BB.au.paused)||!!($("#bbLector")&&!$("#bbLector").hidden);
      if(ocupado&&!aMano){if(!$("#nuevaVer")){document.body.insertAdjacentHTML("beforeend",`<button id="nuevaVer">✨ Hay mejoras nuevas · Toca para actualizar</button>`);$("#nuevaVer").onclick=()=>location.reload()}return}
      try{sessionStorage.setItem("recienAct","1")}catch(e){}location.reload()}
    else if(aMano)toast("✅ Ya tienes la última versión")}catch(e){if(aMano)toast("Sin internet: se actualizará cuando vuelva la señal")}}
  buscarVersion(false);setInterval(()=>buscarVersion(false),15*60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)buscarVersion(false)});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)buscarVersion(false)});
  try{if(sessionStorage.getItem("recienAct")){sessionStorage.removeItem("recienAct");setTimeout(()=>toast("✨ App actualizada con mejoras nuevas",3500),1200)}}catch(e){}
  navigator.serviceWorker?.getRegistration?.().then(r=>{if(r){setInterval(()=>r.update().catch(()=>{}),30*60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})})}});

  // al terminar un resumen: puntos flotantes
  if(typeof terminarRes==="function"){const t0=terminarRes;window.terminarRes=function(d){t0(d);const p=document.createElement("div");p.className="xp-flota";p.textContent="+100 puntos";document.body.appendChild(p);setTimeout(()=>p.remove(),2200);setTimeout(pintarProgreso,300)}}
  aplicarTema();pintarProgreso();
  const p0=window.pintarHoy;window.pintarHoy=function(){p0();pintarProgreso()};
})();

/* Nunca recargar sola si sonó algo en los últimos 30 min (la recarga cortaba el audio con la pantalla apagada) */
document.addEventListener("play",()=>{window.__ultAudio=Date.now()},true);document.addEventListener("timeupdate",e=>{if(!e.target.paused)window.__ultAudio=Date.now()},true);
setInterval(()=>{try{const s=[typeof BB!=="undefined"&&BB.au,typeof AU!=="undefined"&&AU,document.getElementById("pAudio")];if(s.some(a=>a&&!a.paused))window.__ultAudio=Date.now()}catch(e){}},20000);
