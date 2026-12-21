/* ==========================================================
   BUSCADOR DE MANUALES
   Filtra mientras se escribe. Lee data/productos.json.
   Un manual aparece si el producto tiene el campo "manual".
   ========================================================== */
(async function () {
  const entrada = document.getElementById("busqueda");
  const formulario = document.getElementById("formulario");
  const lista = document.getElementById("lista");
  const conteo = document.getElementById("conteo");
  const aviso = document.getElementById("aviso");

  // Quita tildes y mayúsculas para comparar ("Camaro" = "camaro")
  function normalizar(texto) {
    return String(texto)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  let productos;
  try {
    productos = await cargarProductos();
  } catch (error) {
    console.error(error);
    aviso.textContent = "No pudimos cargar los manuales. Recarga la página e inténtalo de nuevo.";
    aviso.hidden = false;
    return;
  }

  function filtrar() {
    const palabras = normalizar(entrada.value).split(/\s+/).filter(Boolean);
    return productos.filter(function (p) {
      const texto = normalizar(p.nombre + " " + p.coleccion);
      return palabras.every(function (palabra) { return texto.indexOf(palabra) !== -1; });
    });
  }

  function pintar() {
    const resultados = filtrar();
    conteo.textContent = resultados.length + (resultados.length === 1 ? " modelo" : " modelos");

    if (resultados.length === 0) {
      lista.innerHTML = "";
      const mensaje = "Hola, busco el manual de mi set de Build Culture: " + entrada.value.trim();
      aviso.innerHTML =
        "No encontramos ese modelo. Revisa cómo está escrito o " +
        '<a href="' + enlaceWhatsApp(mensaje) + '" target="_blank" rel="noopener">escríbenos por WhatsApp</a> y te lo enviamos.';
      aviso.hidden = false;
      return;
    }

    aviso.hidden = true;
    lista.innerHTML = resultados.map(function (p) {
      const acciones = p.manual
        ? '<a class="boton boton--rojo" href="' + esc(p.manual) + '" target="_blank" rel="noopener">Ver manual</a>' +
          '<a class="boton boton--borde" href="' + esc(p.manual) + '" download="Manual - ' + esc(p.nombre) + '.pdf">Descargar PDF</a>'
        : '<p class="manual__pendiente">Manual próximamente. Si lo necesitas, pídelo por WhatsApp.</p>';
      return (
        '<li class="manual">' +
          '<div class="manual__foto"><img src="' + rutaFoto(p, 1) + '" alt="" width="200" height="200" loading="lazy"></div>' +
          "<div>" +
            '<span class="etiqueta etiqueta--amarilla">' + esc(p.coleccion) + "</span>" +
            '<h2 class="manual__nombre">' + esc(p.nombre) + "</h2>" +
          "</div>" +
          '<div class="manual__acciones">' + acciones + "</div>" +
        "</li>"
      );
    }).join("");
  }

  entrada.addEventListener("input", pintar);
  // Enter en el teclado del celular: solo cierra el teclado
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    entrada.blur();
  });

  // Permite enlaces como manuales.html?q=supra (útil para un QR en la caja)
  const inicial = new URLSearchParams(location.search).get("q");
  if (inicial) entrada.value = inicial;

  pintar();
})();
