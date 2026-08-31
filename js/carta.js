/* ==========================================================================
   CARTA.JS
   ==========================================================================
   Controla la Seccion 4 de la landing: el sobre animado y la carta.

   Secuencia completa al tocar el sobre:
   1. La solapa del sobre se abre (rotacion 3D via Web Animations API).
   2. El papel emerge desde dentro y se acomoda, mientras el sobre se
      desvanece hacia el fondo.
   3. Pausa de silencio (~1s), como si se terminara de desplegar.
   4. Los parrafos aparecen progresivamente, uno por uno.

   Nota tecnica: la rotacion 3D de la solapa necesita una "perspectiva"
   en su elemento padre. En vez de agregar esa propiedad al CSS ya
   aprobado, se aplica aqui mismo por JavaScript (elemento.style.
   perspective) solo cuando esta seccion se inicializa.

   Depende de:
   - data.js (textos.carta)
   - utils.js (esperar)
   - IDs de index.html: sobre-carta, sobre-texto-ayuda, papel-carta,
     papel-carta-parrafos, papel-carta-firma
   ========================================================================== */

import { textos } from "./data.js";
import { esperar } from "./utils.js";

const DURACION_SOLAPA_MS = 700;
const DURACION_PAPEL_MS = 1300;
const DURACION_PAUSA_MS = 1000;
const DURACION_PARRAFO_MS = 600;
const RETRASO_ENTRE_PARRAFOS_MS = 300;

const EASING_SUAVE = "cubic-bezier(0.22, 1, 0.36, 1)"; // equivalente a --easing-suave


/**
 * initCarta
 * --------------------------------------------------------------------
 * Punto de entrada de la seccion de la carta. Se espera que main.js
 * la invoque una sola vez, cuando la landing page se vuelve visible.
 */
export function initCarta() {
  const sobreEl = document.getElementById("sobre-carta");
  const solapaEl = sobreEl ? sobreEl.querySelector(".sobre__solapa") : null;
  const textoAyudaEl = document.getElementById("sobre-texto-ayuda");
  const papelEl = document.getElementById("papel-carta");
  const parrafosContenedor = document.getElementById("papel-carta-parrafos");
  const firmaEl = document.getElementById("papel-carta-firma");

  if (!sobreEl || !papelEl || !parrafosContenedor) return;

  // --- Texto personalizable desde data.js ---
  if (textoAyudaEl) {
    textoAyudaEl.textContent = textos.carta.textoAyudaSobre;
  }
  if (firmaEl) {
    firmaEl.textContent = textos.carta.firma;
  }

  // Se pre-construyen los parrafos ocultos (opacity 0), listos para
  // revelarse progresivamente cuando el usuario abra el sobre. Se
  // usa estilo inline en vez de una clase CSS nueva, para no
  // modificar los archivos CSS ya aprobados.
  const parrafosEls = textos.carta.parrafos.map((texto) => {
    const parrafo = document.createElement("p");
    parrafo.textContent = texto;
    parrafo.style.opacity = "0";
    parrafosContenedor.appendChild(parrafo);
    return parrafo;
  });

  if (firmaEl) {
    firmaEl.style.opacity = "0";
  }

  let abierta = false; // evita que la secuencia se dispare mas de una vez

  sobreEl.addEventListener("click", () => {
    if (abierta) return;
    abierta = true;
    abrirSobre();
  });

  /**
   * abrirSobre
   * Ejecuta la secuencia completa de apertura, de principio a fin.
   */
  async function abrirSobre() {
    // --- 1. La solapa se abre ---
    if (solapaEl) {
      sobreEl.style.perspective = "600px";
      solapaEl.style.transformStyle = "preserve-3d";

      const animacionSolapa = solapaEl.animate(
        [{ transform: "rotateX(0deg)" }, { transform: "rotateX(-160deg)" }],
        { duration: DURACION_SOLAPA_MS, easing: EASING_SUAVE, fill: "forwards" }
      );
      await animacionSolapa.finished;
    }

    // --- 2. El papel emerge mientras el sobre se desvanece ---
    papelEl.hidden = false;

    const animacionPapel = papelEl.animate(
      [
        { transform: "translateY(40px) scale(0.92)", opacity: 0 },
        { transform: "translateY(0) scale(1)", opacity: 1 }
      ],
      { duration: DURACION_PAPEL_MS, easing: EASING_SUAVE, fill: "forwards" }
    );

    const animacionSobreSalida = sobreEl.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0, transform: "scale(0.92)" }
      ],
      { duration: DURACION_SOLAPA_MS, easing: "ease-out", fill: "forwards" }
    );

    await Promise.all([animacionPapel.finished, animacionSobreSalida.finished]);
    sobreEl.hidden = true;

    // --- 3. Pausa de silencio, como si se terminara de desplegar ---
    await esperar(DURACION_PAUSA_MS);

    // --- 4. Los parrafos aparecen progresivamente, uno por uno ---
    for (const parrafo of parrafosEls) {
      parrafo.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)" }
        ],
        { duration: DURACION_PARRAFO_MS, easing: "ease-out", fill: "forwards" }
      );
      await esperar(RETRASO_ENTRE_PARRAFOS_MS);
    }

    // La firma aparece al final, despues del ultimo parrafo.
    if (firmaEl) {
      firmaEl.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)" }
        ],
        { duration: DURACION_PARRAFO_MS, easing: "ease-out", fill: "forwards" }
      );
    }
  }
}
