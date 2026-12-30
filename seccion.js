/* Secciones VIDEOJUEGO y ZONA DOCENTES de montesilicia.com. Actúa solo en /videojuego y /zona-docentes. */
(function(){
  var JUEGO="https://ecastroman.github.io/monte-silicia-juego/";
  var pagina=(/^\/(videojuego|zona-docentes)\/?$/.exec(location.pathname)||[])[1]; if(!pagina) return;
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
  /* o: campos [{id, tipo, rotulo, largo, envia, vacio, falta, mail}], origen, aviso, boton, gracias, y los colores texto/suave/acento */
  function formulario(c,o){
    function t(tipo,estilo,texto,donde){ var e=crear(tipo,estilo,texto); (donde||c).appendChild(e); return e; }
    var f=t("form","margin:0"); f.className="excludeForm"; f.noValidate=true;
    var campos=o.campos.map(function(k){
      var l=t("label","display:block;font-size:16px;line-height:1.35;margin:0 0 6px;color:"+o.texto,k.rotulo,f); l.htmlFor=k.id;
      var e=t(k.tipo,"display:block;width:100%;box-sizing:border-box;margin:0 0 16px;padding:11px 12px;border:2px solid "+o.borde+";border-radius:8px;background:"+o.papel+";color:#1e2a28;font:17px/1.4 sans-serif","",f);
      e.id=k.id; e.maxLength=k.largo; if(k.tipo==="textarea") e.rows=5; else { e.type=k.mail?"email":"text"; e.autocomplete=k.auto||"off"; } if(k.falta) e.setAttribute("aria-required","true"); e.onfocus=function(){ captcha().catch(function(){}); }; return e;
    });
    t("p","font-size:14px;line-height:1.45;margin:0 0 16px;color:"+o.suave,o.aviso,f);
    if(o.animo) t("p","font-size:16px;line-height:1.45;margin:0 0 16px;color:"+o.texto,o.animo,f);
    var b=t("button","border:0;background:"+o.fondoBoton+";color:"+o.textoBoton+";font-weight:700;font-size:19px;line-height:1.2;padding:13px 28px;border-radius:8px;cursor:pointer",o.boton,f); b.type="submit";
    var aviso=t("p","font-size:16px;line-height:1.45;margin:14px 0 0;color:"+o.alerta,"",f); aviso.setAttribute("role","status");
    var cv=t("div","margin-top:12px","",f);
    var pie=t("p","font-size:12px;line-height:1.4;margin:14px 0 0;color:"+o.suave,"Formulario protegido por reCAPTCHA de Google: ",f);
    [["privacidad","privacy"],["condiciones","terms"]].forEach(function(x,i){ if(i) pie.appendChild(document.createTextNode(" y ")); var a=t("a","text-decoration:underline;color:"+o.suave,x[0],pie); a.href="https://policies.google.com/"+x[1]; a.target="_blank"; a.rel="noopener"; });
    function libre(texto){ b.disabled=false; b.style.opacity=1; b.textContent=o.boton; aviso.textContent=texto||""; }
    function falla(){ libre("No se pudo enviar. Tu mensaje sigue acá: probá de nuevo en un ratito."); }
    function enviar(token,segundo){
      var d=new FormData(), l=document.documentElement.lang||"es"; d.append("token",token); d.append("lang",l); d.append("recipientIds",""); if(segundo) d.append("captchaV2","true");
      d.append("form[ss_field_form_type]","CONTACT_FORM"); o.campos.forEach(function(k,i){ d.append("form["+k.envia+"]",campos[i].value.trim()||k.vacio||"-"); }); d.append("form[Origen]",o.origen);
      return fetch("/sendContactEmail?lang="+l,{method:"POST",body:d}).then(function(r){ return r.json(); }).then(function(r){
        if(r.failed_score&&!segundo){ libre("Un paso más: marcá la casilla de abajo para enviar tu mensaje."); b.disabled=true; b.style.opacity=.5; cv.textContent=""; var z=t("div","","",cv); window.grecaptcha.enterprise.render(z,{sitekey:CLAVE2,callback:function(k){ enviar(k,true).catch(falla); }}); return; }
        cv.textContent=""; if(r.status!==1) return falla();
        var g=t("p","font-size:20px;line-height:1.45;margin:0;color:"+o.acento,o.gracias); c.replaceChild(g,f); g.setAttribute("role","status"); g.tabIndex=-1; g.focus();
      });
    }
    f.onsubmit=function(e){
      e.preventDefault(); if(b.disabled) return;
      for(var i=0;i<campos.length;i++){ var k=o.campos[i], v=campos[i].value.trim(); if(k.falta&&!v||k.mail&&!/^\S+@\S+\.\S+$/.test(v)){ aviso.textContent=k.falta; campos[i].focus(); return; } }
      b.disabled=true; b.style.opacity=.6; b.textContent="Enviando…"; aviso.textContent="";
      captcha().then(function(g){ return g.execute(CLAVE,{action:"contact"}); }).then(function(k){ return enviar(k); }).catch(falla);
    };
  }
  function comentarios(){
    var c=crear("div","max-width:720px;margin:44px auto 0;padding:28px 22px;box-sizing:border-box;background:#1f3a33;border-radius:12px;text-align:left"); c.id="ms-comentarios";
    function t(tipo,estilo,texto){ c.appendChild(crear(tipo,estilo,texto)); }
    t("h2","color:#f8c630;font-size:25px;line-height:1.25;margin:0 0 12px","¡QUEREMOS SABER QUÉ TE PARECIÓ!");
    t("p","font-size:18px;line-height:1.5;margin:0 0 10px","¿Jugaste Monte Silicia 32 Bits? ¡Contanos tu experiencia!");
    t("p","font-size:16px;line-height:1.5;margin:0 0 18px;color:#dfe6da","¿Qué fue lo que más te gustó? ¿Encontraste algún secreto? ¿Te quedaste trabado en alguna parte? ¿Descubriste algún error?");
    formulario(c,{ texto:"#fbf4e6", suave:"#b9c9c0", acento:"#f8c630", alerta:"#ffd9a0", borde:"#5d9a96", papel:"#fbf4e6", fondoBoton:"#f26a21", textoBoton:"#1e1208",
      origen:"Comentarios del videojuego", boton:"Enviar comentario", gracias:"¡Gracias! Tu comentario ya llegó. ¡Te leemos!",
      animo:"¡No hace falta escribir mucho! Cualquier idea, descubrimiento o sugerencia es bienvenida.",
      aviso:"Para cuidar tu privacidad, no compartas datos personales como tu apellido, teléfono o dirección. Tu comentario será leído por el equipo de Monte Silicia y no se publicará en la web.",
      campos:[{id:"ms-nombre-c",tipo:"input",rotulo:"Tu nombre o apodo (opcional)",largo:40,envia:"Nombre",vacio:"Sin nombre"},{id:"ms-texto-c",tipo:"textarea",rotulo:"Tu comentario o sugerencia",largo:2000,envia:"Mensaje",falta:"Escribí tu comentario antes de enviarlo."},{id:"ms-lugar-c",tipo:"input",rotulo:"¿Qué lugar de Monte Silicia te gustaría explorar en una próxima aventura? (opcional)",largo:200,envia:"Próxima aventura"}] });
    t("p","font-size:16px;line-height:1.5;margin:22px 0 0;color:#dfe6da","Tus comentarios y sugerencias nos ayudan a mejorar el juego y preparar nuevas aventuras.");
    t("p","font-size:18px;line-height:1.45;margin:10px 0 0;color:#f8c630","Monte Silicia sigue creciendo. ¡La próxima aventura puede empezar con tu idea!");
    return c;
  }

  /* ---------- ZONA DOCENTES ---------- */
  var SITIO="https://ss-cnt-001c.esmsv.com/r/content/host2/8f6dc397744e9ffd1898dfa5577d89c8//editor/";
  var ESTILO="#ms-docentes{background:#dce4ec url("+SITIO+"fondoblancoelectrico.webp) center/626px;color:#2a1f45;padding:44px 20px 60px}#ms-docentes *{box-sizing:border-box}#ms-docentes .a{max-width:1000px;margin:0 auto}#ms-docentes h1,#ms-docentes h2,#ms-docentes h3,#ms-docentes p{margin:0;overflow-wrap:break-word}#ms-docentes p{font-size:17px;line-height:1.55;color:#2a1f45}#ms-docentes h1{font-size:46px;line-height:1.1;color:#640ed1}#ms-docentes h2{font-size:27px;line-height:1.25;color:#640ed1;margin:0 0 12px}#ms-docentes h3{font-size:20px;line-height:1.3;color:#640ed1;margin:0 0 10px}"
    +"#ms-docentes .b{background:#fff;padding:34px 32px;border-top:3px solid #e6dcf8}#ms-docentes .b:first-child{border-top:0;border-radius:14px 14px 0 0}#ms-docentes .b:last-child{border-radius:0 0 14px 14px}#ms-docentes .g{display:grid;gap:20px;margin-top:22px}#ms-docentes .g2{grid-template-columns:1fr 1fr}#ms-docentes .g3{grid-template-columns:repeat(3,1fr)}#ms-docentes .guia{display:flex;gap:26px;background:#f3eefc;border-radius:12px;padding:20px}#ms-docentes .guia img{width:200px;height:auto;align-self:flex-start;border-radius:6px;flex:none}#ms-docentes .guia div{display:flex;flex-direction:column;align-items:flex-start;gap:10px;min-width:0}#ms-docentes .guia p{font-size:16px}#ms-docentes .guia h3{margin:0}"
    +"#ms-docentes .bot{display:inline-block;margin-top:auto;background:#640ed1;color:#fff;text-decoration:none;font-size:16px;line-height:1.25;padding:12px 16px;border-radius:8px}#ms-docentes .bot:hover,#ms-docentes .bot:focus{background:#4a08a0}#ms-docentes .tema{border-radius:12px;padding:20px;background:#fff6c7}#ms-docentes .tema p{font-size:16px}#ms-docentes .uni{display:block;background:#2a1f45;border-radius:12px;overflow:hidden;text-decoration:none}#ms-docentes .uni img{display:block;width:100%;height:170px;object-fit:cover}#ms-docentes .uni strong{display:block;color:#fff;font-size:19px;line-height:1.2;padding:14px 16px 4px}#ms-docentes .uni{display:flex;flex-direction:column}#ms-docentes .uni span{color:#dccff5;font-size:15px;line-height:1.4;padding:0 16px 10px}#ms-docentes .uni em{margin-top:auto;color:#f4fa09;font-style:normal;font-size:16px;line-height:1.3;padding:0 16px 16px}#ms-docentes .uni:hover strong{text-decoration:underline}"
    +"@media(max-width:820px){#ms-docentes .g2,#ms-docentes .g3{grid-template-columns:1fr}}@media(max-width:560px){#ms-docentes{padding:30px 12px 44px}#ms-docentes h1{font-size:33px}#ms-docentes h2{font-size:22px}#ms-docentes .b{padding:24px 18px}#ms-docentes .guia{flex-direction:column;padding:18px}#ms-docentes .guia img{align-self:center;width:180px}#ms-docentes .bot{width:100%;text-align:center}}";
  function bajar(e){                                       // baja el PDF sin salir de la página; si no se puede, lo abre en otra pestaña
    var a=e.currentTarget; if(a.dataset.va) return; e.preventDefault();
    fetch(a.href).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(d){ var u=URL.createObjectURL(d), k=crear("a",""); k.href=u; k.download=a.dataset.nombre; document.body.appendChild(k); k.click(); k.remove(); setTimeout(function(){ URL.revokeObjectURL(u); },20000); }).catch(function(){ a.dataset.va=1; a.click(); });
  }
  function docentes(main){
    var s=crear("section",""); s.id="ms-docentes"; s.appendChild(crear("style","",ESTILO)); var a=crear("div",""); a.className="a"; s.appendChild(a);
    function t(tipo,clase,texto,donde){ var e=crear(tipo,"",texto); if(clase) e.className=clase; (donde||a).appendChild(e); return e; }
    function bloque(titulo,texto){ var b=t("div","b"); t("h2","",titulo,b); if(texto) t("p","",texto,b); return b; }
    var b=t("div","b"); t("h1","","ZONA DOCENTES",b); t("p","","Monte Silicia en el aula",b).style.cssText="font-size:21px;margin-top:8px"; t("p","","La aventura también puede empezar en clase.",b).style.cssText="display:inline-block;margin:20px 0 18px;padding:8px 14px;background:#f4fa09;font-size:21px;line-height:1.35";
    ["Monte Silicia es mucho más que una saga de aventuras, misterio y ciencia ficción. Es una invitación a leer, imaginar, investigar, debatir y crear.","Esta sección reúne recursos y propuestas para acompañar a docentes en el trabajo con los libros, estimular la comprensión lectora y explorar nuevas formas de acercar la literatura a las experiencias, los lenguajes y las preguntas de las nuevas generaciones.","Porque en Monte Silicia el lector no es solamente un espectador: también puede convertirse en protagonista de la historia."].forEach(function(x){ t("p","",x,b).style.marginTop="12px"; });

    b=bloque("GUÍAS DE LECTURA Y TRABAJO","Materiales para acompañar la lectura, profundizar en los temas de cada novela y desarrollar experiencias creativas individuales y colectivas."); var g=t("div","g","",b);
    [["1","MONTE SILICIA Y EL SONIDO DEL MISTERIO","Una aventura para explorar el misterio, la ciencia ficción y la imaginación colectiva.","La guía propone actividades de comprensión lectora, escritura creativa, fanfic, podcast, juegos de rol y exploración de los vínculos entre tecnología, arte y sociedad.","Guía de lectura - Monte Silicia y el sonido del misterio.pdf","Monte Silicia y el sonido del misterio"],
     ["2","MONTE SILICIA 2: Y EL ALGORITMO TELEPÁTICO","Una historia para pensar la inteligencia artificial, los algoritmos y el poder de la tecnología sobre nuestras decisiones.","La guía propone actividades de lectura, investigación, debate, creación narrativa y reflexión sobre la libertad, el entretenimiento y el control algorítmico.","Guía de lectura - Monte Silicia y el algoritmo telepático.pdf","Monte Silicia 2: y el algoritmo telepático"]].forEach(function(x){
      var k=t("article","guia","",g), i=t("img","","",k); i.src=JUEGO+"docentes/tapa-"+x[0]+".jpg"; i.width=560; i.height=800; i.alt="Tapa de "+x[5]; i.loading="lazy";
      var d=t("div","","",k); t("h3","",x[1],d); t("p","",x[2],d); t("p","",x[3],d); var l=t("a","bot","DESCARGAR GUÍA DE LECTURA (PDF)",d); l.href=JUEGO+"docentes/guia-"+x[0]+".pdf"; l.target="_blank"; l.rel="noopener"; l.dataset.nombre=x[4]; l.setAttribute("aria-label","Descargar guía de lectura (PDF): "+x[5]); l.onclick=bajar;
    });

    b=bloque("MÁS QUE LEER: EXPLORAR, IMAGINAR, CREAR"); g=t("div","g g2","",b);
    [["Literatura y escritura","Relatos, fanfic, finales alternativos y nuevas versiones de la historia.","#ffe3d3"],["Tecnología y pensamiento crítico","Inteligencia artificial, algoritmos, privacidad y cultura digital.","#d5efe9"],["Arte y lenguajes creativos","Ilustración, música, podcast y narrativas audiovisuales.","#fbdcea"],["Participación y trabajo colectivo","Juegos de rol, debates, desafíos y experiencias colaborativas.","#fff3b0"]].forEach(function(x){ var k=t("div","tema","",g); k.style.background=x[2]; t("h3","",x[0],k); t("p","",x[1],k); });

    b=bloque("EL UNIVERSO MONTE SILICIA TAMBIÉN ESTÁ EN LA WEB","Invitamos a docentes y estudiantes a explorar los espacios digitales que amplían el universo de los libros."); g=t("div","g g3","",b);
    [["/wikilicia","WIKILICIA","El glosario de la saga",SITIO+"MonteSilicia-aperturaCap05.webp","Explorar →"],["/pov","POV","Los protagonistas, uno por uno",SITIO+"MonteSilicia-aperturaCap06.webp","Explorar →"],["/videojuego","VIDEOJUEGO","Monte Silicia: 32 Bits",JUEGO+"portada.png","Jugar →"]].forEach(function(x){ var k=t("a","uni","",g); k.href=x[0]; var i=t("img","","",k); i.src=x[3]; i.alt=""; i.loading="lazy"; t("strong","",x[1],k); t("span","",x[2],k); t("em","",x[4],k); });

    b=bloque("¿SOS DOCENTE Y QUERÉS COMPARTIR TU EXPERIENCIA?","Nos interesa conocer cómo llega Monte Silicia a las aulas, qué actividades surgen a partir de los libros y qué nuevas propuestas imaginan docentes y estudiantes."); b.id="ms-contacto-docente";
    t("p","","¿Querés compartir una experiencia, hacernos una consulta o explorar una actividad con nosotros?",b).style.marginTop="10px";
    t("p","","Escribinos. Nos encanta descubrir hasta dónde pueden llegar estas historias.",b).style.cssText="margin:10px 0 22px";
    formulario(b,{ texto:"#2a1f45", suave:"#5d5377", acento:"#640ed1", alerta:"#b3001b", borde:"#a98be0", papel:"#fff", fondoBoton:"#640ed1", textoBoton:"#fff",
      origen:"Zona Docentes", boton:"Enviar mensaje", gracias:"¡Gracias por escribirnos! Tu mensaje ya llegó.",
      aviso:"Usamos tu correo solamente para responderte. Por favor, no incluyas nombres ni otros datos personales de estudiantes.",
      campos:[{id:"zd-nombre",tipo:"input",rotulo:"Nombre",largo:80,envia:"Nombre",falta:"Escribí tu nombre.",auto:"name"},{id:"zd-inst",tipo:"input",rotulo:"Institución educativa (opcional)",largo:120,envia:"Institución",auto:"organization"},{id:"zd-mail",tipo:"input",rotulo:"Correo electrónico",largo:120,envia:"ss_field_mail",falta:"Escribí un correo electrónico válido para poder responderte.",mail:true,auto:"email"},{id:"zd-texto",tipo:"textarea",rotulo:"Mensaje o experiencia",largo:3000,envia:"Mensaje",falta:"Escribí tu mensaje antes de enviarlo."}] });
    main.replaceChildren(s);
  }
  function armar(){
    var main=document.getElementById("customPageContent")||document.querySelector("main");
    if(!main||document.getElementById("ms-juego")||document.getElementById("ms-docentes")) return;
    if(pagina==="zona-docentes") return docentes(main);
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
