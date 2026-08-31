/* ==========================================================================
   COUNTDOWN.JS
   ==========================================================================
   Controla la Seccion 2 de la landing: el contador de tiempo juntos.

   El calculo es CALENDARICO (no una simple division de milisegundos):
   los años, meses y dias se obtienen restando fechas reales campo a
   campo y "pidiendo prestado" del campo superior cuando un valor da
   negativo -- el mismo metodo que se usa para calcular una edad. Asi,
   "2 años" siempre corresponde a 2 años calendario reales, sin
   importar meses de 28, 30 o 31 dias ni años bisiestos.

   Depende de:
   - data.js (datosPareja, textos.contador)
   - utils.js (formatearNumero)
   - IDs de index.html: contador-frase, contador-anios, contador-meses,
     contador-dias, contador-horas, contador-minutos, contador-segundos,
     contador-frase-final
   ========================================================================== */

import { datosPareja, textos } from "./data.js";
import { formatearNumero } from "./utils.js";

const DURACION_TICK_MS = 200; // debe coincidir con @keyframes "tick" de animations.css


/**
 * initCountdown
 * --------------------------------------------------------------------
 * Punto de entrada del contador. Se espera que main.js la invoque una
 * sola vez, cuando la landing page se vuelve visible.
 */
export function initCountdown() {
  const fraseEl = document.getElementById("contador-frase");
  const anisEl = document.getElementById("contador-anios");
  const mesesEl = document.getElementById("contador-meses");
  const diasEl = document.getElementById("contador-dias");
  const horasEl = document.getElementById("contador-horas");
  const minutosEl = document.getElementById("contador-minutos");
  const segundosEl = document.getElementById("contador-segundos");
  const fraseFinalEl = document.getElementById("contador-frase-final");

  // Si falta el elemento base, no tiene sentido seguir.
  if (!anisEl) return;

  // --- Textos personalizables desde data.js ---
  if (fraseEl) fraseEl.textContent = textos.contador.frase;
  if (fraseFinalEl) fraseFinalEl.textContent = textos.contador.fraseFinal;

  const fechaInicio = new Date(datosPareja.fechaInicio);

  /**
   * calcularDiferenciaCalendarica
   * Calcula, a partir de "fechaInicio" y el momento actual, la
   * diferencia en años/meses/dias/horas/minutos/segundos de forma
   * calendarica real.
   * @returns {{anios:number, meses:number, dias:number, horas:number, minutos:number, segundos:number}}
   */
  function calcularDiferenciaCalendarica() {
    const ahora = new Date();

    let anios = ahora.getFullYear() - fechaInicio.getFullYear();
    let meses = ahora.getMonth() - fechaInicio.getMonth();
    let dias = ahora.getDate() - fechaInicio.getDate();
    let horas = ahora.getHours() - fechaInicio.getHours();
    let minutos = ahora.getMinutes() - fechaInicio.getMinutes();
    let segundos = ahora.getSeconds() - fechaInicio.getSeconds();

    if (segundos < 0) {
      segundos += 60;
      minutos--;
    }
    if (minutos < 0) {
      minutos += 60;
      horas--;
    }
    if (horas < 0) {
      horas += 24;
      dias--;
    }
    if (dias < 0) {
      // Cantidad de dias del mes inmediatamente anterior al mes
      // actual (dia 0 del mes en curso = ultimo dia del mes previo).
      const ultimoDiaMesAnterior = new Date(ahora.getFullYear(), ahora.getMonth(), 0).getDate();
      dias += ultimoDiaMesAnterior;
      meses--;
    }
    if (meses < 0) {
      meses += 12;
      anios--;
    }

    return { anios, meses, dias, horas, minutos, segundos };
  }

  /**
   * actualizarConTick
   * Actualiza el texto de un elemento SOLO si cambio respecto al
   * valor anterior, y en ese caso reproduce una pequeña animacion de
   * "tick" (equivalente al @keyframes tick de animations.css,
   * aplicada aqui via Web Animations API para no depender de una
   * clase CSS adicional).
   * @param {HTMLElement|null} elemento
   * @param {string} nuevoTexto
   */
  function actualizarConTick(elemento, nuevoTexto) {
    if (!elemento || elemento.textContent === nuevoTexto) return;

    elemento.textContent = nuevoTexto;
    elemento.animate(
      [
        { opacity: 0.4, transform: "translateY(4px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      { duration: DURACION_TICK_MS, easing: "ease-out" }
    );
  }

  /**
   * actualizarContadorEnPantalla
   * Recalcula la diferencia y refleja los 6 valores en el DOM.
   */
  function actualizarContadorEnPantalla() {
    const { anios, meses, dias, horas, minutos, segundos } = calcularDiferenciaCalendarica();

    actualizarConTick(anisEl, String(anios));
    actualizarConTick(mesesEl, String(meses));
    actualizarConTick(diasEl, String(dias));
    actualizarConTick(horasEl, formatearNumero(horas));
    actualizarConTick(minutosEl, formatearNumero(minutos));
    actualizarConTick(segundosEl, formatearNumero(segundos));
  }

  // Primer render inmediato (no esperar 1 segundo para ver algo en pantalla)
  actualizarContadorEnPantalla();

  // Actualizacion en vivo, cada segundo.
  window.setInterval(actualizarContadorEnPantalla, 1000);
}
