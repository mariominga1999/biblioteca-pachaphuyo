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
    const sigue=esFin&&H.playing&&H.cont&&!AU.paused&&!AU.ended;   // la última parte todavía está sonando: no cortarla
    const sonaba=esFin&&H.playing&&!sigue;if(esFin&&!sigue){H.playing=false;try{iconoPlay()}catch(e){}}
    const r=pintarOrig.apply(this,arguments);cancelarAuto();
    if(!esFin)return r;
    const base=(H.res||[]).find(x=>x.id===H.s.id)||H.s,L=recs(base,8,false),fin=$("#sumBody .fin")||$("#sumBody");
    if(!L.length)return r;
    fin.appendChild(fila("📚 Lo siguiente para ti",L.map(x=>tarjetaRes(x,y=>abrirSig(y.id,false)))));
    if(sonaba&&window.SL&&SL.cap)return r;   // "apagar al terminar"
    if(sonaba&&pre&&pre.id===H.s.id&&(pre.p||pre.url)){cambiarA(pre.p||pre.url,true);return r}   // el siguiente ya está listo: entra al toque
    const nx=sonaba&&candidatos(H.s.id)[0];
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
  // 3) Como Spotify (24/12): vale para episodios Y para resúmenes por partes (los privados). El siguiente se baja completo
  //    90 s antes y entra medio segundo ANTES del final: el audio nunca se calla, así Android no congela la app.
  let pre=null,previo=[],viejo=null,salto=0;
  const VEL=()=>AU.playbackRate||1;
  const modo=()=>H.s&&H.playing&&(H.ep&&H.epId===H.s.id?"ep":H.cont&&AU.src===H.contUrl?"cont":null);
  const falta=m=>((m==="cont"&&H.contDur?H.contDur:AU.duration)-AU.currentTime)/VEL();
  function candidatos(id){const base=(H.res||[]).find(x=>x.id===id)||H.s,L=recs(base,6,true);
    if(L.length)return L;   // si ya terminaste todos, sigue con los que menos has oído últimamente: nunca se queda sin siguiente
    const o=ok(),rec=new Set([id,...previo]);
    return (H.res||[]).filter(r=>conVoz(r)&&!rec.has(r.id)).sort((a,b)=>String(o[a.id]||"").localeCompare(String(o[b.id]||""))||mezcla(a.id)-mezcla(b.id)).slice(0,6)}
  async function bajar(u,priv){const r=await fetch(u);if(!r.ok)throw new Error("HTTP "+r.status);const b=await r.arrayBuffer();return priv?descifrar(b):b}
  async function preparar(id,p){let err;
    for(const nx of candidatos(id)){try{const d=await detalle(nx.id);
      const L=d.episodio?[d.episodio]:(d.audios||[]).filter(Boolean);if(!L.length)continue;
      if(d.episodio&&!d.episodio.endsWith(".bin"))p.url={d,src:AUD("resumenes/"+d.episodio)};   // si no alcanza a bajar entero, suena directo de internet
      const bufs=[];for(const m of L){const pv=m.endsWith(".bin");bufs.push(await bajar(AUD(pv?m:"resumenes/"+m),pv))}
      return {d,src:URL.createObjectURL(new Blob(bufs,{type:"audio/mpeg"})),unido:bufs.length>1}}catch(e){err=e;if(navigator.onLine===false)break}}
    throw err||new Error("sin siguiente")}
  function pedir(id){if(pre&&pre.id===id&&!pre.mal)return pre;const p=pre={id,p:null,mal:0};
    p.prom=preparar(id,p).then(x=>(p.p=x)).catch(()=>{p.mal=Date.now();return null});return p}
  let unido=false;   // audio armado con varias partes: su reloj no es exacto, se espera al final real
  function sonarYa(p,desde){unido=!!p.unido;const d=p.d,k="ep:"+d.id;cancelarAuto();H.cont=null;pre=null;
    const v=viejo;viejo=p.src.startsWith("blob:")?p.src:null;if(v&&v!==viejo)setTimeout(()=>URL.revokeObjectURL(v),3000);
    H.s=d;H.sl=slides(d);H.i=0;LS.set("rp:"+d.id,0);H.ep=true;H.epId=d.id;H.playing=true;
    tocar(p.src,desde==null?LS.get(k,0)||0:desde,()=>{try{localStorage.setItem(k,"0")}catch(e){}pararEp();pararVoz()});
    let t0=0;AU.ontimeupdate=()=>{const t=Math.floor(AU.currentTime);if(Math.abs(t-t0)>=5){t0=t;try{localStorage.setItem(k,JSON.stringify(AU.currentTime))}catch(e){}}};
    try{iconoPlay();$("#sumT").textContent=d.titulo;if(!$("#sum").hidden)pintarSlide();window.spMini&&spMini()}catch(e){}}
  function cerrarActual(fin){const d=H.s;if(!d)return;previo.push(d.id);previo=previo.slice(-30);
    try{if(fin){localStorage.setItem("ep:"+d.id,"0");LS.set("rp:"+d.id,0);if(!ok()[d.id])terminarRes(d)}else localStorage.setItem("ep:"+d.id,JSON.stringify(AU.currentTime))}catch(e){}}
  function cambiarA(p,fin){cerrarActual(fin);sonarYa(p)}
  // sin siguiente listo (señal mala): se insiste hasta que entre, sin perder el turno
  async function insistir(id){const tk=++salto;for(let i=0;i<60;i++){const x=pre&&pre.id===id&&!pre.mal?pre:pedir(id);const p=await x.prom;
      if(tk!==salto||(H.s&&H.s.id!==id)||H.playing)return;if(p){sonarYa(p);return}
      if(!i)toast("Buscando señal para seguir con el siguiente libro…",4000);await new Promise(r=>setTimeout(r,5000))}}
  AU.addEventListener("play",()=>{salto++});
  AU.addEventListener("timeupdate",()=>{const m=modo();if(!m||!isFinite(AU.duration)||(window.SL&&SL.cap))return;const f=falta(m),id=H.s.id;
    if(f<90&&(!pre||pre.id!==id||(pre.mal&&Date.now()-pre.mal>8000)))pedir(id);
    if(f<0.5&&m==="ep"&&!(unido&&AU.src===viejo)&&pre&&pre.id===id&&(pre.p||pre.url)&&!AU.paused)cambiarA(pre.p||pre.url,true)});
  // respaldo: terminó sin que el siguiente estuviera listo
  let ult=null;AU.addEventListener("playing",()=>{const m=modo();ult=m?{id:H.s.id,m}:null});
  AU.addEventListener("ended",()=>{const u=ult;ult=null;if(!u||(window.SL&&SL.cap)||!H.s||H.s.id!==u.id)return;
    setTimeout(()=>{if(H.s.id!==u.id||(H.playing&&!AU.paused))return;cancelarAuto();cerrarActual(true);pararVoz();pararEp();insistir(u.id)},0)});
  // ⏭ / ⏮ en la pantalla de bloqueo, los audífonos y el reproductor
  window.sigLibroRes=async()=>{if(!H.s)return;const id=H.s.id,x=pedir(id);if(!x.p)toast("Buscando el siguiente libro…",3000);const p=await x.prom;
    if(!H.s||H.s.id!==id)return;if(p)cambiarA(p,false);else toast("Sin señal para traer el siguiente.",3000)};
  window.antLibroRes=async()=>{if(AU.currentTime>4||!previo.length){AU.currentTime=0;return}const id=previo.pop();
    try{const d=await detalle(id),L=d.episodio?[d.episodio]:(d.audios||[]).filter(Boolean),bufs=[];for(const m of L){const pv=m.endsWith(".bin");bufs.push(await bajar(AUD(pv?m:"resumenes/"+m),pv))}
      sonarYa({d,src:URL.createObjectURL(new Blob(bufs,{type:"audio/mpeg"}))})}catch(e){toast("No se pudo volver al anterior.",2500)}};
  // barra de avance en la pantalla de bloqueo
  let tp=0;AU.addEventListener("timeupdate",()=>{if(Date.now()-tp<3000||!isFinite(AU.duration))return;tp=Date.now();
    try{navigator.mediaSession.setPositionState({duration:AU.duration,playbackRate:VEL(),position:Math.min(AU.currentTime,AU.duration)})}catch(e){}});
  window.__sig=()=>({modo:modo(),falta:modo()&&falta(modo()),pre:pre&&{id:pre.id,listo:!!pre.p,mal:pre.mal}});
  const saveOrig=savePos;
  savePos=function(){const r=saveOrig.apply(this,arguments);
    setTimeout(()=>{try{if(R.meta&&R.book&&R.type==="epub"&&overallPct()>=0.985)libroTerminado(R.meta)}catch(e){}},400);return r};
})();
