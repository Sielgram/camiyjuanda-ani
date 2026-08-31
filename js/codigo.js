/* ==========================================================================
   CODIGO.JS
   ==========================================================================
   Controla la Pantalla 2: ingreso del codigo de 4 digitos, con el
   sistema de circulos estilo pantalla de bloqueo de iPhone.

   Estrategia tecnica: se usa un <input> real (id="input-codigo"),
   invisible pero funcional, superpuesto sobre toda la tarjeta (ver
   .input-codigo-oculto en styles.css). Esto permite aprovechar el
   teclado numerico nativo del dispositivo (mobile) o el teclado
   fisico (PC) sin mostrar un campo de texto tradicional en pantalla
   -- el usuario solo ve los 4 circulos llenandose.

   Depende de:
   - data.js (codigoAcceso, textos.pantallaCodigo)
   - utils.js (esperar)
   - IDs de index.html: pantalla-codigo, titulo-codigo, circulos-codigo,
     input-codigo, mensaje-codigo, pantalla-puzzle
   - Clases de styles.css/animations.css: circulo-codigo--lleno,
     circulos-codigo--error (dispara @keyframes shake), 
     circulos-codigo--exito (dispara @keyframes brillo),
     pantalla-codigo__tarjeta--pulso
   ========================================================================== */

import { codigoAcceso, textos } from "./data.js";
import { esperar } from "./utils.js";

const LONGITUD_CODIGO = 4;
const DURACION_ERROR_MS = 1000;  // tiempo que se muestra el estado de error antes de limpiar
const DURACION_EXITO_MS = 500;   // pequeña pausa tras el brillo de exito antes de pasar al puzzle


/**
 * initCodigo
 * --------------------------------------------------------------------
 * Punto de entrada de la pantalla del codigo. Se espera que main.js
 * la invoque una sola vez, cuando esta pantalla se vuelve visible
 * (es decir, justo despues de que termina la pantalla de carga).
 */
export function initCodigo() {
  const pantallaCodigo = document.getElementById("pantalla-codigo");
  const tarjeta = pantallaCodigo
    ? pantallaCodigo.querySelector(".pantalla-codigo__tarjeta")
    : null;
  const titulo = document.getElementById("titulo-codigo");
  const circulosContenedor = document.getElementById("circulos-codigo");
  const circulos = circulosContenedor
    ? Array.from(circulosContenedor.querySelectorAll(".circulo-codigo"))
    : [];
  const input = document.getElementById("input-codigo");
  const mensaje = document.getElementById("mensaje-codigo");
  const pantallaPuzzle = document.getElementById("pantalla-puzzle");

  // Sin estos tres elementos no hay pantalla de codigo funcional --
  // evita errores en cascada si algo falta en el HTML.
  if (!pantallaCodigo || !input || !circulosContenedor) return;

  // Cuenta los intentos fallidos para ir alternando los mensajes de
  // aliento definidos en data.js, en vez de repetir siempre el mismo.
  let intentosFallidos = 0;

  // Evita que el usuario pueda disparar una segunda validacion
  // mientras la animacion de error o exito todavia esta en curso.
  let bloqueado = false;

  // --- Texto personalizable desde data.js ---
  if (titulo) {
    titulo.textContent = textos.pantallaCodigo.titulo;
  }

  /**
   * Mantiene el input enfocado para que el teclado numerico este
   * siempre listo. En mobile, algunos navegadores solo abren el
   * teclado si el foco ocurre dentro de una interaccion directa del
   * usuario -- por eso ademas escuchamos el click sobre la tarjeta
   * completa como respaldo.
   */
  const enfocarInput = () => {
    if (!pantallaCodigo.hidden) {
      input.focus();
    }
  };

  enfocarInput();
  if (tarjeta) {
    tarjeta.addEventListener("click", enfocarInput);
  }
  input.addEventListener("blur", () => {
    // Pequeño retraso para no competir con el propio evento de click
    // que a veces dispara el blur justo antes.
    window.setTimeout(enfocarInput, 50);
  });

  /**
   * actualizarCirculos
   * Sincroniza el estado visual de los 4 circulos con la cantidad de
   * digitos actualmente escritos.
   * @param {string} valor - digitos ingresados hasta el momento.
   */
  function actualizarCirculos(valor) {
    circulos.forEach((circulo, indice) => {
      circulo.classList.toggle("circulo-codigo--lleno", indice < valor.length);
    });
  }

  /**
   * mostrarExito
   * Brillo en los circulos + pulso en la tarjeta, y despues de una
   * breve pausa, transicion automatica hacia el rompecabezas.
   */
  async function mostrarExito() {
    circulosContenedor.classList.add("circulos-codigo--exito");
    if (tarjeta) {
      tarjeta.classList.add("pantalla-codigo__tarjeta--pulso");
    }

    await esperar(DURACION_EXITO_MS);

    pantallaCodigo.hidden = true;
    if (pantallaPuzzle) {
      pantallaPuzzle.hidden = false;
    }
  }

  /**
   * mostrarError
   * Shake sutil en los circulos + mensaje tierno con caritas, y
   * despues de ~1 segundo, limpieza automatica para reintentar.
   */
  async function mostrarError() {
    const mensajes = textos.pantallaCodigo.mensajesError;
    const indice = Math.min(intentosFallidos, mensajes.length - 1);

    if (mensaje) {
      mensaje.textContent = mensajes[indice];
    }
    intentosFallidos++;

    circulosContenedor.classList.add("circulos-codigo--error");

    await esperar(DURACION_ERROR_MS);

    circulosContenedor.classList.remove("circulos-codigo--error");
    input.value = "";
    actualizarCirculos("");
  }

  /**
   * validarCodigo
   * Se dispara automaticamente al llegar al 4to digito. Compara
   * contra data.js -> codigoAcceso y deriva a exito o error.
   * @param {string} valor
   */
  async function validarCodigo(valor) {
    bloqueado = true;

    if (valor === codigoAcceso) {
      await mostrarExito();
    } else {
      await mostrarError();
    }

    bloqueado = false;
  }

  // --- Escucha de la entrada real del usuario ---
  input.addEventListener("input", () => {
    if (bloqueado) return;

    // Se conservan unicamente digitos y se limita a 4 caracteres,
    // sin importar si el dispositivo es mobile (teclado numerico) o
    // PC (teclado fisico, donde podrian escribirse letras por error).
    const valor = input.value.replace(/\D/g, "").slice(0, LONGITUD_CODIGO);
    input.value = valor;

    actualizarCirculos(valor);

    if (valor.length === LONGITUD_CODIGO) {
      validarCodigo(valor);
    }
  });

  // Estado inicial: los 4 circulos vacios.
  actualizarCirculos("");
}
