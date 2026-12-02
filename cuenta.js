/* Mi cuenta (02/12): iniciar sesión con correo y contraseña, 100 % gratis.
   El correo + la contraseña generan (en el celular) la llave de la nube cifrada que ya usa nube.js:
   sin servidor de cuentas, sin pagos, y nadie más puede leer tu avance. */
(function(){
  if(typeof nbRpc!=="function")return;
  NB_KEYS.push("perfil");
  const perfil=()=>LS.get("perfil",{});
  const enCuenta=()=>!!(nubeLS().codigo&&nubeLS().cuenta);
  const limpiaCorreo=c=>(c||"").trim().toLowerCase();
  async function codigoDe(correo,clave){
    const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(clave),"PBKDF2",false,["deriveBits"]);
    const b=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode("m360-cuenta:"+correo),iterations:200000,hash:"SHA-256"},k,96));
    const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",c=[...b].map(x=>A[x%32]).join("");return `M360-${c.slice(0,4)}-${c.slice(4,8)}-${c.slice(8)}`}
  const ini=n=>(n||"?").trim().charAt(0).toUpperCase()||"?";

  document.head.insertAdjacentHTML("beforeend",`<style>
  #ctaBtn{width:40px;height:40px;border-radius:50%;border:0;cursor:pointer;font:800 16px var(--ui,system-ui);display:grid;place-items:center;
    background:linear-gradient(135deg,var(--oro,#f5b93a),#e0892b);color:#1a1205;box-shadow:0 4px 14px -6px #000a;flex:none}
  #ctaBtn.sin{background:var(--surface,#222);color:var(--fg,#fff);border:1px solid color-mix(in srgb,var(--fg,#fff) 18%,transparent);font-size:18px}
  #nubeBtn{display:none!important}
  #cta{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;background:#000a}
  #cta[hidden]{display:none}
  #cta .cj{background:var(--surface,#16161a);color:var(--fg,#fff);width:min(480px,100%);border-radius:24px 24px 0 0;padding:20px 18px calc(22px + env(safe-area-inset-bottom,0px));
    display:flex;flex-direction:column;gap:12px;max-height:92vh;overflow:auto;border-top:3px solid var(--oro,#f5b93a);animation:hojaSube .3s cubic-bezier(.2,.8,.2,1) both}
  #cta.full{align-items:stretch}#cta.full .cj{border-radius:0;max-height:none;height:100%;justify-content:center;width:100%;max-width:none;padding-left:max(22px,calc(50% - 220px));padding-right:max(22px,calc(50% - 220px))}
  #cta h3{margin:0;font:900 22px var(--ui,system-ui)}#cta p{margin:0;opacity:.8;line-height:1.45}
  #cta .logo{width:84px;height:84px;border-radius:22px;margin:0 auto 4px;display:block;box-shadow:0 14px 34px -12px #000}
  #cta .tabs{display:flex;background:color-mix(in srgb,var(--fg,#fff) 8%,transparent);border-radius:12px;padding:4px}
  #cta .tabs button{flex:1;border:0;background:none;color:inherit;padding:10px;border-radius:9px;font:800 14px var(--ui,system-ui);cursor:pointer;opacity:.7}
  #cta .tabs button.on{background:var(--oro,#f5b93a);color:#1a1205;opacity:1}
  #cta label{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:700;opacity:.9}
  #cta input{font:600 16px var(--ui,system-ui);padding:13px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--fg,#fff) 20%,transparent);background:color-mix(in srgb,var(--fg,#fff) 5%,transparent);color:inherit;outline:none}
  #cta input:focus{border-color:var(--oro,#f5b93a)}
  #cta .ojo{position:relative}#cta .ojo input{width:100%;box-sizing:border-box;padding-right:48px}#cta .ojo button{position:absolute;right:6px;bottom:6px;border:0;background:none;font-size:18px;cursor:pointer;padding:6px}
  #cta .err{color:#ff6b6b;font-weight:700;font-size:14px;min-height:1em}
  #cta .av{width:72px;height:72px;border-radius:50%;margin:0 auto;display:grid;place-items:center;font:900 30px var(--ui,system-ui);background:linear-gradient(135deg,var(--oro,#f5b93a),#e0892b);color:#1a1205}
  #cta .centro{text-align:center}#cta .chico{font-size:12.5px;opacity:.65;text-align:center}
  #cta .lnk{border:0;background:none;color:var(--oro,#f5b93a);font:700 14px var(--ui,system-ui);cursor:pointer;padding:6px}
  </style>`);
  document.body.insertAdjacentHTML("beforeend",`<div id="cta" hidden><div class="cj" id="ctaC"></div></div>`);
  const C=document.getElementById("cta"),cj=document.getElementById("ctaC");
  C.onclick=e=>{if(e.target===C&&!C.classList.contains("full"))cerrar()};
  function abrir(full){C.classList.toggle("full",!!full);C.hidden=false;pintar()}
  function cerrar(){C.hidden=true;C.classList.remove("full");try{localStorage.setItem("bienvenida","1")}catch(e){}boton()}
  let modo="entrar";

  function pintar(){const n=nubeLS(),p=perfil();
    if(enCuenta()){
      cj.innerHTML=`<div class="av">${esc(ini(p.nombre||n.cuenta.correo))}</div><div class="centro"><h3>${esc(p.nombre||"Mi cuenta")}</h3><p>${esc(n.cuenta.correo)}</p></div>
      <p class="centro">${n.pend?"⏳ Pendiente de guardar (sin internet)":n.ult?"✅ Tu avance está guardado "+nbHace(n.ult):"⏳ Guardando…"}</p>
      <p class="chico">Tus ideas, racha, tarjetas, favoritos y en qué parte vas se guardan solos. Entra con el mismo correo y contraseña en otro celular y lo recuperas todo.</p>
      <label>Tu nombre<input id="ctNom" value="${esc(p.nombre||"")}" maxlength="30" autocomplete="name"></label>
      <button class="btn" id="ctYa" style="justify-content:center">🔄 Guardar ahora</button>
      <button class="btn ghost" id="ctSal" style="justify-content:center;color:#e74c3c">Cerrar sesión</button>
      <button class="btn ghost" id="ctX" style="justify-content:center">Listo</button>`;
      const nom=document.getElementById("ctNom");nom.onchange=()=>{LS.set("perfil",{...perfil(),nombre:nom.value.trim()});refrescar()};
      document.getElementById("ctYa").onclick=()=>nbSubir().then(()=>{toast(nubeLS().pend?"Sin internet: se guarda luego":"✅ Guardado");pintar()});
      document.getElementById("ctSal").onclick=()=>{if(!confirm("¿Cerrar sesión en este celular? Tu avance queda guardado en tu cuenta."))return;nbSubir().finally(()=>{localStorage.removeItem("nube");toast("Sesión cerrada");pintar();boton()})};
      document.getElementById("ctX").onclick=cerrar;return}
    const migrar=n.codigo&&!n.cuenta;
    cj.innerHTML=`${C.classList.contains("full")?'<img class="logo" src="icon-192.png" alt="">':""}
      <div class="centro"><h3>${migrar?"Protege tu avance con tu correo":C.classList.contains("full")?"Bienvenido a Mario 360 Libros":"Mi cuenta"}</h3>
      <p>${migrar?"Ya guardas tu avance con un código. Ponle tu correo y una contraseña para entrar fácil desde cualquier celular.":"Entra para guardar tu avance y llevarlo a cualquier celular. Es gratis."}</p></div>
      ${migrar?"":`<div class="tabs"><button data-m="entrar" class="${modo==="entrar"?"on":""}">Iniciar sesión</button><button data-m="crear" class="${modo==="crear"?"on":""}">Crear cuenta</button></div>`}
      ${modo==="crear"||migrar?`<label>Tu nombre<input id="ctNom" maxlength="30" autocomplete="name" placeholder="Ej. Mario" value="${esc(perfil().nombre||"")}"></label>`:""}
      <label>Correo<input id="ctMail" type="email" autocomplete="email" inputmode="email" placeholder="tucorreo@gmail.com"></label>
      <label>Contraseña<span class="ojo"><input id="ctPass" type="password" autocomplete="${modo==="crear"||migrar?"new-password":"current-password"}" placeholder="Mínimo 6 letras o números"><button type="button" id="ctOjo" aria-label="Ver contraseña">👁️</button></span></label>
      <div class="err" id="ctErr"></div>
      <button class="btn" id="ctGo" style="justify-content:center">${migrar?"🔐 Guardar con mi correo":modo==="crear"?"✨ Crear mi cuenta":"➡️ Entrar"}</button>
      ${modo==="crear"||migrar?'<p class="chico">⚠️ Anota tu contraseña: por seguridad nadie la puede ver ni recuperar, ni siquiera nosotros.</p>':""}
      ${C.classList.contains("full")?'<button class="lnk" id="ctSin">Seguir sin cuenta</button>':'<button class="lnk" id="ctCod">Tengo un código antiguo (M360-…)</button>'}`;
    cj.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{modo=b.dataset.m;pintar()});
    document.getElementById("ctOjo").onclick=()=>{const i=document.getElementById("ctPass");i.type=i.type==="password"?"text":"password"};
    const sin=document.getElementById("ctSin");if(sin)sin.onclick=cerrar;
    const cod=document.getElementById("ctCod");if(cod)cod.onclick=()=>{cerrar();$("#nubeHoja").hidden=false;nbPintar()};
    document.getElementById("ctGo").onclick=()=>enviar(migrar);
    document.getElementById("ctPass").onkeydown=e=>{if(e.key==="Enter")enviar(migrar)}}

  async function enviar(migrar){const err=document.getElementById("ctErr"),go=document.getElementById("ctGo");
    const correo=limpiaCorreo(document.getElementById("ctMail").value),clave=document.getElementById("ctPass").value,nomEl=document.getElementById("ctNom"),nombre=nomEl?nomEl.value.trim():"";
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)){err.textContent="Escribe bien tu correo";return}
    if(clave.length<6){err.textContent="La contraseña debe tener al menos 6 letras o números";return}
    if((modo==="crear"||migrar)&&!nombre){err.textContent="Escribe tu nombre";return}
    err.textContent="";go.disabled=true;const txt=go.textContent;go.textContent="⏳ Un momento…";
    try{const c=await codigoDe(correo,clave);let existe=null;try{existe=await nbRpc("m360_leer",{codigo:c})}catch(e){throw new Error("red")}
      if(modo==="entrar"&&!migrar){
        if(!existe){err.textContent="Correo o contraseña incorrectos. Si eres nuevo, toca «Crear cuenta».";return}
        {const d=await nbDescifrar(c,existe.datos);nbMezclar(d,true);if(d.perfil)LS.set("perfil",d.perfil)}nubeSet({codigo:c,cuenta:{correo},ult:null,pend:true});await nbSubir();
        toast("🎉 ¡Bienvenido de vuelta"+(perfil().nombre?", "+perfil().nombre:"")+"!");cerrar();setTimeout(()=>location.reload(),900);return}
      if(existe&&!migrar){err.textContent="Ya existe una cuenta con ese correo y contraseña. Toca «Iniciar sesión».";return}
      if(existe&&migrar)nbMezclar(await nbDescifrar(c,existe.datos),false);
      LS.set("perfil",{...perfil(),nombre});nubeSet({codigo:c,cuenta:{correo},ult:null,pend:true});await nbSubir();
      toast(nubeLS().pend?"✅ Cuenta creada. Se guarda cuando haya internet":"🎉 ¡Cuenta lista, "+nombre+"!");refrescar();cerrar()}
    catch(e){err.textContent=e.message==="red"?"Sin internet. Conéctate e inténtalo de nuevo.":"No se pudo. Revisa tus datos e inténtalo de nuevo."}
    finally{if(document.body.contains(go)){go.disabled=false;go.textContent=txt}}}

  function boton(){let b=document.getElementById("ctaBtn");
    if(!b){const top=$("#nubeBtn")&&$("#nubeBtn").parentElement;if(!top)return;top.insertAdjacentHTML("afterbegin",'<button id="ctaBtn" aria-label="Mi cuenta"></button>');b=document.getElementById("ctaBtn");b.onclick=()=>abrir(false)}
    if(enCuenta()){b.classList.remove("sin");b.textContent=ini(perfil().nombre||nubeLS().cuenta.correo)}else{b.classList.add("sin");b.textContent="👤"}}
  function refrescar(){boton();try{typeof pintarHoy==="function"&&pintarHoy()}catch(e){}}
  boton();
  if(!enCuenta()&&!localStorage.getItem("bienvenida")&&!nubeLS().codigo)setTimeout(()=>abrir(true),1200);
})();
