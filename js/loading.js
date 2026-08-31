/* ==========================================================================
   LOADING.JS
   ==========================================================================
   Controla la Pantalla 1: Carga.

   Secuencia completa:
   1. Aplica el texto personalizable y protege la imagen de personaje.
   2. Anima la barra de progreso de 0% a 100% durante DURACION_BARRA_MS.
   3. Pequeño "salto" de celebracion del personaje al completarse.
   4. Dispara la lluvia de personajes y espera a que termine.
   5. Hace fade de toda la pantalla de carga y revela la pantalla
      del codigo (su logica interactiva se implementa en codigo.js).

   Depende de:
   - data.js (textos.pantallaCarga)
   - utils.js (cargarImagenSegura, esperar)
   - lluvia.js (iniciarLluvia)
   ========================================================================== */

import { textos } from "./data.js";
import { cargarImagenSegura, esperar } from "./utils.js";
import { iniciarLluvia } from "./lluvia.js";

const DURACION_BARRA_MS = 2600; // dentro del rango de 2.5 a 3s acordado
const DURACION_SALTO_MS = 500;
const DURACION_FADE_MS = 600;


/**
 * initLoading
 * --------------------------------------------------------------------
 * Punto de entrada de la pantalla de carga. Se espera que main.js la
 * invoque una sola vez, apenas el DOM esta listo.
 *
 * @returns {Promise<void>} resuelve cuando la pantalla de carga ya
 *          fue ocultada y la pantalla del codigo quedo visible.
 */
export async function initLoading() {
  const pantallaCarga = document.getElementById("pantalla-carga");
  const personaje = document.getElementById("carga-personaje");
  const barraRelleno = document.getElementById("barra-progreso-relleno");
  const textoCarga = document.getElementById("texto-carga");
  const pantallaCodigo = document.getElementById("pantalla-codigo");

  // Si por algun motivo el HTML no tiene la pantalla de carga, no
  // tiene sentido continuar (evita errores en cascada).
  if (!pantallaCarga) return;

  // Protege la imagen de personaje opcional (se oculta sola si el
  // archivo todavia no fue agregado por el usuario).
  cargarImagenSegura(personaje);

  // Texto personalizable desde data.js.
  if (textoCarga) {
    textoCarga.textContent = textos.pantallaCarga.texto;
  }

  // --- Animacion de la barra de progreso (0% -> 100%) ---
  if (barraRelleno) {
    barraRelleno.style.transition = `width ${DURACION_BARRA_MS}ms linear`;
    // Forzamos un reflow para asegurar que el navegador registre el
    // estado inicial (0%) antes de aplicar la transicion a 100%.
    void barraRelleno.offsetWidth;
    barraRelleno.style.width = "100%";
  }

  await esperar(DURACION_BARRA_MS);

  // --- Pequeño salto de celebracion del personaje ---
  // Se usa la Web Animations API (elemento.animate) en vez de una
  // clase CSS nueva, para no tener que tocar los archivos CSS ya
  // aprobados solo por este detalle puntual.
  if (personaje && personaje.style.display !== "none") {
    const animacionSalto = personaje.animate(
      [
        { transform: "translateY(0) scale(1)" },
        { transform: "translateY(-10px) scale(1.05)" },
        { transform: "translateY(0) scale(1)" }
      ],
      { duration: DURACION_SALTO_MS, easing: "ease-out" }
    );
    await animacionSalto.finished;
  }

  // --- Lluvia de personajes celebrando el fin de la carga ---
  await iniciarLluvia();

  // --- Fade de salida de toda la pantalla de carga ---
  const animacionFade = pantallaCarga.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: DURACION_FADE_MS, easing: "ease-out", fill: "forwards" }
  );
  await animacionFade.finished;

  pantallaCarga.hidden = true;

  // Revela la pantalla del codigo. Su comportamiento interactivo
  // (ingreso de digitos, validacion) se implementa en codigo.js.
  if (pantallaCodigo) {
    pantallaCodigo.hidden = false;
  }
}
