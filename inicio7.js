/* Inicio 2026: tarjeta grande para seguir, filas deslizables con portadas, Biblia en audio e íconos de línea */
"use strict";
(function(){
  const ok=()=>LS.get("resOk",{});
  const tieneVoz=r=>{const v=r.voz||{};return v.ep||(v.n&&v.a>=v.n)};
  const empezado=r=>!ok()[r.id]&&(LS.get("rp:"+r.id,0)||0)>0;
  const saludo=()=>{const h=new Date().getHours();return h<12?"Buenos días":h<19?"Buenas tardes":"Buenas noches"};
  let BBN=0;fetch("biblia/audio.json").then(r=>r.json()).then(a=>{BBN=a.length;pintar()}).catch(()=>{});
  const PLAY='<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';

  function gustos(){const o=ok(),c={};for(const r of H.res||[])if(o[r.id])c[r.cat]=(c[r.cat]||0)+3;return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
  function tarjeta(r,et){const b=document.createElement("button");b.className="i7-cd";b.dataset.id=r.id;
    b.appendChild(coverEl({title:r.titulo,author:r.autor,c:r.c,type:"res"}));
    if(tieneVoz(r))b.insertAdjacentHTML("beforeend",'<i class="i7-voz">🎧</i>');
    b.insertAdjacentHTML("beforeend",`<b>${esc(r.titulo)}</b><small>${et}</small>`);
    b.onclick=()=>{const v=new Set(LS.get("vistoVoz",[]));v.add(r.id);LS.set("vistoVoz",[...v]);abrirRes(r.id)};return b}
  function fila(tit,lista,et){if(!lista.length)return null;const s=document.createElement("div");s.className="i7-fila";
    s.innerHTML=`<h3>${tit}</h3><div class="i7-carr"></div>`;const c=s.lastChild;lista.forEach(r=>c.appendChild(tarjeta(r,et(r))));return s}

  async function heroBiblia(){const ult=LS.get("bbUlt",null);let nom="Génesis",c="GEN",ch=1;
    if(ult){c=ult[0];ch=ult[1];try{await bbIdx();const b=(BB.idx||[]).find(x=>x.c===c);if(b)nom=b.n}catch(e){}}
    return {nom:nom+" "+ch,c,ch,ult}}

  let SEQ=0;
  async function pintar(){const tok=++SEQ;const box=$("#paraTi");if(!box||!H.res||!H.res.length)return;
    const o=ok(),n=racha(),meta=LS.get("dias",[]).includes(hoyStr()),g=gustos();
    const usados=new Set();const toma=(l,k)=>{const r=[];for(const x of l){if(r.length>=k)break;if(!usados.has(x.id)){usados.add(x.id);r.push(x)}}return r};
    const seguir=toma((H.res||[]).filter(empezado),6);
    const visto=new Set(LS.get("vistoVoz",[]));
    const nuevos=toma((H.res||[]).filter(r=>tieneVoz(r)&&!o[r.id]).sort((a,b)=>visto.has(a.id)-visto.has(b.id)),10);
    const resto=(H.res||[]).filter(r=>!o[r.id]);
    const sc=r=>(g.indexOf(r.cat)>=0?10-g.indexOf(r.cat)*3:0)+(tieneVoz(r)?3:0);
    const para=window.ALG?toma(ALG.recomendar(resto.filter(r=>!usados.has(r.id)),10),10):toma(resto.slice().sort((a,b)=>sc(b)-sc(a)),10);try{window.ALG&&ALG.mostrado(para.map(r=>r.id))}catch(e){}
    const leidos=toma((H.res||[]).filter(r=>o[r.id]),10);

    const fr=document.createElement("div");
    fr.insertAdjacentHTML("beforeend",`<div class="i7-hola"><div><small>${saludo()}</small><b>${esc((LS.get("perfil",{}).nombre||"Mario"))}</b></div><div class="i7-chips"><span class="${n?"on":""}">🔥 ${n} ${n===1?"día":"días"}</span><span class="${meta?"on":""}">${meta?"✓ Meta cumplida":"🎯 Meta: 15 min"}</span></div></div>`);

    // Tarjeta grande
    const h=seguir[0];const hero=document.createElement("button");hero.className="i7-hero";
    if(h){const tot=(h.voz&&h.voz.n)||10,i=LS.get("rp:"+h.id,0)||0,pct=Math.max(4,Math.min(100,Math.round(i/tot*100)));
      hero.style.setProperty("--c",(h.c&&h.c[0])||"#333");
      hero.appendChild(coverEl({title:h.titulo,author:h.autor,c:h.c,type:"res"}));
      hero.insertAdjacentHTML("beforeend",`<div class="i7-ht"><small>Continúa</small><b>${esc(h.titulo)}</b><span>${esc(h.autor)}</span><div class="i7-bar"><i style="width:${pct}%"></i></div><em>${pct}% · ${h.minutos} min</em></div><span class="i7-play">${PLAY}</span>`);
      hero.dataset.id=h.id;hero.onclick=()=>abrirRes(h.id)}
    else{const bb=await heroBiblia();hero.classList.add("bib");
      hero.insertAdjacentHTML("beforeend",`<div class="i7-cruz">✝</div><div class="i7-ht"><small>${bb.ult?"Sigue escuchando":"Empieza hoy"}</small><b>La Biblia</b><span>${esc(bb.nom)}</span></div><span class="i7-play">${PLAY}</span>`);
      hero.onclick=()=>{irTab("Biblia");abrirCap(bb.c,bb.ch).catch(()=>{})}}
    fr.appendChild(hero);
    const ct0=$("#continue")||window.__ct0;if(ct0)window.__ct0=ct0;if(ct0){ct0.classList.add("i7-libro");fr.appendChild(ct0)}

    const f1=fila("Sigue donde te quedaste",seguir.slice(1),r=>"Vas en la "+((LS.get("rp:"+r.id,0)||0)+1));
    const f2=fila("Nuevos con voz 🎧",nuevos,r=>r.minutos+" min · "+esc(r.cat));
    [f1,f2].forEach(f=>f&&fr.appendChild(f));

    // Biblia en audio (si el hero no es la Biblia)
    if(h){const bb=await heroBiblia();const b=document.createElement("button");b.className="i7-bib";
      b.innerHTML=`<div class="i7-cruz">✝</div><div><small>Biblia en audio</small><b>${bb.ult?"Sigue en "+esc(bb.nom):"Escucha la Biblia"}</b><span>${BBN?BBN+" capítulos con voz · se suman cada día":"Reina-Valera · voz natural"}</span></div><span class="i7-play">${PLAY}</span>`;
      b.onclick=()=>{irTab("Biblia");abrirCap(bb.c,bb.ch).catch(()=>{})};fr.appendChild(b)}

    const f3=fila(g[0]?"Para ti · "+esc(g[0]):"Para ti",para,r=>(tieneVoz(r)?"🎧 ":"📖 ")+r.minutos+" min");
    const f4=fila("Ya terminaste ✓",leidos,()=>"Repasar");
    [f3,f4].forEach(f=>f&&fr.appendChild(f));
    if(tok!==SEQ)return;box.className=box.dataset.ya?"i7 quieto":"i7";box.dataset.ya=1;box.replaceChildren(...fr.childNodes);
    const ct=$("#continue");if(ct&&h&&!ct.hidden&&ct.textContent.includes(h.titulo))ct.hidden=true}

  const p0=window.pintarHoy;
  window.pintarHoy=function(){const r=p0.apply(this,arguments);pintar();return r};
  window.pintarParaTi=pintar;

  // Íconos de línea en la barra de abajo
  const IC={Inicio:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    Biblia:'<path d="M5 4a2 2 0 0 1 2-2h12v18H7a2 2 0 0 0-2 2z"/><path d="M5 22V4M12 6v8M9 9h6"/>',
    Explorar:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    Biblio:'<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16 5 3.8-1 2.2 15.5-3.8 1z"/>',
    Ideas:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'};
  function iconos(){document.querySelectorAll("#tabbar button").forEach(b=>{const s=b.querySelector("span");const p=IC[b.dataset.t];
    if(s&&p&&!s.querySelector("svg")){s.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;s.classList.add("i7-ic")}})}
  iconos();setTimeout(iconos,600);
  if(H.res&&H.res.length)pintarHoy();
})();
