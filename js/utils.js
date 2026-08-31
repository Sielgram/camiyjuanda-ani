/* ==========================================================================
   UTILS.JS
   ==========================================================================
   Funciones auxiliares reutilizadas por varios modulos. No maneja
   ninguna pantalla especifica -- es una "caja de herramientas" comun.
   No depende de ningun otro archivo del proyecto.
   ========================================================================== */


/**
 * cargarImagenSegura
 * --------------------------------------------------------------------
 * Evita que se muestre el icono de "imagen rota" cuando un archivo
 * de assets/characters/ (u otro) todavia no fue agregado por el
 * usuario. Si la imagen falla al cargar, oculta el elemento por
 * completo (display: none) en vez de dejar un hueco visual roto.
 *
 * Se usa sobre todo con las imagenes de personajes (Pompompurin /
 * Macaroon), que son opcionales: el sitio debe verse bien con o sin
 * ellas.
 *
 * @param {HTMLImageElement|null} elemento - El <img> a proteger.
 */
export function cargarImagenSegura(elemento) {
  if (!elemento) return;

  const ocultarElemento = () => {
    elemento.style.display = "none";
  };

  // Si no tiene "src" definido, no hay nada que intentar cargar.
  const src = elemento.getAttribute("src");
  if (!src) {
    ocultarElemento();
    return;
  }

  // Si la carga falla (archivo no existe, 404, etc.), ocultamos.
  elemento.addEventListener("error", ocultarElemento, { once: true });

  // Caso borde: si el navegador ya intento cargar la imagen antes de
  // que este listener se registrara (ej. imagen en cache con error
  // previo), "complete" sera true pero "naturalWidth" sera 0.
  if (elemento.complete && elemento.naturalWidth === 0) {
    ocultarElemento();
  }
}


/**
 * cargarImagenesSeguras
 * --------------------------------------------------------------------
 * Atajo para aplicar cargarImagenSegura() a una lista de elementos
 * de una sola vez (ej. todas las imagenes de personajes del sitio).
 *
 * @param {NodeListOf<HTMLImageElement>|HTMLImageElement[]} elementos
 */
export function cargarImagenesSeguras(elementos) {
  if (!elementos) return;
  elementos.forEach((elemento) => cargarImagenSegura(elemento));
}


/**
 * formatearNumero
 * --------------------------------------------------------------------
 * Agrega ceros a la izquierda hasta alcanzar la longitud indicada.
 * Usado por el contador (horas/minutos/segundos) y por el
 * temporizador del rompecabezas (mm:ss).
 *
 * Ejemplos:
 *   formatearNumero(5)      -> "05"
 *   formatearNumero(42)     -> "42"
 *   formatearNumero(7, 3)   -> "007"
 *
 * @param {number} numero    - Valor a formatear.
 * @param {number} longitud  - Longitud minima deseada (por defecto 2).
 * @returns {string}
 */
export function formatearNumero(numero, longitud = 2) {
  const entero = Math.max(0, Math.trunc(numero) || 0);
  return String(entero).padStart(longitud, "0");
}


/**
 * precargarRecursos
 * --------------------------------------------------------------------
 * Crea instancias de Image()/Audio() en memoria para adelantar la
 * descarga de los recursos de la landing page (fotos, foto de
 * cierre, imagenes de personajes, audio del puzzle) MIENTRAS el
 * usuario todavia esta ingresando el codigo o resolviendo el
 * rompecabezas.
 *
 * No bloquea nada: es "fire and forget". Si algun recurso no existe
 * todavia (el usuario no subio esa imagen), el error se ignora en
 * silencio -- la landing igual funciona, esa imagen en particular
 * simplemente no se muestra (ver cargarImagenSegura).
 *
 * @param {string[]} rutas - Arreglo de rutas relativas a precargar.
 */
export function precargarRecursos(rutas) {
  if (!Array.isArray(rutas)) return;

  const EXTENSIONES_AUDIO = ["mp3", "wav", "ogg", "m4a"];

  rutas.forEach((ruta) => {
    if (!ruta || typeof ruta !== "string") return;

    const extension = ruta.split(".").pop().toLowerCase();

    try {
      if (EXTENSIONES_AUDIO.includes(extension)) {
        const audio = new Audio();
        audio.preload = "auto";
        audio.src = ruta;
      } else {
        const imagen = new Image();
        imagen.src = ruta;
      }
    } catch (error) {
      // Precarga fallida de un recurso individual -- no debe romper
      // el resto de la precarga ni el flujo del sitio.
    }
  });
}


/**
 * esperar
 * --------------------------------------------------------------------
 * Pequeña utilidad basada en Promise + setTimeout, para poder usar
 * "await esperar(800)" dentro de secuencias animadas escritas con
 * async/await (ej. la apertura del sobre, la secuencia final del
 * puzzle), en vez de anidar varios setTimeout uno dentro de otro.
 *
 * @param {number} milisegundos
 * @returns {Promise<void>}
 */
export function esperar(milisegundos) {
  return new Promise((resolve) => setTimeout(resolve, milisegundos));
}
