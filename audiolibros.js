/* Audiolibros completos (Jori y Cleo) en Inicio + reproductor moderno */
"use strict";
(function(){
  const libros=()=>(typeof CLASSICS!=="undefined"?CLASSICS:[]).filter(b=>b.audio);
  const INFO={};const COMPLETOS=new Set(["es-allen","es-barnum"]);
  const fmtH=s=>{const m=Math.round(s/60);return m>=60?Math.floor(m/60)+" h "+(m%60)+" min":m+" min"};
  async function info(b){if(INFO[b.id])return INFO[b.id];
    try{const c=await (await fetch(b.audio+"capitulos.json",{cache:"no-cache"})).json();INFO[b.id]={n:c.length,d:c.reduce((a,x)=>a+(x.d||0),0)}}catch(e){INFO[b.id]={n:0,d:0}}
    return INFO[b.id]}
  const PLAY='<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  async function fila(){const ls=libros();if(!ls.length)return null;
    const s=document.createElement("div");s.className="i7-fila al-fila";s.innerHTML='<h3>Audiolibros completos 🎧</h3><div class="al-carr"></div>';
    const c=s.lastChild;
    for(const b of ls.sort((x,y)=>COMPLETOS.has(y.id)-COMPLETOS.has(x.id))){const inf=await info(b);if(!inf.n)continue;
      const pos=LS.get("apos:"+b.id,null),pct=pos?Math.round((pos.i+1)/inf.n*100):0;
      const k=document.createElement("button");k.className="al-cd";k.style.setProperty("--c",(b.c&&b.c[0])||"#333");
      k.appendChild(coverEl(b));
      k.insertAdjacentHTML("beforeend",`<div class="al-tx">${pos?'<em class="al-sig">Sigue</em>':(COMPLETOS.has(b.id)?'<em class="al-new">Nuevo · completo</em>':'<em class="al-sig">Primeros capítulos</em>')}<b>${esc(b.title)}</b><span>${esc(b.author)}</span><small>${inf.n} capítulos · ${fmtH(inf.d)} · Jori y Cleo</small>${pos?`<div class="i7-bar"><i style="width:${Math.max(4,pct)}%"></i></div>`:""}</div><span class="i7-play">${PLAY}</span>`);
      k.onclick=()=>{try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}openPlayer(b)};c.appendChild(k)}
    return c.children.length?s:null}
  let ocupado=false;
  async function poner(){const box=document.getElementById("paraTi");if(!box||ocupado||box.querySelector(".al-fila"))return;
    const ref=box.querySelector(".i7-hero");if(!ref)return;ocupado=true;
    try{const f=await fila();if(f&&!box.querySelector(".al-fila")){const tras=box.querySelector("#continue.i7-libro")||ref;tras.after(f)}}finally{ocupado=false}}
  new MutationObserver(()=>poner()).observe(document.body,{childList:true,subtree:true});
  setTimeout(poner,400);
  // Al cerrar el reproductor se actualiza el avance
  document.addEventListener("click",e=>{if(e.target.closest("#pClose"))setTimeout(()=>{const f=document.querySelector(".al-fila");if(f)f.remove();poner()},300)});
  // Color del libro en el fondo del reproductor y portada que "respira" al sonar
  const pl=document.getElementById("player"),au=document.getElementById("pAudio");
  if(pl){new MutationObserver(()=>{try{if(!pl.hidden&&P.b)pl.style.setProperty("--pc",(P.b.c&&P.b.c[0])||"#f5b93a")}catch(e){}}).observe(pl,{attributes:true,attributeFilter:["hidden"]})}
  if(au&&pl){au.addEventListener("play",()=>pl.classList.add("sonando"));au.addEventListener("pause",()=>pl.classList.remove("sonando"))}
})();
