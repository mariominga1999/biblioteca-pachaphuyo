/* Optimización Android + Mac (25/11):
   - Botón "atrás" de Android cierra el lector de la Biblia y sus hojas (antes salía de la app).
   - Teclado en la Mac: Esc cierra, ←/→ cambia de capítulo, espacio lee en voz alta, / busca. */
"use strict";
(()=>{
  const vis=id=>{const e=document.getElementById(id);return !!(e&&!e.hidden)};
  const nuestros=()=>vis("bbHoja")||vis("bbLector");
  const otros=()=>vis("sum")||vis("tarj")||vis("player")||vis("guia");
  let empujado=false,ignorar=false,t=0;
  function revisar(){clearTimeout(t);t=setTimeout(()=>{
    if(nuestros()&&!empujado){history.pushState({bbov:1},"");empujado=true}
    else if(!nuestros()&&empujado){empujado=false;if(!otros()&&history.state&&history.state.bbov){ignorar=true;history.back()}}},0)}
  new MutationObserver(revisar).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden"]});
  addEventListener("popstate",()=>{
    if(ignorar){ignorar=false;return}
    if(window.__spCerro&&Date.now()-window.__spCerro<600)return;
    if(!empujado)return;empujado=false;
    if(vis("bbHoja"))document.getElementById("bbHoja").hidden=true;
    else if(vis("bbLector")){const x=document.getElementById("lcX");x?x.click():document.getElementById("bbLector").hidden=true}
    revisar()});

  addEventListener("keydown",e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.target.closest&&e.target.closest("input,textarea,select,[contenteditable]"))return;
    const clic=id=>{const b=document.getElementById(id);if(b){e.preventDefault();b.click();return true}};
    if(vis("bbHoja")){if(e.key==="Escape"){e.preventDefault();document.getElementById("bbHoja").hidden=true}return}
    if(vis("bbLector")){
      if(e.key==="Escape")clic("lcX");else if(e.key==="ArrowRight")clic("lcSig");else if(e.key==="ArrowLeft")clic("lcAnt");
      else if(e.key===" ")clic("lcPlay");else if(e.key==="+"||e.key==="=")clic("lcMas");else if(e.key==="-")clic("lcMenos");return}
    if(e.key==="Escape"){if(vis("sum"))clic("sumClose");else if(vis("tarj"))clic("tarjClose");else if(vis("player"))clic("pClose");return}
    if(e.key==="/"&&!otros()){const s=document.querySelector('#library input[type="search"],#tabExplorar input');if(s&&s.offsetParent){e.preventDefault();s.focus()}}
  });
})();
