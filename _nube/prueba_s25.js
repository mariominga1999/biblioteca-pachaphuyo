const {chromium}=require('playwright-core');const fs=require('fs');const B=process.argv[2]||'http://127.0.0.1:8794/';const D=__dirname;
const ap=process.env.HOME+'/Library/Caches/ms-playwright/chromium-1243/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
const W=ms=>new Promise(r=>setTimeout(r,ms));const R=(n,ok,x)=>console.log((ok?'✅':'❌')+' '+n+(x!==undefined?'  '+JSON.stringify(x):''));
(async()=>{fs.rmSync(D+'/perfil',{recursive:true,force:true});
 const b=await chromium.launchPersistentContext(D+'/perfil',{headless:true,executablePath:ap,viewport:{width:412,height:891},deviceScaleFactor:3.5,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 16; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',args:['--mute-audio']});
 const p=b.pages()[0];const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
 await p.goto(B,{timeout:150000,waitUntil:'load'});for(let i=0;i<30;i++){await W(4000);const l=await p.evaluate(()=>typeof H!=='undefined'&&H.res&&H.res.length>50&&typeof __sig==='function'&&typeof abrirSp==='function'&&!!window.DESC&&!sessionStorage.recarga&&!!navigator.serviceWorker.controller||(navigator.serviceWorker.controller?'':'sin sw')).catch(()=>false);if(l===true)break;if(l==='sin sw'&&i>5)await p.reload().catch(()=>{})}
 await W(3000);
 await p.evaluate(()=>{const x=[...document.querySelectorAll('button,a,span')].filter(e=>e.textContent.trim()==='Seguir sin cuenta').pop();x&&x.click()});await W(800);
 // datos privados de prueba: uno con partes+episodio y otro solo por partes
 const prep=()=>p.evaluate(async()=>{H.key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);
  const enc=async b=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},H.key,b)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o};
  let src=null;for(const r of H.res){const d=await(await fetch('resumenes/'+r.id+'.json')).json();if(r.id==='f-cien-anos-de-soledad'){src=[r,d];break}}
  const [r,d]=src;const F={};const buf={};for(const m of (d.audios||[]).filter(Boolean))buf[m]=await enc(new Uint8Array(await(await fetch(AUD('resumenes/'+m))).arrayBuffer()));
  const ep=d.episodio?await enc(new Uint8Array(await(await fetch(AUD('resumenes/'+d.episodio))).arrayBuffer())):Object.values(buf)[0];
  for(const n of [1,2,3]){const id='ag-t'+n,au=(d.audios||[]).map((m,i)=>m?`privado/audio/${id}/p${i}.bin`:null);(d.audios||[]).forEach((m,i)=>{if(m)F[au[i]]=buf[m]});F[`privado/audio/${id}/episodio.bin`]=ep;
   F[`privado/${id}.bin`]=await enc(new TextEncoder().encode(JSON.stringify({...d,id,titulo:'Prueba AG '+n,audios:[],episodio:`privado/audio/${id}/episodio.bin`})));
   H.res.push({...r,id,priv:true,cat:'Alan García',titulo:'Prueba AG '+n,voz:{a:0,n:8,ep:1}})}
  const f0=window.fetch;window.fetch=(u,i)=>{const s=typeof u==='string'?u:u.url;for(const k in F)if(s.endsWith(k))return Promise.resolve(new Response(F[k]));return f0(u,i)};return r.id+' partes '+Object.keys(buf).length});
 const cdp=await b.newCDPSession(p);
 async function oculto(on){await p.evaluate(on=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>on});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>on?'hidden':'visible'});document.dispatchEvent(new Event('visibilitychange'))},on)}
 // vigila en la página el mayor silencio
 await p.evaluate(()=>{window.__sil=0;window.__pasos=[];let u=performance.now(),t=-1,s='';setInterval(()=>{const n=performance.now();if(H.playing||window.__vig){if(AU.currentTime!==t||AU.paused&&!window.__vig){u=n}else window.__sil=Math.max(window.__sil,n-u)}else u=n;t=AU.currentTime;const id=H.s&&H.s.id;if(id!==s){s=id;__pasos.push(id)}},20)});
 async function cadena(nombre,id,saltos,rate){await p.evaluate(async([id,rate])=>{pararVoz();pararEp();H.rate=rate;await abrirRes(id);H.i=0;pintarSlide()},[id,rate]);
  await p.tap('#sumPlay').catch(()=>p.evaluate(()=>document.querySelector('#sumPlay').click()));await p.waitForFunction(()=>!AU.paused&&AU.currentTime>0.3,null,{timeout:60000});await oculto(true);
  const res=[];let ok=true;
  for(let i=0;i<saltos;i++){const de=await p.evaluate(()=>{const m=__sig(),L=(m.modo==='cont'&&H.contDur?H.contDur:AU.duration);AU.currentTime=Math.max(0,L-40*(H.rate||1));window.__vig=1;window.__sil=0;return {id:H.s.id,m:m.modo}});
   const t0=Date.now();let mudo=0,cong=false,a;for(;;){await W(50);a=await p.evaluate(()=>({id:H.s.id,mudo:AU.paused||AU.ended,t:AU.currentTime}));
     if(a.id!==de.id&&!a.mudo&&a.t>0.5)break;mudo=a.mudo?mudo+50:0;if(mudo>=400){cong=true;await cdp.send('Page.setWebLifecycleState',{state:'frozen'}).catch(()=>{});break}if(Date.now()-t0>75000)break}
   if(cong){ok=false;res.push(de.id+' ('+de.m+') SE CONGELÓ');await cdp.send('Page.setWebLifecycleState',{state:'active'}).catch(()=>{});break}
   const s=await p.evaluate(()=>Math.round(window.__sil));if(a.id===de.id)ok=false;res.push(`${de.id}(${de.m})→${a.id} silencio≤${s}ms`)}
  await p.evaluate(()=>{window.__vig=0});await oculto(false);await W(500);
  const fin=await p.evaluate(()=>({titulo:document.querySelector('#sumT').textContent===H.s.titulo,suena:H.playing&&!AU.paused}));R(nombre,ok&&fin.titulo&&fin.suena,res)}
 const PARTE=process.argv[3]||'1';if(PARTE==='1')try{
 await cadena('Episodio público, pantalla apagada, 3 seguidos','f-aves-sin-nido',3,1);
 await cadena('Episodio a 2x, pantalla apagada','f-el-monje-que-vendio-su-ferrari',1,2);
 console.log(await prep());
 await cadena('Privado cifrado (tipo Alan García), pantalla apagada','ag-t1',2,1);
 await cadena('El arte de hacer dinero (antes por partes)','es-barnum',1,1);
 // temporizador "al terminar"
 let r=await p.evaluate(async()=>{pararVoz();pararEp();await abrirRes('f-cien-anos-de-soledad');document.querySelector('#sumPlay').click();await new Promise(r=>setTimeout(r,4000));SL.cap=true;const id=H.s.id;AU.currentTime=AU.duration-3;await new Promise(r=>setTimeout(r,6000));return {mismo:H.s.id===id,parado:AU.paused,cap:SL.cap}});R('Dormir "al terminar" sí se detiene',r.mismo&&r.parado&&!r.cap,r);
 // todo terminado
 r=await p.evaluate(async()=>{const g=LS.get('resOk',{});const o={};H.res.forEach(x=>o[x.id]='2026-12-01');LS.set('resOk',o);await abrirRes('f-aves-sin-nido');H.i=0;document.querySelector('#sumPlay').click();await new Promise(r=>setTimeout(r,2500));const t=[];for(let i=0;i<2;i++){const id=H.s.id;AU.currentTime=AU.duration-20;await new Promise(r=>setTimeout(r,23000));t.push(id+'→'+H.s.id+' '+!AU.paused)}LS.set('resOk',g);return t});R('Con TODOS ya terminados igual sigue',r.every(x=>/true$/.test(x)&&x.split('→')[0]!==x.split('→')[1].split(' ')[0]),r);
 // siguiente / anterior
 r=await p.evaluate(async()=>{const a=H.s.id;await sigLibroRes();await new Promise(r=>setTimeout(r,1500));const b=H.s.id;AU.currentTime=0;await antLibroRes();await new Promise(r=>setTimeout(r,2000));return {a,b,c:H.s.id,suena:!AU.paused}});R('⏭ y ⏮ cambian de libro',r.a!==r.b&&r.c===r.a&&r.suena,r);
 // sin señal al final
 await b.setOffline(true);r=await p.evaluate(async()=>{const id=H.s.id;AU.currentTime=AU.duration-5;await new Promise(r=>setTimeout(r,8000));return {id,ahora:H.s.id}});await b.setOffline(false);await W(9000);
 const r2=await p.evaluate(()=>({ahora:H.s.id,suena:!AU.paused}));R('Se va la señal justo al final y vuelve',r2.ahora!==r.id&&r2.suena,{...r,...r2});
 }catch(e){console.log('ERROR PRUEBA',e.message.slice(0,300))}
 if(PARTE==='1'){R('Errores de JavaScript',!errs.length,[...new Set(errs)]);await b.close();return}
 await p.evaluate(async()=>{await abrirRes('f-cien-anos-de-soledad');terminarRes(H.s)});
 // nube simulada: cifrar, borrar, recuperar
 let r=await p.evaluate(async()=>{pararVoz();pararEp();LS.set('libFin',{x:'2026-12-01'});LS.set('logros',LS.get('logros',null)||['p']);LS.set('bbUlt',['PSA',23]);const c='M360-TEST-TEST-TEST',pk=await nbCifrar(c,nbPaquete());const ok0=Object.keys(LS.get('resOk',{})).length,lg=JSON.stringify(LS.get('logros'));for(const k of ['libFin','logros','bbUlt','resOk'])localStorage.removeItem(k);nbMezclar(await nbDescifrar(c,pk),true);return {resOk:Object.keys(LS.get('resOk',{})).length===ok0&&ok0>0,libFin:!!LS.get('libFin',{}).x,logros:JSON.stringify(LS.get('logros'))===lg,biblia:LS.get('bbUlt',null)}});R('Copia en la nube guarda y recupera',r.resOk&&r.libFin&&r.logros&&r.biblia&&r.biblia[1]===23,r);
 // pantallas
 const tabs=['Inicio','Biblia','Explorar','Biblio','Ideas'];for(let i=0;i<8;i++){const q=await p.evaluate(()=>{const v=['sp','sum','catPag','player'].some(i=>{const e=document.getElementById(i);return e&&!e.hidden});if(v)history.back();return v});if(!q)break;await W(500)}
 // audiolibro completo: pasa de capítulo y de libro con pantalla apagada
 r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const L=CLASSICS.filter(x=>x.audio);await openPlayer(L[0]);au.play();await W(4000);const o={host:new URL(au.src).host,t:au.currentTime>0.5};au.currentTime=au.duration-6;const c=P.i;await W(12000);o.cap=P.i===c+1&&!au.paused;load(P.caps.length-1,0,true);await W(4000);au.currentTime=au.duration-6;await W(13000);o.libro=P.b.id!==L[0].id&&!au.paused;au.pause();history.back();return o});R('Audiolibros desde GitHub, sigue capítulo y libro',r.t&&r.cap&&r.libro&&/github/.test(r.host),r);await W(600);
 r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));irTab('Biblia');await abrirCap('PSA',117);await W(1000);document.querySelector('#lcPlay').click();await W(6000);const els=[BB.au,...document.querySelectorAll('audio')].filter(Boolean);const o={suena:els.some(e=>!e.paused&&e.currentTime>0.3),leyendo:BB.leyendo};document.querySelector('#lcPlay').click();document.querySelector('#lcX').click();return o});R('Biblia en audio suena',r.suena,r);await W(800);
 for(let i=0;i<5;i++){await p.evaluate(i=>document.querySelectorAll('#tabbar button')[i].click(),i);await W(1200);
  const o=await p.evaluate(()=>{const v=innerWidth,m=[];document.querySelectorAll('body *').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.width&&r.right>v+2&&r.top<innerHeight&&r.bottom>0){let q=e.parentElement,sc=false;while(q&&q!==document.body){const s=getComputedStyle(q);if(/auto|scroll|hidden|clip/.test(s.overflowX)){sc=true;break}q=q.parentElement}if(!sc)m.push((e.id||e.className||e.tagName)+'')}});
    const ch=[...document.querySelectorAll('button,a')].filter(e=>{if(!e.offsetParent)return false;const r=e.getBoundingClientRect();return r.width>0&&(r.height<32||r.width<32)&&r.top<innerHeight&&r.bottom>0}).map(e=>(e.id||e.className||e.textContent).toString().slice(0,25)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height));return {ancho:document.documentElement.scrollWidth,sale:m.slice(0,4),chicos:ch.slice(0,6)}});
  R('Pantalla '+tabs[i],o.ancho<=412&&!o.sale.length,o);await p.screenshot({path:`${D}/s25-${i}.png`,scale:'css'})}
 await p.evaluate(async()=>{await abrirRes('f-aves-sin-nido')});await W(900);await p.screenshot({path:D+'/s25-5.png',scale:'css'});await p.evaluate(()=>abrirSp());await W(900);await p.screenshot({path:D+'/s25-6.png',scale:'css'});
 // arranque
 const t=[];for(let i=0;i<2;i++){const a=Date.now();await p.goto(B,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('.i7-hero'),null,{timeout:90000});t.push(Date.now()-a)}R('Segunda apertura',t[1]<3000,t.map(x=>x+' ms'));
 await b.setOffline(true);const a=Date.now();await p.goto(B,{waitUntil:'domcontentloaded'}).catch(()=>{});let of=true;await p.waitForFunction(()=>document.querySelector('.i7-hero'),null,{timeout:30000}).catch(()=>of=false);R('Abre sin internet',of,(Date.now()-a)+' ms');
 R('Errores de JavaScript',!errs.length,[...new Set(errs)]);await b.close();fs.rmSync(D+'/perfil',{recursive:true,force:true})})().catch(e=>{console.log('FALLO',e.message.slice(0,400));process.exit(1)});
