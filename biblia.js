/* Pestaña Biblia (ADN tipo app bíblica): versículo del día, proverbio del día, planes de lectura,
   Biblia completa RV1909 con audio, resaltados y versículos guardados. Todo se guarda en este celular. */
"use strict";
const BB={idx:null,libros:{},cur:null,leyendo:false,sel:null,voz:null};

/* ---------- Versículo del día (rota cada día del año) ---------- */
const VOTD=[["JOS",1,9],["PRO",3,5,6],["PHP",4,13],["JER",29,11],["ISA",41,10],["PSA",23,1],["MAT",6,33],["ROM",8,28],["PRO",16,3],["COL",3,23],
["JHN",3,16],["PSA",37,5],["2TI",1,7],["PRO",22,29],["MAT",11,28],["ISA",40,31],["PSA",46,1],["PRO",10,4],["GAL",6,9],["JAS",1,5],
["ROM",12,2],["PSA",119,105],["PRO",21,5],["MAT",5,16],["ECC",9,10],["1CO",15,58],["HEB",11,1],["PSA",127,1],["PRO",13,11],["EPH",6,4],
["NEH",2,20],["PRO",27,17],["MAT",7,7],["LUK",16,10],["PSA",90,12],["PRO",11,25],["JAS",1,22],["ROM",15,13],["DAN",1,8],["PRO",14,23],
["RUT",1,16],["ECC",4,9,10],["PSA",1,1,3],["PRO",24,27],["MAT",5,9],["JHN",14,27],["2CO",9,7],["PRO",19,21],["PHP",4,6,7],["HEB",12,1],
["PRO",15,1],["PSA",34,8],["MRK",10,45],["PRO",12,24],["1PE",5,7],["ISA",26,3],["PSA",16,8],["PRO",18,10],["ROM",5,3,4],["COL",3,13],
["JOS",24,15],["PRO",4,23],["MAT",25,21],["PSA",121,1,2],["EPH",4,32],["PRO",6,6,8],["LAM",3,22,23],["JHN",15,5],["PRO",20,4],["1TH",5,18],
["GEN",50,20],["PSA",28,7],["PRO",28,13],["ACT",20,35],["MIC",6,8],["PRO",17,17],["ROM",12,11],["HAB",3,19],["PSA",62,8],["PRO",25,28],
["JHN",8,32],["ECC",3,1],["PRO",31,10],["2CH",15,7],["PSA",112,5],["PRO",9,10],["MAT",6,34],["1CO",13,4,7],["PRO",29,18],["ISA",43,19]];
const diaAnio=()=>{const d=new Date();return Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)};

/* ---------- Planes de lectura (cada día: capítulos + pregunta para aplicar) ---------- */
const PLANES=[
{id:"jose",t:"José: de esclavo a líder",e:"🧥",res:"bib-jose",c:"#7a4a12",d:[["GEN",37,"¿Quién en tu vida te envidia o te subestima? Sigue trabajando bien igual."],["GEN",39,"José fue fiel cuando nadie miraba. ¿Qué haces en el taller cuando nadie te ve?"],["GEN",40,"Ayudó a otros estando él mismo en problemas. ¿A quién puedes ayudar hoy?"],["GEN",41,"Preparó a Egipto para los años malos. ¿Tienes ahorro para tus 'años flacos'?"],["GEN",42,"Volvió a ver a quienes le hicieron daño. ¿Hay alguien con quien te toca hablar?"],["GEN",45,"José perdonó a sus hermanos. ¿A quién necesitas perdonar esta semana?"],["GEN",50,"'Vosotros pensasteis mal sobre mí, mas Dios lo encaminó á bien.' ¿Qué golpe tuyo se volvió bendición?"]]},
{id:"prov",t:"Proverbios para el negocio",e:"💼",res:"bib-proverbios",c:"#8a5a00",d:[["PRO",3,"Confía y reconoce a Dios en tus planes. Escribe el plan del taller para este mes."],["PRO",6,"La hormiga trabaja sin jefe. ¿Qué tarea vienes postergando?"],["PRO",10,"La mano diligente enriquece. ¿Dónde se te está yendo el tiempo?"],["PRO",11,"Peso falso, no. ¿Tus presupuestos son claros y justos con el cliente?"],["PRO",16,"Encomienda tus obras. Ora por cada cliente que tengas mañana."],["PRO",22,"El hombre solícito estará delante de reyes. ¿En qué te vas a volver el mejor?"],["PRO",31,"La mujer virtuosa: honra hoy a tu esposa por lo que hace."]]},
{id:"josue",t:"Josué: esfuérzate y sé valiente",e:"🦁",res:"bib-josue",c:"#1d2f5c",d:[["JOS",1,"'Esfuérzate y sé valiente.' ¿Qué paso grande te da miedo dar?"],["JOS",3,"Los sacerdotes metieron el pie al agua antes de que se abriera. ¿Qué paso de fe toca hoy?"],["JOS",6,"Jericó cayó por obediencia, no por fuerza. ¿Dónde te falta obedecer?"],["JOS",14,"Caleb a los 85 seguía pidiendo el monte. Nunca es tarde para tu meta."],["JOS",24,"'Yo y mi casa serviremos á Jehová.' Habla esto hoy con tu familia."]]},
{id:"nehemias",t:"Nehemías: reconstruir con equipo",e:"🧱",res:"bib-nehemias",c:"#5d4037",d:[["NEH",1,"Antes de actuar, Nehemías lloró y oró. ¿Qué te duele de tu comunidad?"],["NEH",2,"Pidió con plan y números claros. Prepara tu pedido antes de pedir."],["NEH",4,"Con una mano construían y con la otra se defendían. ¿Cómo cuidas tu negocio?"],["NEH",5,"Paró los abusos con los pobres. ¿Tratas bien a los que menos tienen?"],["NEH",6,"'Hago una grande obra, y no puedo ir.' No te distraigas con chismes."],["NEH",8,"El pueblo se alegró al entender la Palabra. Comparte lo que aprendes."]]},
{id:"santiago",t:"Santiago: fe que se nota",e:"🔧",res:"bib-santiago",c:"#0e4d45",d:[["JAS",1,"Pide sabiduría y sé hacedor, no solo oidor. ¿Qué vas a hacer hoy, no solo pensar?"],["JAS",2,"La fe sin obras es muerta. ¿A quién puedes ayudar con algo concreto?"],["JAS",3,"La lengua es un fuego pequeño. Cuida cómo hablas a tu equipo y clientes."],["JAS",4,"'Si el Señor quisiere, viviremos.' Planifica, pero con humildad."],["JAS",5,"Paga justo y a tiempo al que trabaja contigo. Revisa tus pagos pendientes."]]},
{id:"sermon",t:"El Sermón del Monte",e:"⛰️",res:"bib-sermon",c:"#28324a",d:[["MAT",5,"Sé sal y luz. ¿Cómo se nota tu fe en el taller?"],["MAT",6,"No os congojéis por el mañana. Entrega hoy tus preocupaciones de plata."],["MAT",7,"Edifica sobre la roca. ¿Qué base estás poniendo para tu familia?"]]},
{id:"efesios",t:"Efesios: familia y propósito",e:"👨‍👩‍👦",res:"bib-efesios",c:"#8e3b5b",d:[["EPH",1,"Eres escogido y amado. Empieza el día con eso."],["EPH",2,"Salvos por gracia para buenas obras. ¿Qué buena obra te toca hoy?"],["EPH",3,"Pablo oraba por los suyos. Ora por cada persona de tu casa."],["EPH",4,"No se ponga el sol sobre vuestro enojo. Arregla hoy cualquier pelea."],["EPH",5,"Maridos, amad a vuestras mujeres. Haz algo especial por tu esposa."],["EPH",6,"Padres, no provoquéis a ira a vuestros hijos. Dedica tiempo de calidad a tu hijo."]]},
{id:"rut",t:"Rut: lealtad y familia",e:"🌾",res:"bib-rut",c:"#8a1c1c",d:[["RUT",1,"'Tu pueblo será mi pueblo.' ¿Con quién eres leal aunque cueste?"],["RUT",2,"Booz dejaba espigas para los pobres. ¿Cómo puede tu negocio bendecir a otros?"],["RUT",3,"Rut siguió el consejo de Noemí. ¿A quién mayor le pides consejo?"],["RUT",4,"De esa lealtad vino el rey David. Lo bueno que siembras hoy, lo cosechan tus nietos."]]},
{id:"daniel",t:"Daniel: firme en Babilonia",e:"🔥",res:"bib-daniel",c:"#b34700",d:[["DAN",1,"Daniel decidió en su corazón no contaminarse. ¿Qué límite pones tú?"],["DAN",2,"Oró con sus amigos antes de la gran prueba. Busca gente que ore contigo."],["DAN",3,"'Y si no…' igual no se arrodillaron. Fe que no depende del resultado."],["DAN",4,"El rey orgulloso fue humillado. Cuida el orgullo cuando te va bien."],["DAN",5,"'Pesado has sido en balanza.' ¿Cómo te verías hoy en la balanza?"],["DAN",6,"Oraba tres veces al día aunque estuviera prohibido. Fija tu hora de oración."]]},
{id:"ecl",t:"Eclesiastés: lo que de verdad vale",e:"⏳",res:"bib-eclesiastes",c:"#3b2a14",d:[["ECC",1,"Todo pasa. ¿Qué de lo que haces va a durar?"],["ECC",2,"Salomón lo tuvo todo y no le llenó. ¿Dónde buscas tu felicidad?"],["ECC",3,"Todo tiene su tiempo. ¿Qué es tiempo de hacer en tu vida ahora?"],["ECC",5,"El que ama el dinero no se saciará. Revisa tu relación con la plata."],["ECC",11,"Echa tu pan sobre las aguas. Siembra en varios lados, diversifica."],["ECC",12,"Acuérdate de tu Creador en tu juventud. Enséñaselo a tu hijo."]]},
{id:"hechos",t:"Hechos: una comunidad que crece",e:"🤝",res:"bib-hechos",c:"#00695c",d:[["ACT",1,"Seréis testigos. ¿Dónde está tu 'Jerusalén', tu barrio?"],["ACT",2,"Compartían todo y crecían cada día. ¿Cómo puedes unir a tu comunidad?"],["ACT",4,"Pedro y Juan hablaron con denuedo. No tengas vergüenza de lo que crees."],["ACT",9,"Dios cambió a Saulo. Nadie es caso perdido, ni ese cliente difícil."],["ACT",16,"Pablo y Silas cantaban en la cárcel. Agradece aun en el mal día."],["ACT",20,"'Más bienaventurada cosa es dar que recibir.' Da algo hoy."],["ACT",28,"Pablo siguió enseñando hasta el final. Termina bien lo que empezaste."]]}
];

/* ---------- Datos ---------- */
async function bbIdx(){if(!BB.idx)BB.idx=await (await fetch("biblia/index.json")).json();return BB.idx}
async function bbLibro(c){if(!BB.libros[c])BB.libros[c]=await (await fetch("biblia/"+c+".json")).json();return BB.libros[c]}
const bbNom=c=>(BB.idx||[]).find(b=>b.c===c)?.n||c;
function refTxt(c,ch,v1,v2){return bbNom(c)+" "+ch+":"+v1+(v2?"–"+v2:"")}
async function versos(c,ch,v1,v2){const L=await bbLibro(c);const cap=L.caps[ch-1]||[];return cap.slice(v1-1,(v2||v1))}
const resaltes=()=>LS.get("bbRes",{});const guardados=()=>LS.get("bbFav",[]);

/* ---------- Voz (lectura en voz alta del celular) ---------- */
function vozEs(){const vs=speechSynthesis.getVoices();return vs.find(v=>/es[-_](PE|419|US|MX)/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang))||null}
function bbHablar(textos,onIdx,onFin){speechSynthesis.cancel();let i=0;const sig=()=>{if(i>=textos.length){onFin&&onFin();return}
  const u=new SpeechSynthesisUtterance(textos[i]);u.lang="es-PE";const v=vozEs();if(v)u.voice=v;u.rate=LS.get("bbVel",0.95);
  onIdx&&onIdx(i);u.onend=()=>{i++;if(BB.leyendo)sig()};u.onerror=()=>{BB.leyendo=false;onFin&&onFin()};speechSynthesis.speak(u)};BB.leyendo=true;sig()}
function bbCallar(){if(BB.puente)return;BB.leyendo=false;try{speechSynthesis.cancel()}catch(e){}if(BB.au){BB.au.onended=null;BB.au.pause()}}
/* Voz Gemini grabada (biblia/audio/<LIB>/<cap>.mp3); si el capítulo aún no tiene, usa la voz del celular */
let BBAUD=new Set();fetch("biblia/audio.json",{cache:"no-cache"}).then(r=>r.ok?r.json():[]).then(a=>BBAUD=new Set(a)).catch(()=>{});
const bbUrl=k=>(typeof AUD==="function"?AUD("biblia/audio/"+k+".mp3"):"biblia/audio/"+k+".mp3");
function bbGrab(k,textos,onIdx,onFin){if(!BB.puente)BB.nLib=0;bbCallar();const au=BB.au||(BB.au=new Audio());au.preload="auto";const u=new URL(bbUrl(k),location.href).href;if(au.src!==u)au.src=u;au.playbackRate=LS.get("bbVel",0.95)/0.95;
  const pesos=textos.map(t=>t.length+12),tot=pesos.reduce((a,b)=>a+b,0);let ult=-1;BB.leyendo=true;
  au.ontimeupdate=()=>{if(!au.duration)return;let x=au.currentTime/au.duration*tot,i=0;while(i<pesos.length-1&&x>pesos[i]){x-=pesos[i];i++}if(i!==ult){ult=i;onIdx&&onIdx(i)}};
  au.onended=()=>{BB.leyendo=false;onFin&&onFin(true)};au.onerror=()=>{BB.leyendo=false;bbHablar(textos,onIdx,onFin)};
  au.play().catch(()=>{BB.leyendo=false;onFin&&onFin()});bbPrecargar(k);
  if("mediaSession" in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:textos[0],artist:"La Santa Biblia · RV1909",album:"Mario 360 Libros",artwork:[{src:"icon-512.png",sizes:"512x512",type:"image/png"}]});navigator.mediaSession.setActionHandler("play",()=>au.play());navigator.mediaSession.setActionHandler("pause",()=>au.pause())}catch(e){}}
/* Escucha seguida con la pantalla apagada: al terminar un capítulo pasa al siguiente que tenga voz grabada (y al siguiente libro); se detiene tras terminar 3 libros */
function bbSigGrab(c,ch){if(!BB.idx)return null;let i=BB.idx.findIndex(b=>b.c===c),n=ch+1;if(i<0)return null;
  for(let g=0;g<1400;g++){if(n>BB.idx[i].k){i++;n=1;if(i>=BB.idx.length)return null}const k=BB.idx[i].c+"/"+n;if(BBAUD.has(k))return{c:BB.idx[i].c,ch:n};n++}return null}
function bbPrecargar(k){try{const [c,ch]=k.split("/"),nx=bbSigGrab(c,+ch);if(!nx)return;const nk=nx.c+"/"+nx.ch;if(BB.preK===nk)return;
  const p=new Audio();p.preload="auto";p.src=bbUrl(nk);p.load();BB.pre=p;BB.preK=nk}catch(e){}}
function bbContinuar(c,ch){const nx=bbSigGrab(c,ch);if(!nx){toast("🎧 Terminaste todo lo que hay grabado",3500);return}
  if(nx.c!==c){BB.nLib=(BB.nLib||0)+1;if(BB.nLib>=3){BB.nLib=0;toast("🌙 Terminaste 3 libros. Buenas noches",4000);return}}
  BB.puente=true;let a=BB.au;const nk=nx.c+"/"+nx.ch;
  if(BB.pre&&BB.preK===nk){const v=BB.au;v.onended=v.ontimeupdate=v.onerror=null;a=BB.au=BB.pre;BB.pre=null;BB.preK=null;a.playbackRate=LS.get("bbVel",0.95)/0.95}
  else a.src=bbUrl(nk);
  a.play().catch(()=>{});BB.leyendo=true;
  abrirCap(nx.c,nx.ch).then(()=>{const p=$("#lcPlay");BB.leyendo=false;if(p)p.click()}).catch(()=>{a.onended=null}).finally(()=>{BB.puente=false})}

/* ---------- Imagen para compartir (estados de WhatsApp / historias) ---------- */
async function imgVerso(texto,ref){
  const W=1080,Hh=1920,cv=document.createElement("canvas");cv.width=W;cv.height=Hh;const g=cv.getContext("2d");
  const gr=g.createLinearGradient(0,0,W,Hh);gr.addColorStop(0,"#1b1408");gr.addColorStop(.55,"#3b2a14");gr.addColorStop(1,"#0f0c08");g.fillStyle=gr;g.fillRect(0,0,W,Hh);
  const rg=g.createRadialGradient(W/2,Hh*.42,60,W/2,Hh*.42,900);rg.addColorStop(0,"rgba(233,207,134,.22)");rg.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=rg;g.fillRect(0,0,W,Hh);
  g.strokeStyle="rgba(233,207,134,.55)";g.lineWidth=3;g.strokeRect(60,60,W-120,Hh-120);
  g.fillStyle="#e9cf86";g.font="600 64px Georgia,serif";g.textAlign="center";g.fillText("✝",W/2,300);
  let fs=74;const maxW=W-220;const lineas=t=>{const ps=t.split(" ");const ls=[];let l="";for(const p of ps){const x=l?l+" "+p:p;g.font=`italic ${fs}px Georgia,serif`;if(g.measureText(x).width>maxW&&l){ls.push(l);l=p}else l=x}ls.push(l);return ls};
  let ls=lineas("“"+texto+"”");while(ls.length*fs*1.35>1050&&fs>40){fs-=4;ls=lineas("“"+texto+"”")}
  g.fillStyle="#fffaf0";g.font=`italic ${fs}px Georgia,serif`;const y0=Hh*.45-(ls.length*fs*1.35)/2;ls.forEach((l,i)=>g.fillText(l,W/2,y0+i*fs*1.35));
  g.fillStyle="#e9cf86";g.font="700 48px Georgia,serif";g.fillText(ref.toUpperCase(),W/2,y0+ls.length*fs*1.35+90);
  g.fillStyle="rgba(255,250,240,.6)";g.font="600 34px sans-serif";g.fillText("Reina-Valera 1909",W/2,y0+ls.length*fs*1.35+150);
  g.fillStyle="rgba(233,207,134,.8)";g.font="800 36px sans-serif";g.fillText("MARIO 360 · LIBROS",W/2,Hh-140);
  const blob=await new Promise(r=>cv.toBlob(r,"image/png"));const f=new File([blob],"versiculo.png",{type:"image/png"});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:texto+" — "+ref});return}}catch(e){if(e.name==="AbortError")return}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="versiculo.png";a.click();toast("Imagen guardada 📷")}

/* ---------- Pestaña ---------- */
async function pintarBiblia(){
  const box=$("#tabBiblia");if(!box)return;await bbIdx();
  const v=VOTD[diaAnio()%VOTD.length];const tx=(await versos(v[0],v[1],v[2],v[3])).join(" ");const ref=refTxt(...v);
  const pd=new Date().getDate(),ult=LS.get("bbUlt",null);
  const pl=LS.get("bbPlanes",{});
  const activos=PLANES.filter(p=>pl[p.id]&&pl[p.id].length<p.d.length),hechos=PLANES.filter(p=>pl[p.id]&&pl[p.id].length>=p.d.length);
  const resto=PLANES.filter(p=>!pl[p.id]);
  const card=p=>{const n=(pl[p.id]||[]).length;return `<button class="bbplan" data-p="${p.id}" style="--c:${p.c}"><span class="e">${p.e}</span><b>${esc(p.t)}</b><small>${n?(n>=p.d.length?"✓ Terminado":"Día "+(n+1)+" de "+p.d.length):p.d.length+" días · con podcast"}</small>${n?`<i style="width:${Math.round(n/p.d.length*100)}%"></i>`:""}</button>`};
  box.innerHTML=`
  <div class="bbvotd"><small>Versículo del día</small><p>${esc(tx)}</p><div class="ref">${esc(ref)} · RV1909</div>
    <div class="acc"><button id="vdEsc">🔊 Escuchar</button><button id="vdImg">📷 Imagen</button><button id="vdFav">❤️ Guardar</button><button id="vdLeer">📖 Capítulo</button></div></div>
  ${ult?`<button class="bbseguir" id="bbSeg"><span>📖</span><div><small>Seguir leyendo</small><b>${esc(bbNom(ult[0]))} ${ult[1]}</b></div><em>›</em></button>`:""}
  <button class="bbseguir" id="bbProv"><span>🦉</span><div><small>Proverbio del día · un capítulo por cada día del mes</small><b>Proverbios ${pd}</b></div><em>›</em></button>
  ${activos.length?`<div class="sec"><h2>Mis planes</h2><span>${activos.length} en curso</span></div><div class="bbplanes">${activos.map(card).join("")}</div>`:""}
  <div class="sec"><h2>Planes de lectura</h2><span>Lee, escucha y aplica</span></div><div class="bbplanes">${resto.map(card).join("")}${hechos.map(card).join("")}</div>
  <div class="sec"><h2>La Biblia</h2><span>Reina-Valera 1909 · completa</span></div>
  <div class="bbseg"><button class="on" data-t="AT">Antiguo Testamento</button><button data-t="NT">Nuevo Testamento</button></div>
  <div class="bblibros" id="bbLibros"></div>
  <div class="sec"><h2>Mis versículos</h2><span id="bbFavN"></span></div><div id="bbFavs"></div>
  <p class="note">Texto: Santa Biblia Reina-Valera 1909, de dominio público. Audio con voz natural grabada; si un capítulo aún no la tiene, usa la voz del celular.</p>`;
  $("#vdEsc").onclick=e=>{if(BB.leyendo){bbCallar();e.target.textContent="🔊 Escuchar";return}e.target.textContent="⏸ Pausa";const vk="votd/"+(diaAnio()%VOTD.length);(BBAUD.has(vk)?(t,i,f)=>bbGrab(vk,t,i,f):bbHablar)([tx+". "+ref],null,()=>e.target.textContent="🔊 Escuchar")};
  $("#vdImg").onclick=()=>imgVerso(tx,ref);
  $("#vdFav").onclick=()=>{favVerso(v[0],v[1],v[2],v[3]||null,tx);pintarFavs()};
  $("#vdLeer").onclick=()=>abrirCap(v[0],v[1],v[2]);
  if(ult)$("#bbSeg").onclick=()=>abrirCap(ult[0],ult[1]);
  $("#bbProv").onclick=()=>abrirCap("PRO",pd);
  box.querySelectorAll(".bbplan").forEach(b=>b.onclick=()=>abrirPlan(b.dataset.p));
  const seg=t=>{box.querySelectorAll(".bbseg button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
    $("#bbLibros").innerHTML=BB.idx.filter(b=>b.t===t).map(b=>`<button data-c="${b.c}">${esc(b.n)}</button>`).join("");
    $("#bbLibros").querySelectorAll("button").forEach(b=>b.onclick=()=>elegirCap(b.dataset.c))};
  box.querySelectorAll(".bbseg button").forEach(b=>b.onclick=()=>seg(b.dataset.t));seg("AT");pintarFavs()}

function favVerso(c,ch,v1,v2,tx){const f=guardados();const k=c+ch+":"+v1+"-"+(v2||"");if(f.some(x=>x.k===k)){toast("Ya estaba en Mis versículos");return}
  f.unshift({k,c,ch,v1,v2,tx,f:hoyStr()});LS.set("bbFav",f.slice(0,500));toast("❤️ Guardado en Mis versículos")}
function pintarFavs(){const box=$("#bbFavs");if(!box)return;const f=guardados();$("#bbFavN").textContent=f.length?f.length+" guardados":"";
  box.innerHTML=f.length?f.slice(0,30).map((x,i)=>`<div class="bbfav"><p>${esc(x.tx)}</p><div><b>${esc(refTxt(x.c,x.ch,x.v1,x.v2))}</b><span><button data-i="${i}" data-a="img">📷</button><button data-i="${i}" data-a="leer">📖</button><button data-i="${i}" data-a="del">✕</button></span></div></div>`).join("")
   :`<p class="vacio">Toca cualquier versículo mientras lees y guárdalo aquí ❤️</p>`;
  box.querySelectorAll("button").forEach(b=>b.onclick=()=>{const x=f[b.dataset.i];
    if(b.dataset.a==="img")imgVerso(x.tx,refTxt(x.c,x.ch,x.v1,x.v2));if(b.dataset.a==="leer")abrirCap(x.c,x.ch,x.v1);
    if(b.dataset.a==="del"){f.splice(b.dataset.i,1);LS.set("bbFav",f);pintarFavs()}})}

/* ---------- Hoja de capítulos ---------- */
function bbHoja(html){let h=$("#bbHoja");if(!h){h=document.createElement("div");h.id="bbHoja";document.body.appendChild(h)}
  h.innerHTML=`<div class="fondo"></div><div class="panel">${html}</div>`;h.hidden=false;h.querySelector(".fondo").onclick=()=>h.hidden=true;return h}
function elegirCap(c){const b=BB.idx.find(x=>x.c===c);const h=bbHoja(`<h3>${esc(b.n)}</h3><div class="bbcaps">${Array.from({length:b.k},(_,i)=>`<button>${i+1}</button>`).join("")}</div>`);
  h.querySelectorAll(".bbcaps button").forEach((x,i)=>x.onclick=()=>{h.hidden=true;abrirCap(c,i+1)})}

/* ---------- Plan ---------- */
function abrirPlan(id){const p=PLANES.find(x=>x.id===id);const pl=LS.get("bbPlanes",{});const hecho=pl[id]||[];
  const r=H.res.find(x=>x.id===p.res);
  const h=bbHoja(`<h3>${p.e} ${esc(p.t)}</h3><p class="bbsub">${p.d.length} días · lee el capítulo, responde la pregunta y marca el día. ${r?"Incluye el resumen con podcast.":""}</p>
   ${r?`<button class="btn" id="plPod" style="width:100%;margin:6px 0 12px">🎧 Escuchar el podcast de este libro</button>`:""}
   <div class="bbdias">${p.d.map((d,i)=>`<div class="bbdia ${hecho.includes(i)?"ok":""}"><button class="n" data-i="${i}">${hecho.includes(i)?"✓":i+1}</button><div><b>Día ${i+1} · ${esc(bbNom(d[0]))} ${d[1]}</b><p>${esc(d[2])}</p><span><button data-l="${i}">📖 Leer</button><button data-m="${i}">${hecho.includes(i)?"Desmarcar":"✓ Marcar leído"}</button></span></div></div>`).join("")}</div>`);
  if(r)$("#plPod").onclick=()=>{h.hidden=true;abrirRes(p.res)};
  h.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>{h.hidden=true;const d=p.d[b.dataset.l];BB.plan=[id,+b.dataset.l];abrirCap(d[0],d[1])});
  h.querySelectorAll("[data-m],.n").forEach(b=>b.onclick=()=>marcarDia(id,+(b.dataset.m??b.dataset.i)))}
function marcarDia(id,i){const pl=LS.get("bbPlanes",{});const a=pl[id]||[];const k=a.indexOf(i);if(k>=0)a.splice(k,1);else{a.push(i);marcarHoy()}
  pl[id]=a;LS.set("bbPlanes",pl);const p=PLANES.find(x=>x.id===id);if(a.length===p.d.length&&k<0)toast("🏆 ¡Terminaste el plan "+p.t+"!",3600);abrirPlan(id);pintarBiblia()}

/* ---------- Lector ---------- */
async function abrirCap(c,ch,ver){await bbIdx();const L=await bbLibro(c);ch=Math.max(1,Math.min(ch,L.caps.length));bbCallar();
  BB.cur={c,ch};LS.set("bbUlt",[c,ch]);let r=$("#bbLector");
  if(!r){r=document.createElement("div");r.id="bbLector";document.body.appendChild(r)}
  const res=resaltes();const fs=LS.get("bbFs",20);
  r.innerHTML=`<header><button class="ib2" id="lcX" aria-label="Cerrar">✕</button><button class="tit" id="lcT">${esc(L.n)} ${ch} ▾</button><button class="ib2" id="lcMenos">A−</button><button class="ib2" id="lcMas">A+</button></header>
   <article id="lcTxt" style="font-size:${fs}px"><h2>${esc(L.n)}</h2><div class="capn">Capítulo ${ch}</div>${L.caps[ch-1].map((t,i)=>`<span class="vs ${res[c+ch+":"+(i+1)]||""}" data-v="${i+1}"><sup>${i+1}</sup>${esc(t)} </span>`).join("")}
   ${BB.plan&&PLANES.find(p=>p.id===BB.plan[0])?.d[BB.plan[1]]?.[1]===ch?`<button class="btn" id="lcPlan" style="width:100%;margin-top:24px">✓ Marcar este día del plan como leído</button>`:""}</article>
   <footer class="pie2"><button class="btn ghost" id="lcAnt">‹ Atrás</button><button class="play" id="lcPlay" aria-label="Escuchar capítulo"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button><button class="vel" id="lcVel">${LS.get("bbVel",0.95)}×</button><button class="btn ghost" id="lcSig">Sigue ›</button></footer>
   <div id="lcSel" hidden><button data-col="am" style="background:#fde68a"></button><button data-col="ve" style="background:#bbf7d0"></button><button data-col="az" style="background:#bfdbfe"></button><button data-col="ro" style="background:#fbcfe8"></button><button data-col="">⌫</button><button id="sFav">❤️</button><button id="sCop">📋</button><button id="sImg">📷</button></div>`;
  r.hidden=false;document.body.style.overflow="hidden";
  const txt=$("#lcTxt");txt.scrollTop=0;
  if(ver){const el=txt.querySelector(`[data-v="${ver}"]`);if(el){el.classList.add("flash");setTimeout(()=>el.scrollIntoView({block:"center"}),60)}}
  $("#lcX").onclick=()=>{bbCallar();r.hidden=true;document.body.style.overflow="";BB.plan=null;if(A.tab==="Biblia")pintarBiblia()};
  $("#lcT").onclick=()=>elegirCap(c);
  const tam=d=>{const n=Math.max(15,Math.min(32,LS.get("bbFs",20)+d));LS.set("bbFs",n);txt.style.fontSize=n+"px"};$("#lcMenos").onclick=()=>tam(-2);$("#lcMas").onclick=()=>tam(2);
  const i=BB.idx.findIndex(b=>b.c===c);
  $("#lcAnt").onclick=()=>ch>1?abrirCap(c,ch-1):i>0&&abrirCap(BB.idx[i-1].c,BB.idx[i-1].k);
  $("#lcSig").onclick=()=>{if(ch<L.caps.length)abrirCap(c,ch+1);else if(i<BB.idx.length-1)abrirCap(BB.idx[i+1].c,1)};
  $("#lcVel").onclick=e=>{const vs=[0.85,0.95,1.1,1.25];const n=vs[(vs.indexOf(LS.get("bbVel",0.95))+1)%vs.length];LS.set("bbVel",n);e.target.textContent=n+"×"};
  const vsEl=[...txt.querySelectorAll(".vs")];
  $("#lcPlay").onclick=()=>{const b=$("#lcPlay");if(BB.leyendo){bbCallar();b.classList.remove("on");vsEl.forEach(x=>x.classList.remove("lee"));return}
    b.classList.add("on");const k=c+"/"+ch;(BBAUD.has(k)?(t,i,f)=>bbGrab(k,t,i,f):bbHablar)([L.n+", capítulo "+ch+"."].concat(L.caps[ch-1]),k=>{vsEl.forEach(x=>x.classList.remove("lee"));if(k>0){vsEl[k-1].classList.add("lee");vsEl[k-1].scrollIntoView({block:"center",behavior:"smooth"})}},
      fin=>{b.classList.remove("on");vsEl.forEach(x=>x.classList.remove("lee"));
        if(fin===true)bbContinuar(c,ch)})};
  if($("#lcPlan"))$("#lcPlan").onclick=()=>{const [pid,di]=BB.plan;const pl=LS.get("bbPlanes",{});if(!(pl[pid]||[]).includes(di))marcarDia(pid,di);$("#bbHoja")&&($("#bbHoja").hidden=true);toast("✓ Día "+(di+1)+" leído. ¡Bien, Mario!",3000)};
  /* seleccionar versículos */
  BB.sel=new Set();const bar=$("#lcSel");
  const act=()=>{bar.hidden=!BB.sel.size;vsEl.forEach(x=>x.classList.toggle("sel",BB.sel.has(+x.dataset.v)))};
  vsEl.forEach(x=>x.onclick=()=>{const v=+x.dataset.v;BB.sel.has(v)?BB.sel.delete(v):BB.sel.add(v);act()});
  const selOrd=()=>[...BB.sel].sort((a,b)=>a-b);
  const selTxt=()=>selOrd().map(v=>L.caps[ch-1][v-1]).join(" ");
  const selRef=()=>{const s=selOrd();const cont=s.every((v,k)=>!k||v===s[k-1]+1);return L.n+" "+ch+":"+(cont&&s.length>1?s[0]+"–"+s[s.length-1]:s.join(","))};
  bar.querySelectorAll("[data-col]").forEach(b=>b.onclick=()=>{const rs=resaltes();for(const v of BB.sel){const k=c+ch+":"+v;if(b.dataset.col)rs[k]=b.dataset.col;else delete rs[k];
      const el=vsEl[v-1];el.classList.remove("am","ve","az","ro");if(b.dataset.col)el.classList.add(b.dataset.col)}LS.set("bbRes",rs);BB.sel.clear();act()});
  $("#sFav").onclick=()=>{const s=selOrd();favVerso(c,ch,s[0],s.length>1?s[s.length-1]:null,selTxt());BB.sel.clear();act()};
  $("#sCop").onclick=async()=>{try{await navigator.clipboard.writeText(selTxt()+" — "+selRef()+" (RV1909)");toast("📋 Copiado")}catch(e){toast("No se pudo copiar")}BB.sel.clear();act()};
  $("#sImg").onclick=()=>{imgVerso(selTxt(),selRef());BB.sel.clear();act()};
  if(!LS.get("bbDiaLect",null)||LS.get("bbDiaLect")!==hoyStr()){LS.set("bbDiaLect",hoyStr());setTimeout(()=>{if(!r.hidden)marcarHoy()},45000)}}

/* ---------- Tarjeta pequeña en Inicio ---------- */
async function votdInicio(){const box=$("#hoy");if(!box||$("#votdMini"))return;await bbIdx();const v=VOTD[diaAnio()%VOTD.length];
  const tx=(await versos(v[0],v[1],v[2],v[3])).join(" ");const el=document.createElement("button");el.id="votdMini";el.className="bbmini";
  el.innerHTML=`<small>✝️ Versículo del día</small><p>${esc(tx)}</p><b>${esc(refTxt(...v))}</b>`;el.onclick=()=>irTab("Biblia");
  const rb=$("#rachaBox");rb.after(el)}

/* ---------- Enganche con las pestañas ---------- */
(function(){
  const tb=$("#tabbar");if(tb&&!tb.querySelector('[data-t="Biblia"]')){const b=document.createElement("button");b.dataset.t="Biblia";b.innerHTML="<span>✝️</span>Biblia";
    tb.insertBefore(b,tb.children[1]);b.onclick=()=>irTab("Biblia")}
  const s=document.createElement("section");s.className="tab";s.id="tabBiblia";s.hidden=true;$("#tabInicio").after(s);
  const orig=irTab;window.irTab=irTab=function(t){
    if(t==="Biblia"){A.tab=t;LS.set("tab",t);for(const x of ["Inicio","Explorar","Biblio","Ideas"])$("#tab"+x).hidden=true;s.hidden=false;
      document.querySelectorAll("#tabbar button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));$("#tabTitulo").textContent="Biblia";
      $("#addBtn").hidden=true;$("#editBtn").hidden=true;pintarBiblia();window.scrollTo(0,0);return}
    s.hidden=true;orig(t)};
  if("speechSynthesis" in window)speechSynthesis.getVoices();
  setTimeout(()=>{votdInicio().catch(()=>{});if(LS.get("tab")==="Biblia")irTab("Biblia")},300);
})();
