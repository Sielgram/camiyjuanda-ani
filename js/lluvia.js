/* ==========================================================================
   LLUVIA.JS
   ==========================================================================
   Componente reutilizable: la "lluvia de personajes" (Pompompurin y
   Macaroon cayendo lentamente). Se usa en dos momentos del sitio:
   al terminar la pantalla de carga, y al completar el rompecabezas.

   Depende de:
   - utils.js (cargarImagenSegura, esperar)
   - #lluvia-personajes en index.html (contenedor ya preparado en CSS
     con position: fixed e inset: 0, ver .lluvia-personajes en styles.css)
   - @keyframes "caida" en animations.css (controla el movimiento)
   ========================================================================== */

import { cargarImagenSegura, esperar } from "./utils.js";

/* Imagenes por defecto de la lluvia. Si en algun momento se quisiera
   usar otro par de imagenes (por ejemplo, distintas a las de la
   pantalla de carga), se puede pasar un arreglo propio en
   opciones.imagenes al llamar a iniciarLluvia(). */
const IMAGENES_LLUVIA_POR_DEFECTO = [
  "assets/characters/loading-pompompurin.png",
  "assets/characters/loading-macaroon.png"
];

const CANTIDAD_POR_DEFECTO = 10;   // entre 8 y 12, segun el diseño aprobado
const STAGGER_MS = 150;             // separacion entre la aparicion de cada elemento
const DURACION_MIN_MS = 4000;       // duracion minima de caida de un elemento
const DURACION_MAX_MS = 7000;       // duracion maxima de caida de un elemento
const ANCHO_MIN_PX = 88;            // variacion de tamaño -> sensacion de profundidad
const ANCHO_MAX_PX = 108;


/**
 * iniciarLluvia
 * --------------------------------------------------------------------
 * Genera una cantidad moderada de elementos que caen lentamente
 * desde arriba del viewport, con oscilacion lateral y rotacion
 * (definidas en el keyframe "caida"), y limpia el contenedor cuando
 * todos terminaron de caer.
 *
 * Es una funcion async: se puede usar con "await iniciarLluvia()"
 * para esperar a que la lluvia completa termine antes de continuar
 * con el siguiente paso de una secuencia (ver loading.js).
 *
 * @param {Object} [opciones]
 * @param {string}   [opciones.contenedorId] - id del contenedor en el DOM.
 * @param {number}   [opciones.cantidad]     - cantidad de elementos a generar.
 * @param {string[]} [opciones.imagenes]     - rutas de imagenes a alternar.
 * @returns {Promise<void>}
 */
export async function iniciarLluvia(opciones = {}) {
  const {
    contenedorId = "lluvia-personajes",
    cantidad = CANTIDAD_POR_DEFECTO,
    imagenes = IMAGENES_LLUVIA_POR_DEFECTO
  } = opciones;

  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) return;

  // Por si iniciarLluvia() se llama mas de una vez en la misma
  // sesion (carga + puzzle), nos aseguramos de empezar limpio.
  contenedor.innerHTML = "";

  let tiempoTotalNecesarioMs = 0;

  for (let i = 0; i < cantidad; i++) {
    const item = document.createElement("img");
    item.src = imagenes[i % imagenes.length];
    item.alt = "";
    item.setAttribute("aria-hidden", "true");
    item.className = "lluvia-personajes__item";

    // Posicion horizontal aleatoria a lo ancho del contenedor.
    const posicionHorizontal = Math.random() * 90; // 0% a 90%
    item.style.left = `${posicionHorizontal}%`;

    // Tamaño ligeramente distinto por elemento -> sensacion de
    // profundidad (mas grande = mas "cerca"; mas chico = mas "lejos").
    const ancho = ANCHO_MIN_PX + Math.random() * (ANCHO_MAX_PX - ANCHO_MIN_PX);
    item.style.width = `${ancho}px`;

    // Duracion y retraso individuales, para que no caigan todas a la
    // vez ni a la misma velocidad (aparicion escalonada).
    const duracion = DURACION_MIN_MS + Math.random() * (DURACION_MAX_MS - DURACION_MIN_MS);
    const retraso = i * STAGGER_MS + Math.random() * 100;

    item.style.animationDuration = `${duracion}ms`;
    item.style.animationDelay = `${retraso}ms`;

    // Si el archivo de imagen todavia no fue agregado por el
    // usuario, este elemento se oculta solo sin romper a los demas.
    cargarImagenSegura(item);

    contenedor.appendChild(item);

    tiempoTotalNecesarioMs = Math.max(tiempoTotalNecesarioMs, duracion + retraso);
  }

  // Esperamos a que el elemento con mayor duracion+retraso termine
  // de caer (mas un pequeño margen) antes de limpiar el contenedor.
  await esperar(tiempoTotalNecesarioMs + 300);

  contenedor.innerHTML = "";
}
