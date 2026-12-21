/* ==========================================================
   CARRUSEL
   El deslizamiento lo hace el CSS (scroll-snap). Este archivo solo
   se encarga de los puntos indicadores y de las flechas (desktop).
   ========================================================== */
function iniciarCarrusel(opciones) {
  const pista = opciones.pista;
  const slides = Array.from(pista.children);
  if (slides.length === 0) return;

  function margenIzquierdo() {
    return parseFloat(getComputedStyle(pista).scrollPaddingLeft) || 0;
  }

  function indiceActivo() {
    const alFinal = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 2;
    if (alFinal) return slides.length - 1;
    let mejor = 0;
    let menorDistancia = Infinity;
    slides.forEach(function (slide, i) {
      const distancia = Math.abs(slide.offsetLeft - margenIzquierdo() - pista.scrollLeft);
      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        mejor = i;
      }
    });
    return mejor;
  }

  function irA(indice) {
    const destino = Math.max(0, Math.min(slides.length - 1, indice));
    pista.scrollTo({ left: slides[destino].offsetLeft - margenIzquierdo(), behavior: "smooth" });
  }

  // Puntos
  const contenedorPuntos = opciones.puntos;
  const puntos = slides.map(function (_, i) {
    const punto = document.createElement("button");
    punto.type = "button";
    punto.className = "hero__punto";
    punto.setAttribute("aria-label", "Ir al modelo " + (i + 1));
    punto.addEventListener("click", function () { irA(i); });
    contenedorPuntos.appendChild(punto);
    return punto;
  });

  function actualizar() {
    const activo = indiceActivo();
    puntos.forEach(function (punto, i) {
      if (i === activo) punto.setAttribute("aria-current", "true");
      else punto.removeAttribute("aria-current");
    });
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
  window.addEventListener("resize", actualizar);

  // Flechas (solo se ven en pantallas grandes)
  opciones.anterior.addEventListener("click", function () { irA(indiceActivo() - 1); });
  opciones.siguiente.addEventListener("click", function () { irA(indiceActivo() + 1); });

  // Con un solo modelo no hace falta navegación
  if (slides.length < 2) {
    contenedorPuntos.hidden = true;
    opciones.anterior.hidden = true;
    opciones.siguiente.hidden = true;
  }

  actualizar();
}
