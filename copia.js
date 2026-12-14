/* "Agregar mi copia" (13/12): en los resúmenes de libros con derechos de autor, Mario sube SU propio EPUB o PDF
   (comprado, regalado o suyo) y desde ahí el resumen abre el libro completo dentro de la app.
   El archivo queda solo en el celular (biblioteca "Mis libros"); aquí se guarda qué copia va con qué resumen. */
"use strict";
(function(){
  const CP=()=>LS.get("copias",{});
  // 1) si el resumen tiene copia, "libroDe" la devuelve: así funcionan solos todos los botones de "Leer el libro completo"
  const libroDe0=libroDe;
  libroDe=function(d){const l=libroDe0(d);if(l)return l;const c=d&&CP()[d.id];return c?{id:c.id,title:c.title,author:c.author,copia:c.type}:undefined};
  const ob0=openBook;
  openBook=function(b){if(b&&b.copia)b={...b,type:b.copia};return ob0.call(this,b)};
  // 2) sin copia: el botón para agregarla va primero
  const bl0=botonesLibro;
  botonesLibro=function(d){const h=bl0(d);if(libroDe0(d)||CP()[d.id])return h;
    return `<div class="btns" style="margin-top:14px"><button class="btn" data-copia="${esc(d.id)}">📥 Agregar mi copia (EPUB o PDF)</button></div>
      <p style="margin:6px 0 0;font-size:13px;opacity:.7">Si tienes el libro, súbelo una vez y aquí lo lees completo.</p>`+h};
  document.addEventListener("click",e=>{const b=e.target.closest("[data-copia]");if(!b)return;e.preventDefault();e.stopPropagation();
    const rid=b.dataset.copia,inp=document.createElement("input");inp.type="file";inp.accept=".epub,.pdf,application/epub+zip,application/pdf";
    inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;toast("Agregando tu copia…",8000);
      await addFiles([f]);const id="u-"+hash(f.name+f.size)+"-"+f.size,rec=await store.get(id);
      if(!rec){toast("No se pudo agregar ese archivo.",4000);return}
      const c=CP();c[rid]={id,title:rec.title,author:rec.author||"",type:rec.type};LS.set("copias",c);
      toast("✅ Listo: tu copia quedó unida a este resumen.",3500);
      const h=document.getElementById("libHoja");if(h)h.remove();
      try{if(H.s&&H.s.id===rid&&!$("#sum").hidden)pintarSlide()}catch(x){}};
    inp.click()},true);
})();
