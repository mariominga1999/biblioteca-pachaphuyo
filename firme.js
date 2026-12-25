/* Audio y libros que NO se cortan (06/12).
   El servidor de los audios (Surge) corta la conexión cada 15-25 s. Antes el celular tocaba lo poco que alcanzó
   a bajar y luego se quedaba mudo "a los pocos minutos".
   1) Descarga firme: si la conexión se corta a la mitad, sigue desde el último byte (pide "Range") hasta completarlo.
   2) Guardián: si un audio que está sonando da error o se queda trabado, se recarga solo en el mismo segundo.
   3) Lo que estás escuchando se guarda completo en el celular mientras suena: desde ahí ya no depende de la señal. */
(function(){
  const F=window.fetch.bind(window),espera=ms=>new Promise(r=>setTimeout(r,ms));
  const GRANDE=/\.(mp3|m4a|bin|epub|pdf)(\?|$)/i;
  function tieneRange(input,init){try{const h=new Headers((init&&init.headers)||(input&&input.headers)||{});return h.has("range")}catch(e){return false}}
  async function firme(input,init){
    const url=typeof input==="string"?input:input.url;
    let res=await F(input,init);
    if(res.status!==200||!res.body)return res;
    const tipo=res.headers.get("content-type")||"application/octet-stream",total=+res.headers.get("content-length")||0;
    const trozos=[];let got=0,fallos=0;
    for(;;){
      try{const rd=res.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;trozos.push(value);got+=value.length}
        if(!total||got>=total)break;throw new Error("incompleto")}
      catch(e){
        for(;;){if(++fallos>40)throw e;await espera(Math.min(800*fallos,8000));
          try{const r2=await F(url,{headers:{Range:"bytes="+got+"-"},cache:"no-store"});
            if(r2.status===206&&r2.body){res=r2;break}
            if(r2.status===200&&r2.body){trozos.length=0;got=0;res=r2;break}
            if(r2.status===416&&total&&got>=total){res=null;break}}catch(x){}}
        if(!res)break}
    }
    return new Response(new Blob(trozos,{type:tipo}),{status:200,statusText:"OK",headers:{"Content-Type":tipo,"Content-Length":String(got)}})}
  window.fetch=function(input,init){
    try{const url=typeof input==="string"?input:input&&input.url;const m=((init&&init.method)||(input&&input.method)||"GET").toUpperCase();
      if(m==="GET"&&url&&GRANDE.test(url)&&!tieneRange(input,init)&&new URL(url,location.href).protocol.startsWith("http"))return firme(input,init)}catch(e){}
    return F(input,init)};
  window.fetchFirme=firme;

  /* ---------- Guardián de los reproductores ---------- */
  const vistos=new Set();
  const red=el=>{const s=el.currentSrc||el.src||"";return /^https?:/.test(s)};
  function vigilar(el){if(vistos.has(el))return;vistos.add(el);el._t=0;el._ts=Date.now();el._n=0;
    el.addEventListener("playing",()=>{el._quiere=true;el._ts=Date.now()});
    el.addEventListener("pause",()=>{if(!el._rec)el._quiere=false});
    el.addEventListener("ended",()=>{el._quiere=false});
    el.addEventListener("timeupdate",()=>{if(el.currentTime>0&&Math.abs(el.currentTime-el._t)>0.2){el._t=el.currentTime;el._ts=Date.now();if(!el._rec)el._n=0}});
    el.addEventListener("error",()=>{if(el._quiere&&red(el))recuperar(el)})}
  function recuperar(el){if(el._rec||!el._quiere)return;el._rec=true;el._n++;
    const t=el._t||el.currentTime||0,src=el.currentSrc||el.src,rate=el.playbackRate||1,vol=el.volume;
    const ms=Math.min(1500*el._n,15000);
    setTimeout(()=>{if(!el._quiere||(el.currentSrc||el.src)!==src){el._rec=false;return}   // ya cambió de libro: no volver al anterior
      const listo=()=>{try{el.currentTime=t}catch(e){}el.playbackRate=rate;el.volume=vol;
        el.play().then(()=>{el._rec=false;el._ts=Date.now()}).catch(()=>{el._rec=false})};
      el.addEventListener("loadedmetadata",listo,{once:true});
      el.addEventListener("error",()=>{el._rec=false;if(el._quiere&&el._n<60)recuperar(el)},{once:true});
      try{el.src=src;el.load()}catch(e){el._rec=false}},ms)}
  // trabado: dice que suena pero el segundo no avanza en 25 s
  setInterval(()=>{const ahora=Date.now();vistos.forEach(el=>{
    if(el._quiere&&!el.paused&&!el.ended&&!el._rec&&red(el)&&ahora-el._ts>25000&&el.readyState<3)recuperar(el)})},4000);
  const play0=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){try{vigilar(this);this._quiere=true;this._ts=Date.now();guardarMientras(this)}catch(e){}return play0.apply(this,arguments)};

  /* ---------- Lo que suena se guarda completo en el celular ---------- */
  const yaPedido=new Set();
  function guardarMientras(el){setTimeout(()=>{try{
    if(!red(el)||!window.DESC||navigator.onLine===false)return;
    const R=DESC.REG();
    if(typeof H!=="undefined"&&typeof AU!=="undefined"&&el===AU&&H.s&&!R["res:"+H.s.id]&&!yaPedido.has("res:"+H.s.id)){yaPedido.add("res:"+H.s.id);DESC.bajarRes(H.s.id,true).catch(()=>yaPedido.delete("res:"+H.s.id))}
  }catch(e){}},1500)}
})();
