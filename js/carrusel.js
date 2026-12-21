/* ==========================================================
   CARRUSEL (usado por el inicio y por la galería del producto)

   - El deslizamiento con el dedo lo hace el navegador (scroll-snap en CSS).
   - Este archivo agrega: arrastre con mouse, flechas, puntos o miniaturas
     como indicadores, y avisa cuando cambia la diapositiva activa.

   Opciones:
     pista        (obligatorio) contenedor con las diapositivas como hijos directos
     puntos       contenedor donde crear puntos indicadores automáticamente
     indicadores  lista de botones ya existentes (por ejemplo, miniaturas)
     anterior / siguiente   botones de flecha
     alCambiar    función(indice) que se llama al cambiar de diapositiva

   Devuelve { irA(indice, instantaneo), indice() }
   ========================================================== */
function iniciarCarrusel(opciones) {
  const pista = opciones.pista;
  const slides = Array.from(pista.children);
  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let indicadores = opciones.indicadores || [];
  let actual = -1;

  if (slides.length === 0) {
    return { irA: function () {}, indice: function () { return 0; } };
  }

  // ---------- Posiciones (todo se calcula respecto al CENTRO de cada diapositiva) ----------
  function centroDe(slide) {
    return slide.offsetLeft + slide.offsetWidth / 2;
  }

  function posicionPara(i) {
    const maximo = pista.scrollWidth - pista.clientWidth;
    const destino = centroDe(slides[i]) - pista.clientWidth / 2;
    return Math.max(0, Math.min(maximo, destino));
  }

  function indiceMasCercano() {
    const centro = pista.scrollLeft + pista.clientWidth / 2;
    let mejor = 0;
    let menorDistancia = Infinity;
    slides.forEach(function (slide, i) {
      const distancia = Math.abs(centroDe(slide) - centro);
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        mejor = i;
      }
    });
    return mejor;
  }

  function irA(i, instantaneo) {
    const destino = Math.max(0, Math.min(slides.length - 1, i));
    pista.scrollTo({
      left: posicionPara(destino),
      behavior: (instantaneo || reducirMovimiento) ? "auto" : "smooth"
    });
  }

  // ---------- Indicadores (puntos o miniaturas) ----------
  if (indicadores.length === 0 && opciones.puntos) {
    indicadores = slides.map(function (_, i) {
      const punto = document.createElement("button");
      punto.type = "button";
      punto.className = "hero__punto";
      punto.setAttribute("aria-label", "Ir al modelo " + (i + 1));
      opciones.puntos.appendChild(punto);
      return punto;
    });
  }
  indicadores.forEach(function (indicador, i) {
    indicador.addEventListener("click", function () { irA(i); });
  });

  function actualizar() {
    const i = indiceMasCercano();
    if (i === actual) return;
    actual = i;
    indicadores.forEach(function (indicador, n) {
      if (n === i) indicador.setAttribute("aria-current", "true");
      else indicador.removeAttribute("aria-current");
    });
    if (opciones.anterior) opciones.anterior.disabled = i === 0;
    if (opciones.siguiente) opciones.siguiente.disabled = i === slides.length - 1;
    if (opciones.alCambiar) opciones.alCambiar(i);
  }

  let pendiente = false;
  pista.addEventListener("scroll", function () {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () {
      actualizar();
      pendiente = false;
    });
  }, { passive: true });

  window.addEventListener("resize", function () {
    if (actual >= 0) irA(actual, true);
  });

  // ---------- Flechas ----------
  if (opciones.anterior) opciones.anterior.addEventListener("click", function () { irA(actual - 1); });
  if (opciones.siguiente) opciones.siguiente.addEventListener("click", function () { irA(actual + 1); });

  // ---------- Arrastre con el MOUSE (con el dedo el navegador ya lo hace solo) ----------
  let arrastrando = false;
  let seMovio = false;
  let suprimirClick = false;
  let inicioX = 0;
  let inicioScroll = 0;
  let indiceInicial = 0;

  pista.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    arrastrando = true;
    seMovio = false;
    inicioX = e.clientX;
    inicioScroll = pista.scrollLeft;
    indiceInicial = indiceMasCercano();
  });

  window.addEventListener("pointermove", function (e) {
    if (!arrastrando) return;
    const dx = e.clientX - inicioX;
    if (!seMovio && Math.abs(dx) > 5) {
      seMovio = true;
      pista.classList.add("arrastrando");   // desactiva el "imán" mientras se arrastra
    }
    if (seMovio) pista.scrollLeft = inicioScroll - dx;
  });

  function soltar(e) {
    if (!arrastrando) return;
    arrastrando = false;
    if (!seMovio) return;

    // Evita que al soltar se abra el enlace de la diapositiva
    suprimirClick = true;
    setTimeout(function () { suprimirClick = false; }, 0);

    // Destino: la diapositiva más cercana; un "empujón" rápido avanza una
    const dx = e.clientX - inicioX;
    let destino = indiceMasCercano();
    if (destino === indiceInicial && Math.abs(dx) > 40) {
      destino = indiceInicial + (dx < 0 ? 1 : -1);
    }
    irA(destino);

    // Reactiva el "imán" cuando termina la animación
    let liberado = false;
    function liberar() {
      if (liberado) return;
      liberado = true;
      pista.classList.remove("arrastrando");
      pista.removeEventListener("scrollend", liberar);
    }
    pista.addEventListener("scrollend", liberar);
    setTimeout(liberar, 700);
  }
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);

  pista.addEventListener("click", function (e) {
    if (suprimirClick) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // Sin esto el navegador intenta "arrastrar" la imagen o el enlace como un archivo
  pista.addEventListener("dragstart", function (e) { e.preventDefault(); });

  // ---------- Un solo elemento: sin navegación ----------
  if (slides.length < 2) {
    if (opciones.puntos) opciones.puntos.hidden = true;
    if (opciones.anterior) opciones.anterior.hidden = true;
    if (opciones.siguiente) opciones.siguiente.hidden = true;
  }

  actualizar();

  return {
    irA: irA,
    indice: function () { return actual; }
  };
}
