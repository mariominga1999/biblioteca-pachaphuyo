/* Libros completos de dominio público (29/11): catálogo en libros/pd.json, archivos EPUB en su propio sitio.
   Agrega filtros por categoría, buscador y "ver más" a la sección "Biblioteca Pachaphuyo". */
"use strict";
(function(){
  // 24/12: los audiolibros completos también se sirven desde GitHub Pages (Surge cortaba el audio)
  for(const b of CLASSICS)if(b.audio&&!/^http/.test(b.audio))b.audio="https://mariominga1999.github.io/biblioteca-pachaphuyo/"+b.audio;
  const SITIO="https://mariominga1999.github.io/biblioteca-pachaphuyo/libros/";   // 07/12: antes en Surge (lento)
  const COL={"Novelas que hay que leer":["#3b1f2b","#f4c2a1"],"Cuentos y relatos":["#2b2440","#f7d774"],"Poesía y teatro":["#3a1430","#f6a6c8"],
    "Historia universal":["#2f2a1a","#e8c872"],"Perú y Latinoamérica":["#5a1414","#ffd2a8"],"Filosofía y sabiduría":["#1d2b3a","#a8d8ff"],
    "Mentalidad y desarrollo personal":["#14352b","#8ff0c4"],"Fe y espiritualidad":["#3b2a14","#e9c98b"],"Ciencia y tecnología":["#0f2a3a","#7fe3ff"],
    "Economía y política":["#2a2a2a","#ffcf5c"],"Biografías":["#33261a","#ffbf80"],"Viajes y aventuras":["#123326","#b6f27a"]};
  const S={cat:"Todas",q:"",lim:60,listo:false};
  const nq=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  const e2=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function aplicar(){
    let n=0;const q=nq(S.q).trim();S.total=0;
    for(const b of CLASSICS){
      const cat=b.cat||"Clásicos de siempre";
      const pasa=(S.cat==="Todas"||cat===S.cat)&&(!q||nq(b.title+" "+(b.author||"")+" "+cat).includes(q));
      if(b.oculto0===undefined)b.oculto0=!!b.oculto;
      if(b.oculto0){b.oculto=true;continue}
      if(pasa)S.total++;
      b.oculto=!pasa||(n++>=S.lim);
    }
  }
  function barra(){
    const g=document.getElementById("classics");if(!g)return;
    let bar=document.getElementById("pdBar");
    const cats=["Todas",...new Set(CLASSICS.filter(b=>!b.oculto0).map(b=>b.cat||"Clásicos de siempre"))];
    const h=`<input id="pdBusca" type="search" placeholder="Buscar entre ${CLASSICS.filter(b=>!b.oculto0).length} libros completos…" value="${e2(S.q)}" style="width:100%;box-sizing:border-box;margin:4px 0 8px;padding:11px 14px;border-radius:12px;border:1px solid var(--line,#ccc);font:16px var(--ui,inherit);background:var(--card,#fff);color:inherit">
      <div class="filtros" style="margin-bottom:10px">${cats.map(c=>`<button data-c="${e2(c)}" class="${c===S.cat?"on":""}">${e2(c)}</button>`).join("")}</div>`;
    if(!bar){bar=document.createElement("div");bar.id="pdBar";g.before(bar);
      bar.addEventListener("click",ev=>{const b=ev.target.closest("button[data-c]");if(!b)return;S.cat=b.dataset.c;S.lim=60;refrescar()});
      bar.addEventListener("input",ev=>{if(ev.target.id!=="pdBusca")return;S.q=ev.target.value;S.lim=60;clearTimeout(S.t);S.t=setTimeout(()=>refrescar(true),250)})}
    if(bar.dataset.k!==S.cat+"|"+cats.length){bar.dataset.k=S.cat+"|"+cats.length;const foco=document.activeElement&&document.activeElement.id==="pdBusca";bar.innerHTML=h;if(foco){const i=document.getElementById("pdBusca");i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
  }
  function mas(){
    const g=document.getElementById("classics");if(!g)return;
    g.querySelectorAll(".pd-mas").forEach(x=>x.remove());
    const visibles=CLASSICS.filter(b=>!b.oculto).length;
    if(S.total>visibles){const m=document.createElement("button");m.className="pd-mas";m.style.cssText="grid-column:1/-1;padding:14px;border-radius:12px;border:1px dashed var(--line,#bbb);background:none;color:inherit;font:600 15px var(--ui,inherit)";
      m.textContent=`Ver más (${S.total-visibles} libros más)`;m.onclick=()=>{S.lim+=60;refrescar()};g.appendChild(m)}
    if(!S.total)g.insertAdjacentHTML("beforeend",'<p class="pd-mas" style="grid-column:1/-1;opacity:.7">No encontré libros con esa búsqueda.</p>');
  }
  const orig=window.renderLibrary;
  window.renderLibrary=async function(){if(S.listo)aplicar();let r;try{r=await orig.apply(this,arguments)}catch(e){}if(S.listo){barra();mas()}return r};
  function refrescar(){window.renderLibrary()}
  async function cargar(){
    try{
      const r=await fetch("libros/pd.json",{cache:"no-cache"});if(!r.ok)return;const L=await r.json();
      const ya=new Set(CLASSICS.map(b=>b.id));
      for(const x of L){if(ya.has(x.id))continue;CLASSICS.push({id:x.id,file:SITIO+x.f,title:x.t,author:x.a,sub:x.s,cat:x.cat,c:COL[x.cat]||["#2a2a2a","#f2c94c"],pd:1})}
      S.listo=true;refrescar();
    }catch(e){}
  }
  if(document.readyState==="complete")setTimeout(cargar,300);else window.addEventListener("load",()=>setTimeout(cargar,300));
})();
