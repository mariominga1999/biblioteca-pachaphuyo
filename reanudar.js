/* Volver a sonar solo después de una llamada, de otra app o de una notificación (02/12).
   Si la pausa NO la pidió Mario (botón, audífonos, temporizador), el sistema le quitó el audio:
   reintenta cada pocos segundos y apenas vuelves a la app. */
(function(){
  const M=HTMLMediaElement.prototype,pausa0=M.pause,play0=M.play;
  const R={el:null,t0:0,iv:null,auto:false,disp:0};
  /* si se desconectan los audífonos NO vuelve a sonar por el parlante */
  try{navigator.mediaDevices&&navigator.mediaDevices.addEventListener("devicechange",()=>{R.disp=Date.now();R.el=null})}catch(e){}
  M.pause=function(){this.__pausaYo=Date.now();if(R.el===this)R.el=null;return pausa0.apply(this,arguments)};
  M.play=function(){if(!R.auto&&R.el===this)R.el=null;
    if(!this.__vigilado){this.__vigilado=1;this.addEventListener("pause",alPausar)}
    return play0.apply(this,arguments)};
  function alPausar(e){const el=e.target;
    if(el.ended||Date.now()-(el.__pausaYo||0)<2000||!el.currentSrc||Date.now()-R.disp<4000)return;
    R.el=el;R.t0=Date.now();clearInterval(R.iv);
    R.iv=setInterval(()=>{if(!R.el||Date.now()-R.t0>40*60000){clearInterval(R.iv);R.el=null;return}intentar()},4000)}
  function intentar(){const el=R.el;if(!el)return;if(!el.paused){R.el=null;return}
    R.auto=true;let p;try{p=play0.call(el)}catch(e){}R.auto=false;
    if(p&&p.then)p.then(()=>{if(R.el===el)R.el=null;try{navigator.mediaSession.playbackState="playing"}catch(e){}}).catch(()=>{})}
  const volver=()=>{if(document.visibilityState==="visible")setTimeout(intentar,300)};
  document.addEventListener("visibilitychange",volver);addEventListener("focus",volver);addEventListener("pageshow",volver);
})();
