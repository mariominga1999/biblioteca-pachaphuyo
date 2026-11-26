/* Animaciones 2026: bienvenida, transición de pestañas, aparición al bajar, píldora de la barra, encabezado de vidrio, vibración */
"use strict";
(function(){
  const quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1) Pantalla de bienvenida (solo al abrir la app, no al recargar por actualización)
  let primera=true;try{primera=!sessionStorage.getItem("splashVisto");sessionStorage.setItem("splashVisto","1")}catch(e){}
  if(primera&&!quieto){const s=document.createElement("div");s.id="splash";
    s.innerHTML='<div class="sp-c"><div class="sp-l"></div><b>Mario 360 Libros</b><small>Lee · Escucha · Crece</small></div>';
    document.body.appendChild(s);const fuera=()=>{s.classList.add("fuera");setTimeout(()=>s.remove(),600)};
    setTimeout(fuera,1100);s.onclick=fuera}

  // 2) Vibración corta al tocar
  const vib=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

  // 3) Aparecen al bajar
  const io="IntersectionObserver" in window&&!quieto?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}},{rootMargin:"0px 0px -6% 0px",threshold:.08}):null;
  const SEL=".i7-fila,.i7-bib,.i7-cd,.sec,.tile,.bbplan,.bbseguir,.bbmini,.book,.rc,.fila,.idea,.repaso,#continue";
  function revelar(raiz){if(!io)return;(raiz||document).querySelectorAll(SEL).forEach(el=>{if(el.dataset.rv)return;el.dataset.rv=1;
    const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0&&r.left<innerWidth)return; // lo que ya se ve, no se esconde
    el.classList.add("rv");io.observe(el)})}
  let pend=0;new MutationObserver(()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;revelar()})}).observe(document.body,{childList:true,subtree:true});

  // 4) Píldora que se desliza en la barra de abajo
  const bar=document.getElementById("tabbar");let pil=null;
  function moverPil(){if(!bar)return;const on=bar.querySelector("button.on");if(!on)return;
    if(!pil){pil=document.createElement("i");pil.id="tabPil";bar.appendChild(pil);bar.classList.add("con-pil")}
    pil.style.left=on.offsetLeft+"px";pil.style.top=on.offsetTop+"px";pil.style.width=on.offsetWidth+"px";pil.style.height=on.offsetHeight+"px"}
  if(bar){bar.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;vib(8);b.classList.remove("salta");void b.offsetWidth;b.classList.add("salta");setTimeout(()=>b.classList.remove("salta"),550)},true);
    new MutationObserver(moverPil).observe(bar,{attributes:true,subtree:true,attributeFilter:["class"]});addEventListener("resize",moverPil);setTimeout(moverPil,300);setTimeout(moverPil,1200)}

  // 5) Transición al cambiar de pestaña
  const orig=window.irTab;
  if(typeof orig==="function"){window.irTab=irTab=function(t){const r=orig.apply(this,arguments);
    if(!quieto){const tab=document.querySelector(".tab:not([hidden])");if(tab){tab.classList.remove("entra");[...tab.children].forEach((c,i)=>c.style.setProperty("--k",Math.min(i,8)));void tab.offsetWidth;tab.classList.add("entra");setTimeout(()=>tab.classList.remove("entra"),1100)}
      const ti=document.getElementById("tabTitulo");if(ti){ti.classList.remove("cambia");void ti.offsetWidth;ti.classList.add("cambia")}}
    moverPil();setTimeout(revelar,60);return r}}

  // 6) Encabezado de vidrio al bajar
  const top=document.querySelector(".top");
  if(top){let pg=false;const f=()=>{const p=scrollY>24;if(p!==pg){pg=p;top.classList.toggle("pegado",p)}};addEventListener("scroll",f,{passive:true});f()}

  // 7) Vibración al tocar tarjetas
  document.addEventListener("click",e=>{if(e.target.closest(".i7-cd,.i7-hero,.i7-bib,.i7-play,.tile,#continue"))vib(6)},true);

  setTimeout(revelar,200);
})();
