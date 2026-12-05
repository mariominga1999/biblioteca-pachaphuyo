/* Algoritmo de recomendación (05/12): aprende de lo que Mario termina, empieza, abre y deja pasar.
   - Gustos por tema y por autor, con más peso a lo reciente (lo de hace meses pesa menos).
   - Variedad: no llena la fila con un solo tema ni un solo autor.
   - Descubrimiento: cada día asoma algo de un tema que todavía no has probado.
   - Lo que te mostró muchas veces y nunca abriste va bajando solo.
   Todo se calcula en el celular: funciona sin internet y nada sale del teléfono. */
"use strict";
(function(){
  const g=(k,d)=>{try{return LS.get(k,d)}catch(e){return d}};
  const hsh=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967296};
  const hoyN=()=>Math.floor(Date.now()/864e5);
  const conVoz=r=>{const v=r.voz||{};return !!(v.ep||(v.n&&v.a>=v.n))};
  const dias=f=>{if(!f)return 30;const t=typeof f==="number"?f:Date.parse(f);return isNaN(t)?30:Math.max(0,(Date.now()-t)/864e5)};
  const peso=d=>Math.pow(.5,d/45);                     // lo de hace 45 días vale la mitad
  let P=null,PT=0;
  function perfil(){if(P&&Date.now()-PT<4000)return P;
    const ok=g("resOk",{}),ab=g("algAb",{}),cat={},aut={};let tot=0;
    const suma=(r,p)=>{if(!r||p<=0)return;cat[r.cat]=(cat[r.cat]||0)+p;if(r.autor)aut[r.autor]=(aut[r.autor]||0)+p;tot+=p};
    for(const r of (typeof H!=="undefined"&&H.res)||[]){
      if(ok[r.id])suma(r,3*peso(dias(ok[r.id])));
      else if((g("rp:"+r.id,0)||0)>0)suma(r,1.5);
      const a=ab[r.id];if(a)suma(r,Math.min(1.5,.5*a[0])*peso(dias(a[1])))}
    const mx=Math.max(1e-9,...Object.values(cat));
    P={cat,aut,mx,tot,ok,vis:g("algVis",{}),visto:new Set(g("vistoVoz",[]))};PT=Date.now();return P}
  function puntos(r,base){const p=perfil();let s=0;
    s+=5*((p.cat[r.cat]||0)/p.mx);                     // afinidad con tus temas
    if(r.autor&&p.aut[r.autor])s+=Math.min(2,p.aut[r.autor]*.7);   // autores que ya terminaste
    if(base){if(r.cat===base.cat)s+=3.5;if(r.autor&&r.autor===base.autor)s+=2.5}
    if(conVoz(r))s+=1.8;                               // se puede escuchar
    if(conVoz(r)&&!p.visto.has(r.id))s+=.8;            // voz recién llegada
    if((g("rp:"+r.id,0)||0)>0)s+=1.2;                  // ya lo empezaste
    if(!p.cat[r.cat])s+=p.tot?1.6*hsh(r.cat+hoyN()):1; // descubrimiento: un tema nuevo distinto cada día
    const v=p.vis[r.id];if(v)s-=Math.min(2.5,v[0]*.3); // te lo mostré y no lo abriste
    return s+hsh(r.id+hoyN())*1.2}                     // rotación diaria para que no sea siempre lo mismo
  function recomendar(lista,n,opt){opt=opt||{};const base=opt.base||null,p=perfil();
    let c=(lista||[]).filter(r=>!p.ok[r.id]&&(!base||r.id!==base.id)&&(!opt.soloVoz||conVoz(r))).map(r=>({r,s:puntos(r,base)}));
    const out=[],nc={},na={};
    while(out.length<n&&c.length){let bi=0,bs=-1e9;
      for(let i=0;i<c.length;i++){const r=c[i].r,s=c[i].s-(nc[r.cat]||0)*(base&&r.cat===base.cat?.6:1.4)-(na[r.autor]||0)*2.2;if(s>bs){bs=s;bi=i}}
      const r=c.splice(bi,1)[0].r;out.push(r);nc[r.cat]=(nc[r.cat]||0)+1;if(r.autor)na[r.autor]=(na[r.autor]||0)+1}
    return out}
  function abierto(id){const a=g("algAb",{});const x=a[id]||[0,0];a[id]=[x[0]+1,Date.now()];
    const ks=Object.keys(a);if(ks.length>400)ks.sort((x,y)=>a[x][1]-a[y][1]).slice(0,ks.length-400).forEach(k=>delete a[k]);
    try{localStorage.setItem("algAb",JSON.stringify(a))}catch(e){}
    const v=g("algVis",{});if(v[id]){delete v[id];try{localStorage.setItem("algVis",JSON.stringify(v))}catch(e){}}P=null}
  function mostrado(ids){const v=g("algVis",{}),d=hoyN();let ch=false;
    for(const id of ids){const x=v[id]||[0,0];if(x[1]!==d){v[id]=[x[0]+1,d];ch=true}}
    if(ch)try{localStorage.setItem("algVis",JSON.stringify(v))}catch(e){}}
  // orden dentro de un tema: con voz primero, luego lo que más te puede gustar, y lo terminado al final
  function ordenarTema(L){const p=perfil();return L.slice().sort((a,b)=>((p.ok[a.id]?1:0)-(p.ok[b.id]?1:0))||(conVoz(b)-conVoz(a))||(puntos(b)-puntos(a)))}
  window.ALG={recomendar,puntos,abierto,mostrado,ordenarTema,perfil};
  // cada resumen que abres le enseña al algoritmo
  if(typeof abrirRes==="function"){const orig=abrirRes;abrirRes=function(id){try{abierto(id)}catch(e){}return orig.apply(this,arguments)}}
})();
