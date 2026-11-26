/* Ajustes de lectura 2026: un solo panel (Aa) para libros, resúmenes y Biblia.
   Tema (Auto/Día/Papel/Sepia/Gris/Noche/Negro), tamaño, tipo de letra, interlineado, márgenes, alineación, brillo, luz cálida y pantalla encendida. */
"use strict";
(function(){
  const $q=s=>document.querySelector(s);
  const TEMAS=[["auto","Auto","#fff","#111"],["dia","Día","#ffffff","#1a1a1a"],["papel","Papel","#fbfaf6","#1c1c1a"],["sepia","Sepia","#f4ecd8","#3e2f1c"],["gris","Gris","#2b2e33","#dcdfe3"],["noche","Noche","#121214","#cfcfcf"],["negro","Negro","#000000","#a9a9a4"]];
  const FUENTES={serif:["Literata","var(--read-serif)"],lora:["Lora","Lora,serif"],merri:["Merriweather","Merriweather,serif"],crimson:["Crimson","'Crimson Pro',serif"],sans:["Manrope","var(--read-sans)"],atk:["Fácil lectura","'Atkinson Hyperlegible',sans-serif"]};
  const LH={"1.45":"Junto","1.7":"Normal","1.95":"Amplio"};
  const MAR={c:["Chico",12,14],m:["Medio",22,28],g:["Grande",36,48]};
  const s0=(typeof S!=="undefined")?S:{};
  const L=Object.assign({tema:s0.theme==="claro"?"dia":(s0.theme||"auto"),fs:LS.get("resLetra",{}).fs||s0.fs||19,font:s0.font||"serif",lh:"1.7",mar:"m",al:s0.al||"justify",brillo:100,calido:0,wake:s0.wake||"1"},LS.get("lectura",{}));

  const temaReal=()=>{if(L.tema!=="auto")return L.tema;const h=new Date().getHours();return(h>=19||h<6)?"noche":"dia"};
  const abierto=()=>{const r=$q("#reader"),s=$q("#sum"),b=$q("#bbLector");return(r&&!r.hidden)||(s&&!s.hidden)||(b&&!b.hidden&&b.isConnected)};

  // Capas de brillo y luz cálida (solo mientras se lee)
  const velo=document.createElement("div");velo.id="lzVelo";const calido=document.createElement("div");calido.id="lzCalido";
  document.body.append(velo,calido);
  function capas(){const on=abierto();velo.style.opacity=on?((100-L.brillo)/100*.85).toFixed(3):0;calido.style.opacity=on?(L.calido/100*.32).toFixed(3):0}

  function aplicar(){const t=temaReal(),f=(FUENTES[L.font]||FUENTES.serif)[1],m=MAR[L.mar]||MAR.m;
    LS.set("lectura",L);
    for(const el of [$q("#sum"),$q("#bbLector")])if(el){el.dataset.lt=t;el.style.setProperty("--lzmar",m[1]+"px")}
    const sb=$q("#sumBody");if(sb){sb.style.setProperty("--rs",L.fs+"px");sb.style.setProperty("--rf",f);sb.style.setProperty("--rlh",L.lh);sb.style.setProperty("--ral",L.al==="left"?"left":"justify")}
    try{LS.set("resLetra",{fs:L.fs,font:L.font})}catch(e){}
    const lt=$q("#lcTxt");if(lt){lt.style.fontSize=L.fs+"px";lt.style.fontFamily=f;lt.style.lineHeight=L.lh;lt.style.textAlign=L.al==="left"?"left":"justify"}
    LS.set("bbFs",L.fs);
    if(typeof S!=="undefined"&&typeof applySettings==="function"){
      const cambio=S.fs!==L.fs||S.font!==L.font||S.mar!==String(m[2])||S.al!==L.al;
      S.theme=t==="dia"?"claro":t;S.fs=L.fs;S.font=L.font;S.lh=String(Math.min(1.85,+L.lh));S.mar=String(m[2]);S.al=L.al;S.wake=L.wake;
      try{applySettings();const r=$q("#reader");if(cambio&&r&&!r.hidden&&typeof relayout==="function")relayout()}catch(e){}}
    const mc=$q('meta[name="theme-color"]');if(mc&&abierto())mc.content=getComputedStyle($q("#sum:not([hidden]),#bbLector,#reader:not([hidden])")||document.body).backgroundColor;
    capas();pintarHoja()}

  // ---------- Panel ----------
  const H=document.createElement("div");H.id="lzHoja";H.hidden=true;
  H.innerHTML=`<div class="lz-fondo"></div><section class="lz-panel" role="dialog" aria-label="Ajustes de lectura"><i class="lz-asa"></i>
   <header><b>Ajustes de lectura</b><button class="lz-x" aria-label="Cerrar">✕</button></header>
   <div class="lz-prev"><small>Vista previa</small><p>"Todo lo que el hombre logra y todo lo que no logra es el resultado directo de sus propios pensamientos."</p></div>
   <div class="lz-lb">Tema</div><div class="lz-temas">${TEMAS.map(([k,n,bg,fg])=>`<button data-tema="${k}" style="--tb:${bg};--tf:${fg}"><span>${k==="auto"?"◐":"Aa"}</span><em>${n}</em></button>`).join("")}</div>
   <div class="lz-nota" id="lzAutoNota">Auto: Día de 6 a. m. a 7 p. m. y Noche después</div>
   <div class="lz-lb">Tamaño de letra <output id="lzFsN"></output></div>
   <div class="lz-fs"><button data-fs="-1" aria-label="Más chica">A</button><input type="range" id="lzFs" min="14" max="32" step="1"><button data-fs="1" aria-label="Más grande">A</button></div>
   <div class="lz-lb">Tipo de letra</div><div class="lz-chips" id="lzFont">${Object.entries(FUENTES).map(([k,[n,f]])=>`<button data-v="${k}" style="font-family:${f}">${n}</button>`).join("")}</div>
   <div class="lz-dos"><div><div class="lz-lb">Interlineado</div><div class="lz-seg" id="lzLh">${Object.entries(LH).map(([v,n])=>`<button data-v="${v}">${n}</button>`).join("")}</div></div>
     <div><div class="lz-lb">Márgenes</div><div class="lz-seg" id="lzMar">${Object.entries(MAR).map(([v,[n]])=>`<button data-v="${v}">${n}</button>`).join("")}</div></div></div>
   <div class="lz-lb">Alineación</div><div class="lz-seg" id="lzAl"><button data-v="justify">Justificado</button><button data-v="left">A la izquierda</button></div>
   <div class="lz-lb">☀️ Brillo <output id="lzBrN"></output></div><input type="range" id="lzBr" min="25" max="100" step="1" class="lz-r">
   <div class="lz-lb">🌅 Luz cálida (descansa la vista de noche) <output id="lzCaN"></output></div><input type="range" id="lzCa" min="0" max="100" step="1" class="lz-r lz-ca">
   <label class="lz-sw"><span>Pantalla siempre encendida al leer</span><input type="checkbox" id="lzWake"><i></i></label>
   <button class="lz-listo">Listo</button></section>`;
  document.body.appendChild(H);
  function pintarHoja(){if(H.hidden)return;const t=temaReal();
    H.querySelectorAll("[data-tema]").forEach(b=>b.classList.toggle("on",b.dataset.tema===L.tema));
    $q("#lzAutoNota").hidden=L.tema!=="auto";
    $q("#lzFs").value=L.fs;$q("#lzFsN").textContent=L.fs;
    for(const [id,k] of [["#lzFont","font"],["#lzLh","lh"],["#lzMar","mar"],["#lzAl","al"]])H.querySelectorAll(id+" button").forEach(b=>b.classList.toggle("on",b.dataset.v===String(L[k])));
    $q("#lzBr").value=L.brillo;$q("#lzBrN").textContent=L.brillo+"%";$q("#lzCa").value=L.calido;$q("#lzCaN").textContent=L.calido?L.calido+"%":"Apagada";
    $q("#lzWake").checked=L.wake==="1";
    const p=H.querySelector(".lz-prev");p.dataset.lt=t;const pp=p.querySelector("p");pp.style.fontFamily=(FUENTES[L.font]||FUENTES.serif)[1];pp.style.fontSize=Math.min(L.fs,24)+"px";pp.style.lineHeight=L.lh;pp.style.textAlign=L.al==="left"?"left":"justify"}
  function abrir(){H.hidden=false;requestAnimationFrame(()=>H.classList.add("ab"));pintarHoja();try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}}
  function cerrar(){H.classList.remove("ab");setTimeout(()=>H.hidden=true,280)}
  window.abrirAjustesLectura=abrir;
  H.querySelector(".lz-fondo").onclick=cerrar;H.querySelector(".lz-x").onclick=cerrar;H.querySelector(".lz-listo").onclick=cerrar;
  H.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.tema){L.tema=b.dataset.tema;aplicar();return}
    if(b.dataset.fs){const pdf=typeof R!=="undefined"&&R.type==="pdf"&&!$q("#reader").hidden;if(pdf){$q(+b.dataset.fs<0?"#fsMinus":"#fsPlus").click();return}L.fs=Math.max(14,Math.min(32,L.fs+(+b.dataset.fs)));aplicar();return}
    const g=b.parentElement&&b.parentElement.id;const k={lzFont:"font",lzLh:"lh",lzMar:"mar",lzAl:"al"}[g];if(k){L[k]=b.dataset.v;aplicar()}});
  $q("#lzFs").oninput=e=>{L.fs=+e.target.value;aplicar()};
  $q("#lzBr").oninput=e=>{L.brillo=+e.target.value;LS.set("lectura",L);capas();pintarHoja()};
  $q("#lzCa").oninput=e=>{L.calido=+e.target.value;LS.set("lectura",L);capas();pintarHoja()};
  $q("#lzWake").onchange=e=>{L.wake=e.target.checked?"1":"0";aplicar();try{typeof wake==="function"&&wake(L.wake==="1")}catch(x){}};
  addEventListener("keydown",e=>{if(e.key==="Escape"&&!H.hidden){e.stopImmediatePropagation();cerrar()}},true);

  // ---------- Botones Aa / A− / A+ de cada lector abren o usan el mismo ajuste ----------
  document.addEventListener("click",e=>{const b=e.target.closest("#aaBtn,#resFuente,#lcAa,#resMenos,#resMas,#lcMenos,#lcMas");if(!b)return;
    e.stopImmediatePropagation();e.preventDefault();
    if(b.id==="aaBtn"||b.id==="resFuente"||b.id==="lcAa"){abrir();return}
    L.fs=Math.max(14,Math.min(32,L.fs+(/Menos/.test(b.id)?-1:1)));aplicar();try{toast("Letra "+L.fs,800)}catch(x){}},true);

  // La Biblia se vuelve a dibujar en cada capítulo: le ponemos su botón Aa y sus ajustes
  new MutationObserver(()=>{const h=$q("#bbLector header");if(h&&!$q("#lcAa")){const m=$q("#lcMas");(m||h.lastElementChild).insertAdjacentHTML("afterend",'<button class="ib2 lz-aa" id="lcAa" aria-label="Ajustes de lectura">Aa</button>');aplicar()}
    const sb=$q("#sumBody");if(sb&&!sb.dataset.lz){sb.dataset.lz=1;aplicar()}}).observe(document.body,{childList:true,subtree:true});
  const resF=$q("#resFuente");if(resF)resF.setAttribute("aria-label","Ajustes de lectura");

  setInterval(()=>{capas();if(L.tema==="auto")aplicar()},60000);
  setInterval(capas,700);
  aplicar();
})();
