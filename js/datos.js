/* ==========================================================
   FUNCIONES COMPARTIDAS
   Cargar productos, formatear precios, calcular el estado
   y armar los enlaces de contacto.
   ========================================================== */

async function cargarProductos() {
  const respuesta = await fetch("data/productos.json");
  if (!respuesta.ok) throw new Error("No se pudo cargar data/productos.json");
  return respuesta.json();
}

function formatoPrecio(numero) {
  return "₡" + new Intl.NumberFormat("es-CR").format(numero);
}

// Devuelve { clave, texto } según las unidades disponibles
function estadoDe(producto) {
  if (producto.stock <= 0) return { clave: "agotado", texto: "Agotado" };
  if (producto.stock <= CONFIG.pocasUnidades) {
    return {
      clave: "pocas",
      texto: producto.stock === 1 ? "Queda 1" : "Quedan " + producto.stock
    };
  }
  return { clave: "disponible", texto: "Disponible" };
}

// Convención de fotos: img/productos/<id>/1.webp, 2.webp, ...
function rutaFoto(producto, numero) {
  return "img/productos/" + producto.id + "/" + numero + ".webp";
}

function enlaceWhatsApp(mensaje) {
  return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(mensaje);
}

function enlaceInstagram() {
  return CONFIG.instagram ? "https://ig.me/m/" + CONFIG.instagram : "";
}

// Evita que comillas o símbolos del JSON rompan el HTML
function esc(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
