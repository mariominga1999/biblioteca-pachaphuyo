/* Biblia 2026: libros agrupados por sección con color, capítulos y cuántos tienen voz; entrada animada */
"use strict";
(function(){
  const G=[["Ley","📜","#b7791f",5],["Historia","🏛️","#2f6f8f",12],["Poesía y sabiduría","🎵","#7c4dbe",5],["Profetas mayores","🔥","#c2410c",5],["Profetas menores","🕊️","#0f766e",12],
           ["Evangelios","✝️","#b91c1c",4],["Historia de la Iglesia","⛵","#2563eb",1],["Cartas de Pablo","✉️","#4d7c0f",13],["Cartas generales","📨","#a16207",8],["Profecía","👑","#6d28d9",1]];
  let AUD={};fetch("biblia/audio.json").then(r=>r.json()).then(a=>{AUD={};for(const k of a){const c=k.split("/")[0];AUD[c]=(AUD[c]||0)+1}decorar(true)}).catch(()=>{});
  function grupo(c){const idx=(typeof BB!=="undefined"&&BB.idx)||[];const i=idx.findIndex(b=>b.c===c);let n=0;for(const g of G){if(i<n+g[3])return g;n+=g[3]}return G[0]}
  function decorar(forzar){const box=document.getElementById("bbLibros");if(!box||typeof BB==="undefined"||!BB.idx)return;
    if(!forzar&&box.dataset.dec===box.firstElementChild?.dataset.c)return;
    const ult=(LS.get("bbUlt",null)||[])[0];let ant=null,k=0;
    for(const b of [...box.querySelectorAll("button[data-c]")]){const c=b.dataset.c,L=BB.idx.find(x=>x.c===c);if(!L)continue;const g=grupo(c);
      if(g!==ant){ant=g;if(!b.previousElementSibling||!b.previousElementSibling.classList.contains("bl-g")||b.previousElementSibling.dataset.g!==g[0])b.insertAdjacentHTML("beforebegin",`<div class="bl-g" data-g="${g[0]}" style="--bc:${g[2]}"><span>${g[1]}</span>${g[0]}</div>`)}
      const a=AUD[c]||0;b.style.setProperty("--bc",g[2]);b.style.setProperty("--k",Math.min(k++,30));b.classList.add("bl");b.classList.toggle("ult",c===ult);
      b.innerHTML=`<b>${esc(L.n)}</b><small>${L.k} cap.${a?` · <em>🎧 ${a>=L.k?"completo":a}</em>`:""}</small>${c===ult?'<i class="bl-u">Aquí vas</i>':""}${a?`<span class="bl-bar"><i style="width:${Math.round(a/L.k*100)}%"></i></span>`:""}`}
    box.dataset.dec=box.firstElementChild?.dataset.c||"";box.classList.remove("bl-in");void box.offsetWidth;box.classList.add("bl-in")}
  new MutationObserver(()=>{const box=document.getElementById("bbLibros");if(box&&box.querySelector("button[data-c]:not(.bl)"))decorar(true)}).observe(document.body,{childList:true,subtree:true});
})();
