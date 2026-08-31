/* ==========================================================================
   GALLERY.JS
   ==========================================================================
   Controla la Seccion 3 de la landing: el collage tipo album, y su
   lightbox asociado para ver cada foto ampliada.

   Cada foto de data.js -> galeria se renderiza con su estilo visual
   (polaroid / cinta / borde-simple) y su rotacion (izq / der / recta),
   usando exclusivamente clases ya definidas en styles.css -- este
   modulo no inventa estilos nuevos, solo los aplica segun los datos.

   Depende de:
   - data.js (galeria)
   - IDs de index.html: collage-contenedor, lightbox, lightbox-imagen,
     lightbox-cerrar
   - Clases de styles.css: foto-collage, foto-collage--polaroid/cinta/
     borde-simple, foto-collage--rotar-izq/rotar-der/recta
   ========================================================================== */

import { galeria } from "./data.js";

/* Traduce el valor de "rotacion" de data.js a la clase modificadora
   correspondiente definida en styles.css. */
const CLASE_ROTACION = {
  izq: "foto-collage--rotar-izq",
  der: "foto-collage--rotar-der",
  recta: "foto-collage--recta"
};


/**
 * initGallery
 * --------------------------------------------------------------------
 * Punto de entrada del collage. Se espera que main.js la invoque una
 * sola vez, cuando la landing page se vuelve visible.
 */
export function initGallery() {
  const contenedor = document.getElementById("collage-contenedor");
  const lightbox = document.getElementById("lightbox");
  const lightboxImagen = document.getElementById("lightbox-imagen");
  const lightboxCerrar = document.getElementById("lightbox-cerrar");

  if (!contenedor) return;

  contenedor.innerHTML = "";

  galeria.forEach((foto) => {
    const figura = document.createElement("figure");

    // Clase base + variante de estilo (polaroid / cinta / borde-simple)
    figura.classList.add("foto-collage", `foto-collage--${foto.estilo}`);

    // Clase de rotacion, si el valor es reconocido
    const claseRotacion = CLASE_ROTACION[foto.rotacion];
    if (claseRotacion) {
      figura.classList.add(claseRotacion);
    }

    const img = document.createElement("img");
    img.src = foto.src;
    img.alt = foto.alt || "";
    img.loading = "lazy";

    // Si la foto todavia no fue agregada por el usuario, se oculta la
    // tarjeta COMPLETA (marco + imagen rota), no solo la imagen --
    // asi el collage no muestra marcos vacios mientras faltan fotos.
    img.addEventListener(
      "error",
      () => {
        figura.style.display = "none";
      },
      { once: true }
    );

    figura.appendChild(img);

    // Abre el lightbox al tocar/clickear la foto.
    figura.addEventListener("click", () => abrirLightbox(foto.src, foto.alt));

    contenedor.appendChild(figura);
  });

  /* ------------------------------------------------------------------
     LIGHTBOX
     ------------------------------------------------------------------ */

  function abrirLightbox(src, alt) {
    if (!lightbox || !lightboxImagen) return;
    lightboxImagen.src = src;
    lightboxImagen.alt = alt || "";
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    // Evita que el fondo de la pagina se desplace mientras el
    // lightbox esta abierto.
    document.body.style.overflow = "hidden";
  }

  function cerrarLightbox() {
    if (!lightbox || !lightboxImagen) return;
    lightbox.hidden = true;
    lightbox.setAttribute("aria-hidden", "true");
    lightboxImagen.src = "";
    document.body.style.overflow = "";
  }

  if (lightboxCerrar) {
    lightboxCerrar.addEventListener("click", cerrarLightbox);
  }

  if (lightbox) {
    // Cierra tambien al tocar el fondo oscuro (fuera de la imagen).
    lightbox.addEventListener("click", (evento) => {
      if (evento.target === lightbox) {
        cerrarLightbox();
      }
    });
  }

  // Cierra con la tecla Escape (comodidad para uso en PC).
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && lightbox && !lightbox.hidden) {
      cerrarLightbox();
    }
  });
}
