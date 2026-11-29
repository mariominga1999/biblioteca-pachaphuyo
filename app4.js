/* Mario 360 Libros: pantalla siempre encendida, pantalla completa, botones de página, letra en resúmenes y teclado */
"use strict";
(function(){
  // 1) Pantalla siempre encendida mientras la app está abierta (se puede apagar en Aa → Pantalla)
  let wl4=null;
  const quiere=()=>(LS.get("settings",{}).wake??"1")!=="0";
  async function mantener(){try{if(!quiere()){if(wl4){await wl4.release();wl4=null}return}
    if(document.visibilityState==="visible"&&navigator.wakeLock&&!wl4){wl4=await navigator.wakeLock.request("screen");wl4.addEventListener("release",()=>{wl4=null})}}catch(e){}}
  document.addEventListener("visibilitychange",mantener);addEventListener("focus",mantener);
  ["click","touchend","keydown"].forEach(ev=>addEventListener(ev,()=>setTimeout(mantener,50),{passive:true}));mantener();

  // 2) Pantalla completa en toda la app (botón ⛶ arriba) y en los resúmenes
  const fsIco='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  async function completa(){const d=document,el=d.documentElement;try{if(d.fullscreenElement||d.webkitFullscreenElement)await(d.exitFullscreen||d.webkitExitFullscreen).call(d);
    else await(el.requestFullscreen||el.webkitRequestFullscreen).call(el,{navigationUI:"hide"})}catch(e){toast("Instala la app (menú del navegador → Instalar) para verla sin barras.",4000)}}
  window.pantallaCompleta=completa;
  if(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen){
    const top=document.querySelector(".top > div:last-of-type");if(top)top.insertAdjacentHTML("afterbegin",`<button class="btn ghost" id="fsApp" aria-label="Pantalla completa" style="padding:10px 13px">${fsIco}</button>`);
    const fa=document.getElementById("fsApp");if(fa)fa.onclick=completa;
    const sh=document.querySelector("#sum header");if(sh){sh.insertAdjacentHTML("beforeend",`<button class="ib" id="sumFs" aria-label="Pantalla completa">${fsIco}</button>`);document.getElementById("sumFs").onclick=completa}}

  // 3) Botones visibles para pasar de página en el lector (además de tocar los costados, deslizar y las flechas del teclado)
  const pp=document.getElementById("pgPrev"),pn=document.getElementById("pgNext");
  if(pp)pp.onclick=e=>{e.stopPropagation();prev()};if(pn)pn.onclick=e=>{e.stopPropagation();next()};

  // 4) Tamaño y tipo de letra también en los resúmenes (A− / A+ y Aa)
  const SR=Object.assign({fs:18,font:"serif"},LS.get("resLetra",{}));
  const FUENTES={serif:"var(--read-serif)",lora:"Lora,serif",merri:"Merriweather,serif",crimson:"'Crimson Pro',serif",sans:"var(--read-sans)",atk:"'Atkinson Hyperlegible',sans-serif"};
  const NOMBRES={serif:"Literata",lora:"Lora",merri:"Merriweather",crimson:"Crimson",sans:"Manrope",atk:"Fácil lectura"};
  function aplicarRes(){const b=document.getElementById("sumBody");if(!b)return;b.style.setProperty("--rs",SR.fs+"px");b.style.setProperty("--rf",FUENTES[SR.font]||FUENTES.serif);LS.set("resLetra",SR)}
  const sh=document.querySelector("#sum header");
  if(sh){sh.insertAdjacentHTML("beforeend",`<button class="ib rsz" id="resMenos" aria-label="Letra más chica">A−</button><button class="ib rsz" id="resMas" aria-label="Letra más grande">A+</button><button class="ib rsz" id="resFuente" aria-label="Cambiar tipo de letra">Aa</button><button class="ib rsz" id="resTema" aria-label="Cambiar aspecto claro u oscuro">🌗</button>`);
    document.getElementById("sumProg").insertAdjacentHTML("afterend",`<div style="display:flex;justify-content:center;padding:6px 12px 0"><button id="resLibro" style="border:1px solid var(--line);background:var(--surface);color:var(--fg);border-radius:999px;padding:7px 16px;font:700 13px var(--ui,inherit);cursor:pointer">📖 Leer el libro completo</button></div>`);
    document.getElementById("resLibro").onclick=()=>{if(typeof abrirLibroCompleto==="function"&&typeof H!=="undefined")abrirLibroCompleto(H.s)};
    document.getElementById("resTema").onclick=()=>{if(!window.cambiarTema)return;const ord=["hora","claro","oscuro","sistema"],nom={hora:"🌗 Automático (día/noche)",claro:"☀️ Siempre claro",oscuro:"🌙 Siempre oscuro",sistema:"📱 Como el celular"};const t=ord[(ord.indexOf(window.temaActual())+1)%ord.length];window.cambiarTema(t);toast("Aspecto: "+nom[t],1400)};
    document.getElementById("resMenos").onclick=()=>{SR.fs=Math.max(14,SR.fs-1);aplicarRes();toast("Letra "+SR.fs,900)};
    document.getElementById("resMas").onclick=()=>{SR.fs=Math.min(30,SR.fs+1);aplicarRes();toast("Letra "+SR.fs,900)};
    document.getElementById("resFuente").onclick=()=>{const k=Object.keys(FUENTES);SR.font=k[(k.indexOf(SR.font)+1)%k.length];aplicarRes();toast("Tipo de letra: "+NOMBRES[SR.font],1200)}}
  aplicarRes();

  // 5) Teclado en la Mac dentro de los resúmenes: → siguiente, ← anterior, espacio play/pausa, F pantalla completa
  addEventListener("keydown",e=>{const s=document.getElementById("sum");if(e.target.closest&&e.target.closest("input,textarea"))return;
    if(e.key==="f"||e.key==="F"){if(!document.getElementById("reader").hidden||(s&&!s.hidden)||true){e.preventDefault();completa()}return}
    if(!s||s.hidden)return;
    if(e.key==="ArrowRight"){e.preventDefault();document.getElementById("sumNext").click()}
    else if(e.key==="ArrowLeft"){e.preventDefault();document.getElementById("sumPrev").click()}
    else if(e.key===" "){e.preventDefault();document.getElementById("sumPlay").click()}});
})();
