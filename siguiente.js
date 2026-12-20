/* "Lo siguiente para ti" (03/12): al terminar un resumen o un libro, la app te propone nuevos
   (y si estabas escuchando, sigue sola con el siguiente que tiene voz, como Spotify). */
(function(){
  const ok=()=>LS.get("resOk",{});
  const conVoz=r=>{const v=r.voz||{};return !!(v.ep||(v.n&&v.a>=v.n))};
  const dia=Math.floor(Date.now()/864e5);
  const mezcla=id=>(hash(id+dia)%1000)/1000;
  function gustos(){const o=ok(),c={};for(const r of H.res||[])if(o[r.id])c[r.cat]=(c[r.cat]||0)+1;return c}
  function recs(base,n,soloVoz){if(window.ALG)return ALG.recomendar(H.res||[],n,{base,soloVoz});const o=ok(),g=gustos();
    return (H.res||[]).filter(r=>!o[r.id]&&(!base||r.id!==base.id)&&(!soloVoz||conVoz(r)))
      .map(r=>({r,p:(base&&r.cat===base.cat?6:0)+(g[r.cat]||0)*1.5+(conVoz(r)?3:0)+((LS.get("rp:"+r.id,0)||0)>0?2:0)+mezcla(r.id)*2}))
      .sort((a,b)=>b.p-a.p).slice(0,n).map(x=>x.r)}
  window.recsRes=recs;
  // Siguiente libro completo: misma categoría primero, sin empezar ni terminar
  window.libroSiguiente=function(b){const L=CLASSICS.filter(x=>!x.oculto&&x.id!==b.id&&progressOf(x.id)<0.985);
    const nuevos=L.filter(x=>progressOf(x.id)===0);const cat=b.cat||b.category;
    return (cat&&nuevos.find(x=>(x.cat||x.category)===cat))||nuevos.sort((a,c)=>mezcla(a.id)-mezcla(c.id))[0]||L[0]||null};

  document.head.insertAdjacentHTML("beforeend",`<style>
  .sg{margin-top:18px;text-align:left}.sg h3{margin:0 0 10px;font:900 17px var(--ui,system-ui)}
  .sg-row{display:flex;gap:12px;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x mandatory}
  .sg-cd{flex:0 0 118px;border:0;background:none;color:inherit;text-align:left;padding:0;cursor:pointer;scroll-snap-align:start;position:relative}
  .sg-cd .cv{width:118px;border-radius:10px;box-shadow:0 10px 24px -12px #000c}
  .sg-cd b{display:block;font:800 13px var(--ui,system-ui);margin-top:6px;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .sg-cd small{opacity:.7;font-size:11.5px}.sg-cd i{position:absolute;top:6px;right:6px;font-style:normal;background:#000a;border-radius:99px;padding:2px 6px;font-size:12px}
  .sg-auto{display:flex;align-items:center;gap:10px;background:var(--oro,#f5b93a);color:#1a1205;border-radius:14px;padding:12px 14px;margin-top:14px;font-weight:800}
  .sg-auto span{flex:1}.sg-auto button{border:0;background:#1a1205;color:#fff;border-radius:99px;padding:8px 12px;font-weight:800;cursor:pointer}
  #sgHoja{position:fixed;inset:0;z-index:75;background:#000a;display:flex;align-items:flex-end;justify-content:center}#sgHoja[hidden]{display:none}
  #sgHoja .cj{background:var(--surface,#16161a);color:var(--fg,#fff);width:min(560px,100%);border-radius:22px 22px 0 0;padding:18px 16px calc(20px + env(safe-area-inset-bottom,0px));border-top:3px solid var(--oro,#f5b93a);animation:hojaSube .3s both;max-height:88vh;overflow:auto}
  #sgHoja h2{margin:0 0 4px;font:900 21px var(--ui,system-ui)}#sgHoja p{margin:0 0 6px;opacity:.8}
  </style>`);

  function tarjetaRes(r,alClic){const b=document.createElement("button");b.className="sg-cd";
    b.appendChild(coverEl({title:r.titulo,author:r.autor,c:r.c,type:"res"}));
    b.insertAdjacentHTML("beforeend",`${conVoz(r)?"<i>🎧</i>":""}<b>${esc(r.titulo)}</b><small>${r.minutos} min · ${esc(r.cat||"")}</small>`);
    b.onclick=()=>alClic(r);return b}
  function tarjetaLib(x,alClic){const b=document.createElement("button");b.className="sg-cd";b.appendChild(coverEl(x));
    b.insertAdjacentHTML("beforeend",`<b>${esc(x.title)}</b><small>Libro completo</small>`);b.onclick=()=>alClic(x);return b}
  function fila(tit,items){const d=document.createElement("div");d.className="sg";d.innerHTML=`<h3>${tit}</h3><div class="sg-row"></div>`;items.forEach(i=>d.lastChild.appendChild(i));return d}

  let auto=null;function cancelarAuto(){if(auto){clearInterval(auto.iv);auto.el&&auto.el.remove();auto=null}}
  function abrirSig(id,sonar){cancelarAuto();try{pararVoz();pararEp()}catch(e){}
    abrirRes(id).then(()=>{if(sonar){H.playing=false;$("#sumPlay").click()}}).catch(()=>{})}

  // 1) Resumen terminado: recomendaciones + siguiente automático si estabas escuchando
  const pintarOrig=pintarSlide;
  pintarSlide=function(){const sl=H.sl&&H.sl[H.i],esFin=sl&&!["portada","idea","accion"].includes(sl.tipo);
    const sonaba=esFin&&H.playing;if(esFin){H.playing=false;try{iconoPlay()}catch(e){}}
    const r=pintarOrig.apply(this,arguments);cancelarAuto();
    if(!esFin)return r;
    const base=(H.res||[]).find(x=>x.id===H.s.id)||H.s,L=recs(base,8,false),fin=$("#sumBody .fin")||$("#sumBody");
    if(!L.length)return r;
    fin.appendChild(fila("📚 Lo siguiente para ti",L.map(x=>tarjetaRes(x,y=>abrirSig(y.id,false)))));
    const nx=sonaba&&recs(base,1,true)[0];
    if(nx){let s=8;const el=document.createElement("div");el.className="sg-auto";el.innerHTML=`<span>▶ En <b>${s}</b> s sigue: ${esc(nx.titulo)}</span><button>Cancelar</button>`;
      fin.insertBefore(el,fin.querySelector(".sg"));el.querySelector("button").onclick=cancelarAuto;
      if(document.hidden){el.remove();abrirSig(nx.id,true);return r}   // pantalla apagada: sin cuenta regresiva
      auto={el,iv:setInterval(()=>{s--;const b=el.querySelector("b");if(b)b.textContent=s;if(s<=0)abrirSig(nx.id,true)},1000)}}
    return r};
  // Cerrar en la última parte también cuenta como terminado (así no se queda en "Continúa")
  const cerrarOrig=cerrarRes;
  cerrarRes=function(){cancelarAuto();try{if(H.s&&H.sl&&H.i>=H.sl.length-2&&!ok()[H.s.id])terminarRes(H.s)}catch(e){}return cerrarOrig.apply(this,arguments)};

  // 2) Libro completo terminado: felicitación + próximo libro y resúmenes
  const hoja=document.createElement("div");hoja.id="sgHoja";hoja.hidden=true;hoja.innerHTML='<div class="cj"></div>';document.body.appendChild(hoja);
  hoja.onclick=e=>{if(e.target===hoja)hoja.hidden=true};
  function libroTerminado(b){const hechos=LS.get("libOk",{});if(hechos[b.id])return;hechos[b.id]=hoyStr();LS.set("libOk",hechos);
    const cj=hoja.firstChild,sig=libroSiguiente(b),nt=t=>String(t||"").toLowerCase().trim(),rs=recs(null,8,false).filter(r=>nt(r.titulo)!==nt(b.title)).slice(0,6);
    cj.innerHTML=`<h2>🏆 ¡Terminaste ${esc(b.title)}!</h2><p>Buen trabajo, ${esc((LS.get("perfil",{}).nombre||"Mario"))}. ¿Qué sigue?</p>`;
    if(sig)cj.appendChild(fila("📗 Tu próximo libro",[tarjetaLib(sig,x=>{hoja.hidden=true;closeReader();openBook({...x,type:x.type||"epub"})})]));
    if(rs.length)cj.appendChild(fila("💡 Resúmenes para ti",rs.map(r=>tarjetaRes(r,y=>{hoja.hidden=true;closeReader();abrirRes(y.id)}))));
    cj.insertAdjacentHTML("beforeend",'<button class="btn ghost" style="justify-content:center;width:100%;margin-top:14px">Seguir aquí</button>');
    cj.lastChild.onclick=()=>hoja.hidden=true;hoja.hidden=false}
  // 3) Como Spotify (20/12): el siguiente resumen se PREPARA 40 s antes del final (datos y audio listos) y se cambia
  //    en el mismo instante en que termina, sin pausas: con la pantalla apagada el celular congela la app apenas
  //    deja de sonar, por eso antes se quedaba colgado. Respeta el temporizador "Al terminar lo que suena".
  let ult=null,pre=null,cambiar=null;
  async function preparar(id){const base=(H.res||[]).find(x=>x.id===id)||H.s,nx=recs(base,1,true)[0];if(!nx)return null;
    const d=await detalle(nx.id);if(!d.episodio)return {d,src:null};
    let src=d.episodio.endsWith(".bin")?URL.createObjectURL(new Blob([await descifrar(await (await fetch(AUD(d.episodio))).arrayBuffer())],{type:"audio/mpeg"})):AUD("resumenes/"+d.episodio);
    if(!src.startsWith("blob:"))fetch(src,{headers:{Range:"bytes=0-262143"}}).catch(()=>{});   // calienta el inicio
    return {d,src}}
  function sonarYa(p){const d=p.d;cancelarAuto();H.s=d;H.sl=slides(d);H.i=0;LS.set("rp:"+d.id,0);H.ep=true;H.epId=d.id;H.playing=true;
    const k="ep:"+d.id;tocar(p.src,LS.get(k,0)||0,()=>{try{localStorage.setItem(k,"0")}catch(e){}pararEp();pararVoz()});
    let t0=0;AU.ontimeupdate=()=>{const t=Math.floor(AU.currentTime);if(t-t0>=5){t0=t;try{localStorage.setItem(k,JSON.stringify(AU.currentTime))}catch(e){}}};
    try{iconoPlay();$("#sumT").textContent=d.titulo;if(!$("#sum").hidden)pintarSlide();window.spMini&&spMini();window.pintarSp&&pintarSp()}catch(e){}}
  function siguienteYa(){const c=cambiar;cambiar=null;if(!c)return;
    if(c.p&&c.p.src){sonarYa(c.p);return}
    abrirSig(c.p?c.p.d.id:c.nx,true)}   // sin audio preparado: se abre igual, al instante
  const pv0=pararVoz;
  pararVoz=function(){const r=pv0.apply(this,arguments);if(cambiar)siguienteYa();return r};
  AU.addEventListener("playing",()=>{if(H.ep&&H.s&&H.epId===H.s.id){if(ult!==H.s.id)pre=null;ult=H.s.id}});
  AU.addEventListener("timeupdate",()=>{if(!ult||!H.ep||H.epId!==ult||!AU.duration||pre)return;
    if(AU.duration-AU.currentTime<40){const id=ult;pre={id,p:null};preparar(id).then(p=>{if(pre&&pre.id===id)pre.p=p}).catch(()=>{})}});
  AU.addEventListener("ended",()=>{const id=ult;ult=null;if(!id)return;
    if(window.SL&&SL.cap)return;
    if(AU.duration&&AU.currentTime<AU.duration-3)return;
    const p=pre&&pre.id===id?pre.p:null;pre=null;
    const base=(H.res||[]).find(x=>x.id===id)||H.s,nx=p?null:(recs(base,1,true)[0]||{}).id;if(!p&&!nx)return;
    cambiar={p,nx};
    if(!H.ep)siguienteYa()});   // si el reproductor ya se detuvo, se cambia ahora; si no, apenas se detenga
  window.__sigEp=()=>({ult,pre:pre&&{id:pre.id,listo:!!pre.p}});
  const saveOrig=savePos;
  savePos=function(){const r=saveOrig.apply(this,arguments);
    setTimeout(()=>{try{if(R.meta&&R.book&&R.type==="epub"&&overallPct()>=0.985)libroTerminado(R.meta)}catch(e){}},400);return r};
})();
