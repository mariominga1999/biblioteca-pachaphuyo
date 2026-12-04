/* Sección privada arriba en Inicio (27/11): accesos directos por tema a los resúmenes privados */
"use strict";
(function(){
  const TEMAS=[["Alan García","🇵🇪"],["Historia del Perú","🏛️"],["Entender el Perú","🗺️"],["Invertir en el Perú","📈"],["Poesía y canciones","🎶"],["Documentales","🎬"],["Familia","👨‍👩‍👦"],["Negociación","🤝"],["Prepararse para el futuro","🚀"],["Dinero y negocios","💰"],["Liderazgo","🧭"]];
  const esc2=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function cuenta(cat){try{return H.res.filter(r=>r.priv&&r.cat===cat).length}catch(e){return 0}}
  function html(){const abierto=typeof H!=="undefined"&&H.key;const n=abierto?H.res.filter(r=>r.priv).length:0;
    return `<h3>🔐 Tu biblioteca privada</h3><p class="pv-sub">${abierto?n+" resúmenes solo para ti · toca un tema":"Toca un tema y pon tu clave una sola vez"}</p>
    <div class="pv-temas">${TEMAS.map(([c,ic])=>{const k=cuenta(c);return `<button data-cat="${esc2(c)}"><span class="pv-ic">${ic}</span><b>${esc2(c)}</b><small>${abierto?(k+" resúmenes"):"🔒"}</small></button>`}).join("")}
    <button data-cat="🔒 Privados"><span class="pv-ic">📚</span><b>Ver todos</b><small>${abierto?n+" resúmenes":"🔒"}</small></button></div>`}
  async function ir(cat){
    if(!H.key){const c=prompt("Clave de tu sección privada:");if(!c)return;if(!(await abrirPrivado(c)))return}
    if(window.abrirTema){abrirTema(cat==="🔒 Privados"?cat:"🔐 "+cat);return}
    H.cat=cat;pintarHoy();pintar(true);const f=document.getElementById("filtros");if(f)f.scrollIntoView({behavior:"smooth",block:"start"})}
  function pintar(forzar){const box=document.getElementById("paraTi");if(!box)return;let s=box.querySelector(".pv-fila");
    const h=html();if(s&&!forzar&&s.dataset.h===h)return;
    if(!s){s=document.createElement("div");s.className="i7-fila pv-fila";s.addEventListener("click",e=>{const b=e.target.closest("button[data-cat]");if(b)ir(b.dataset.cat)})}
    s.dataset.h=h;s.innerHTML=h;
    const ref=box.querySelector(".al-fila")||box.querySelector("#continue.i7-libro")||box.querySelector(".i7-hero");
    if(ref&&s.previousElementSibling!==ref)ref.after(s);else if(!ref&&!s.isConnected)box.prepend(s)}
  let pend=0;new MutationObserver(()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;pintar()})}).observe(document.body,{childList:true,subtree:true});
  setTimeout(pintar,800);
})();
