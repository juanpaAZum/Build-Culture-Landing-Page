/* ==========================================================
   GALERÍA DE FOTOS DEL PRODUCTO + VISOR CON ZOOM

   iniciarGaleria(contenedor, fotos, producto)
     - Foto principal deslizable (dedo o mouse), con flechas en desktop
     - Miniaturas en una sola fila con scroll horizontal
     - Al tocar la foto se abre un visor a pantalla completa donde se
       puede acercar (tocar o clic), mover la foto y pasar a la siguiente

   Requiere: datos.js (esc) y carrusel.js (iniciarCarrusel)
   ========================================================== */

const ICONO_FLECHA_IZQ = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
const ICONO_FLECHA_DER = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
const ICONO_CERRAR = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/></svg>';
const ICONO_LUPA = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>';

function iniciarGaleria(contenedor, fotos, producto) {
  const total = fotos.length;
  const nombre = esc(producto.nombre);

  // Proporción de las fotos de este producto: "1:1" (por defecto) o "3:4", etc.
  const proporcion = /^\d+:\d+$/.test(producto.proporcion || "")
    ? producto.proporcion.replace(":", " / ")
    : "1 / 1";
  contenedor.style.setProperty("--proporcion", proporcion);

  const slides = fotos.map(function (ruta, i) {
    return (
      '<div class="galeria__slide">' +
        '<button class="galeria__zoom" type="button" data-indice="' + i + '" aria-label="Ampliar foto ' + (i + 1) + " de " + total + '">' +
          '<img src="' + ruta + '" alt="' + nombre + ", foto " + (i + 1) + '"' +
            (i === 0 ? ' fetchpriority="high"' : (i > 1 ? ' loading="lazy"' : "")) + ">" +
        "</button>" +
      "</div>"
    );
  }).join("");

  const miniaturas = total > 1
    ? '<div class="galeria__miniaturas" role="group" aria-label="Fotos del modelo">' +
        fotos.map(function (ruta, i) {
          return '<button class="miniatura" type="button" aria-label="Ver foto ' + (i + 1) + '">' +
                 '<img src="' + ruta + '" alt="" width="200" height="200" loading="lazy"></button>';
        }).join("") +
      "</div>"
    : "";

  contenedor.innerHTML =
    '<div class="galeria__marco">' +
      '<div class="galeria__pista">' + slides + "</div>" +
      '<button class="galeria__flecha galeria__flecha--ant" type="button" aria-label="Foto anterior">' + ICONO_FLECHA_IZQ + "</button>" +
      '<button class="galeria__flecha galeria__flecha--sig" type="button" aria-label="Foto siguiente">' + ICONO_FLECHA_DER + "</button>" +
      '<span class="galeria__lupa" aria-hidden="true">' + ICONO_LUPA + "</span>" +
      (total > 1 ? '<span class="galeria__contador" aria-hidden="true">1 / ' + total + "</span>" : "") +
    "</div>" +
    miniaturas;

  const pista = contenedor.querySelector(".galeria__pista");
  const contador = contenedor.querySelector(".galeria__contador");
  const cajaMiniaturas = contenedor.querySelector(".galeria__miniaturas");
  const botonesMiniatura = Array.from(contenedor.querySelectorAll(".miniatura"));

  function centrarMiniatura(i) {
    if (!cajaMiniaturas || !botonesMiniatura[i]) return;
    const m = botonesMiniatura[i];
    cajaMiniaturas.scrollTo({
      left: m.offsetLeft - (cajaMiniaturas.clientWidth - m.offsetWidth) / 2,
      behavior: "smooth"
    });
  }

  const carrusel = iniciarCarrusel({
    pista: pista,
    indicadores: botonesMiniatura,
    anterior: contenedor.querySelector(".galeria__flecha--ant"),
    siguiente: contenedor.querySelector(".galeria__flecha--sig"),
    alCambiar: function (i) {
      if (contador) contador.textContent = (i + 1) + " / " + total;
      centrarMiniatura(i);
    }
  });

  // Tocar la foto abre el visor
  pista.addEventListener("click", function (e) {
    const boton = e.target.closest(".galeria__zoom");
    if (!boton) return;
    abrirVisor(fotos, Number(boton.dataset.indice), producto.nombre, function (ultima) {
      carrusel.irA(ultima, true);   // al cerrar, la galería queda en la última foto vista
    });
  });
}

/* ==========================================================
   VISOR A PANTALLA COMPLETA (se crea una sola vez, la primera vez que se usa)
   ========================================================== */
let visorCreado = null;

function obtenerVisor() {
  if (visorCreado) return visorCreado;

  const dialogo = document.createElement("dialog");
  dialogo.className = "visor";
  dialogo.setAttribute("aria-label", "Fotos ampliadas");
  dialogo.innerHTML =
    '<div class="visor__escenario"><img class="visor__img" alt="" draggable="false"></div>' +
    '<button class="visor__boton visor__cerrar" type="button" aria-label="Cerrar">' + ICONO_CERRAR + "</button>" +
    '<button class="visor__boton visor__flecha visor__flecha--ant" type="button" aria-label="Foto anterior">' + ICONO_FLECHA_IZQ + "</button>" +
    '<button class="visor__boton visor__flecha visor__flecha--sig" type="button" aria-label="Foto siguiente">' + ICONO_FLECHA_DER + "</button>" +
    '<p class="visor__info"><span class="visor__contador"></span><span class="visor__ayuda"></span></p>';
  document.body.appendChild(dialogo);

  const escenario = dialogo.querySelector(".visor__escenario");
  const imagen = dialogo.querySelector(".visor__img");
  const contador = dialogo.querySelector(".visor__contador");
  const ayuda = dialogo.querySelector(".visor__ayuda");
  const botonAnterior = dialogo.querySelector(".visor__flecha--ant");
  const botonSiguiente = dialogo.querySelector(".visor__flecha--sig");

  const estado = { fotos: [], indice: 0, nombre: "", alCerrar: null, zoom: false };

  function textoAyuda() {
    ayuda.textContent = estado.zoom
      ? "Arrastra para mover · toca para alejar"
      : "Toca la foto para acercar";
  }

  function quitarZoom() {
    estado.zoom = false;
    escenario.classList.remove("visor__escenario--zoom");
    escenario.scrollLeft = 0;
    escenario.scrollTop = 0;
    textoAyuda();
  }

  function ponerZoom(evento) {
    // Mantiene bajo el dedo/cursor el punto que se tocó
    const caja = imagen.getBoundingClientRect();
    const fx = (evento.clientX - caja.left) / caja.width;
    const fy = (evento.clientY - caja.top) / caja.height;
    estado.zoom = true;
    escenario.classList.add("visor__escenario--zoom");
    escenario.scrollLeft = fx * imagen.offsetWidth - escenario.clientWidth / 2;
    escenario.scrollTop = fy * imagen.offsetHeight - escenario.clientHeight / 2;
    textoAyuda();
  }

  function mostrar(i) {
    const total = estado.fotos.length;
    estado.indice = Math.max(0, Math.min(total - 1, i));
    imagen.src = estado.fotos[estado.indice];
    imagen.alt = estado.nombre + ", foto " + (estado.indice + 1);
    contador.textContent = (estado.indice + 1) + " / " + total;
    botonAnterior.disabled = estado.indice === 0;
    botonSiguiente.disabled = estado.indice === total - 1;
    botonAnterior.hidden = botonSiguiente.hidden = total < 2;
    quitarZoom();
  }

  // Clic: sobre la foto alterna el zoom; fuera de la foto cierra
  let suprimirClick = false;
  escenario.addEventListener("click", function (e) {
    if (suprimirClick) return;
    if (e.target === imagen) {
      if (estado.zoom) quitarZoom();
      else ponerZoom(e);
    } else {
      dialogo.close();
    }
  });

  // Con el mouse, cuando hay zoom, se puede arrastrar la foto para moverla
  let mover = null;
  escenario.addEventListener("pointerdown", function (e) {
    if (!estado.zoom || e.pointerType !== "mouse" || e.button !== 0) return;
    mover = { x: e.clientX, y: e.clientY, sx: escenario.scrollLeft, sy: escenario.scrollTop, seMovio: false };
  });
  window.addEventListener("pointermove", function (e) {
    if (!mover) return;
    const dx = e.clientX - mover.x;
    const dy = e.clientY - mover.y;
    if (!mover.seMovio && Math.hypot(dx, dy) > 5) {
      mover.seMovio = true;
      escenario.classList.add("visor__escenario--arrastrando");
    }
    if (mover.seMovio) {
      escenario.scrollLeft = mover.sx - dx;
      escenario.scrollTop = mover.sy - dy;
    }
  });
  window.addEventListener("pointerup", function () {
    if (!mover) return;
    if (mover.seMovio) {
      suprimirClick = true;
      setTimeout(function () { suprimirClick = false; }, 0);
    }
    escenario.classList.remove("visor__escenario--arrastrando");
    mover = null;
  });

  // Botones y teclado
  dialogo.querySelector(".visor__cerrar").addEventListener("click", function () { dialogo.close(); });
  botonAnterior.addEventListener("click", function () { mostrar(estado.indice - 1); });
  botonSiguiente.addEventListener("click", function () { mostrar(estado.indice + 1); });
  dialogo.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") mostrar(estado.indice - 1);
    if (e.key === "ArrowRight") mostrar(estado.indice + 1);
  });

  dialogo.addEventListener("close", function () {
    document.body.style.overflow = "";
    quitarZoom();
    if (estado.alCerrar) estado.alCerrar(estado.indice);
  });

  visorCreado = {
    abrir: function (fotos, indice, nombre, alCerrar) {
      estado.fotos = fotos;
      estado.nombre = nombre;
      estado.alCerrar = alCerrar;
      mostrar(indice);
      document.body.style.overflow = "hidden";
      dialogo.showModal();
    }
  };
  return visorCreado;
}

function abrirVisor(fotos, indice, nombre, alCerrar) {
  obtenerVisor().abrir(fotos, indice, nombre, alCerrar);
}
