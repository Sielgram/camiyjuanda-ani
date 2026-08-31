/* ==========================================================================
   MUSIC.JS
   ==========================================================================
   Musica ambiental de fondo para todo el sitio. Modulo independiente:
   no crea ni modifica ningun elemento del DOM, no depende de
   puzzle.js, spotify.js, loading.js ni del bypass de desarrollo, y no
   usa localStorage/sessionStorage ni librerias externas.

   Manejo de autoplay:
   - Se intenta reproducir de inmediato al llamar a initMusica().
   - Si el navegador bloquea el autoplay (comportamiento habitual en
     mobile), se queda esperando la PRIMERA interaccion real del
     usuario con la pagina (click, touchstart o keydown) para
     reintentar. Los listeners son pasivos y nunca llaman a
     preventDefault() ni stopPropagation(), asi que no interfieren
     con ningun boton, input, el puzzle ni ninguna otra parte del
     sitio.
   - En cuanto play() se resuelve con exito, los listeners de
     desbloqueo se remueven y no vuelven a intervenir.
   - Si play() falla (bloqueado por autoplay), el error se captura en
     silencio: no se muestra nada al usuario ni se interrumpe el
     resto del sitio.
   ========================================================================== */

const RUTA_MUSICA = "assets/audio/music.mp3";

/* Unico lugar del proyecto donde se define el volumen de la musica
   ambiental. Valor entre 0 (silencio) y 1 (volumen maximo). */
const VOLUMEN_MUSICA = 0.18;

/* Instancia unica de Audio, creada una sola vez a nivel de modulo
   (los modulos ES se evaluan una unica vez por pagina). */
const audioMusica = new Audio(RUTA_MUSICA);
audioMusica.loop = true;
audioMusica.volume = VOLUMEN_MUSICA;

let yaInicializado = false;      // evita configurar todo mas de una vez
let reproduccionConfirmada = false;


/**
 * initMusica
 * --------------------------------------------------------------------
 * Punto de entrada del modulo. Protegida contra llamadas duplicadas:
 * si ya fue inicializada, las llamadas siguientes no hacen nada.
 */
export function initMusica() {
  if (yaInicializado) return;
  yaInicializado = true;

  const EVENTOS_DESBLOQUEO = ["click", "touchstart", "keydown"];

  function quitarListenersDeDesbloqueo() {
    EVENTOS_DESBLOQUEO.forEach((tipo) =>
      document.removeEventListener(tipo, intentarReproducir)
    );
  }

  function intentarReproducir() {
    if (reproduccionConfirmada) {
      quitarListenersDeDesbloqueo();
      return;
    }

    audioMusica
      .play()
      .then(() => {
        reproduccionConfirmada = true;
        quitarListenersDeDesbloqueo();
      })
      .catch(() => {
        // Autoplay bloqueado por el navegador -- no se muestra ningun
        // error, se espera a la proxima interaccion del usuario para
        // volver a intentarlo (los listeners de abajo siguen activos).
      });
  }

  // Listeners pasivos de respaldo: no alteran el comportamiento normal
  // de la interaccion (sin preventDefault ni stopPropagation).
  EVENTOS_DESBLOQUEO.forEach((tipo) =>
    document.addEventListener(tipo, intentarReproducir, { passive: true })
  );

  // Primer intento inmediato de reproduccion.
  intentarReproducir();
}
