/* Terminados fuera de la vista (07/12): lo que ya acabaste no se queda en "Continúa" / "Seguir leyendo";
   pasa a "Ya terminaste" (al final) y en su lugar sale una recomendación nueva.
   1) Episodio con voz escuchado hasta el final (o 95 %) = resumen terminado.
   2) Libro completo al 95 % (antes 98,5 %: las últimas páginas son índice y notas) = terminado.
   3) Botón "✓ Ya lo terminé" en la tarjeta grande y en la del libro, para quitarlo a mano. */
"use strict";
(function(){
  const FIN=()=>LS.get("libFin",{});
  // 2) libros: terminado al 95 % o marcado a mano
  const p0=progressOf;
  progressOf=function(id){const p=p0(id);return FIN()[id]||p>=0.95?1:p};
  function libroListo(id){const f=FIN();f[id]=hoyStr();LS.set("libFin",f);const o=LS.get("libOk",{});if(!o[id]){o[id]=hoyStr();LS.set("libOk",o)}}

  // 1) resúmenes: el episodio completo cuenta como terminado
  function resListo(id){const ok=LS.get("resOk",{});if(ok[id])return;
    if(H.s&&H.s.id===id&&H.s.tarjetas){try{terminarRes(H.s);return}catch(e){}}
    ok[id]=hoyStr();LS.set("resOk",ok);try{marcarHoy()}catch(e){}}
  let ep=null;
  AU.addEventListener("playing",()=>{if(H.ep&&H.epId)ep=H.epId});
  AU.addEventListener("timeupdate",()=>{if(!ep||!H.ep||H.epId!==ep||!AU.duration)return;
    if(AU.currentTime>=AU.duration*0.95){const id=ep;ep=null;resListo(id);setTimeout(repintar,500)}});
  AU.addEventListener("ended",()=>{if(ep){const id=ep;ep=null;resListo(id);setTimeout(repintar,500)}});

  function repintar(){try{pintarHoy()}catch(e){}try{renderLibrary()}catch(e){}}

  // 3) botón "Ya lo terminé"
  const css=document.createElement("style");
  css.textContent=`.tm-chip{position:absolute;top:10px;right:10px;z-index:3;font:700 12px/1 system-ui,sans-serif;padding:7px 10px;border-radius:999px;
    background:rgba(0,0,0,.55);color:#fff;border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);cursor:pointer}
    .tm-chip:active{transform:scale(.95)}.i7-hero,#continue{position:relative}`;
  document.head.appendChild(css);
  function chip(el,accion){if(!el||el.querySelector(".tm-chip"))return;const c=document.createElement("span");c.className="tm-chip";c.setAttribute("role","button");
    c.textContent="✓ Ya lo terminé";c.onclick=e=>{e.stopPropagation();e.preventDefault();accion();toast("✅ Listo: pasó a «Ya terminaste». Te muestro otra opción.",2600);setTimeout(repintar,150)};el.appendChild(c)}
  function poner(){const h=document.querySelector(".i7-hero[data-id]");if(h)chip(h,()=>resListo(h.dataset.id));
    const ct=document.querySelector("#continue[data-id]:not([hidden])");if(ct&&!ct.dataset.prox)chip(ct,()=>libroListo(ct.dataset.id))}
  new MutationObserver(poner).observe(document.body,{childList:true,subtree:true});poner();
})();
