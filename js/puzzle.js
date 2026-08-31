/* ==========================================================================
   PUZZLE.JS
   ==========================================================================
   Controla la Pantalla 3: rompecabezas deslizante (sliding puzzle 3x3).

   Enfoque tecnico del tablero:
   - Se crean 9 elementos DOM FIJOS (uno por celda de la grilla), que
     nunca cambian de posicion en el grid. Lo que cambia es el
     CONTENIDO de cada celda (su recorte de imagen de fondo), guardado
     en un arreglo logico "estado" de 9 valores (0-7 = piezas, 8 = hueco).
   - Al mover una pieza, se anima esa celda con un translate() hacia la
     celda vacia (deslizamiento real). Al terminar la animacion, se
     intercambia el CONTENIDO logico entre ambas celdas y se resetea
     el transform de la celda que se movio -- asi no hace falta
     reordenar el grid, y el efecto visual es un deslizamiento genuino.

   Depende de:
   - data.js (puzzleConfig, textos.pantallaPuzzle)
   - utils.js (esperar, formatearNumero)
   - lluvia.js (iniciarLluvia)
   - IDs de index.html: pantalla-puzzle, titulo-puzzle-principal,
     titulo-puzzle-secundario, puzzle-movimientos, puzzle-tiempo,
     tablero-puzzle, puzzle-mensaje-final, puzzle-texto-final,
     boton-mezclar, audio-puzzle-completo, landing-page
   ========================================================================== */

import { puzzleConfig, textos } from "./data.js";
import { esperar, formatearNumero } from "./utils.js";
import { iniciarLluvia } from "./lluvia.js";

const TOTAL_CELDAS = 9;           // 3x3
const VALOR_VACIO = 8;             // representa el hueco (no tiene imagen)
const CANTIDAD_MOVIMIENTOS_MEZCLA = 120; // movimientos validos simulados para barajar

/* Estas duraciones deben mantenerse en sincronia con las variables
   CSS --duracion-rapida (200ms) y --duracion-media (400ms) de
   variables.css, ya que no es posible leer custom properties de
   forma sencilla desde un valor numerico en JS. */
const DURACION_DESLIZAMIENTO_MS = 200;
const DURACION_PAUSA_FINAL_MS = 800;
const DURACION_ZOOM_MS = 1000;
const DURACION_LINEAS_MS = 500;
const DURACION_MENSAJE_MS = 800;
const DURACION_CONTEMPLACION_MS = 2200;
const DURACION_FUNDIDO_MS = 1000;


/**
 * initPuzzle
 * --------------------------------------------------------------------
 * Punto de entrada del rompecabezas. Se espera que main.js la invoque
 * una sola vez, cuando la pantalla del puzzle se vuelve visible.
 */
export function initPuzzle() {
  const pantallaPuzzle = document.getElementById("pantalla-puzzle");
  const tituloPrincipal = document.getElementById("titulo-puzzle-principal");
  const tituloSecundario = document.getElementById("titulo-puzzle-secundario");
  const movimientosEl = document.getElementById("puzzle-movimientos");
  const tiempoEl = document.getElementById("puzzle-tiempo");
  const tableroEl = document.getElementById("tablero-puzzle");
  const mensajeFinalEl = document.getElementById("puzzle-mensaje-final");
  const textoFinalEl = document.getElementById("puzzle-texto-final");
  const botonMezclar = document.getElementById("boton-mezclar");
  const audioEl = document.getElementById("audio-puzzle-completo");
  const landingPage = document.getElementById("landing-page");

  if (!pantallaPuzzle || !tableroEl) return;

  // --- Textos personalizables desde data.js ---
  if (tituloPrincipal) tituloPrincipal.textContent = textos.pantallaPuzzle.tituloPrincipal;
  if (tituloSecundario) tituloSecundario.textContent = textos.pantallaPuzzle.tituloSecundario;
  if (textoFinalEl) textoFinalEl.textContent = textos.pantallaPuzzle.mensajeFinal;

  // --- Estado del juego ---
  let estado = [];        // arreglo de 9 valores (0-7 = pieza, 8 = vacio)
  let indiceVacio = -1;   // indice (0-8) de la celda actualmente vacia
  let movimientos = 0;
  let segundos = 0;
  let intervaloTiempo = null;
  let bloqueado = false;  // true durante animaciones (evita doble interaccion)

  /**
   * indiceAFila / indiceAColumna
   * Convierte un indice de celda (0-8) a coordenadas de grilla 3x3.
   */
  const indiceAFila = (indice) => Math.floor(indice / 3);
  const indiceAColumna = (indice) => indice % 3;

  /**
   * sonAdyacentes
   * True si dos indices de celda son vecinos directos (arriba, abajo,
   * izquierda o derecha) dentro de la grilla 3x3.
   */
  function sonAdyacentes(a, b) {
    const filaA = indiceAFila(a);
    const colA = indiceAColumna(a);
    const filaB = indiceAFila(b);
    const colB = indiceAColumna(b);
    const mismaFila = filaA === filaB && Math.abs(colA - colB) === 1;
    const mismaColumna = colA === colB && Math.abs(filaA - filaB) === 1;
    return mismaFila || mismaColumna;
  }

  /**
   * posicionDeFondo
   * Calcula el background-position correspondiente a un valor de
   * pieza (0-7), en base a su fila/columna dentro de la imagen
   * original de 3x3. Combinado con background-size: 300% 300%
   * (definido en styles.css), esto muestra el recorte correcto.
   */
  function posicionDeFondo(valor) {
    const fila = Math.floor(valor / 3);
    const columna = valor % 3;
    return `${columna * 50}% ${fila * 50}%`;
  }

  /* --------------------------------------------------------------------
     CONSTRUCCION DEL TABLERO (9 celdas fijas)
     -------------------------------------------------------------------- */
  const celdas = [];
  tableroEl.innerHTML = "";

  for (let i = 0; i < TOTAL_CELDAS; i++) {
    const celda = document.createElement("div");
    celda.className = "pieza-puzzle";
    celda.style.backgroundImage = `url("${puzzleConfig.imagen}")`;
    celda.dataset.indice = String(i);
    celda.addEventListener("click", () => manejarClicCelda(i));
    tableroEl.appendChild(celda);
    celdas.push(celda);
  }

  /**
   * dibujarCelda
   * Sincroniza la apariencia visual de una celda con el valor que le
   * corresponde en el arreglo "estado".
   */
  function dibujarCelda(indice) {
    const valor = estado[indice];
    const celda = celdas[indice];

    if (valor === VALOR_VACIO) {
      celda.classList.add("pieza-puzzle--vacia");
      celda.style.backgroundImage = "";
    } else {
      celda.classList.remove("pieza-puzzle--vacia");
      celda.style.backgroundImage = `url("${puzzleConfig.imagen}")`;
      celda.style.backgroundPosition = posicionDeFondo(valor);
    }
  }

  function dibujarTableroCompleto() {
    for (let i = 0; i < TOTAL_CELDAS; i++) {
      dibujarCelda(i);
    }
  }

  /* --------------------------------------------------------------------
     MEZCLA RESOLUBLE
     --------------------------------------------------------------------
     Parte siempre del estado resuelto y aplica movimientos validos
     (intercambios con el hueco) de forma aleatoria. Como cada paso es
     un movimiento legal del propio juego, el resultado SIEMPRE es
     resoluble -- nunca se genera una permutacion imposible.
     -------------------------------------------------------------------- */
  function generarMezclaResoluble() {
    const arreglo = [0, 1, 2, 3, 4, 5, 6, 7, VALOR_VACIO];
    let vacio = arreglo.indexOf(VALOR_VACIO);
    let indicePrevio = -1;

    for (let paso = 0; paso < CANTIDAD_MOVIMIENTOS_MEZCLA; paso++) {
      // Vecinos validos del hueco en su posicion actual
      const vecinos = [];
      for (let i = 0; i < TOTAL_CELDAS; i++) {
        if (sonAdyacentes(i, vacio)) vecinos.push(i);
      }
      // Evita deshacer el movimiento anterior de forma inmediata,
      // para lograr una mezcla mas pareja.
      const opciones = vecinos.filter((v) => v !== indicePrevio);
      const elegido = opciones[Math.floor(Math.random() * opciones.length)];

      // Intercambia el hueco con el vecino elegido
      arreglo[vacio] = arreglo[elegido];
      arreglo[elegido] = VALOR_VACIO;

      indicePrevio = vacio;
      vacio = elegido;
    }

    // Salvaguarda: si por pura casualidad quedo resuelto, se vuelve a mezclar.
    const resuelto = arreglo.every((valor, indice) => valor === indice || (indice === 8 && valor === VALOR_VACIO));
    if (resuelto) return generarMezclaResoluble();

    return arreglo;
  }

  /* --------------------------------------------------------------------
     TEMPORIZADOR
     -------------------------------------------------------------------- */
  function iniciarTemporizador() {
    detenerTemporizador();
    segundos = 0;
    actualizarTiempoEnPantalla();
    intervaloTiempo = window.setInterval(() => {
      segundos++;
      actualizarTiempoEnPantalla();
    }, 1000);
  }

  function detenerTemporizador() {
    if (intervaloTiempo !== null) {
      window.clearInterval(intervaloTiempo);
      intervaloTiempo = null;
    }
  }

  function actualizarTiempoEnPantalla() {
    if (!tiempoEl) return;
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;
    tiempoEl.textContent = `${formatearNumero(minutos)}:${formatearNumero(segundosRestantes)}`;
  }

  function actualizarMovimientosEnPantalla() {
    if (movimientosEl) {
      movimientosEl.textContent = String(movimientos);
    }
  }

  /* --------------------------------------------------------------------
     INTERACCION: MOVER UNA PIEZA
     -------------------------------------------------------------------- */
  async function manejarClicCelda(indice) {
    if (bloqueado) return;
    if (estado[indice] === VALOR_VACIO) return;
    if (!sonAdyacentes(indice, indiceVacio)) return;

    bloqueado = true;

    const celdaOrigen = celdas[indice];
    const celdaDestino = celdas[indiceVacio];

    const rectOrigen = celdaOrigen.getBoundingClientRect();
    const rectDestino = celdaDestino.getBoundingClientRect();
    const deltaX = rectDestino.left - rectOrigen.left;
    const deltaY = rectDestino.top - rectOrigen.top;

    // Desliza la celda de origen visualmente hacia el hueco.
    celdaOrigen.style.transition = `transform ${DURACION_DESLIZAMIENTO_MS}ms var(--easing-suave)`;
    celdaOrigen.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
    celdaOrigen.style.zIndex = "5";

    await esperar(DURACION_DESLIZAMIENTO_MS);

    // Al llegar, la celda destino (que nunca se movio) adopta el
    // contenido de la pieza recien deslizada.
    const valorMovido = estado[indice];
    estado[indiceVacio] = valorMovido;
    estado[indice] = VALOR_VACIO;
    dibujarCelda(indiceVacio);

    // La celda de origen vuelve a su posicion original sin transicion
    // (queda vacia, indistinguible de como estaba el hueco antes).
    celdaOrigen.style.transition = "none";
    celdaOrigen.style.transform = "";
    celdaOrigen.style.zIndex = "";
    dibujarCelda(indice);

    indiceVacio = indice;
    movimientos++;
    actualizarMovimientosEnPantalla();

    bloqueado = false;

    if (verificarResuelto()) {
      await secuenciaFinalizacion();
    }
  }

  /**
   * verificarResuelto
   * El puzzle esta resuelto si cada celda contiene exactamente el
   * valor que corresponde a su propio indice (0,1,2...7) y el hueco
   * quedo en la ultima posicion.
   */
  function verificarResuelto() {
    for (let i = 0; i < 8; i++) {
      if (estado[i] !== i) return false;
    }
    return estado[8] === VALOR_VACIO;
  }

  /* --------------------------------------------------------------------
     SECUENCIA CINEMATOGRAFICA DE FINALIZACION
     -------------------------------------------------------------------- */
  async function secuenciaFinalizacion() {
    bloqueado = true;
    detenerTemporizador();
    tableroEl.style.pointerEvents = "none";

    // 1-2. Sonido corto y calido (si el archivo todavia no existe,
    // el error se ignora en silencio y no interrumpe la secuencia).
    if (audioEl) {
      try {
        audioEl.currentTime = 0;
        audioEl.volume = 0.4;
        await audioEl.play();
      } catch (error) {
        // Reproduccion no disponible (archivo ausente o navegador
        // bloqueando autoplay) -- se continua igual.
      }
    }

    // 3. Pausa de quietud antes de la revelacion.
    await esperar(DURACION_PAUSA_FINAL_MS);

    // 4. Zoom elegante sobre el tablero ya completo.
    // Nota: la Web Animations API no resuelve variables CSS (var())
    // en la opcion "easing", asi que aqui se usa el valor literal
    // equivalente a --easing-suave definido en variables.css.
    const animacionZoom = tableroEl.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.05)" }],
      { duration: DURACION_ZOOM_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );

    // 5. Las lineas divisorias entre piezas se desvanecen.
    tableroEl.style.transition = `gap ${DURACION_LINEAS_MS}ms ease, background-color ${DURACION_LINEAS_MS}ms ease`;
    celdas.forEach((celda) => {
      celda.style.transition = `border-color ${DURACION_LINEAS_MS}ms ease`;
      celda.style.borderColor = "transparent";
    });
    // Pequeño retraso de un frame para asegurar que la transicion se aplique.
    await esperar(20);
    tableroEl.style.gap = "0px";
    tableroEl.style.backgroundColor = "transparent";

    await animacionZoom.finished;
    await esperar(DURACION_LINEAS_MS);

    // 6. Aparece el mensaje "Lo lograste :)".
    if (mensajeFinalEl) {
      mensajeFinalEl.hidden = false;
      const animacionMensaje = mensajeFinalEl.animate(
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "translateY(0)" }
        ],
        { duration: DURACION_MENSAJE_MS, easing: "ease-out", fill: "forwards" }
      );
      await animacionMensaje.finished;
    }

    // 7. Pausa de contemplacion.
    await esperar(DURACION_CONTEMPLACION_MS);

    // 8-9. Fundido general de la pantalla, con la lluvia de
    // personajes disparandose en paralelo durante el fundido.
    const animacionFundido = pantallaPuzzle.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: DURACION_FUNDIDO_MS, easing: "ease-out", fill: "forwards" }
    );

    await Promise.all([animacionFundido.finished, iniciarLluvia()]);

    // 10. La Landing Page aparece automaticamente, sin boton.
    pantallaPuzzle.hidden = true;
    if (landingPage) {
      landingPage.hidden = false;
    }
    window.scrollTo(0, 0);
  }

  /* --------------------------------------------------------------------
     BOTON MEZCLAR
     -------------------------------------------------------------------- */
  function mezclarYReiniciar() {
    if (bloqueado) return;

    estado = generarMezclaResoluble();
    indiceVacio = estado.indexOf(VALOR_VACIO);
    dibujarTableroCompleto();

    movimientos = 0;
    actualizarMovimientosEnPantalla();
    iniciarTemporizador();
  }

  if (botonMezclar) {
    botonMezclar.addEventListener("click", mezclarYReiniciar);
  }

  /* --------------------------------------------------------------------
     INICIALIZACION
     -------------------------------------------------------------------- */
  estado = generarMezclaResoluble();
  indiceVacio = estado.indexOf(VALOR_VACIO);
  dibujarTableroCompleto();
  actualizarMovimientosEnPantalla();
  iniciarTemporizador();
}
