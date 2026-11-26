/* Mario 360 Libros: lo leído se va al final (o se oculta), novedades y sugerencias según lo que lees */
"use strict";
(function(){
  const ok=()=>LS.get("resOk",{});
  const tieneVoz=r=>{const v=r.voz||{};return v.ep||(v.n&&v.a>=v.n)};
  const empezado=r=>!ok()[r.id]&&(LS.get("rp:"+r.id,0)||0)>0;
  const ocultar=()=>LS.get("ocultarLeidos",false);

  // ---------- 1) Resúmenes: los leídos al final o escondidos ----------
  function ordenar(lista){const o=ok();const peso=r=>o[r.id]?3:empezado(r)?0:tieneVoz(r)?1:2;
    return lista.map((r,i)=>[r,i]).sort((a,b)=>peso(a[0])-peso(b[0])||a[1]-b[1]).map(x=>x[0])}
  const p0=window.pintarHoy;
  window.pintarHoy=function(){if(!H.res)return p0();
    const todo=H.res;const o=ok();H.res=ordenar(ocultar()?todo.filter(r=>!o[r.id]):todo);
    try{p0()}finally{H.res=todo}
    const f=$("#filtros");if(f){const n=Object.keys(o).filter(id=>todo.some(r=>r.id===id)).length;
      if(n){const b=document.createElement("button");b.className=ocultar()?"on":"";b.textContent=ocultar()?`👁 Mostrar leídos (${n})`:`✓ Ocultar leídos (${n})`;
        b.onclick=()=>{LS.set("ocultarLeidos",!ocultar());pintarHoy()};f.appendChild(b)}}
    pintarParaTi()};

  // ---------- 2) Biblioteca: libros terminados al final o escondidos ----------
  const term=id=>progressOf(id)>=.97;
  const r0=window.renderLibrary;
  window.renderLibrary=async function(){const orig=CLASSICS.slice();
    const peso=b=>term(b.id)?2:progressOf(b.id)>0?0:1;
    const ord=orig.map((b,i)=>[b,i]).sort((a,c)=>peso(a[0])-peso(c[0])||a[1]-c[1]).map(x=>x[0]).map(b=>ocultar()&&term(b.id)?{...b,oculto:1}:b);
    CLASSICS.splice(0,CLASSICS.length,...ord);
    try{await r0()}finally{CLASSICS.splice(0,CLASSICS.length,...orig)}
    const n=orig.filter(b=>!b.oculto&&term(b.id)).length;const sec=$("#classics")&&$("#classics").previousElementSibling;
    if(sec&&n){let t=sec.querySelector(".tgl");if(!t){t=document.createElement("button");t.className="tgl";sec.appendChild(t)}
      t.textContent=ocultar()?`👁 Mostrar terminados (${n})`:`✓ Ocultar terminados (${n})`;t.onclick=()=>{LS.set("ocultarLeidos",!ocultar());renderLibrary();pintarHoy()}}};

  // ---------- 3) Para ti: saludo, novedades y sugerencias según lo que lees ----------
  function saludo(){const h=new Date().getHours();return h<12?"Buenos días":h<19?"Buenas tardes":"Buenas noches"}
  function gustos(){const o=ok(),c={};for(const r of H.res||[])if(o[r.id])c[r.cat]=(c[r.cat]||0)+3;
    for(const n of LS.get("notas",[])){const r=(H.res||[]).find(x=>x.titulo===n.de||x.id===n.res);if(r)c[r.cat]=(c[r.cat]||0)+1}
    return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
  function sugerencias(){const o=ok(),g=gustos(),pool=(H.res||[]).filter(r=>!o[r.id]);
    const sc=r=>(g.indexOf(r.cat)>=0?(10-g.indexOf(r.cat)*3):0)+(tieneVoz(r)?4:0)+(empezado(r)?20:0)+(r.priv?1:0);
    return pool.map(r=>[r,sc(r)+((r.id.charCodeAt(0)+new Date().getDate())%3)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,12)}
  function novedades(){const visto=new Set(LS.get("vistoVoz",[]));const o=ok();return (H.res||[]).filter(r=>tieneVoz(r)&&!visto.has(r.id)&&!o[r.id])}
  function mini(r,et){return `<button class="pt-it" data-id="${esc(r.id)}"><span class="pt-c" style="background:${esc((r.c&&r.c[0])||"#333")}"></span><span class="pt-tx"><b>${esc(r.titulo)}</b><small>${et}</small></span></button>`}
  function pintarParaTi(){const hoy=$("#hoy");if(!hoy||!H.res||!H.res.length)return;
    let box=$("#paraTi");if(!box){box=document.createElement("div");box.id="paraTi";hoy.insertBefore(box,hoy.firstChild)}
    const o=ok(),leidos=Object.keys(o).length,n=racha(),g=gustos(),nov=novedades(),sug=sugerencias(),seguir=(H.res||[]).filter(empezado);
    const metaHoy=LS.get("dias",[]).includes(hoyStr());
    let frase=!leidos?"Empieza hoy con 15 minutos: elige uno de abajo y dale play mientras manejas o trabajas.":
      metaHoy?`Meta de hoy cumplida 💪 Llevas ${leidos} ${leidos>1?"resúmenes terminados":"resumen terminado"}${g[0]?`, sobre todo de ${g[0]}`:""}.`:
      n?`Llevas ${n} día${n>1?"s":""} seguidos. No rompas la racha: un resumen corto y listo.`:`Te extrañé ayer 😅 Retoma con uno corto, 15 minutos y vuelves al ritmo.`;
    let html=`<div class="pt-hola"><b>${saludo()}, Mario</b><span>${frase}</span></div>`;
    if(seguir.length)html+=`<div class="pt-sec">▶️ Sigue donde te quedaste</div>`+seguir.slice(0,2).map(r=>mini(r,`Ibas en la pantalla ${LS.get("rp:"+r.id,0)+1}`)).join("");
    if(nov.length)html+=`<div class="pt-sec">🆕 Novedades <button class="pt-ok" id="ptVisto">Ya las vi</button></div><div class="pt-nov">${nov.length===1?"1 resumen nuevo ya tiene":nov.length+" resúmenes nuevos ya tienen"} podcast para escuchar:</div>`+nov.slice(0,3).map(r=>mini(r,"🎧 Episodio nuevo · "+esc(r.cat))).join("")+(nov.length>3?`<div class="pt-mas">y ${nov.length-3} más con la etiqueta 🎧 en la lista</div>`:"");
    const sg=sug.filter(r=>!seguir.includes(r)&&!nov.slice(0,3).includes(r)).slice(0,3);if(sg.length)html+=`<div class="pt-sec">🎯 Para ti${g[0]?` · porque te gusta ${esc(g[0])}`:""}</div>`+sg.map(r=>mini(r,(tieneVoz(r)?"🎧 ":"📖 ")+r.minutos+" min · "+esc(r.cat))).join("");
    box.innerHTML=html;
    box.querySelectorAll(".pt-it").forEach(b=>b.onclick=()=>{const id=b.dataset.id;const v=new Set(LS.get("vistoVoz",[]));v.add(id);LS.set("vistoVoz",[...v]);abrirRes(id)});
    const vb=$("#ptVisto");if(vb)vb.onclick=()=>{LS.set("vistoVoz",(H.res||[]).filter(tieneVoz).map(r=>r.id));pintarParaTi()}}
  window.pintarParaTi=pintarParaTi;
  if(H.res&&H.res.length)pintarHoy();
})();
