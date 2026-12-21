/* ==========================================================
   HEADER Y FOOTER COMPARTIDOS
   Se escriben una sola vez aquí y se insertan en cada página
   donde exista <header id="site-header"> y <footer id="site-footer">.
   ========================================================== */
(function () {
  const paginaActual = location.pathname.split("/").pop();

  // Menú: para agregar o quitar enlaces, edita esta lista
  const enlaces = [
    { texto: "Catálogo", href: "index.html#catalogo", pagina: "" },
    { texto: "Manuales", href: "manuales.html", pagina: "manuales.html" },
    { texto: "Preguntas frecuentes", href: "faq.html", pagina: "faq.html" }
  ];

  const instagram = CONFIG.instagram
    ? '<li><a href="https://instagram.com/' + CONFIG.instagram + '" target="_blank" rel="noopener">Instagram</a></li>'
    : "";

  const itemsMenu = enlaces.map(function (e) {
    const actual = e.pagina && e.pagina === paginaActual ? ' aria-current="page"' : "";
    return '<li><a href="' + e.href + '"' + actual + ">" + e.texto + "</a></li>";
  }).join("");

  const htmlHeader =
    '<div class="header" id="header">' +
      '<div class="contenedor header__fila">' +
        '<a class="header__logo" href="index.html" aria-label="Build Culture, ir al inicio">' +
          '<img src="' + CONFIG.logoHeader + '" alt="Build Culture" height="36">' +
        "</a>" +
        '<button class="header__boton" type="button" aria-expanded="false" aria-controls="menu-principal" aria-label="Abrir menú">' +
          '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>' +
        "</button>" +
        '<nav class="header__menu" id="menu-principal" aria-label="Principal">' +
          "<ul>" + itemsMenu +
            '<li><a class="boton boton--rojo" href="https://wa.me/' + CONFIG.whatsapp + '" target="_blank" rel="noopener">Escríbenos</a></li>' +
          "</ul>" +
        "</nav>" +
      "</div>" +
    "</div>" +
    '<div class="barra-anuncio">' + CONFIG.anuncio + "</div>";

  const htmlFooter =
    '<div class="footer__franja" aria-hidden="true"></div>' +
    '<div class="footer__cuerpo contenedor">' +
      '<div class="footer__marca">' +
        '<img src="' + CONFIG.logoFooter + '" alt="Build Culture" height="40">' +
        "<p>Autos a escala 1:24 para armar con bloques. Elige tu modelo, pídelo por WhatsApp y arma tu propio auto.</p>" +
      "</div>" +
      '<nav class="footer__enlaces" aria-label="Pie de página">' +
        "<h2>Navegación</h2>" +
        "<ul>" +
          '<li><a href="index.html#catalogo">Catálogo</a></li>' +
          '<li><a href="manuales.html">Manuales</a></li>' +
          '<li><a href="faq.html">Preguntas frecuentes</a></li>' +
        "</ul>" +
      "</nav>" +
      '<nav class="footer__enlaces" aria-label="Contacto">' +
        "<h2>Contacto</h2>" +
        "<ul>" +
          '<li><a href="https://wa.me/' + CONFIG.whatsapp + '" target="_blank" rel="noopener">WhatsApp</a></li>' +
          instagram +
        "</ul>" +
      "</nav>" +
    "</div>" +
    '<div class="footer__legal contenedor">' +
      "<p>Aviso legal:Todos los productos de Build Culture™ son sets de bloques armables y/o coleccionables que toman inspiración de automóviles del mundo real. Build Culture no está afiliado, colabora o ha sido licenciado por un fabricante de automóviles, compañía automotriz o marca referenciada en cualquiera de nuestros productos a menos que se indique lo contrario. Todos los nombres de los vehículos, marcas registradas, diseños e identidades pertenecen a sus respectivos propietarios.</p>" +
      "<p>© " + new Date().getFullYear() + " Build Culture</p>" +
    "</div>";

  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  if (header) header.innerHTML = htmlHeader;
  if (footer) {
    footer.className = "footer";
    footer.innerHTML = htmlFooter;
  }

  // Menú móvil (hamburguesa)
  const barra = document.getElementById("header");
  if (!barra) return;
  const boton = barra.querySelector(".header__boton");

  function alternar(abrir) {
    barra.classList.toggle("header--abierto", abrir);
    boton.setAttribute("aria-expanded", String(abrir));
    boton.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
  }

  boton.addEventListener("click", function () {
    alternar(!barra.classList.contains("header--abierto"));
  });
  barra.addEventListener("keydown", function (e) {
    if (e.key === "Escape") alternar(false);
  });
  barra.querySelectorAll(".header__menu a").forEach(function (a) {
    a.addEventListener("click", function () { alternar(false); });
  });
})();
