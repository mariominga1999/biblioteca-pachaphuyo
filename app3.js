/* Animaciones: entrada escalonada de tarjetas y confeti dorado al cumplir metas */
"use strict";
(function(){
  const sel=".rc,.fila,.tile,.book,.nota,.repaso,.racha,.idea";
  const marcar=root=>{let i=0;root.querySelectorAll(sel).forEach(el=>{if(el.dataset.an)return;el.dataset.an=1;el.style.setProperty("--i",Math.min(i++,14));el.classList.add("anim-in")})};
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches&&n.matches(sel)&&!n.dataset.an){n.dataset.an=1;n.classList.add("anim-in")}marcar(n)}}).observe(document.body,{childList:true,subtree:true});
  marcar(document);
  window.confeti=function(n=120){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const c=document.createElement("canvas");c.id="confeti";document.body.appendChild(c);const x=c.getContext("2d");const W=c.width=innerWidth,H=c.height=innerHeight;
    const col=["#d4af37","#f1d98b","#c9a24a","#fff3c4","#9c7a26"];const P=[...Array(n)].map(()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*9,vy:-Math.random()*11-4,r:Math.random()*6+3,c:col[Math.random()*5|0],a:Math.random()*6,va:(Math.random()-.5)*.3}));
    let t=0;(function f(){x.clearRect(0,0,W,H);for(const p of P){p.vy+=.28;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()}
      if(++t<150)requestAnimationFrame(f);else c.remove()})()};
  // celebrar: resumen terminado, meta del día y tarea aplicada
  if(typeof marcarHoy==="function"){const m0=marcarHoy;window.marcarHoy=function(){const antes=LS.get("dias",[]).includes(hoyStr());m0();if(!antes)confeti(160)}}
  if(typeof terminarRes==="function"){const t0=terminarRes;window.terminarRes=function(d){t0(d);confeti(110)}}
  document.addEventListener("change",e=>{if(e.target.classList&&e.target.classList.contains("chk")&&e.target.checked)confeti(70)});
})();
