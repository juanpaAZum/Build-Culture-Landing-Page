/* ==========================================================
   PÁGINA DE INICIO: carrusel + catálogo con filtros
   Todo se dibuja a partir de data/productos.json
   ========================================================== */
(function () {
  const filtros = { coleccion: "Todos", soloDisponibles: false };
  let productos = [];

  function el(id) { return document.getElementById(id); }

  async function iniciar() {
    pintarFrase();
    try {
      productos = await cargarProductos();
    } catch (error) {
      console.error(error);
      el("hero").hidden = true;
      mostrarAviso("No pudimos cargar el catálogo. Recarga la página e inténtalo de nuevo.");
      return;
    }
    pintarHero();
    pintarFiltros();
    pintarGrilla();
  }

  function pintarFrase() {
    el("frase-texto").textContent = "“" + CONFIG.frase.texto + "”";
    el("frase-autor").textContent = CONFIG.frase.autor;
  }

  function mostrarAviso(texto) {
    const aviso = el("aviso");
    aviso.textContent = texto;
    aviso.hidden = false;
  }

  /* ---------- Carrusel ---------- */
  function pintarHero() {
    const destacados = productos.filter(function (p) { return p.destacado; });
    if (destacados.length === 0) {
      el("hero").hidden = true;
      return;
    }
    el("hero-pista").innerHTML = destacados.map(function (p, i) {
      return (
        '<a class="hero__slide" href="producto.html?id=' + encodeURIComponent(p.id) + '">' +
          '<img src="' + rutaFoto(p, 1) + '" alt="' + esc(p.nombre) + '" width="1000" height="1000"' +
            (i === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + ">" +
          '<div class="hero__texto">' +
            '<span class="etiqueta etiqueta--amarilla">' + esc(p.coleccion) + "</span>" +
            '<h3 class="nombre-modelo">' + esc(p.nombre) + "</h3>" +
            '<span class="boton boton--claro">Ver modelo</span>' +
          "</div>" +
        "</a>"
      );
    }).join("");

    iniciarCarrusel({
      pista: el("hero-pista"),
      puntos: el("hero-puntos"),
      anterior: el("hero-anterior"),
      siguiente: el("hero-siguiente")
    });
  }

  /* ---------- Filtros ---------- */
  function pintarFiltros() {
    const colecciones = ["Todos"];
    productos.forEach(function (p) {
      if (colecciones.indexOf(p.coleccion) === -1) colecciones.push(p.coleccion);
    });

    const contenedor = el("chips");
    contenedor.innerHTML = colecciones.map(function (nombre) {
      return '<button class="chip" type="button" data-coleccion="' + esc(nombre) + '" aria-pressed="' +
        (nombre === filtros.coleccion) + '">' + esc(nombre) + "</button>";
    }).join("");

    contenedor.addEventListener("click", function (evento) {
      const chip = evento.target.closest(".chip");
      if (!chip) return;
      filtros.coleccion = chip.dataset.coleccion;
      contenedor.querySelectorAll(".chip").forEach(function (c) {
        c.setAttribute("aria-pressed", String(c === chip));
      });
      pintarGrilla();
    });

    el("solo-disponibles").addEventListener("change", function (evento) {
      filtros.soloDisponibles = evento.target.checked;
      pintarGrilla();
    });
  }

  /* ---------- Cuadrícula ---------- */
  function pintarGrilla() {
    const visibles = productos.filter(function (p) {
      const coincideColeccion = filtros.coleccion === "Todos" || p.coleccion === filtros.coleccion;
      const coincideStock = !filtros.soloDisponibles || p.stock > 0;
      return coincideColeccion && coincideStock;
    });

    el("conteo").textContent = visibles.length + (visibles.length === 1 ? " modelo" : " modelos");
    el("aviso").hidden = true;

    if (visibles.length === 0) {
      el("grilla").innerHTML = "";
      mostrarAviso("No hay modelos con estos filtros. Prueba con otra colección.");
      return;
    }

    el("grilla").innerHTML = visibles.map(function (p) {
      const estado = estadoDe(p);
      const insignia = estado.clave === "disponible"
        ? ""
        : '<span class="estado estado--' + estado.clave + '">' + estado.texto + "</span>";
      return (
        "<li>" +
          '<a class="tarjeta-producto' + (estado.clave === "agotado" ? " tarjeta-producto--agotado" : "") +
            '" href="producto.html?id=' + encodeURIComponent(p.id) + '">' +
            '<div class="tarjeta tarjeta-producto__img">' +
              '<img src="' + rutaFoto(p, 1) + '" alt="" width="1000" height="1000" loading="lazy">' +
              insignia +
            "</div>" +
            '<h3 class="tarjeta-producto__nombre">' + esc(p.nombre) + "</h3>" +
            '<p class="tarjeta-producto__precio">' + formatoPrecio(p.precio) + "</p>" +
          "</a>" +
        "</li>"
      );
    }).join("");
  }

  iniciar();
})();
