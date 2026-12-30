/* Sección VIDEOJUEGO de montesilicia.com: texto, imagen y botón. Actúa solo en /videojuego. */
(function(){
  var JUEGO="https://ecastroman.github.io/monte-silicia-juego/";
  if(!/^\/videojuego\/?$/.test(location.pathname)) return;
  function crear(tipo,estilo,texto){ var e=document.createElement(tipo); e.style.cssText=estilo; if(texto) e.textContent=texto; return e; }
  function abrir(){                                        // el juego tapa la web hasta que se toca "Volver"
    if(document.getElementById("ms-capa")) return;
    var antes=document.documentElement.style.overflow, capa=crear("div","position:fixed;inset:0;z-index:2147483647;background:#14231f;display:flex;flex-direction:column"); capa.id="ms-capa";
    var volver=crear("button","flex:none;height:32px;border:0;background:#0c1614;color:#fbf4e6;font-size:14px;text-align:left;padding:0 14px;cursor:pointer","← Volver a Monte Silicia"); volver.type="button";
    var f=crear("iframe","flex:1;width:100%;min-height:0;border:0;display:block"); f.src=JUEGO; f.title="Videojuego Monte Silicia (beta)"; f.allow="autoplay; fullscreen"; f.onload=function(){ f.focus(); };
    volver.onclick=function(){ capa.remove(); document.documentElement.style.overflow=antes; };
    capa.appendChild(volver); capa.appendChild(f); document.documentElement.style.overflow="hidden"; document.body.appendChild(capa);
  }
  /* Comentarios: usa el envío del formulario de contacto de la web (/sendContactEmail y su reCAPTCHA). No pide mail: escriben chicos. */
  var CLAVE="6LeA_U8uAAAAAKFJJnZuJtjlvEN3zD272Kz3_CvX", CLAVE2="6LfTAVAuAAAAAFFM737pUAnynwFlxjHgx2ELn5Db", carga;
  function captcha(){                                      // se carga recién cuando alguien empieza a escribir
    return carga=carga||new Promise(function(ok,mal){
      var g=crear("script",""); g.src="https://www.google.com/recaptcha/enterprise.js?render="+CLAVE; g.onerror=function(){ carga=null; mal(); };
      g.onload=function(){ window.grecaptcha.enterprise.ready(function(){ ok(window.grecaptcha.enterprise); }); }; document.head.appendChild(g);
    });
  }
  function comentarios(){
    var c=crear("div","max-width:720px;margin:44px auto 0;padding:28px 22px;box-sizing:border-box;background:#1f3a33;border-radius:12px;text-align:left"); c.id="ms-comentarios";
    function t(tipo,estilo,texto,donde){ var e=crear(tipo,estilo,texto); (donde||c).appendChild(e); return e; }
    t("h2","color:#f8c630;font-size:25px;line-height:1.25;margin:0 0 12px","¡QUEREMOS SABER QUÉ TE PARECIÓ!");
    t("p","font-size:18px;line-height:1.5;margin:0 0 10px","¿Jugaste Monte Silicia 32 Bits? ¡Contanos tu experiencia!");
    t("p","font-size:16px;line-height:1.5;margin:0 0 18px;color:#dfe6da","¿Qué fue lo que más te gustó? ¿Encontraste algún secreto? ¿Te quedaste trabado en alguna parte? ¿Descubriste algún error?");
    var f=t("form","margin:0"); f.className="excludeForm"; f.noValidate=true;
    function campo(id,tipo,nombre,largo){
      var l=t("label","display:block;font-size:16px;line-height:1.35;margin:0 0 6px;color:#fbf4e6",nombre,f); l.htmlFor=id;
      var e=t(tipo,"display:block;width:100%;box-sizing:border-box;margin:0 0 16px;padding:11px 12px;border:2px solid #5d9a96;border-radius:8px;background:#fbf4e6;color:#1e2a28;font:17px/1.4 sans-serif","",f); e.id=id; e.maxLength=largo; e.onfocus=function(){ captcha().catch(function(){}); }; return e;
    }
    var nom=campo("ms-nombre-c","input","Tu nombre o apodo (opcional)",40), com=campo("ms-texto-c","textarea","Tu comentario o sugerencia",2000), lug=campo("ms-lugar-c","input","¿Qué lugar de Monte Silicia te gustaría explorar en una próxima aventura? (opcional)",200);
    nom.autocomplete="off"; lug.autocomplete="off"; com.rows=5;
    t("p","font-size:14px;line-height:1.45;margin:0 0 16px;color:#b9c9c0","No escribas tu apellido, teléfono, dirección ni otros datos personales. Los comentarios los lee el equipo de Monte Silicia y no se publican en la web.",f);
    var b=t("button","border:0;background:#f26a21;color:#1e1208;font-weight:700;font-size:19px;line-height:1.2;padding:13px 28px;border-radius:8px;cursor:pointer","Enviar comentario",f); b.type="submit";
    var aviso=t("p","font-size:16px;line-height:1.45;margin:14px 0 0;color:#ffd9a0","",f); aviso.setAttribute("role","status");
    var cv=t("div","margin-top:12px","",f);
    var pie=t("p","font-size:12px;line-height:1.4;margin:14px 0 0;color:#b9c9c0","Formulario protegido por reCAPTCHA de Google: ",f);
    [["privacidad","privacy"],["condiciones","terms"]].forEach(function(x,i){ if(i) pie.appendChild(document.createTextNode(" y ")); var a=t("a","color:#b9c9c0;text-decoration:underline",x[0],pie); a.href="https://policies.google.com/"+x[1]; a.target="_blank"; a.rel="noopener"; });
    function libre(texto){ b.disabled=false; b.style.opacity=1; b.textContent="Enviar comentario"; aviso.textContent=texto||""; }
    function falla(){ libre("No se pudo enviar. Tu comentario sigue acá: probá de nuevo en un ratito."); }
    function enviar(token,segundo){
      var d=new FormData(), l=document.documentElement.lang||"es"; d.append("token",token); d.append("lang",l); d.append("recipientIds",""); if(segundo) d.append("captchaV2","true");
      [["ss_field_form_type","CONTACT_FORM"],["Nombre",nom.value.trim()||"Sin nombre"],["Mensaje",com.value.trim()],["Próxima aventura",lug.value.trim()||"-"],["Origen","Comentarios del videojuego"]].forEach(function(x){ d.append("form["+x[0]+"]",x[1]); });
      return fetch("/sendContactEmail?lang="+l,{method:"POST",body:d}).then(function(r){ return r.json(); }).then(function(r){
        if(r.failed_score&&!segundo){ libre("Un paso más: marcá la casilla de abajo para enviar tu comentario."); b.disabled=true; b.style.opacity=.5; cv.textContent=""; var z=t("div","","",cv); window.grecaptcha.enterprise.render(z,{sitekey:CLAVE2,callback:function(k){ enviar(k,true).catch(falla); }}); return; }
        cv.textContent=""; if(r.status!==1) return falla();
        var g=t("p","font-size:20px;line-height:1.45;margin:0;color:#f8c630","¡Gracias! Tu comentario ya llegó. ¡Te leemos!"); c.replaceChild(g,f); g.setAttribute("role","status"); g.tabIndex=-1; g.focus();
      });
    }
    f.onsubmit=function(e){
      e.preventDefault(); if(b.disabled) return;
      if(!com.value.trim()){ aviso.textContent="Escribí tu comentario antes de enviarlo."; com.focus(); return; }
      b.disabled=true; b.style.opacity=.6; b.textContent="Enviando…"; aviso.textContent="";
      captcha().then(function(g){ return g.execute(CLAVE,{action:"contact"}); }).then(function(k){ return enviar(k); }).catch(falla);
    };
    t("p","font-size:16px;line-height:1.5;margin:22px 0 0;color:#dfe6da","Tus comentarios y sugerencias nos ayudan a mejorar el juego y preparar nuevas aventuras.");
    t("p","font-size:18px;line-height:1.45;margin:10px 0 0;color:#f8c630","Monte Silicia sigue creciendo. ¡La próxima aventura puede empezar con tu idea!");
    return c;
  }
  function armar(){
    var main=document.getElementById("customPageContent")||document.querySelector("main");
    if(!main||document.getElementById("ms-juego")) return;
    var s=crear("section","background:#14231f;color:#fbf4e6;text-align:center;padding:28px 20px 48px"); s.id="ms-juego";
    function p(estilo,texto){ s.appendChild(crear("p","max-width:720px;margin:0 auto 12px;font-size:18px;line-height:1.5;"+estilo,texto)); }
    s.appendChild(crear("h1","color:#f8c630;font-size:36px;line-height:1.15;margin:0 0 8px","MONTE SILICIA: 32\u00a0BITS"));
    p("font-size:21px;margin-bottom:20px","Una aventura más allá de las páginas.");
    var i=crear("img","display:block;width:100%;max-width:720px;height:auto;margin:0 auto;border-radius:10px;cursor:pointer"); i.src=JUEGO+"portada.png"; i.width=1152; i.height=720; i.alt="Zilu, Alan, Galo, Cloe, Emilia, Facu y vos frente a la fábrica abandonada de Industrias Silicia"; i.onclick=abrir; s.appendChild(i);
    var b=crear("button","display:inline-block;margin:22px 0 8px;border:0;background:#f26a21;color:#1e1208;font-weight:700;font-size:22px;line-height:1.2;padding:14px 36px;border-radius:8px;cursor:pointer","¡JUGÁ AHORA!"); b.type="button"; b.id="ms-jugar"; b.onclick=abrir; s.appendChild(b);
    p("font-size:15px;color:#b9c9c0;margin-bottom:28px","Versión beta · En la computadora o en el celular");
    p("font-size:21px;color:#f8c630","¡Bienvenidos a esta nueva aventura digital!");
    p("","Podrás recorrer Industrias Silicia, perderte en los Backrooms, atravesar un bosque habitado por gauchos punk y llegar al misterioso Circo Liminal.");
    p("","El desafío consiste en encontrar objetos, reparar máquinas, descubrir secretos de la Wikilicia, esquivar enemigos y enfrentarte al Payaso de la Deep Web.");
    p("","Elegí tu personaje, preparate para lo inesperado y descubrí cómo llegar hasta el final.");
    s.appendChild(crear("h2","color:#f8c630;font-size:17px;line-height:1.2;letter-spacing:.08em;margin:34px 0 12px","CRÉDITOS"));
    ["Un videojuego creado por Manu y Esteban Castromán, inspirado en el universo de la saga Monte Silicia, publicada por Editorial Hola Chicos.","Ilustraciones originales: Fer Calvi","Producción general: STROM.ar","Infraestructura y tecnología: Moldeo Forest"].forEach(function(t){ p("font-size:15px;margin-bottom:6px;color:#dfe6da",t); });
    s.appendChild(comentarios()); main.appendChild(s);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",armar); else armar();
})();
