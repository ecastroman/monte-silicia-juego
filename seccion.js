/* Portada, VIDEOJUEGO y ZONA DOCENTES de montesilicia.com. En cada página actúa solo si el código de DonWeb carga este archivo. */
(function(){
  var JUEGO="https://ecastroman.github.io/monte-silicia-juego/";
  var pagina=location.pathname==="/"?"portada":(/^\/(videojuego|zona-docentes)\/?$/.exec(location.pathname)||[])[1]; if(!pagina) return;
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
    [["/wikilicia","WIKILICIA","Diccionario pop para entender el dialecto de la saga",SITIO+"MonteSilicia-aperturaCap05.webp","Explorar →"],["/pov","POV","Identikit personal de cada protagonista",SITIO+"MonteSilicia-aperturaCap06.webp","Explorar →"],["/videojuego","VIDEOJUEGO","Monte Silicia: 32 Bits",JUEGO+"portada.png","Jugar →"]].forEach(function(x){ var k=t("a","uni","",g); k.href=x[0]; var i=t("img","","",k); i.src=x[3]; i.alt=""; i.loading="lazy"; t("strong","",x[1],k); t("span","",x[2],k); t("em","",x[4],k); });

    b=bloque("¿SOS DOCENTE Y QUERÉS COMPARTIR TU EXPERIENCIA?","Nos interesa conocer cómo llega Monte Silicia a las aulas, qué actividades surgen a partir de los libros y qué nuevas propuestas imaginan docentes y estudiantes."); b.id="ms-contacto-docente";
    t("p","","¿Querés compartir una experiencia, hacernos una consulta o explorar una actividad con nosotros?",b).style.marginTop="10px";
    t("p","","Escribinos. Nos encanta descubrir hasta dónde pueden llegar estas historias.",b).style.cssText="margin:10px 0 22px";
    formulario(b,{ texto:"#2a1f45", suave:"#5d5377", acento:"#640ed1", alerta:"#b3001b", borde:"#a98be0", papel:"#fff", fondoBoton:"#640ed1", textoBoton:"#fff",
      origen:"Zona Docentes", boton:"Enviar mensaje", gracias:"¡Gracias por escribirnos! Tu mensaje ya llegó.",
      aviso:"Usamos tu correo solamente para responderte. Por favor, no incluyas nombres ni otros datos personales de estudiantes.",
      campos:[{id:"zd-nombre",tipo:"input",rotulo:"Nombre",largo:80,envia:"Nombre",falta:"Escribí tu nombre.",auto:"name"},{id:"zd-inst",tipo:"input",rotulo:"Institución educativa (opcional)",largo:120,envia:"Institución",auto:"organization"},{id:"zd-mail",tipo:"input",rotulo:"Correo electrónico",largo:120,envia:"ss_field_mail",falta:"Escribí un correo electrónico válido para poder responderte.",mail:true,auto:"email"},{id:"zd-texto",tipo:"textarea",rotulo:"Mensaje o experiencia",largo:3000,envia:"Mensaje",falta:"Escribí tu mensaje antes de enviarlo."}] });
    main.replaceChildren(s);
  }
  /* ---------- PORTADA ---------- */
  var ESTILO_P="#ms-home{background:#0c0a14;color:#fff;overflow:hidden}#ms-home *{box-sizing:border-box}#ms-home h1,#ms-home h2,#ms-home h3,#ms-home p{margin:0;overflow-wrap:break-word;color:inherit}#ms-home a{color:inherit}#ms-home p{font-size:17px;line-height:1.55}#ms-home section{position:relative;padding:60px 24px;scroll-margin-top:90px}#ms-home .a{position:relative;max-width:1120px;margin:0 auto}#ms-home h2{font-size:32px;line-height:1.2;color:#f4fa09;margin:0 0 12px}#ms-home h3{font-size:22px;line-height:1.3}#ms-home .baj{font-size:20px;line-height:1.4}"
    +"#ms-home .bot{display:inline-block;border:0;cursor:pointer;background:#fa0000;color:#fff;text-decoration:none;font:inherit;font-size:17px;line-height:1.25;padding:14px 22px;border-radius:8px}#ms-home .bot:hover,#ms-home .bot:focus-visible{background:#c40000}#ms-home .bot.am{background:#f4fa09;color:#1a1430}#ms-home .bot.am:hover{background:#fff}#ms-home .g{display:grid;gap:22px;margin-top:28px}"
    +"#ms-home .hero{padding:64px 24px 40px}#ms-home .hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 42%}#ms-home .hero:before{content:'';position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(12,10,20,.93) 0,rgba(12,10,20,.8) 48%,rgba(12,10,20,.25) 100%)}#ms-home .hero .a{z-index:2}#ms-home .h{display:grid;grid-template-columns:1.15fr 1fr;gap:40px;align-items:center}#ms-home h1{font-size:52px;line-height:1.08}#ms-home .hero .baj{color:#f4fa09;font-size:24px;margin:16px 0}#ms-home .hero .bot{margin-top:24px}#ms-home .tapas{display:flex;justify-content:center}#ms-home .tapas img{width:52%;height:auto;border-radius:6px;box-shadow:0 14px 34px rgba(0,0,0,.6)}#ms-home .tapas img:first-child{transform:rotate(-4deg)}#ms-home .tapas img:last-child{transform:rotate(4deg);margin:26px 0 0 -7%}"
    +"#ms-home .nov{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:44px}#ms-home .nov a{display:block;background:rgba(12,10,20,.88);border:2px solid #f4fa09;border-radius:10px;padding:14px 16px;text-decoration:none;font-size:18px;line-height:1.3}#ms-home .nov a:hover{background:#f4fa09;color:#1a1430}#ms-home .nov small{display:block;font-size:13px;color:#f4fa09}#ms-home .nov a:hover small{color:#1a1430}"
    +"#ms-home .lib{grid-template-columns:1fr 1fr}#ms-home .lib article{display:flow-root;background:#1b1630;border-radius:14px;padding:22px}#ms-home .lib img{float:left;width:200px;height:auto;border-radius:6px;margin:0 22px 14px 0}#ms-home .lib p{font-size:16px;margin:10px 0}#ms-home .lib .bot{margin-top:6px}#ms-home .lib .preg{color:#f4fa09;font-size:17px}"
    +"#ms-home .exp{grid-template-columns:repeat(3,1fr)}#ms-home .mod{display:flex;flex-direction:column;border-radius:14px;overflow:hidden;color:#1a1430}#ms-home .mod .im{position:relative;height:220px;overflow:hidden}#ms-home .mod .im>img{width:100%;height:100%;object-fit:cover;display:block}#ms-home .mod .im.par{display:flex;justify-content:center;align-items:center;gap:14px;background:#640ed1}#ms-home .mod .im.par img{width:auto;height:180px;border-radius:5px}#ms-home .sello{position:absolute;left:14px;top:14px;background:#fa0000;color:#fff;font-size:13px;line-height:1.2;padding:7px 10px;border-radius:5px}#ms-home .mod .tx{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:22px;flex:1}#ms-home .mod .tx p{font-size:16px}#ms-home .mod .tx .baj{font-size:17px}#ms-home .mod .rot{font-size:13px;letter-spacing:.06em}#ms-home .mod .bot{margin-top:auto}"
    +"#ms-home .uni{grid-template-columns:repeat(4,1fr)}#ms-home .uni>*{display:flex;flex-direction:column;background:#241b45;border-radius:12px;overflow:hidden;text-decoration:none}#ms-home .uni img,#ms-home .uni i{display:block;width:100%;height:170px;object-fit:cover;object-position:50% 52%}#ms-home .uni a:nth-child(2) img{object-position:50% 12%}#ms-home .uni i{display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(45deg,#2f2459 0 12px,#281e4d 12px 24px);font-style:normal;font-size:34px;color:#8f7fd0}#ms-home .uni strong{font-size:19px;padding:14px 16px 4px}#ms-home .uni span{font-size:15px;line-height:1.4;padding:0 16px 12px;color:#dccff5}#ms-home .uni em{margin-top:auto;font-style:normal;color:#f4fa09;font-size:16px;padding:0 16px 16px}#ms-home .cl{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}#ms-home .cl span{border:1px solid #6a5ba8;border-radius:20px;padding:6px 12px;font-size:14px;line-height:1.3}"
    +"#ms-home .aut{grid-template-columns:1fr 1fr;gap:40px}#ms-home .aut img{display:block;width:240px;height:240px;object-fit:cover;margin:0 0 16px}#ms-home .aut p{font-size:16px;margin-top:10px}#ms-home .aut .en{display:flex;flex-wrap:wrap;gap:16px;margin-top:14px}#ms-home .en a{color:#f4fa09;font-size:15px}#ms-home .pre blockquote{margin:0 0 24px;font-size:22px;line-height:1.5}#ms-home .pre .g{grid-template-columns:repeat(3,1fr);margin:0}#ms-home .pre a{display:block;border:2px solid #1a1430;border-radius:10px;padding:18px;text-decoration:none;font-size:17px;line-height:1.35}#ms-home .pre a:hover{background:#1a1430;color:#f4fa09}#ms-home .con .a{max-width:820px;background:#fff;color:#2a1f45;border-radius:14px;padding:34px 30px}#ms-home .con h2{color:#640ed1;font-size:27px}#ms-home .fin{padding:0 24px 56px;text-align:center;font-size:20px;line-height:1.4;color:#f4fa09}"
    +"@media(max-width:1000px){#ms-home .lib,#ms-home .exp,#ms-home .aut{grid-template-columns:1fr}#ms-home .uni{grid-template-columns:1fr 1fr}#ms-home h1{font-size:42px}}@media(max-width:700px){#ms-home section{padding:44px 16px}#ms-home .hero{padding:36px 16px 28px}#ms-home .hero:before{background:rgba(12,10,20,.8)}#ms-home .h{grid-template-columns:1fr;gap:30px}#ms-home h1{font-size:34px}#ms-home h2{font-size:25px}#ms-home .hero .baj{font-size:20px}#ms-home .tapas img{width:46%}#ms-home .nov,#ms-home .pre .g{grid-template-columns:1fr;gap:10px}#ms-home .nov{margin-top:32px}#ms-home .lib article{padding:16px}#ms-home .lib img{width:120px;margin:0 16px 10px 0}#ms-home .lib h3{font-size:18px}#ms-home .uni{gap:12px}#ms-home .uni img,#ms-home .uni i{height:120px}#ms-home .uni strong{font-size:16px;padding:12px 12px 4px}#ms-home .uni span{font-size:14px;padding:0 12px 10px}#ms-home .uni em{padding:0 12px 12px}#ms-home .con .a{padding:26px 18px}#ms-home .pre blockquote{font-size:18px}#ms-home .aut img{width:200px;height:200px}}";
  function portada(main){
    var TIENDA="https://www.holachicos.com.ar/productos/", raiz=crear("div",""); raiz.id="ms-home"; raiz.appendChild(crear("style","",ESTILO_P));
    function t(donde,tipo,clase,texto){ var e=crear(tipo,"",texto); if(clase) e.className=clase; donde.appendChild(e); return e; }
    function img(donde,src,alt,ya){ var i=t(donde,"img"); i.alt=alt||""; if(!ya) i.loading="lazy"; i.src=src; return i; }
    function ir(donde,clase,texto,href){ var a=t(donde,"a",clase,texto); a.href=href; if(/^http/.test(href)){ a.target="_blank"; a.rel="noopener"; } return a; }
    function seccion(id,clase,titulo,texto){ var s=t(raiz,"section",clase); s.id=id; var a=t(s,"div","a"); if(titulo) t(a,"h2","",titulo); if(texto) t(a,"p","",texto); return a; }
    function saltar(a,antes){ a.onclick=function(e){ e.preventDefault(); if(antes) antes(); document.getElementById(a.getAttribute("href").slice(1)).scrollIntoView({behavior:"smooth"}); }; }
    function pedirTalleres(){ var m=document.getElementById("ho-texto"); if(m&&!m.value) m.value="Hola, quiero conocer los talleres creativos."; }

    var a=seccion("inicio","hero"), h=t(a,"div","h"), iz=t(h,"div"), ta=t(h,"div","tapas"); a.parentNode.insertBefore(img(raiz,SITIO+"MonteSilicia-aperturaCap05.webp","",1),a);
    t(iz,"h1","","BIENVENIDOS A MONTE SILICIA"); t(iz,"p","baj","El universo transmedia donde empiezan tus próximas pesadillas."); t(iz,"p","","Una saga de aventuras, misterio y ciencia ficción que invita a explorar mundos desconocidos, descubrir secretos y convertirse en protagonista de historias extraordinarias."); saltar(ir(iz,"bot","DESCUBRÍ LOS LIBROS","#libros"));
    img(ta,JUEGO+"docentes/tapa-1.jpg","Tapa de Monte Silicia y el sonido del misterio",1); img(ta,JUEGO+"docentes/tapa-2.jpg","Tapa de Monte Silicia 2: y el algoritmo telepático",1);
    var n=t(a,"nav","nov"); n.setAttribute("aria-label","Novedades");
    [["Nuevo","VIDEOJUEGO","/videojuego"],["Nuevo","ZONA DOCENTES","/zona-docentes"],["Nuevo","TALLERES CREATIVOS","#talleres"]].forEach(function(x){ var k=ir(n,"","",x[2]); t(k,"small","",x[0]); k.appendChild(document.createTextNode(x[1]+" →")); if(x[2][0]==="#") saltar(k); });

    a=seccion("libros","","LOS LIBROS"); var g=t(a,"div","g lib");
    [["1","MONTE SILICIA Y EL SONIDO DEL MISTERIO","En un pueblo de apariencia fantasmal, cada día, exactamente a las 4:33 p. m., un misterioso sonido lo paraliza todo.\nUn grupo de amigos decide investigar el origen de ese fenómeno, siguiendo las pistas que conducen a una fábrica de microchips abandonada. Lo que comienza como una búsqueda de respuestas pronto se transforma en un desafío donde se cruzan los secretos, la tecnología y lo inexplicable.\nPero hay algo más: esta historia tiene un protagonista inesperado. Vos.\nPorque en Monte Silicia, el lector también es parte de la aventura.",TIENDA+"monte-silicia-y-el-sonido-del-misterio/","¿Cómo empezó todo?"],
     ["2","MONTE SILICIA 2: Y EL ALGORITMO TELEPÁTICO","Después de un año de aparente calma, Monte Silicia vuelve a quedar en jaque. La llegada del Circo Liminal desata nuevas amenazas y empiezan a circular rumores sobre un inquietante payaso de la Deep Web y criaturas digitales capaces de saltar entre pantallas y sueños.\nZilu, Alan, Cloe, Galo, Emilia, Facu y vos vuelven a sumergirse en una odisea donde la telepatía, la memoria y la inteligencia artificial se entrelazan en un experimento que va demasiado lejos: ¿y si alguien pudiera controlar lo que pensamos?\nPorque esta vez, el peligro también se esconde dentro de tu cabeza.",TIENDA+"monte-silicia-y-el-algoritmo-telepatico-z2bsf/","¿Qué pasa en la segunda parte?"]].forEach(function(x){
      var k=t(g,"article"), d; img(k,JUEGO+"docentes/tapa-"+x[0]+".jpg","Tapa del libro"); d=t(k,"div"); t(d,"h3","",x[1]); t(d,"p","preg",x[4]); x[2].split("\n").forEach(function(y){ t(d,"p","",y); }); ir(d,"bot","COMPRAR LIBRO",x[3]).setAttribute("aria-label","Comprar "+x[1]);
    });

    a=seccion("explora","","EXPLORÁ MONTE SILICIA"); g=t(a,"div","g exp");
    [["","#c9f2dc","NUEVO","VIDEOJUEGO","MONTE SILICIA: 32 BITS","Una aventura más allá de las páginas.","El universo de Monte Silicia ahora también se juega. Explorá Industrias Silicia, perdete en los Backrooms, atravesá un bosque habitado por gauchos punk y descubrí los misterios del Circo Liminal.","JUGÁ AHORA","/videojuego",[JUEGO+"portada.png"]],
     ["","#e9defb","NUEVO","ZONA DOCENTES","MONTE SILICIA EN EL AULA","La aventura también puede empezar en clase.","Guías de lectura, recursos y propuestas para acompañar a docentes en el trabajo con los libros, estimular la comprensión lectora y explorar nuevas formas de aprender, imaginar y crear.","EXPLORAR RECURSOS","/zona-docentes",[JUEGO+"docentes/tapa-1.jpg",JUEGO+"docentes/tapa-2.jpg"]],
     ["talleres","#ffe08a","NUEVO","PARA CHICOS, JÓVENES E INSTITUCIONES","TALLERES CREATIVOS","Imaginar, experimentar y crear nuevas historias.","Experiencias participativas que combinan literatura, tecnología, videojuegos y nuevas narrativas. Propuestas para que chicos y jóvenes desarrollen sus propias ideas, exploren lenguajes creativos y se conviertan en protagonistas de sus historias.","CONOCÉ LOS TALLERES","#contacto",[SITIO+"MonteSilicia-aperturaCap06.webp"]]].forEach(function(x){
      var k=t(g,"article","mod"), i=t(k,"div",x[9].length>1?"im par":"im"), d; if(x[0]) k.id=x[0]; k.style.cssText="scroll-margin-top:120px;background:"+x[1]; x[9].forEach(function(y){ img(i,y); }); t(i,"span","sello",x[2]); d=t(k,"div","tx"); t(d,"span","rot",x[3]); t(d,"h3","",x[4]); t(d,"p","baj",x[5]); t(d,"p","",x[6]); var l=ir(d,"bot",x[7],x[8]); if(x[8][0]==="#") saltar(l,pedirTalleres);
    });

    a=seccion("universo","","HAY MUCHO MÁS POR DESCUBRIR","Monte Silicia es un universo en expansión. Explorá sus mapas, investigá sus secretos y descubrí historias que van más allá de las páginas."); a.parentNode.style.background="#160f2e"; g=t(a,"div","g uni");
    [["WIKILICIA","Diccionario pop para entender el dialecto de la saga","Explorar →","/wikilicia",SITIO+"MonteSilicia-aperturaCap03.webp"],["POV","Identikit personal de cada protagonista","Explorar →","/pov",SITIO+"MonteSilicia-personajes-1.webp"],["MAPA SILICIA","Cartografía de territorios, rincones secretos y agujeros negros","Próximamente","",JUEGO+"mapa-silicia.jpg"],["ÁREA 404","Acceso a zona restringida y documentos ocultos","Próximamente","",JUEGO+"area-404.jpg"]].forEach(function(x){ var k=x[3]?ir(g,"","",x[3]):t(g,"div"); img(k,x[4]); t(k,"strong","",x[0]); t(k,"span","",x[1]); t(k,"em","",x[2]); });
    t(a,"h3","","Palabras clave").style.cssText="margin-top:34px;color:#f4fa09"; var c=t(a,"div","cl"); "Amistad|Aventura|Backrooms|Bloop|Deep Web|Espionaje|Fábrica Abandonada|Fantasmas Digitales|Fanfic|Gauchos Punk|Glitch|Hip Hop|Imaginación|Inteligencia Artificial|Justicia Social|Literatura|Mascota|Microchips|Podcast|Terror|Videojuegos".split("|").forEach(function(x){ t(c,"span","",x); });

    a=seccion("autores","","EL AUTOR Y EL ILUSTRADOR"); a.parentNode.style.background="#000"; g=t(a,"div","g aut");
    [["E-Castroman-retrato","Esteban Castromán","Escritor, editor y productor cultural",["Desde 2012 coordina Zona Futuro en la Feria Internacional del Libro Buenos Aires. Además dirige el laboratorio de contenidos originales en la productora ReadingU Audiolibros y su propio estudio creativo: STROM.","Como autor y docente explora nuevas formas de contar historias, combinando literatura con tecnología, cine, hip hop, animé, fanfic y telepatía pop.","Publicó los libros “Manual de supervivencia para el fin del mundo” (2020), “Las rocas y las bestias” (2018), “Bailar es revolución en la era del mal” (2018), “La cuarta dimensión del signo” (2016) y “El alud” (2014), entre otros."],[["ARG360","https://arg360.com/contenido/492/acerca-de-arg360"],["ReadingU","https://readingu.net/"],["STROM.ar","https://strom.ar/"],["Instagram","https://www.instagram.com/ecastroman/"]]],
     ["Fer-Calvi-retrato","Fer Calvi","Ilustrador",["Desde hace más de 30 años desarrolla animación y cómics. A lo largo de su trayectoria, ilustró decenas de libros y portadas, y sus cómics aparecieron en destacados diarios y revistas.","Entre sus obras figuran historietas, series web y novelas gráficas como “Altavista”, “Zonia y el Fuego”, “Buddy McGill” y “Bubbles”. Su saga de fantasía épica para público infantil, “Bosquenegro”, que cuenta con cinco libros, recibió numerosos premios. Su trabajo ha sido publicado en Italia, Francia, España, Noruega, Reino Unido y Estados Unidos.","Fer vive en Buenos Aires con su pareja y ocho conejos."],[["Instagram","https://www.instagram.com/fer_calvi/"]]]].forEach(function(x){ var k=t(g,"article"); img(k,SITIO+x[0]+".webp","Retrato ilustrado de "+x[1]); t(k,"h3","",x[1]); t(k,"p","",x[2]).style.color="#f4fa09"; x[3].forEach(function(y){ t(k,"p","",y); }); var e=t(k,"div","en"); x[4].forEach(function(y){ ir(e,"",y[0],y[1]); }); });

    a=seccion("prensa","pre","PRENSA"); a.parentNode.style.cssText="background:#f4fa09;color:#1a1430"; a.querySelector("h2").style.color="#1a1430"; t(a,"blockquote","","“Una experiencia de ficción transmedia que refuerza los vínculos entre el arte, la ciencia, el medioambiente y la tecnología, estimulando una comprensión lectora profunda y conectada con las emociones.”"); g=t(a,"div","g");
    [["Leer nota en Infobae →","https://www.infobae.com/cultura/2025/05/09/monte-silicia-nuevas-formas-para-crear-un-codigo-colectivo/"],["Leer nota en Perfil →","https://www.perfil.com/noticias/cultura/el-juego-es-otro.phtml"],["Escuchar nota en Radio Si →","https://www.youtube.com/watch?v=fOoez4ITacM"]].forEach(function(x){ ir(g,"",x[0],x[1]); });

    a=seccion("contacto","con","¿QUERÉS LLEVAR MONTE SILICIA A TU FERIA O INSTITUCIÓN?","Desarrollamos propuestas de lectura, talleres creativos y experiencias participativas para escuelas, bibliotecas, ferias y espacios culturales.");
    t(a,"p","","Si querés conocer nuestras propuestas o coordinar una actividad, escribinos. También podés consultar por encuentros con los autores y condiciones especiales para la compra del libro.").style.margin="10px 0 22px";
    formulario(a,{ texto:"#2a1f45", suave:"#5d5377", acento:"#640ed1", alerta:"#b3001b", borde:"#a98be0", papel:"#fff", fondoBoton:"#640ed1", textoBoton:"#fff",
      origen:"Portada, contacto institucional", boton:"Contactar", gracias:"¡Gracias por escribirnos! Tu mensaje ya llegó.", aviso:"Usamos tus datos solamente para responder tu consulta.",
      campos:[{id:"ho-nombre",tipo:"input",rotulo:"Nombre",largo:80,envia:"Nombre",falta:"Escribí tu nombre.",auto:"name"},{id:"ho-inst",tipo:"input",rotulo:"Escuela o institución (opcional)",largo:120,envia:"Institución",auto:"organization"},{id:"ho-mail",tipo:"input",rotulo:"Correo electrónico",largo:120,envia:"ss_field_mail",falta:"Escribí un correo electrónico válido para poder responderte.",mail:true,auto:"email"},{id:"ho-texto",tipo:"textarea",rotulo:"Mensaje",largo:3000,envia:"Mensaje",falta:"Escribí tu mensaje antes de enviarlo."}] });
    t(raiz,"p","fin","MONTE SILICIA: UN UNIVERSO DE AVENTURAS QUE SIGUE CRECIENDO.");
    main.replaceChildren(raiz);
  }
  function armar(){
    var main=document.getElementById("customPageContent")||document.querySelector("main");
    if(!main||document.getElementById("ms-juego")||document.getElementById("ms-docentes")) return;
    if(pagina==="zona-docentes") return docentes(main);
    if(pagina==="portada"){ if(!document.getElementById("ms-home")) portada(main); return; }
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
