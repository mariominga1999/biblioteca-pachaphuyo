/* Biblia con la pantalla apagada (30/11): UN solo audio continuo (MediaSource) al que se le van sumando
   los capítulos siguientes mientras suena. Antes cada capítulo arrancaba un audio nuevo y Android lo bloqueaba. */
(function(){
  if(!(window.MediaSource&&MediaSource.isTypeSupported&&MediaSource.isTypeSupported("audio/mpeg")))return;
  if(typeof bbGrab!=="function"||typeof bbContinuar!=="function")return;
  let S=null;
  const viejoGrab=bbGrab,viejoCallar=bbCallar,viejoCont=bbContinuar;
  const fin=sb=>{const b=sb.buffered;return b.length?b.end(b.length-1):0};
  const listo=sb=>new Promise(ok=>sb.updating?sb.addEventListener("updateend",ok,{once:true}):ok());
  const parte=k=>{const [c,ch]=k.split("/");return{c,ch:+ch}};
  function au(){return BB.au||(BB.au=new Audio())}

  async function agregar(s){
    if(s.cargando||!s.nextK||S!==s)return;s.cargando=true;
    try{
      const k=s.nextK,buf=await fetch(bbUrl(k)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});
      if(S!==s)return;
      await listo(s.sb);const ini=fin(s.sb);s.sb.appendBuffer(buf);await listo(s.sb);if(S!==s)return;
      s.segs.push({k,ini,fin:fin(s.sb)});
      const a=parte(k),nx=bbSigGrab(a.c,a.ch);
      if(nx&&nx.c!==a.c){s.libs++;if(s.libs>=3){s.nextK=null;s.motivo="libros"}else s.nextK=nx.c+"/"+nx.ch}
      else s.nextK=nx?nx.c+"/"+nx.ch:null;
      if(!s.nextK&&s.ms.readyState==="open"){try{s.ms.endOfStream()}catch(e){}}
    }catch(e){if(S===s&&!s.segs.length)throw e;if(S===s){s.nextK=null;try{s.ms.endOfStream()}catch(x){}}}
    finally{s.cargando=false}
  }
  function limpiar(s){const a=au(),sb=s.sb;if(sb.updating||!sb.buffered.length)return;
    const t=a.currentTime;if(t-sb.buffered.start(0)>180){try{sb.remove(0,t-90)}catch(e){}}}

  function empezar(k,ui){
    const a=au(),ms=new MediaSource(),s={ms,sb:null,segs:[],nextK:k,libs:0,ui,cargando:false};
    if(S&&S.url)URL.revokeObjectURL(S.url);S=s;
    a.onended=a.ontimeupdate=a.onerror=null;s.url=URL.createObjectURL(ms);a.src=s.url;a.preload="auto";
    ms.addEventListener("sourceopen",async()=>{
      try{s.sb=ms.addSourceBuffer("audio/mpeg");s.sb.mode="sequence";await agregar(s)}
      catch(e){if(S===s){S=null;viejoGrab(k,ui.textos,ui.onIdx,ui.onFin)}return}
      if(S!==s)return;a.playbackRate=LS.get("bbVel",0.95)/0.95;
      a.play().catch(()=>{if(S===s){S=null;BB.leyendo=false;s.ui&&s.ui.onFin&&s.ui.onFin()}});
      agregar(s).catch(()=>{});
    },{once:true});
    a.ontimeupdate=()=>{if(S!==s||!s.sb)return;const t=a.currentTime;
      if(s.nextK&&!s.cargando&&fin(s.sb)-t<240)agregar(s).catch(()=>{});
      limpiar(s);
      let j=0;while(j+1<s.segs.length&&t>=s.segs[j+1].ini-0.05)j++;const sg=s.segs[j];if(!sg)return;
      const u=s.ui;
      if(u&&u.k===sg.k){if(!u.onIdx||!(sg.fin>sg.ini))return;let x=(t-sg.ini)/(sg.fin-sg.ini)*u.tot,i=0;
        while(i<u.pesos.length-1&&x>u.pesos[i]){x-=u.pesos[i];i++}if(i!==u.ult){u.ult=i;u.onIdx(i)}return}
      if(s.cambiando===sg.k)return;s.cambiando=sg.k;
      const prev=s.segs[j-1]||sg,p=parte(prev.k);s.ui=null;bbContinuar(p.c,p.ch)};
    a.onended=()=>{if(S!==s)return;const u=s.ui,m=s.motivo;S=null;BB.leyendo=false;
      if(m==="libros")toast("🌙 Terminaste 3 libros. Buenas noches",4000);else toast("🎧 Terminaste todo lo que hay grabado",3500);
      u&&u.onFin&&u.onFin()};
    a.onerror=()=>{if(S!==s)return;S=null;BB.leyendo=false;s.ui&&s.ui.onFin&&s.ui.onFin()};
  }
  function metadatos(k,titulo){if(!("mediaSession" in navigator))return;const a=au();
    try{navigator.mediaSession.metadata=new MediaMetadata({title:titulo||k,artist:"La Santa Biblia · RV1909",album:"Mario 360 Libros",artwork:[{src:"icon-512.png",sizes:"512x512",type:"image/png"}]});
      navigator.mediaSession.setActionHandler("play",()=>a.play());navigator.mediaSession.setActionHandler("pause",()=>a.pause())}catch(e){}}

  bbGrab=function(k,textos,onIdx,onFin){
    const pesos=textos.map(t=>t.length+12),ui={k,textos,onIdx,onFin,pesos,tot:pesos.reduce((a,b)=>a+b,0),ult:-1};
    BB.leyendo=true;metadatos(k,textos[0]);
    if(S&&S.segs.some(x=>x.k===k)){S.ui=ui;S.cambiando=null;const a=au();if(a.paused)a.play().catch(()=>{});return}
    if(!BB.puente)BB.nLib=0;try{speechSynthesis.cancel()}catch(e){}
    empezar(k,ui)};
  bbCallar=function(){if(BB.puente)return;if(S){const s=S;S=null;BB.leyendo=false;try{speechSynthesis.cancel()}catch(e){}
      const a=au();a.ontimeupdate=a.onended=a.onerror=null;a.pause();if(s.url)setTimeout(()=>URL.revokeObjectURL(s.url),1000);return}
    viejoCallar()};
  bbContinuar=function(c,ch){
    if(!S)return viejoCont.apply(this,arguments);
    const s=S,sg=s.segs.find(x=>x.k===s.cambiando);if(!sg)return;const nx=parte(sg.k);
    BB.puente=true;BB.leyendo=true;
    abrirCap(nx.c,nx.ch).then(()=>{if(S!==s)return;const p=$("#lcPlay");BB.leyendo=false;if(p)p.click()}).catch(()=>{}).finally(()=>{BB.puente=false})};
})();
