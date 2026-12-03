/* Pestañas (Inicio, Explorar, Biblioteca, Mis ideas), buscador, guías y anotador de ideas */
"use strict";
const CATS={"Dinero y negocios":["💰","#8a5a00"],"Empresa":["🏢","#b34700"],"Mentalidad":["🧠","#0e4d45"],"Disciplina":["🔁","#1d2f5c"],
 "Liderazgo":["🦁","#7a4a12"],"Política":["🏛️","#8a1c1c"],"Perú":["🇵🇪","#b71c1c"],"Psicología y poder":["♟️","#2b2b2b"],
 "Entender el mundo":["🌍","#00695c"],"Familia":["👨‍👩‍👦","#8e3b5b"],"Comunidad y fe":["🤝","#5d4037"],"Fe":["✝️","#3b2a14"],"Estrategia":["⚔️","#28324a"]};
const TAGS=[["idea","💡 Idea"],["aplicar","🔧 Aplicar"],["familia","👨‍👩‍👦 Familia"],["negocio","💼 Negocio"],["pregunta","❓ Pregunta"],["frase","⭐ Frase"]];
const A={tab:"Inicio",q:"",cat:null,guias:[],ftag:"todas",fq:""};
const notas=()=>LS.get("notas",[]);const guardaNotas=n=>LS.set("notas",n);

/* ---------- Pestañas ---------- */
function irTab(t){A.tab=t;LS.set("tab",t);
  for(const x of ["Inicio","Explorar","Biblio","Ideas"])$("#tab"+x).hidden=x!==t;
  document.querySelectorAll("#tabbar button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
  $("#tabTitulo").textContent={Inicio:"Hoy",Explorar:"Explorar",Biblio:"Mi biblioteca",Ideas:"Mis ideas"}[t];
  $("#addBtn").hidden=t!=="Biblio";if(t!=="Biblio")$("#editBtn").hidden=true;else renderLibrary();
  if(t==="Explorar")pintarExplorar();if(t==="Ideas")pintarIdeas();window.scrollTo(0,0)}

/* ---------- Explorar ---------- */
function todosItems(){
  const it=[];for(const r of H.res)it.push({tipo:r.priv?"Resumen privado":"Resumen 15 min",t:r.titulo,a:r.autor,cat:r.cat,c:r.c,go:()=>abrirRes(r.id)});
  for(const b of CLASSICS.filter(b=>!b.oculto))it.push({tipo:"Libro completo",t:b.title,a:b.author,cat:catLibro(b),c:b.c,go:()=>openBook({...b,type:"epub"})});
  for(const g of A.guias)it.push({tipo:"Guía práctica",t:g.titulo,a:g.desc,cat:g.cat,ic:g.emoji,go:()=>abrirGuia(g)});
  return it}
function catLibro(b){const r=H.res.find(r=>r.libro===b.id);return r?r.cat:(b.id.startsWith("bib")?"Fe":"")}
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
function filaEl(x){const el=document.createElement("button");el.className="fila";
  if(x.ic)el.innerHTML=`<span class="ic">${x.ic}</span>`;else el.appendChild(coverEl({title:x.t,author:x.a,c:x.c,type:x.tipo.startsWith("Libro")?"epub":"res"}));
  el.insertAdjacentHTML("beforeend",`<div class="m"><span class="tipo">${esc(x.tipo)}</span><b>${esc(x.t)}</b><span>${esc(x.a||"")}</span></div>`);el.onclick=x.go;return el}
function pintarExplorar(){
  const box=$("#tabExplorar");
  if(!box.dataset.ok){box.dataset.ok=1;box.innerHTML=`<div class="buscar"><input id="q" type="search" placeholder="Busca un libro, autor o tema…" autocomplete="off"></div><div id="exRes"></div>`;
    $("#q").oninput=e=>{A.q=e.target.value;A.cat=null;pintarExplorar()}}
  const r=$("#exRes");r.innerHTML="";const q=norm(A.q.trim());const it=todosItems();
  if(q||A.cat){
    const lis=it.filter(x=>A.cat?x.cat===A.cat:norm(x.t+" "+x.a+" "+x.cat+" "+x.tipo).includes(q));
    r.insertAdjacentHTML("beforeend",`<div class="sec" style="margin:4px 0 12px"><h2>${A.cat?esc(CATS[A.cat]?.[0]||"")+" "+esc(A.cat):"Resultados"}</h2><span>${lis.length}</span></div>`);
    if(A.cat){const v=document.createElement("button");v.className="btn ghost";v.textContent="← Todas las categorías";v.style.marginBottom="12px";v.onclick=()=>{A.cat=null;pintarExplorar()};r.appendChild(v)}
    const l=document.createElement("div");l.className="lista";lis.forEach(x=>l.appendChild(filaEl(x)));r.appendChild(l);
    if(!lis.length)r.insertAdjacentHTML("beforeend",`<p class="vacio">No lo tengo todavía.</p>`);
    if(q)externos(r,A.q.trim());return}
  if(A.guias.length){r.insertAdjacentHTML("beforeend",`<div class="sec" style="margin:4px 0 12px"><h2>🧭 Guías prácticas para el Perú</h2><span>${A.guias.length}</span></div>`);
    const l=document.createElement("div");l.className="lista";A.guias.forEach(g=>l.appendChild(filaEl({tipo:"Guía práctica",t:g.titulo,a:g.desc,ic:g.emoji,go:()=>abrirGuia(g)})));r.appendChild(l)}
  r.insertAdjacentHTML("beforeend",`<div class="sec" style="margin:24px 0 12px"><h2>Temas</h2><span>Toca uno</span></div>`);
  const cnt={};for(const x of it)if(x.cat)cnt[x.cat]=(cnt[x.cat]||0)+1;
  const tl=document.createElement("div");tl.className="tiles";
  for(const [c,[e,col]] of Object.entries(CATS)){if(!cnt[c])continue;const b=document.createElement("button");b.className="tile";b.style.background=`linear-gradient(150deg,${col},color-mix(in srgb,${col} 60%,#000))`;
    b.innerHTML=`<span>${e}</span><div><b>${esc(c)}</b><br><small>${cnt[c]} ${cnt[c]===1?"título":"títulos"}</small></div>`;b.onclick=()=>{A.cat=c;A.q="";$("#q").value="";pintarExplorar()};tl.appendChild(b)}
  r.appendChild(tl);
  r.insertAdjacentHTML("beforeend",`<div class="sec" style="margin:24px 0 12px"><h2>📥 Conseguir más libros</h2><span>Gratis o comprando</span></div>`);externos(r,"");
  r.insertAdjacentHTML("beforeend",`<p class="note" style="margin-top:14px">¿Encontraste un EPUB o PDF? Bájalo y ábrelo en <b>Biblioteca → Agregar libro</b>. Para pedir un resumen nuevo con las 3 voces, anota el título en <b>Mis ideas</b> con la etiqueta ❓ y pásaselo a Claude.</p>`)}
function externos(r,q){const e=encodeURIComponent(q);
  const L=[["📜","Wikisource","Clásicos gratis",q?`https://es.wikisource.org/w/index.php?search=${e}`:"https://es.wikisource.org/"],
    ["📚","Proyecto Gutenberg","+70 000 libros libres",q?`https://www.gutenberg.org/ebooks/search/?query=${e}`:"https://www.gutenberg.org/browse/languages/es"],
    ["🏛️","Internet Archive","Libros escaneados",q?`https://archive.org/search?query=${e}&and[]=mediatype%3A%22texts%22`:"https://archive.org/details/texts"],
    ["🇪🇸","Biblioteca Digital Hispánica","Biblioteca Nacional de España",q?`https://bdh.bne.es/bnesearch/Search.do?text=${e}`:"https://bdh.bne.es/"],
    ["🇵🇪","Biblioteca Nacional del Perú","Biblioteca digital",q?`https://bibliotecadigital.bnp.gob.pe/?s=${e}`:"https://bibliotecadigital.bnp.gob.pe/"],
    ["🔎","Google Libros","Vista previa y compra",`https://www.google.com/search?tbm=bks&q=${e||"libros+liderazgo"}`],
    ["🛒","Buscalibre Perú","Comprar físico o ebook",q?`https://www.buscalibre.pe/libros/search?q=${e}`:"https://www.buscalibre.pe/"]];
  const g=document.createElement("div");g.className="ext";
  for(const [i,n,d,u] of L)g.insertAdjacentHTML("beforeend",`<a href="${u}" target="_blank" rel="noopener">${i}<span>${n}<small>${d}</small></span></a>`);
  if(q)r.insertAdjacentHTML("beforeend",`<div class="sec" style="margin:24px 0 12px"><h2>Buscar «${esc(q)}» en internet</h2></div>`);r.appendChild(g)}

/* ---------- Guías ---------- */
async function cargarGuias(){try{A.guias=await (await fetch("guias/index.json",{cache:"no-cache"})).json()}catch(e){A.guias=[]}if(A.tab==="Explorar")pintarExplorar()}
function md(t){const e=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\[VERIFICAR\]/g,'<span style="color:#d97706;font-weight:800">[por confirmar]</span>');
  let h="",lis=null,tab=null;const fin=()=>{if(lis){h+=`</${lis}>`;lis=null}if(tab){h+="</table></div>";tab=null}};
  for(const l of t.split("\n")){
    if(/^\s*\|/.test(l)){if(lis){h+=`</${lis}>`;lis=null}if(/^\s*\|[\s:|-]+\|\s*$/.test(l))continue;const c=l.trim().replace(/^\||\|$/g,"").split("|");
      if(!tab){tab=1;h+='<div style="overflow-x:auto"><table style="border-collapse:collapse;font:14px/1.4 var(--ui);min-width:100%">'+"<tr>"+c.map(x=>`<th style="text-align:left;border-bottom:2px solid var(--line);padding:6px">${e(x.trim())}</th>`).join("")+"</tr>"}
      else h+="<tr>"+c.map(x=>`<td style="border-bottom:1px solid var(--line);padding:6px;vertical-align:top">${e(x.trim())}</td>`).join("")+"</tr>";continue}
    if(tab){h+="</table></div>";tab=null}
    if(/^\s*---+\s*$/.test(l)){fin();h+="<hr style='border:0;border-top:1px solid var(--line);margin:20px 0'>";continue}
    const bq=l.match(/^>\s?(.*)/);if(bq){fin();h+=`<div class="aviso" style="margin:12px 0">${e(bq[1])}</div>`;continue}
    const m=l.match(/^(#{1,3})\s+(.*)/),li=l.match(/^\s*(?:[-*]|\d+\.)\s+(.*)/),ck=l.match(/^\s*[-*]\s+\[( |x)\]\s+(.*)/);
    if(!li&&lis){h+=`</${lis}>`;lis=null}
    if(m)h+=`<h${m[1].length}>${e(m[2])}</h${m[1].length}>`;else if(ck){if(!lis){h+="<ul style='list-style:none;padding-left:4px'>";lis="ul"}h+=`<li>☐ ${e(ck[2])}</li>`}
    else if(li){const t2=/^\s*\d+\./.test(l)?"ol":"ul";if(!lis){h+=`<${t2}>`;lis=t2}h+=`<li>${e(li[1])}</li>`}else if(l.trim())h+=`<p>${e(l)}</p>`}
  fin();return h}
async function abrirGuia(g){let t;try{t=await (await fetch("guias/"+g.id+".md")).text()}catch(e){toast("Revisa tu internet");return}
  A.guia=g;$("#guiaT").textContent=g.titulo;$("#guiaBody").innerHTML=`<div class="aviso">Guía práctica escrita para ti con datos de fuentes oficiales (al final van las fuentes). Antes de un trámite importante, confirma el dato en la entidad: las normas cambian.</div>`+md(t);
  $("#guia").hidden=false;document.body.style.overflow="hidden";history.pushState({guia:1},"")}
function cerrarGuia(){$("#guia").hidden=true;document.body.style.overflow=""}

/* ---------- Mis ideas ---------- */
function pintarIdeas(){
  const box=$("#tabIdeas");const N=notas();
  if(!box.dataset.ok){box.dataset.ok=1;box.innerHTML=`<div class="ideas-top"><div class="buscar" style="flex:1;padding:0;position:static"><input id="fq" type="search" placeholder="Buscar en mis ideas…"></div><button class="btn" id="nuevaIdea">＋ Anotar</button></div><div class="filtros" id="ftags" style="margin:0 -16px 12px"></div><div id="ideasRes" class="lista"></div><div class="herr" style="margin-top:18px" id="ideasHerr"></div>`;
    $("#fq").oninput=e=>{A.fq=e.target.value;pintarIdeas()};$("#nuevaIdea").onclick=()=>anotar({tipo:"libre",titulo:"Idea suelta"});
    $("#ideasHerr").innerHTML=`<button id="expTodo">📤 Compartir todas mis ideas</button><button id="expPlan">🔧 Compartir mi plan de acción</button><button id="expCopia">💾 Copia de seguridad</button><button id="impCopia">📂 Restaurar copia</button>`;
    $("#expTodo").onclick=()=>compartir(textoNotas(notas()));$("#expPlan").onclick=()=>compartir(textoNotas(notas().filter(n=>n.tag==="aplicar"&&!n.hecho),"MI PLAN DE ACCIÓN"));
    $("#expCopia").onclick=()=>{const b=new Blob([JSON.stringify({notas:notas(),favs:LS.get("favs",[]),cards:LS.get("cards",{}),dias:LS.get("dias",[]),resOk:LS.get("resOk",{})})],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="mis-ideas-"+hoyStr()+".json";a.click()};
    $("#impCopia").onclick=()=>{const i=document.createElement("input");i.type="file";i.accept=".json,application/json";i.onchange=async()=>{try{const d=JSON.parse(await i.files[0].text());const ids=new Set(notas().map(n=>n.id));guardaNotas(notas().concat((d.notas||[]).filter(n=>!ids.has(n.id))));for(const k of ["favs","cards","dias","resOk"])if(d[k]&&!LS.get(k,null))LS.set(k,d[k]);toast("Copia restaurada");pintarIdeas()}catch(e){toast("Ese archivo no sirve")}};i.click()}}
  const cnt={todas:N.length};for(const n of N)cnt[n.tag]=(cnt[n.tag]||0)+1;
  $("#ftags").innerHTML=[["todas","Todas"],...TAGS].filter(([k])=>k==="todas"||cnt[k]).map(([k,l])=>`<button data-k="${k}" class="${A.ftag===k?"on":""}">${l} ${cnt[k]||0}</button>`).join("");
  $("#ftags").querySelectorAll("button").forEach(b=>b.onclick=()=>{A.ftag=b.dataset.k;pintarIdeas()});
  const q=norm(A.fq);const L=N.filter(n=>(A.ftag==="todas"||n.tag===A.ftag)&&(!q||norm(n.t+" "+(n.q||"")+" "+n.ref.titulo).includes(q))).sort((a,b)=>b.ts-a.ts);
  const r=$("#ideasRes");r.innerHTML="";
  $("#ftags").hidden=!N.length;["#expTodo","#expPlan"].forEach(x=>{const b=$(x);if(b)b.hidden=!N.length});
  if(!N.length){r.innerHTML=`<div class="vacio vacio2"><div class="vc-ic">✍️</div><b>Aquí van tus ideas</b><p>Mientras lees o escuchas, toca <b>✍️</b> arriba y anota lo que se te ocurra: una idea para el taller, algo para la familia, una frase que te marcó.</p><p>Las que marques como <b>🔧 Aplicar</b> forman tu plan de acción.</p><button class="btn" id="vcAnota">＋ Anotar mi primera idea</button></div>`;$("#vcAnota").onclick=()=>anotar({tipo:"libre",titulo:"Idea suelta"});return}
  for(const n of L){const d=document.createElement("div");d.className="nota"+(n.hecho?" hecho":"");const tg=TAGS.find(x=>x[0]===n.tag);
    d.innerHTML=`${n.q?`<div class="q">«${esc(n.q)}»</div>`:""}<div class="t">${esc(n.t)}</div><div class="pie">${n.tag==="aplicar"?`<input type="checkbox" class="chk" ${n.hecho?"checked":""} aria-label="Hecho">`:""}<span class="tg">${tg?tg[1]:"💡"}</span><span>${esc(n.ref.titulo)}${n.ref.donde?" · "+esc(n.ref.donde):""} · ${new Date(n.ts).toLocaleDateString("es-PE",{day:"numeric",month:"short"})}</span><span style="flex:1"></span>${n.ref.tipo!=="libre"?'<button data-a="ir">Ir ›</button>':""}<button data-a="ed">Editar</button><button data-a="del">🗑</button></div>`;
    const ck=d.querySelector(".chk");if(ck)ck.onchange=()=>{editaNota(n.id,{hecho:ck.checked});if(ck.checked)toast("🔧 ¡Aplicado! Así se avanza.")};
    d.querySelectorAll(".pie button").forEach(b=>b.onclick=()=>{const a=b.dataset.a;
      if(a==="del"){if(confirm("¿Borrar esta idea?")){LS.set("notasBorr",[...LS.get("notasBorr",[]),n.id]);guardaNotas(notas().filter(x=>x.id!==n.id));pintarIdeas()}}
      else if(a==="ed")anotar(n.ref,n);
      else if(a==="ir"){if(n.ref.tipo==="res"){LS.set("rp:"+n.ref.id,n.ref.i||0);abrirRes(n.ref.id)}else if(n.ref.tipo==="libro"){const b=CLASSICS.find(c=>c.id===n.ref.id);b?openBook({...b,type:"epub"}):store.get(n.ref.id).then(x=>x&&openBook(x))}else if(n.ref.tipo==="guia"){const g=A.guias.find(g=>g.id===n.ref.id);g&&abrirGuia(g)}}});
    r.appendChild(d)}
  if(!L.length)r.innerHTML=`<p class="vacio">Nada con ese filtro.</p>`}
function editaNota(id,cambios){guardaNotas(notas().map(n=>n.id===id?{...n,...cambios,ed:Date.now()}:n))}
function textoNotas(N,tit="MIS IDEAS"){const g={};for(const n of N)(g[n.ref.titulo]=g[n.ref.titulo]||[]).push(n);
  let s=tit+" — Biblioteca Pachaphuyo\n";for(const [t,ns] of Object.entries(g)){s+="\n📖 "+t+"\n";for(const n of ns){const tg=TAGS.find(x=>x[0]===n.tag);s+=`${n.tag==="aplicar"?(n.hecho?"☑":"☐"):"•"} ${tg?tg[1].split(" ")[0]+" ":""}${n.t}${n.q?` («${n.q}»)`:""}\n`}}return s}
function compartir(t){if(navigator.share)navigator.share({text:t}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(t);toast("Copiado. Pégalo en WhatsApp o donde quieras.")}}

/* ---------- Hoja para anotar ---------- */
function anotar(ref,editar){
  const sel=editar?editar.q:(String(window.getSelection&&window.getSelection()||"").trim().slice(0,600));
  let tag=editar?editar.tag:(sel?"frase":"idea");
  const w=document.createElement("div");w.id="anota";
  w.innerHTML=`<div class="hoja"><h3>${editar?"Editar idea":"✍️ Anotar idea"}</h3><div class="de">📖 ${esc(ref.titulo)}${ref.donde?" · "+esc(ref.donde):""}</div>${sel?`<div class="nota"><div class="q">«${esc(sel)}»</div></div>`:""}
    <textarea id="anTxt" placeholder="${sel?"¿Qué te dice esta frase? ¿Cómo la usarías?":"¿Qué se te ocurrió? Una idea para el taller, la familia, tu comunidad…"}">${editar?esc(editar.t):""}</textarea>
    <div class="tags">${TAGS.map(([k,l])=>`<button data-k="${k}" class="${k===tag?"on":""}">${l}</button>`).join("")}</div>
    <div class="acc"><button class="btn ghost" id="anNo">Cancelar</button><button class="btn" id="anSi">Guardar</button></div></div>`;
  document.body.appendChild(w);const ta=w.querySelector("#anTxt");setTimeout(()=>ta.focus(),50);
  w.querySelectorAll(".tags button").forEach(b=>b.onclick=()=>{tag=b.dataset.k;w.querySelectorAll(".tags button").forEach(x=>x.classList.toggle("on",x===b))});
  const fuera=()=>w.remove();w.onclick=e=>{if(e.target===w)fuera()};w.querySelector("#anNo").onclick=fuera;
  w.querySelector("#anSi").onclick=()=>{const t=ta.value.trim();if(!t&&!sel){toast("Escribe tu idea");return}
    if(editar)editaNota(editar.id,{t:t||"(frase guardada)",tag});
    else{const N=notas();N.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:t||"(frase guardada)",q:sel||"",tag,ref,ts:Date.now(),hecho:false});guardaNotas(N)}
    fuera();toast(tag==="aplicar"?"🔧 Agregado a tu plan de acción":"✍️ Idea guardada en Mis ideas");if(A.tab==="Ideas")pintarIdeas()}}

/* ---------- Arranque ---------- */
(function(){
  document.querySelectorAll("#tabbar button").forEach(b=>b.onclick=()=>irTab(b.dataset.t));
  // botón ✍️ en el visor de resúmenes
  $("#sum header").insertAdjacentHTML("beforeend",'<button class="ib2" id="sumNota" aria-label="Anotar idea">✍️</button>');
  $("#sumNota").onclick=()=>{const d=H.s,sl=H.sl[H.i];anotar({tipo:"res",id:d.id,titulo:d.titulo,i:H.i,donde:sl.tipo==="idea"?"Idea "+(sl.i+1)+": "+d.ideas[sl.i].t:""})};
  // botones ✍️ y 📖 significado en el lector
  $("#rTitle").insertAdjacentHTML("afterend",'<button class="ib" id="rNota" aria-label="Anotar idea" style="font-size:19px">✍️</button><button class="ib" id="rDef" aria-label="Significado de la palabra marcada" style="font-size:17px">📖</button>');
  const libroAct=()=>{const t=$("#rTitle").textContent||"Libro";const b=CLASSICS.find(c=>c.title===t);const c=typeof chapLabel==="function"?chapLabel():"";return {tipo:"libro",id:b?b.id:(R.book&&R.book.id)||t,titulo:t,donde:c&&c!==t?c:""}};
  $("#rNota").onclick=e=>{e.stopPropagation();anotar(libroAct())};
  $("#rDef").onclick=e=>{e.stopPropagation();const w=String(window.getSelection()||"").trim().split(/\s+/)[0];
    if(!w){toast("Mantén presionada una palabra para marcarla y toca 📖",3600);return}window.open("https://dle.rae.es/"+encodeURIComponent(w.replace(/[^\p{L}-]/gu,"")),"_blank")};
  // guía
  document.body.insertAdjacentHTML("beforeend",'<div id="guia" hidden><header><button class="ib2" id="guiaX" aria-label="Cerrar">✕</button><span class="t" id="guiaT"></span><button class="ib2" id="guiaNota" aria-label="Anotar">✍️</button></header><div id="guiaBody"></div></div>');
  $("#guiaX").onclick=()=>history.back();$("#guiaNota").onclick=()=>anotar({tipo:"guia",id:A.guia.id,titulo:A.guia.titulo});
  window.addEventListener("popstate",()=>{if(!$("#guia").hidden)cerrarGuia();const an=$("#anota");if(an)an.remove()});
  // "Guardar" en la idea del día ahora va a Mis ideas
  $("#ideaFav").onclick=()=>{const N=notas();if(!N.some(n=>n.t===H.idea.f)){N.push({id:Date.now().toString(36),t:H.idea.f,q:"",tag:"frase",ref:{tipo:"res",id:H.idea.r.id,titulo:H.idea.r.titulo},ts:Date.now()});guardaNotas(N)}toast("⭐ Guardada en Mis ideas")};
  cargarGuias();const t0=LS.get("tab","Inicio");irTab(["Inicio","Explorar","Biblio","Ideas"].includes(t0)?t0:"Inicio");
})();
