/* Orden y descargas (04/12):
   1) Inicio y Biblioteca ordenados en ESTANTES POR TEMA (cada tema una fila; "Ver todos" abre el tema completo).
   2) DESCARGAR para escuchar SIN INTERNET: resúmenes con voz, audiolibros completos y libros de la Biblia.
      Los audios quedan en el celular (caché "biblio-descargas", que sw.js sirve aunque no haya señal). */
"use strict";
(function(){
  const DC="biblio-descargas",q=s=>document.querySelector(s);
  const abs=u=>new URL(u,location.href).href;
  const MB=b=>b>=1e9?(b/1e9).toFixed(1).replace(".",",")+" GB":Math.max(1,Math.round(b/1e6))+" MB";
  const conVoz=r=>{const v=r.voz||{};return !!(v.ep||(v.n&&v.a>=v.n))};
  const REG=()=>LS.get("descargas",{}),setREG=R=>{LS.set("descargas",R);try{navigator.serviceWorker&&navigator.serviceWorker.controller&&navigator.serviceWorker.controller.postMessage({descargas:1})}catch(e){}avisar()};
  const ICO={'Dinero y negocios':'💰','Emprendimiento y empresa':'🏪','Ventas, marketing y comunicación':'📣','Liderazgo y gestión':'🧭','Mentalidad y desarrollo personal':'🧠',
    'Hábitos y productividad':'⏱️','Fe y espiritualidad':'✝️','Familia, pareja y crianza':'👨‍👩‍👦','Perú y Latinoamérica':'🇵🇪','Economía y política':'🏛️','Historia universal':'📜',
    'Psicología y mente':'🧩','Filosofía y sabiduría':'🦉','Biografías':'👤','Salud y bienestar':'💪','Novelas que hay que leer':'📖','Ciencia y tecnología':'🔬',
    'Clásicos de siempre':'⭐','Poesía y teatro':'🎭','Cuentos y relatos':'📝','Viajes y aventuras':'🧳'};
  const ORDEN=['Dinero y negocios','Emprendimiento y empresa','Ventas, marketing y comunicación','Liderazgo y gestión','Mentalidad y desarrollo personal','Hábitos y productividad',
    'Fe y espiritualidad','Familia, pareja y crianza','Perú y Latinoamérica','Economía y política','Historia universal','Psicología y mente','Filosofía y sabiduría','Biografías',
    'Salud y bienestar','Novelas que hay que leer','Ciencia y tecnología'];
  const posCat=c=>{const i=ORDEN.indexOf(c);return i<0?99:i};
  let ver=0;const oyentes=new Set();function avisar(){ver++;oyentes.forEach(f=>{try{f()}catch(e){}})}

  /* ---------- Descargas ---------- */
  const enCurso={};
  async function guardar(c,u,refrescar){u=abs(u);
    if(!refrescar){const m=await c.match(u);if(m)return +(m.headers.get("X-Tam")||0)}
    const r=await fetch(u,{cache:"no-store"});if(!r.ok)throw new Error("HTTP "+r.status);
    const b=await r.blob();await c.put(u,new Response(b,{headers:{"Content-Type":r.headers.get("Content-Type")||b.type||"application/octet-stream","X-Tam":String(b.size)}}));return b.size}
  async function bajar(key,info,audios,meta,prog,quieto){
    if(enCurso[key])return;enCurso[key]=0;avisar();
    try{try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
      const c=await caches.open(DC);let bytes=0;
      for(const u of meta){try{await guardar(c,u,true)}catch(e){}}
      for(let i=0;i<audios.length;i++){bytes+=await guardar(c,audios[i]);enCurso[key]=(i+1)/audios.length;prog&&prog(enCurso[key]);avisar()}
      const R=REG();R[key]={...info,urls:audios.map(abs),bytes,ts:Date.now()};setREG(R);
      if(!quieto)toast(`✅ Descargado: ${info.t} (${MB(bytes)}). Ya lo puedes escuchar sin internet.`,4200)}
    catch(e){if(quieto)throw e;toast(navigator.onLine?"No se pudo descargar. Intenta otra vez.":"Sin internet: conéctate para descargar.",4200)}
    finally{delete enCurso[key];avisar()}}
  async function borrar(key){const R=REG(),x=R[key];if(!x)return;const c=await caches.open(DC);
    const otros=new Set(Object.entries(R).filter(([k])=>k!==key).flatMap(([,v])=>v.urls||[]));
    for(const u of x.urls||[])if(!otros.has(u))await c.delete(u);delete R[key];setREG(R)}
  const urlRes=m=>m.endsWith(".bin")?AUD(m):AUD("resumenes/"+m);
  async function bajarRes(id,quieto){const r0=(H.res||[]).find(r=>r.id===id);let d;try{d=await detalle(id)}catch(e){if(quieto)throw e;toast("Sin internet: conéctate para descargar.");return}
    const au=[];if(d.episodio)au.push(urlRes(d.episodio));(d.audios||[]).forEach(m=>{if(m)au.push(urlRes(m))});
    if(!au.length){if(!quieto)toast("Este resumen todavía no tiene voz.");return}
    const meta=r0&&r0.priv?["privado/"+id+".bin","privado/indice.bin","privado/sal.txt","audio-map.json"]:["resumenes/"+id+".json","resumenes/index.json","audio-map.json"];
    await bajar("res:"+id,{tipo:"res",id,t:d.titulo,a:d.autor,c:r0&&r0.c,priv:!!(r0&&r0.priv)},[...new Set(au)],meta,null,quieto)}
  async function bajarLib(b,quieto){let caps;try{caps=await (await fetch(b.audio+"capitulos.json")).json()}catch(e){if(quieto)throw e;toast("Sin internet: conéctate para descargar.");return}
    await bajar("lib:"+b.id,{tipo:"lib",id:b.id,t:b.title,a:b.author,c:b.c},caps.map(x=>b.audio+x.f),[b.audio+"capitulos.json"],null,quieto)}
  async function bajarBib(c,quieto){await bbIdx();const L=BB.idx.find(x=>x.c===c);if(!L)return;
    const ks=Array.from({length:L.k},(_,i)=>c+"/"+(i+1)).filter(k=>!BBAUD.size||BBAUD.has(k));
    if(!ks.length){if(!quieto)toast("Este libro todavía no tiene audio.");return}
    await bajar("bib:"+c,{tipo:"bib",id:c,t:L.n,a:"Biblia en audio",c:["#3b2a14","#e9c98b"]},ks.map(k=>bbUrl(k)),["biblia/"+c+".json","biblia/index.json","biblia/audio.json","audio-map.json"],null,quieto)}
  window.DESC={bajarRes,bajarLib,bajarBib,borrar,REG,enCurso};

  const SVG_DL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>';
  const SVG_OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  /* Botón de descarga reutilizable: se pinta solo según el estado */
  function botonDL(key,accion,largo){const b=document.createElement("button");b.className="dl-btn"+(largo?" largo":"");b.type="button";
    const pintar=()=>{if(!b.isConnected&&b.dataset.ya){oyentes.delete(pintar);return}b.dataset.ya=1;const R=REG(),p=enCurso[key];
      b.classList.toggle("ok",!!R[key]);b.classList.toggle("bajando",p!==undefined);
      if(p!==undefined)b.innerHTML=`<i class="dl-anillo" style="--p:${Math.round(p*100)}"></i>${largo?`<span>Descargando… ${Math.round(p*100)}%</span>`:""}`;
      else if(R[key])b.innerHTML=SVG_OK+(largo?`<span>Descargado · ${MB(R[key].bytes)} · sin internet</span>`:"");
      else b.innerHTML=SVG_DL+(largo?"<span>Descargar para escuchar sin internet</span>":"");
      b.setAttribute("aria-label",R[key]?"Descargado":"Descargar")};
    b.onclick=e=>{e.stopPropagation();if(enCurso[key]!==undefined)return;
      if(REG()[key]){if(confirm("¿Quitar esta descarga del celular? (podrás volver a descargarla)"))borrar(key).then(()=>toast("Descarga quitada"));return}accion()};
    oyentes.add(pintar);pintar();return b}

  /* Resumen abierto: botón grande en la portada (la cabecera ya va llena de botones) */
  const sb=q("#sumBody");
  if(sb){const poner=()=>{const d=H.s,p=sb.querySelector(".portada");if(!d||!p)return;
      const tiene=d.episodio||(d.audios||[]).some(Boolean),k="res:"+d.id,ya=p.querySelector(".dl-btn");
      if(!tiene||(ya&&ya.dataset.k===k))return;ya&&ya.remove();
      const b=botonDL(k,()=>bajarRes(d.id),true);b.dataset.k=k;const par=p.querySelector(":scope>p");par?par.before(b):p.appendChild(b)};
    new MutationObserver(poner).observe(sb,{childList:true})}
  /* Audiolibro: botón grande bajo el título */
  const pl=q("#player");
  if(pl){new MutationObserver(()=>{if(pl.hidden||typeof P==="undefined"||!P.b)return;const k="lib:"+P.b.id,ya=pl.querySelector(".dl-btn");
      if(ya&&ya.dataset.k===k)return;ya&&ya.remove();const b=botonDL(k,()=>bajarLib(P.b),true);b.dataset.k=k;q("#pCh").after(b)})
    .observe(pl,{attributes:true,attributeFilter:["hidden"]})}
  /* Biblia: en la hoja de capítulos de cada libro */
  if(typeof elegirCap==="function"){const o=elegirCap;elegirCap=function(c){const r=o.apply(this,arguments);
      try{const p=q("#bbHoja .panel");if(p&&!p.querySelector(".dl-btn"))p.querySelector("h3").after(botonDL("bib:"+c,()=>bajarBib(c),true))}catch(e){}return r}}

  /* ---------- Tarjetas ---------- */
  function cardRes(r){const b=document.createElement("button");b.className="i7-cd";b.dataset.id=r.id;
    b.appendChild(coverEl({title:r.titulo,author:r.autor,c:r.c,type:"res"}));
    const dl=REG()["res:"+r.id];if(dl)b.insertAdjacentHTML("beforeend",'<i class="i7-voz ord-ok" title="Descargado">'+SVG_OK+'</i>');else if(conVoz(r))b.insertAdjacentHTML("beforeend",'<i class="i7-voz">🎧</i>');
    b.insertAdjacentHTML("beforeend",`<b>${esc(r.titulo)}</b><small>${conVoz(r)?"🎧 ":""}${r.minutos||15} min · ${esc(r.autor||"")}</small>`);
    b.onclick=()=>abrirRes(r.id);return b}
  function cardDesc(k,x){const b=document.createElement("button");b.className="i7-cd";
    b.appendChild(coverEl({title:x.t,author:x.a,c:x.c,type:x.tipo==="res"?"res":"epub"}));
    b.insertAdjacentHTML("beforeend",`<i class="i7-voz ord-ok">${SVG_OK}</i><b>${esc(x.t)}</b><small>${x.tipo==="lib"?"Audiolibro":x.tipo==="bib"?"Biblia":"Resumen"} · ${MB(x.bytes)}</small>`);
    b.onclick=()=>{if(x.tipo==="res")abrirRes(x.id);else if(x.tipo==="lib"){const L=CLASSICS.find(y=>y.id===x.id);L&&openPlayer(L)}
      else{const u=LS.get("bbUlt",null);document.querySelector(`#tabbar button[data-t="Biblia"]`)?.click();abrirCap(x.id,u&&u[0]===x.id?u[1]:1)}};return b}

  /* ---------- Página de un tema ---------- */
  const pag=document.createElement("div");pag.id="catPag";pag.hidden=true;document.body.appendChild(pag);
  const listaTema=cat=>(H.res||[]).filter(r=>cat==="🔒 Privados"?r.priv:cat.startsWith("🔐 ")?(r.priv&&r.cat===cat.slice(3)):(!r.priv&&r.cat===cat));
  function abrirTema(cat){const L=listaTema(cat).sort((a,b)=>conVoz(b)-conVoz(a));const v=L.filter(conVoz);
    pag.innerHTML=`<header><button class="ib2" aria-label="Volver">‹</button><div><b>${ICO[cat]||"📚"} ${esc(cat.replace(/^🔐 /,"🔐 Privado · "))}</b><small>${L.length} resúmenes · ${v.length} con voz</small></div></header>
      <div class="cp-cuerpo">${v.length?`<button class="dl-todo">${SVG_DL}<span>Descargar los ${v.length} con voz para escuchar sin internet</span></button>`:""}<div class="cp-grid"></div></div>`;
    const g=pag.querySelector(".cp-grid");L.forEach(r=>g.appendChild(cardRes(r)));
    pag.querySelector("header button").onclick=()=>history.back();
    const t=pag.querySelector(".dl-todo");if(t)t.onclick=async()=>{const fal=v.filter(r=>!REG()["res:"+r.id]);if(!fal.length){toast("Ya están todos descargados ✅");return}
      if(!confirm(`Se descargarán ${fal.length} resúmenes con voz (unos ${fal.length*6} MB). ¿Seguir?`))return;
      t.disabled=true;for(let i=0;i<fal.length;i++){t.querySelector("span").textContent=`Descargando ${i+1} de ${fal.length}…`;await bajarRes(fal[i].id)}
      t.querySelector("span").textContent="Listo: todo el tema está en tu celular";t.disabled=false;abrirTemaRefresco()};
    pag.hidden=false;document.body.style.overflow="hidden";pag.scrollTop=0;pag.dataset.cat=cat;history.pushState({catPag:1},"")}
  function abrirTemaRefresco(){if(!pag.hidden){const g=pag.querySelector(".cp-grid"),L=listaTema(pag.dataset.cat).sort((a,b)=>conVoz(b)-conVoz(a));g.innerHTML="";L.forEach(r=>g.appendChild(cardRes(r)))}}
  // 11/12: la página del tema va DEBAJO del resumen/reproductor (antes los tapaba y parecía que el libro no abría); al volver atrás se regresa al tema
  window.addEventListener("popstate",e=>{if(pag.hidden)return;const s=e.state||{};
    if(s.catPag||s.sum||s.sp||s.p){setTimeout(()=>{if(!pag.hidden)document.body.style.overflow="hidden"},0);return}
    pag.hidden=true;document.body.style.overflow=""});
  if(typeof openBook==="function"){const ob=openBook;openBook=function(){pag.hidden=true;return ob.apply(this,arguments)}}
  window.abrirTema=abrirTema;

  /* ---------- Hoja "Mis descargas" ---------- */
  function hojaDescargas(){const R=REG(),ks=Object.keys(R).sort((a,b)=>R[b].ts-R[a].ts),tot=ks.reduce((s,k)=>s+(R[k].bytes||0),0);
    let h=q("#descHoja");if(!h){h=document.createElement("div");h.id="descHoja";document.body.appendChild(h);h.onclick=e=>{if(e.target===h)h.hidden=true}}
    h.innerHTML=`<div class="cj"><h2>⬇ Mis descargas</h2><p>${ks.length?`${ks.length} guardados en este celular · ${MB(tot)}. Se escuchan sin internet.`:"Todavía no descargas nada."}</p>
      <div class="dh-lista">${ks.map(k=>`<div class="dh-it"><span>${R[k].tipo==="lib"?"🎧":R[k].tipo==="bib"?"✝️":"💡"}</span><div><b>${esc(R[k].t)}</b><small>${R[k].tipo==="lib"?"Audiolibro":R[k].tipo==="bib"?"Biblia":"Resumen"} · ${MB(R[k].bytes)}</small></div><button data-k="${esc(k)}" aria-label="Quitar">🗑</button></div>`).join("")}</div>
      <p class="dh-tip">Para descargar: abre un resumen con 🎧, un audiolibro o un libro de la Biblia y toca “Descargar para escuchar sin internet”. En cada tema también puedes descargar todos de una vez.</p>
      <button class="btn ghost dh-cerrar">Cerrar</button></div>`;
    h.querySelectorAll(".dh-it button").forEach(b=>b.onclick=async()=>{await borrar(b.dataset.k);hojaDescargas()});
    h.querySelector(".dh-cerrar").onclick=()=>h.hidden=true;h.hidden=false}
  window.hojaDescargas=hojaDescargas;

  /* ---------- Inicio ordenado ---------- */
  function filaHTML(tit,sub,clase){const d=document.createElement("div");d.className="i7-fila ord-fila "+(clase||"");
    d.innerHTML=`<button class="ord-tit"><span>${tit}</span>${sub?`<small>${sub} ›</small>`:""}</button><div class="i7-carr"></div>`;return d}
  function pintarInicio(){const hoy=q("#hoy"),pt=q("#paraTi");if(!hoy||!pt||!(H.res||[]).length)return;
    // Filas repetidas dentro de "Para ti" (los estantes por tema ya las cubren)
    pt.querySelectorAll(".i7-fila").forEach(f=>{const t=(f.querySelector("h3")||{}).textContent||"";if(/^Nuevos con voz/.test(t))f.classList.add("ord-oculta")});
    // Descargados
    let dz=q("#ordDesc");const R=REG(),ks=Object.keys(R).sort((a,b)=>R[b].ts-R[a].ts);
    if(!dz){dz=document.createElement("div");dz.id="ordDesc"}
    if(pt.nextElementSibling!==dz)pt.after(dz);
    dz.innerHTML="";if(ks.length){const f=filaHTML("⬇ Descargados · sin internet","Administrar");f.querySelector(".ord-tit").onclick=hojaDescargas;
      ks.slice(0,20).forEach(k=>f.lastChild.appendChild(cardDesc(k,R[k])));dz.appendChild(f)}
    // Resúmenes por tema
    let box=q("#ordTemas");
    if(!box){box=document.createElement("div");box.id="ordTemas";
      box.innerHTML='<div class="ord-cab"><h2>Resúmenes por tema</h2><span></span></div><div class="ord-busca"></div><div class="ord-filas"></div>';
      const bus=q("#resBusca");if(bus){box.querySelector(".ord-busca").appendChild(bus);box.querySelector(".ord-busca").appendChild(q("#resList"))}}
    if(dz.nextElementSibling!==box)dz.after(box);
    const pub=H.res.filter(r=>!r.priv),cats={};for(const r of pub)(cats[r.cat]=cats[r.cat]||[]).push(r);
    box.querySelector(".ord-cab span").textContent=`${pub.length} libros · ${pub.filter(conVoz).length} con voz`;
    const filas=box.querySelector(".ord-filas"),firma=Object.keys(REG()).length+"|"+pub.length+"|"+pub.filter(conVoz).length;
    if(filas.dataset.f!==firma){filas.dataset.f=firma;filas.innerHTML="";
      const vistos=LS.get("resOk",{});
      Object.keys(cats).sort((a,b)=>posCat(a)-posCat(b)||cats[b].length-cats[a].length).forEach(cat=>{
        const L=window.ALG?ALG.ordenarTema(cats[cat]):cats[cat].slice().sort((a,b)=>(conVoz(b)-conVoz(a))||((vistos[a.id]?1:0)-(vistos[b.id]?1:0)));
        const f=filaHTML(`${ICO[cat]||"📚"} ${esc(cat)}`,`${L.length}`);f.querySelector(".ord-tit").onclick=()=>abrirTema(cat);
        L.slice(0,12).forEach(r=>f.lastChild.appendChild(cardRes(r)));
        if(L.length>12){const m=document.createElement("button");m.className="ord-mas";m.innerHTML=`<b>Ver los ${L.length}</b><span>›</span>`;m.onclick=()=>abrirTema(cat);f.lastChild.appendChild(m)}
        filas.appendChild(f)})}
    // Lo del día al final, juntito
    let dia=q("#ordDia");if(!dia){dia=document.createElement("div");dia.id="ordDia";dia.innerHTML='<div class="ord-cab"><h2>Tu día</h2><span></span></div>'}
    if(box.nextElementSibling!==dia)box.after(dia);
    ["#votdMini","#ideaBox","#progBox","#repBtn","#privBtn"].forEach(s=>{const e=q(s);if(e&&e.parentNode!==dia)dia.appendChild(e)});
    hoy.classList.add("ordenado");
    const bus=q("#resBusca");if(bus)box.classList.toggle("buscando",!!bus.value.trim())}
  document.addEventListener("input",e=>{if(e.target.id==="resBusca")q("#ordTemas")?.classList.toggle("buscando",!!e.target.value.trim())});

  /* ---------- Biblioteca ordenada por temas ---------- */
  /* Biblioteca: TODOS los libros a la vista, agrupados por tema (antes solo se veían unos cuantos).
     Los botones de tema de arriba ahora llevan a su sección en vez de esconder los demás. */
  function pintarBiblio(){const g=q("#classics"),bar=q("#pdBar");if(!g||!bar||typeof bookEl!=="function")return;
    if(!bar.dataset.ord){bar.dataset.ord=1;
      bar.addEventListener("click",ev=>{const b=ev.target.closest("button[data-c]");if(!b||b.dataset.c==="Todas")return;
        if(((q("#pdBusca")||{}).value||"").trim())return;
        const sec=document.querySelector(`#pdEst [data-cat="${CSS.escape(b.dataset.c)}"]`);if(!sec)return;
        ev.stopImmediatePropagation();ev.preventDefault();
        bar.querySelectorAll(".filtros button").forEach(x=>x.classList.toggle("on",x===b));
        const y=sec.getBoundingClientRect().top+scrollY-(bar.getBoundingClientRect().height+70);scrollTo(0,y)},true)}
    const on=bar.querySelector(".filtros button.on"),cat=on?on.dataset.c:"Todas",qq=(q("#pdBusca")||{}).value||"";
    let est=q("#pdEst");if(!est){est=document.createElement("div");est.id="pdEst";g.before(est)}
    const conSecciones=!qq.trim()&&(cat==="Todas"||!!est.querySelector(`[data-cat="${CSS.escape(cat)}"]`));
    g.hidden=conSecciones;est.hidden=!conSecciones;if(!conSecciones)return;
    const L=CLASSICS.filter(b=>!b.oculto0),firma=L.length+"|"+L.map(b=>b.id).join().length;if(est.dataset.f===firma)return;est.dataset.f=firma;est.innerHTML="";
    const cats={};for(const b of L){const c=b.cat||"Clásicos de siempre";(cats[c]=cats[c]||[]).push(b)}
    const orden=Object.keys(cats).sort((a,b)=>(a==="Clásicos de siempre"?-1:b==="Clásicos de siempre"?1:0)||cats[b].length-cats[a].length);
    est.insertAdjacentHTML("beforeend",`<p class="pd-total">📚 ${L.length} libros completos en ${orden.length} temas. Toca un tema arriba para saltar a él.</p>`);
    for(const c of orden){const sec=document.createElement("section");sec.className="pd-sec";sec.dataset.cat=c;
      sec.innerHTML=`<h3><span>${ICO[c]||"📚"} ${esc(c)}</span><small>${cats[c].length} libros</small></h3><div class="grid pd-todos"></div>`;
      const gr=sec.lastChild;cats[c].forEach(b=>{try{const el=bookEl({...b,type:"epub"},false);el.hidden=false;gr.appendChild(el)}catch(e){}});
      est.appendChild(sec)}}
  if(typeof window.renderLibrary==="function"){const o=window.renderLibrary;window.renderLibrary=async function(){const r=await o.apply(this,arguments);try{pintarBiblio()}catch(e){}return r}}

  /* ---------- Sin internet ---------- */
  const aviso=document.createElement("div");aviso.id="sinRed";aviso.innerHTML="📴 Sin internet · escucha lo que descargaste";aviso.onclick=hojaDescargas;document.body.appendChild(aviso);
  const red=()=>{aviso.classList.toggle("on",!navigator.onLine)};window.addEventListener("online",red);window.addEventListener("offline",red);red();

  /* Repintar cuando cambian los datos o las descargas */
  let ultN=-1;setInterval(()=>{const n=(H.res||[]).length;if(n!==ultN){ultN=n;pintarInicio()}},700);
  new MutationObserver(()=>{clearTimeout(window.__ordT);window.__ordT=setTimeout(pintarInicio,120)}).observe(q("#paraTi")||document.body,{childList:true});
  oyentes.add(()=>{clearTimeout(window.__ordT2);window.__ordT2=setTimeout(()=>{pintarInicio();pintarBiblio();abrirTemaRefresco()},250)});
  setTimeout(()=>{try{pintarBiblio()}catch(e){}},1500);
  /* ---------- Textos de TODOS los resúmenes guardados en el celular (≈4 MB): se leen sin internet ---------- */
  async function guardarTextos(){if(navigator.onLine===false||!(H.res||[]).length||!window.caches)return;
    const ver=(window.__ver||"")+":"+H.res.length;if(LS.get("textosOK","")===ver)return;
    const urls=["resumenes/index.json"];H.res.forEach(r=>urls.push(r.priv?"privado/"+r.id+".bin":"resumenes/"+r.id+".json"));
    if(H.res.some(r=>r.priv))urls.push("privado/indice.bin","privado/sal.txt");
    urls.push("audio-map.json","libros/pd.json","biblia/index.json","biblia/audio.json","guias/index.json");
    try{const bi=await (await fetch("biblia/index.json")).json();(bi.libros||bi).forEach(x=>x&&x.c&&urls.push("biblia/"+x.c+".json"))}catch(e){}
    try{const gi=await (await fetch("guias/index.json")).json();(gi.guias||gi).forEach(g=>g&&g.id&&urls.push("guias/"+g.id+".md"))}catch(e){}
    const c=await caches.open("biblio-descargas");let i=0,mal=0;
    const uno=async()=>{while(i<urls.length){const u=urls[i++];try{const r=await fetch(u,{cache:"no-cache"});if(r.ok)await c.put(new URL(u,location.href).href,r);else mal++}catch(e){mal++}}};
    await Promise.all([1,2,3,4,5,6,7,8,9,10].map(uno));if(!mal)LS.set("textosOK",ver)}
  let tTx=null;const programarTextos=()=>{clearTimeout(tTx);tTx=setTimeout(()=>guardarTextos().catch(()=>{}),3000)};
  programarTextos();setInterval(programarTextos,10*60000);window.addEventListener("online",programarTextos);
  let nTx=-1;setInterval(()=>{const n=(H.res||[]).length;if(n!==nTx){nTx=n;programarTextos()}},3000);
  /* ---------- AUTODESCARGA (04/12): todo lo que tiene voz se guarda SOLO en el celular, sin tocar nada ----------
     Con wifi: audiolibros + todos los resúmenes con voz (públicos y privados) + el libro de la Biblia que estás oyendo y el siguiente.
     Con datos móviles no descarga en bloque (para no gastar tu saldo). Se detiene si el celular se queda con poco espacio. */
  let autoOn=false;
  const conWifi=()=>{const c=navigator.connection;return !c||!c.type||c.type==="wifi"||c.type==="ethernet"||c.type==="unknown"||c.type==="other"};
  async function hayEspacio(){try{const e=await navigator.storage.estimate();return (e.quota-e.usage)>400e6}catch(x){return true}}
  async function autoDescargar(){if(autoOn||navigator.onLine===false||!conWifi()||!(H.res||[]).length)return;autoOn=true;let n=0;const n0=Object.keys(REG()).length;
    try{const c=await caches.open(DC);let lb=0;
      const cola=(typeof CLASSICS!=="undefined"?CLASSICS:[]).filter(b=>b.file).map(b=>abs(b.file));
      const hilo=async()=>{while(cola.length){const u=cola.shift();if(navigator.onLine===false||!conWifi())return;
        if(await c.match(u))continue;try{const r=await fetch(u,{cache:"no-store"});if(r.ok){await c.put(u,r);lb++}}catch(e){}}};
      await Promise.all([1,2,3,4,5,6].map(hilo));
      if(lb)toast(`📚 ${lb} libro${lb>1?"s":""} guardado${lb>1?"s":""} en tu celular: se leen sin internet`,3800);
    }catch(e){}
    try{const R=REG(),tareas=[];
      (typeof CLASSICS!=="undefined"?CLASSICS:[]).filter(b=>b.audio&&!R["lib:"+b.id]).forEach(b=>tareas.push(()=>bajarLib(b,true)));
      H.res.filter(r=>conVoz(r)&&!R["res:"+r.id]).forEach(r=>tareas.push(()=>bajarRes(r.id,true)));
      const u=LS.get("bbUlt",null);if(u&&u[0]){try{await bbIdx();const i=BB.idx.findIndex(x=>x.c===u[0]);
        [BB.idx[i],BB.idx[i+1]].filter(Boolean).forEach(L=>{if(!R["bib:"+L.c])tareas.push(()=>bajarBib(L.c,true))})}catch(e){}}
      for(const t of tareas){if(navigator.onLine===false||!conWifi()||!(await hayEspacio()))break;
        try{await t()}catch(e){}}
    }finally{autoOn=false;n=Object.keys(REG()).length-n0;if(n)toast(`✅ ${n} audio${n>1?"s":""} guardado${n>1?"s":""} en tu celular: se escuchan sin internet`,4200)}}
  window.autoDescargar=autoDescargar;
  setTimeout(()=>autoDescargar().catch(()=>{}),9000);setInterval(()=>autoDescargar().catch(()=>{}),15*60000);
  window.addEventListener("online",()=>setTimeout(()=>autoDescargar().catch(()=>{}),5000));
  try{navigator.connection&&navigator.connection.addEventListener("change",()=>setTimeout(()=>autoDescargar().catch(()=>{}),5000))}catch(e){}
})();
