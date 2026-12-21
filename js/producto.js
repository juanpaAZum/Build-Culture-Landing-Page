/* ==========================================================
   PÁGINA DE PRODUCTO (producto.html?id=...)
   Una sola plantilla sirve para todos los modelos.
   ========================================================== */
(async function () {
  const contenedor = document.getElementById("producto");
  const id = new URLSearchParams(location.search).get("id");

  function mensajeError(texto) {
    contenedor.className = "";
    contenedor.innerHTML =
      '<div class="vacio"><p>' + texto + '</p><a class="boton boton--rojo" href="index.html#catalogo">Ver el catálogo</a></div>';
  }

  let productos;
  try {
    productos = await cargarProductos();
  } catch (error) {
    console.error(error);
    mensajeError("No pudimos cargar el modelo. Recarga la página e inténtalo de nuevo.");
    return;
  }

  const p = productos.find(function (x) { return x.id === id; });
  if (!p) {
    mensajeError("No encontramos este modelo. Puede que ya no esté en el catálogo.");
    return;
  }

  document.title = p.nombre + " | Build Culture";

  const estado = estadoDe(p);
  const precio = formatoPrecio(p.precio);
  const cantidadFotos = Math.max(1, p.fotos || 1);
  const fotos = [];
  for (let i = 1; i <= cantidadFotos; i++) fotos.push(rutaFoto(p, i));

  const miniaturas = cantidadFotos > 1
    ? '<div class="galeria__miniaturas" role="group" aria-label="Fotos del modelo">' +
        fotos.map(function (ruta, i) {
          return '<button class="miniatura" type="button" data-indice="' + i + '" aria-label="Ver foto ' + (i + 1) + '"' +
            (i === 0 ? ' aria-current="true"' : "") + '><img src="' + ruta + '" alt="" width="200" height="200" loading="lazy"></button>';
        }).join("") +
      "</div>"
    : "";

  const parrafos = String(p.descripcion || "").split(/\n+/).map(function (t) {
    return "<p>" + esc(t) + "</p>";
  }).join("");

  // Botones de compra
  const mensaje = p.stock > 0
    ? "Hola, me interesa el set " + p.nombre + " de Build Culture (" + precio + "). ¿Sigue disponible?"
    : "Hola, el set " + p.nombre + " aparece agotado. ¿Cuándo vuelve a estar disponible?";
  const textoBoton = p.stock > 0 ? "Pedir por WhatsApp" : "Preguntar por reposición";
  const ig = enlaceInstagram();
  const botonInstagram = ig
    ? '<a class="boton boton--borde" href="' + ig + '" target="_blank" rel="noopener">Consultar por Instagram</a>'
    : "";

  contenedor.className = "producto";
  contenedor.innerHTML =
    '<div class="producto__galeria">' +
      '<div class="tarjeta galeria__principal">' +
        '<img id="foto-principal" src="' + fotos[0] + '" alt="' + esc(p.nombre) + ', foto 1" width="1000" height="1000" fetchpriority="high">' +
      "</div>" +
      miniaturas +
    "</div>" +

    '<div class="producto__resumen">' +
      '<span class="etiqueta etiqueta--amarilla">' + esc(p.coleccion) + "</span>" +
      '<h1 class="nombre-modelo producto__nombre">' + esc(p.nombre) + "</h1>" +
      (p.lema ? '<p class="producto__lema">' + esc(p.lema) + "</p>" : "") +
      '<p class="producto__precio">' + precio + "</p>" +
      '<span class="estado estado--' + estado.clave + '">' + estado.texto + "</span>" +
      '<dl class="specs">' +
        '<div><dt>Piezas</dt><dd>' + esc(p.piezas) + "</dd></div>" +
        '<div><dt>Tiempo de armado</dt><dd>' + esc(p.tiempoArmado) + "</dd></div>" +
        '<div><dt>Color</dt><dd>' + esc(p.color) + "</dd></div>" +
        '<div><dt>Escala</dt><dd>1:24</dd></div>' +
      "</dl>" +
    "</div>" +

    '<div class="producto__detalle">' +
      "<h2>Descripción</h2>" + parrafos +
    "</div>" +

    '<div class="acciones">' +
      '<a class="boton boton--rojo" href="' + enlaceWhatsApp(mensaje) + '" target="_blank" rel="noopener">' + textoBoton + "</a>" +
      botonInstagram +
    "</div>";

  // Cambiar la foto principal al tocar una miniatura
  const principal = document.getElementById("foto-principal");
  contenedor.querySelectorAll(".miniatura").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const i = Number(boton.dataset.indice);
      principal.src = fotos[i];
      principal.alt = p.nombre + ", foto " + (i + 1);
      contenedor.querySelectorAll(".miniatura").forEach(function (b) { b.removeAttribute("aria-current"); });
      boton.setAttribute("aria-current", "true");
    });
  });
})();
