/* Reproductor estilo Spotify (30/11): pantalla "Reproduciendo" de los resúmenes con portada grande y fondo del color del libro,
   barra de avance, ±15 s, partes, velocidad, ❤️ favoritos, temporizador para dormir y mini reproductor abajo en toda la app. */
"use strict";
(function(){
  const q=s=>document.querySelector(s);
  const fmt=t=>{t=Math.max(0,Math.floor(t||0));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(s).padStart(2,"0")};
  const ICO={play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    prev:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
    b15:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 108-8H8M8 1L5 4l3 3"/></svg><b>15</b>',
    f15:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 12a8 8 0 11-8-8h4M16 1l3 3-3 3"/></svg><b>15</b>',
    abajo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
    lista:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h9M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
  const colorDe=(r,t)=>(r&&r.c)||PAL[hash(t||"")%PAL.length];
  const resDe=d=>(H.res||[]).find(x=>x.id===d.id)||{};
  const favs=()=>LS.get("resFav",[]);
  const tieneVoz=d=>!!(d&&((d.audios&&d.audios.some(Boolean))||d.episodio));

  /* ---------- Portada para la pantalla de bloqueo (como la carátula de Spotify) ---------- */
  const ARTE={};
  window.spArte=d=>{try{if(ARTE[d.id])return ARTE[d.id];const [bg,fg]=colorDe(resDe(d),d.titulo);const c=document.createElement("canvas");c.width=c.height=512;const x=c.getContext("2d");
    const g=x.createLinearGradient(0,0,512,512);g.addColorStop(0,bg);g.addColorStop(1,"#0b0b10");x.fillStyle=g;x.fillRect(0,0,512,512);
    x.fillStyle=fg||"#fff";x.font="800 22px system-ui,sans-serif";x.globalAlpha=.75;x.fillText(String(d.autor||"").toUpperCase().slice(0,34),40,70);x.globalAlpha=1;
    x.font="900 50px system-ui,sans-serif";const pal=String(d.titulo).split(/\s+/);let l="",y=170;const ls=[];for(const w of pal){const t=l?l+" "+w:w;if(x.measureText(t).width>430&&l){ls.push(l);l=w}else l=t}ls.push(l);
    ls.slice(0,5).forEach(t=>{x.fillText(t,40,y);y+=60});x.font="800 20px system-ui,sans-serif";x.globalAlpha=.7;x.fillText("MARIO 360 LIBROS · RESUMEN",40,470);
    return ARTE[d.id]=c.toDataURL("image/png")}catch(e){return null}};

  /* ---------- Pantalla "Reproduciendo" ---------- */
  document.body.insertAdjacentHTML("beforeend",`<div id="sp" hidden>
    <div class="sp-top"><button class="sp-ib" id="spX" aria-label="Minimizar">${ICO.abajo}</button><div class="sp-de"><small>REPRODUCIENDO RESUMEN</small><b id="spCat"></b></div><button class="sp-ib" id="spLista" aria-label="Partes">${ICO.lista}</button></div>
    <div class="sp-cv" id="spCv"></div>
    <div class="sp-info"><div class="sp-tx"><h2 id="spT"></h2><p id="spA"></p></div><button class="sp-fav" id="spFav" aria-label="Favorito">♡</button></div>
    <div class="sp-parte" id="spParte"></div>
    <div class="sp-bar"><input type="range" id="spSeek" min="0" max="1000" value="0" aria-label="Avance"><div class="sp-time"><span id="spCur">0:00</span><span id="spDur">–:––</span></div></div>
    <div class="sp-ctl"><button class="sp-ib" id="spPrev" aria-label="Parte anterior">${ICO.prev}</button><button class="sp-ib sk" id="spB15" aria-label="Atrás 15 segundos">${ICO.b15}</button><button class="sp-pp" id="spPlay" aria-label="Reproducir">${ICO.play}</button><button class="sp-ib sk" id="spF15" aria-label="Adelante 15 segundos">${ICO.f15}</button><button class="sp-ib" id="spNext" aria-label="Parte siguiente">${ICO.next}</button></div>
    <div class="sp-op"><button id="spVel">1×</button><button id="spSleep">🌙 Dormir</button><button id="spTexto">📖 Texto</button><button id="spLibro">📚 Libro</button></div>
    <div class="sp-aviso" id="spAviso" hidden></div>
  </div>
  <div id="spHoja" hidden><div class="sp-panel"><div class="sp-asa"></div><h3 id="spHT"></h3><div id="spHB"></div></div></div>
  <div id="mp" hidden><i class="mp-pr" id="mpPr"></i><button class="mp-in" id="mpIn"><span class="mp-cv" id="mpCv"></span><span class="mp-tx"><b id="mpT"></b><small id="mpS"></small></span></button><button class="mp-b" id="mpPlay" aria-label="Reproducir">${ICO.play}</button><button class="mp-b x" id="mpX" aria-label="Cerrar">${ICO.x}</button></div>`);
  const SP=q("#sp");let abiertoSp=false;

  function abrirSp(){if(!H.s)return;SP.hidden=false;abiertoSp=true;history.pushState({sp:1},"");pintarSp(true)}
  function cerrarSp(){SP.hidden=true;abiertoSp=false}
  window.abrirSp=abrirSp;
  window.spAtras=()=>{if(!q("#spHoja").hidden){q("#spHoja").hidden=true;window.__spCerro=Date.now();return true}if(abiertoSp){cerrarSp();window.__spCerro=Date.now();return true}return false};
  q("#spX").onclick=()=>history.back();
  q("#spTexto").onclick=()=>history.back();
  q("#spLibro").onclick=()=>{const d=H.s;cerrarSp();history.replaceState({sum:1},"");abrirLibroCompleto(d)};

  let ultId=null;
  function pintarSp(todo){const d=H.s;if(!d||SP.hidden)return;const r=resDe(d);
    if(todo||ultId!==d.id){ultId=d.id;const [bg]=colorDe(r,d.titulo);SP.style.setProperty("--sc",bg);
      const cv=q("#spCv");cv.innerHTML="";cv.appendChild(coverEl({title:d.titulo,author:d.autor,c:r.c,type:"res"}));
      q("#spT").textContent=d.titulo;q("#spA").textContent=d.autor||"";q("#spCat").textContent=r.cat||"Mario 360 Libros"}
    const f=favs().includes(d.id);const fb=q("#spFav");fb.textContent=f?"❤️":"♡";fb.classList.toggle("on",f);
    const sl=H.sl[H.i]||{};q("#spParte").innerHTML=`<span>${H.i+1}/${H.sl.length}</span> ${esc(nombreParte(d,sl))}`;
    q("#spVel").textContent=(H.rate||1)+"×";
    const av=q("#spAviso");if(!tieneVoz(d)){av.hidden=false;av.textContent=vozMsg(d)}else av.hidden=true;
    tiempoSp()}
  function nombreParte(d,sl){if(sl.tipo==="portada")return "Introducción";if(sl.tipo==="idea")return "Idea "+(sl.i+1)+": "+d.ideas[sl.i].t;if(sl.tipo==="accion")return "Tu plan de esta semana";return "Final"}
  function tiempoSp(){if(SP.hidden||document.hidden)return;const activo=H.s&&(H.cont||H.ep||H.playing||AU.currentTime>0)&&AU.src;
    const dur=activo&&isFinite(AU.duration)?AU.duration:0,cur=activo?AU.currentTime:0;
    q("#spCur").textContent=fmt(cur);q("#spDur").textContent=dur?"-"+fmt(dur-cur):"–:––";
    const sk=q("#spSeek");if(!sk.dataset.arr){sk.value=dur?Math.round(cur/dur*1000):0;sk.style.setProperty("--p",(dur?cur/dur*100:0)+"%")}
    q("#spPlay").innerHTML=H.playing?ICO.pause:ICO.play;q("#spPlay").classList.toggle("on",!!H.playing)}
  const sk=q("#spSeek");
  sk.oninput=()=>{sk.dataset.arr="1";sk.style.setProperty("--p",sk.value/10+"%");const dur=isFinite(AU.duration)?AU.duration:0;if(dur)q("#spCur").textContent=fmt(sk.value/1000*dur)};
  sk.onchange=()=>{const dur=isFinite(AU.duration)?AU.duration:0;delete sk.dataset.arr;if(dur&&(H.cont||H.ep||H.playing)){try{AU.currentTime=sk.value/1000*dur}catch(e){}}tiempoSp()};
  q("#spPlay").onclick=()=>{q("#sumPlay").click();setTimeout(()=>pintarSp(),60)};
  q("#spPrev").onclick=()=>{if(AU.currentTime>4&&!H.cont&&!H.ep){AU.currentTime=0;return}if(H.ep){antLibroRes();return}irParte(H.i-1);pintarSp()};
  q("#spNext").onclick=()=>{if(H.ep){sigLibroRes();return}if(H.i<H.sl.length-1){irParte(H.i+1);pintarSp()}};
  q("#spB15").onclick=()=>{try{AU.currentTime=Math.max(0,AU.currentTime-15)}catch(e){}tiempoSp()};
  q("#spF15").onclick=()=>{try{AU.currentTime=Math.min((AU.duration||1e9)-0.5,AU.currentTime+15)}catch(e){}tiempoSp()};
  q("#spVel").onclick=()=>{q("#sumVel").click();pintarSp()};
  q("#spFav").onclick=()=>{const d=H.s;if(!d)return;let f=favs();const ya=f.includes(d.id);f=ya?f.filter(x=>x!==d.id):[d.id,...f];LS.set("resFav",f);
    const b=q("#spFav");b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");toast(ya?"Quitado de tus favoritos":"❤️ Guardado en Favoritos (lo encuentras arriba en las categorías)",2600);pintarSp();try{pintarHoy()}catch(e){}};

  /* hoja de abajo: partes y temporizador */
  function hoja(t,html){q("#spHT").textContent=t;q("#spHB").innerHTML=html;const h=q("#spHoja");h.hidden=false;history.pushState({spH:1},"")}
  q("#spHoja").onclick=e=>{if(e.target.id==="spHoja")history.back()};
  q("#spLista").onclick=()=>{const d=H.s;if(!d)return;
    hoja("Partes del resumen",`<div class="sp-partes">${H.sl.map((sl,k)=>`<button data-k="${k}" class="${k===H.i?"on":""}"><span class="n">${k===H.i&&H.playing?'<i class="eq"><b></b><b></b><b></b></i>':k+1}</span><span class="t">${esc(nombreParte(d,sl))}</span>${d.audios&&d.audios[k]?'<span class="v">🎧</span>':""}</button>`).join("")}</div>`);
    q("#spHB").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{history.back();setTimeout(()=>{irParte(+b.dataset.k);pintarSp()},80)})};

  /* ---------- Temporizador para dormir (sirve para resúmenes, audiolibros y Biblia) ---------- */
  const SL={fin:0,t:null,cap:false};window.SL=SL;
  function pararTodo(){try{if(H.playing||H.cont||H.ep){pararVoz()}}catch(e){}try{q("#pAudio").pause()}catch(e){}try{if(typeof bbCallar==="function"&&!BB.puente){bbCallar();const b=q("#lcPlay");b&&b.classList.remove("on")}}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
  function bajar(){const els=[AU,q("#pAudio"),typeof BB!=="undefined"&&BB.au].filter(Boolean);let v=1;const iv=setInterval(()=>{v-=.1;els.forEach(e=>{try{e.volume=Math.max(0,v)}catch(x){}});if(v<=0){clearInterval(iv);pararTodo();setTimeout(()=>els.forEach(e=>{try{e.volume=1}catch(x){}}),400)}},800)}
  function ponerSueno(min){clearInterval(SL.t);SL.cap=false;SL.fin=0;
    if(min==="cap"){SL.cap=true;toast("🌙 Se apagará al terminar lo que estás escuchando",2600)}
    else if(min>0){SL.fin=Date.now()+min*60000;toast("🌙 Se apagará en "+min+" minutos",2400);SL.t=setInterval(()=>{if(Date.now()>=SL.fin){clearInterval(SL.t);SL.fin=0;bajar()}etiquetaSueno()},1000)}
    else toast("Temporizador apagado");etiquetaSueno()}
  function etiquetaSueno(){const t=SL.fin?"🌙 "+fmt((SL.fin-Date.now())/1000):SL.cap?"🌙 Al terminar":"🌙 Dormir";document.querySelectorAll(".sp-sueno").forEach(b=>{b.textContent=b.id==="lcSueno"&&!SL.fin&&!SL.cap?"🌙":b.id==="lcSueno"&&SL.cap?"🌙 fin":t;b.classList.toggle("on",!!(SL.fin||SL.cap))})}
  q("#spSleep").classList.add("sp-sueno");
  function menuSueno(){hoja("Apagar en",`<div class="sp-chips">${[[0,"No"],[5,"5 min"],[15,"15 min"],[30,"30 min"],[45,"45 min"],[60,"1 hora"],["cap","Al terminar lo que suena"]].map(([v,t])=>`<button data-v="${v}">${t}</button>`).join("")}</div>`);
    q("#spHB").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{const v=b.dataset.v;history.back();ponerSueno(v==="cap"?"cap":+v)})}
  document.addEventListener("click",e=>{if(e.target.closest(".sp-sueno"))menuSueno()});
  // "al terminar": resumen → ya se detiene solo al final; Biblia → no pasa al capítulo siguiente
  if(typeof bbContinuar==="function"){const o=bbContinuar;bbContinuar=function(){if(SL.cap){SL.cap=false;etiquetaSueno();pararTodo();toast("🌙 Buenas noches",2500);return}return o.apply(this,arguments)}}
  AU.addEventListener("ended",()=>{if(SL.cap)setTimeout(()=>{if(SL.cap&&!H.playing){SL.cap=false;etiquetaSueno();toast("🌙 Buenas noches",2500)}},60)});   // después de que el reproductor se detenga (antes quedaba activado para siempre)
  // botón 🌙 en el lector de la Biblia
  new MutationObserver(()=>{const v=q("#lcVel");if(v&&!q("#lcSueno")){v.insertAdjacentHTML("afterend",'<button class="vel sp-sueno" id="lcSueno">🌙</button>');etiquetaSueno()}}).observe(document.body,{childList:true,subtree:true});

  /* ---------- Mini reproductor (como la barrita de Spotify) ---------- */
  const PA=q("#pAudio");const MP=q("#mp");let miniRes=false,miniLib=false,ultimo="res";
  function fuente(){
    const resOk=H.s&&q("#sum").hidden&&AU.src&&(H.playing||H.cont||H.ep||miniRes);
    const libOk=typeof P!=="undefined"&&P.b&&q("#player").hidden&&PA.src&&(!PA.paused||miniLib);
    if(resOk&&H.playing)return "res";if(libOk&&!PA.paused)return "lib";if(resOk&&ultimo==="res")return "res";if(libOk)return "lib";if(resOk)return "res";return null}
  function spMini(){if(document.hidden)return;const f=fuente();const tb=q("#tabbar");const tr=tb&&getComputedStyle(tb).display!=="none"?tb.getBoundingClientRect():null;MP.style.bottom=((tr&&tr.height?Math.max(0,innerHeight-tr.top):0)+8)+"px";
    const tapa=!q("#reader").hidden||!q("#sp").hidden||(q("#bbLector")&&!q("#bbLector").hidden);
    if(!f||tapa){MP.hidden=true;document.body.classList.remove("con-mp");return}
    MP.hidden=false;document.body.classList.add("con-mp");MP.dataset.f=f;let t,s,c,play,cur=0,dur=0;
    if(f==="res"){const d=H.s,r=resDe(d);t=d.titulo;s=nombreParte(d,H.sl[H.i]||{});c=colorDe(r,d.titulo)[0];play=!!H.playing;cur=AU.currentTime;dur=AU.duration}
    else{t=P.b.title;const cp=P.caps[P.i]||{};s=(cp.t||"")+" · Audiolibro";c=colorDe(P.b,P.b.title)[0];play=!PA.paused;cur=PA.currentTime;dur=PA.duration}
    if(q("#mpT").textContent!==t)q("#mpT").textContent=t;if(q("#mpS").textContent!==s)q("#mpS").textContent=s;
    MP.style.setProperty("--mc",c);q("#mpCv").style.background=`linear-gradient(155deg,${c},color-mix(in srgb,${c} 55%,#000))`;
    q("#mpPlay").innerHTML=play?ICO.pause:ICO.play;q("#mpPr").style.width=(isFinite(dur)&&dur?cur/dur*100:0)+"%";MP.classList.toggle("sonando",play)}
  window.spMini=spMini;
  q("#mpPlay").onclick=e=>{e.stopPropagation();if(MP.dataset.f==="res"){q("#sumPlay").click()}else{PA.paused?PA.play():PA.pause()}setTimeout(spMini,80)};
  q("#mpX").onclick=e=>{e.stopPropagation();if(MP.dataset.f==="res"){pararVoz();pararEp();miniRes=false}else{PA.pause();miniLib=false;try{savePosAu()}catch(x){}}spMini()};
  q("#mpIn").onclick=()=>{if(MP.dataset.f==="res"){abrirRes(H.s.id).then(()=>setTimeout(abrirSp,60))}else{q("#player").hidden=false;history.pushState({p:1},"")}MP.hidden=true};
  // un solo audio a la vez
  AU.addEventListener("play",()=>{ultimo="res";miniRes=true;if(!PA.paused)PA.pause();try{if(typeof BB!=="undefined"&&BB.au&&!BB.au.paused)bbCallar()}catch(e){}spMini();tiempoSp()});
  PA.addEventListener("play",()=>{ultimo="lib";miniLib=true;if(H.playing||H.cont||H.ep){pararVoz()}spMini()});
  ["pause","ended","timeupdate","loadedmetadata"].forEach(ev=>{AU.addEventListener(ev,()=>{spMini();tiempoSp()});PA.addEventListener(ev,spMini)});
  AU.addEventListener("ended",()=>setTimeout(()=>{if(!H.playing&&!H.cont)miniRes=false;spMini()},300));
  setInterval(()=>{if(document.hidden)return;spMini();if(!SP.hidden)pintarSp()},1000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){spMini();if(!SP.hidden)pintarSp(true);try{if(!q("#sum").hidden&&H.s)q("#sumT").textContent=H.s.titulo}catch(e){}}});

  /* ---------- Botones de entrada en el resumen ---------- */
  const sh=q("#sum header");if(sh)sh.insertAdjacentHTML("beforeend",'<button class="ib2" id="sumSp" aria-label="Modo reproductor" title="Modo reproductor">🎧</button>');
  q("#sumSp").onclick=abrirSp;
  // al darle play en un resumen con voz, se abre la pantalla "Reproduciendo" (una vez por resumen)
  let auto={};q("#sumPlay").addEventListener("click",()=>setTimeout(()=>{const d=H.s;if(d&&H.playing&&tieneVoz(d)&&!auto[d.id]&&SP.hidden){auto[d.id]=1;abrirSp()}},120));
})();
