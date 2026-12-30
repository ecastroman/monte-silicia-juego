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
    main.appendChild(s);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",armar); else armar();
})();
