/* ==========================================================================
   MAIN.JS
   ==========================================================================
   Punto de entrada unico del sitio. Conecta todos los modulos entre
   si y orquesta el flujo completo:

     carga -> codigo (1309) -> puzzle -> landing completa

   Estrategia de conexion entre pantallas:
   -----------------------------------------------------------------
   loading.js, codigo.js y puzzle.js ya se encargan, cada uno, de
   ocultar su propia pantalla y revelar la siguiente (alternando el
   atributo [hidden] del elemento correspondiente). En vez de
   modificar esos archivos ya aprobados para que llamen directamente
   al siguiente modulo, este archivo observa esos cambios de
   visibilidad desde afuera con MutationObserver y dispara el init
   del modulo correspondiente en el momento exacto en que cada
   pantalla se revela. Esto mantiene a cada modulo de pantalla
   totalmente independiente del que le sigue.

   Los modulos de la landing (contador, collage, carta, spotify,
   animaciones de scroll) no dependen de que su seccion ya sea
   visible para inicializarse -- todos se inicializan de una vez,
   apenas arranca el sitio, sin esperar a que el usuario llegue a la
   landing. Esto es seguro porque #landing-page permanece con
   [hidden] (display:none) hasta que el puzzle se completa, asi que
   nada de esto es percibido por el usuario antes de tiempo.

   Depende de: todos los demas modulos JS del proyecto.
   ========================================================================== */

import { initLoading } from "./loading.js";
import { initCodigo } from "./codigo.js";
import { initPuzzle } from "./puzzle.js";
import { initCountdown } from "./countdown.js";
import { initGallery } from "./gallery.js";
import { initCarta } from "./carta.js";
import { initSpotify } from "./spotify.js";
import { initScrollReveal } from "./animations.js";
import { initMusica } from "./music.js";
import { cargarImagenSegura, precargarRecursos } from "./utils.js";
import {
  datosPareja,
  textos,
  galeria,
  fotoCierre,
  puzzleConfig,
  usarPersistencia
} from "./data.js";


/**
 * ejecutarAlRevelarse
 * --------------------------------------------------------------------
 * Ejecuta "callback" una unica vez, en el momento exacto en que el
 * atributo [hidden] de "elemento" pasa de presente a ausente (es
 * decir, cuando esa pantalla se revela por primera vez). Si el
 * elemento ya esta visible al momento de llamar a esta funcion, el
 * callback se ejecuta de inmediato.
 *
 * @param {HTMLElement|null} elemento
 * @param {Function} callback
 */
function ejecutarAlRevelarse(elemento, callback) {
  if (!elemento) return;

  if (!elemento.hidden) {
    callback();
    return;
  }

  const observador = new MutationObserver(() => {
    if (!elemento.hidden) {
      observador.disconnect();
      callback();
    }
  });

  observador.observe(elemento, { attributes: true, attributeFilter: ["hidden"] });
}


/**
 * aplicarTextosEstaticos
 * --------------------------------------------------------------------
 * Completa los textos del Hero, el Footer y el mensaje del Cierre
 * emocional con la informacion de data.js. Estas tres zonas no
 * tienen un modulo propio (a diferencia del contador, el collage, la
 * carta o Spotify), asi que su conexion final se resuelve aqui.
 */
function aplicarTextosEstaticos() {
  const heroKicker = document.getElementById("hero-kicker");
  const heroNombre1 = document.getElementById("hero-nombre-1");
  const heroNombre2 = document.getElementById("hero-nombre-2");
  const heroFecha = document.getElementById("hero-fecha");
  const heroMensaje = document.getElementById("hero-mensaje");
  const footerMensaje = document.getElementById("footer-mensaje");
  const footerFecha = document.getElementById("footer-fecha");
  const cierreMensaje = document.getElementById("cierre-mensaje");

  if (heroKicker) heroKicker.textContent = textos.hero.kicker;
  if (heroNombre1) heroNombre1.textContent = datosPareja.nombre1;
  if (heroNombre2) heroNombre2.textContent = datosPareja.nombre2;
  if (heroFecha) heroFecha.textContent = textos.hero.fecha;
  if (heroMensaje) heroMensaje.textContent = textos.hero.mensaje;

  if (footerMensaje) footerMensaje.textContent = textos.footer.mensaje;
  // La fecha del footer reutiliza la misma fecha del Hero: es
  // literalmente "la fecha de aniversario repetida como firma final".
  if (footerFecha) footerFecha.textContent = textos.hero.fecha;

  if (cierreMensaje) cierreMensaje.textContent = textos.cierre.mensaje;
}


/**
 * aplicarFotoCierre
 * --------------------------------------------------------------------
 * Asigna la fotografia exclusiva del Cierre emocional. Se protege
 * con cargarImagenSegura por si el archivo todavia no fue agregado.
 */
function aplicarFotoCierre() {
  const cierreFotoEl = document.getElementById("cierre-foto");
  if (!cierreFotoEl || !fotoCierre) return;

  cierreFotoEl.src = fotoCierre.src;
  cierreFotoEl.alt = fotoCierre.alt || "";
  cargarImagenSegura(cierreFotoEl);
}


/**
 * construirListaDePrecarga
 * --------------------------------------------------------------------
 * Junta todas las rutas de recursos de la landing (fotos del
 * collage, foto de cierre, imagen del puzzle, imagenes de
 * personajes y el audio de finalizacion) para que utils.js las
 * precargue en segundo plano mientras el usuario todavia esta en el
 * codigo o el puzzle.
 * @returns {string[]}
 */
function construirListaDePrecarga() {
  const rutas = [];

  galeria.forEach((foto) => {
    if (foto && foto.src) rutas.push(foto.src);
  });

  if (fotoCierre && fotoCierre.src) rutas.push(fotoCierre.src);
  if (puzzleConfig && puzzleConfig.imagen) rutas.push(puzzleConfig.imagen);

  // Imagenes de personajes usadas en distintas pantallas. Si alguna
  // todavia no existe, precargarRecursos() simplemente ignora el
  // error de esa ruta puntual (ver utils.js) sin afectar al resto.
  rutas.push(
    "assets/characters/loading-pompompurin.png",
    "assets/characters/loading-macaroon.png",
    "assets/characters/hero-pompompurin.png",
    "assets/characters/hero-macaroon.png",
    "assets/characters/letter-pompompurin.png",
    "assets/characters/footer-pompompurin.png"
  );

  rutas.push("assets/audio/puzzle-complete.mp3");

  return rutas;
}


/**
 * iniciarSitio
 * --------------------------------------------------------------------
 * Orquesta el arranque completo del sitio.
 */
async function iniciarSitio() {
  const pantallaCodigo = document.getElementById("pantalla-codigo");
  const pantallaPuzzle = document.getElementById("pantalla-puzzle");

  // --- Conexion entre pantallas (ver comentario de cabecera) ---
  ejecutarAlRevelarse(pantallaCodigo, initCodigo);
  ejecutarAlRevelarse(pantallaPuzzle, initPuzzle);

  // --- Conexion de la landing completa ---
  // No dependen de visibilidad: son seguros de inicializar de
  // inmediato, ya que #landing-page permanece oculta hasta el final.
  aplicarTextosEstaticos();
  aplicarFotoCierre();
  initCountdown();
  initGallery();
  initCarta();
  initSpotify();
  initScrollReveal();
  // Musica ambiental de fondo, independiente del resto del flujo:
  // suena desde la carga hasta el final, sin reiniciarse entre
  // pantallas (ver comentarios en music.js).
  initMusica();

  // --- Persistencia: el sitio NO usa localStorage. Cada visita
  // recorre el flujo completo desde cero, conforme a
  // usarPersistencia = false definido en data.js. ---
  if (!usarPersistencia) {
    // Comportamiento por defecto y unico del proyecto: no hay nada
    // que restaurar ni que guardar entre visitas.
  }

  // --- Precarga silenciosa de la landing, mientras el usuario
  // todavia esta viendo la carga, el codigo o el puzzle. ---
  precargarRecursos(construirListaDePrecarga());

  // --- Arranca el flujo visual desde el principio ---
  await initLoading();

  // ========================================================================
  // BYPASS TEMPORAL DE DESARROLLO -- ELIMINAR ESTE BLOQUE COMPLETO ANTES DE
  // CONSIDERAR EL SITIO TERMINADO PARA ENTREGA FINAL.
  //
  // Permite saltar el codigo de acceso y el rompecabezas agregando
  // "?skipPuzzle=1" a la URL, unicamente para poder revisar y ajustar las
  // secciones de la landing (contador, collage, carta, spotify, cierre,
  // responsive) sin tener que resolver el puzzle en cada prueba.
  //
  // No usa localStorage/sessionStorage/cookies: se evalua desde la URL en
  // cada carga de pagina, asi que no persiste nada entre visitas ni afecta
  // el codigo.js o el puzzle.js reales, que siguen intactos y funcionando
  // con normalidad cuando el parametro no esta presente.
  // ========================================================================
  const parametrosUrlDesarrollo = new URLSearchParams(window.location.search);
  if (parametrosUrlDesarrollo.get("skipPuzzle") === "1") {
    const landingPageDesarrollo = document.getElementById("landing-page");

    if (pantallaCodigo) pantallaCodigo.hidden = true;
    if (pantallaPuzzle) pantallaPuzzle.hidden = true;
    if (landingPageDesarrollo) landingPageDesarrollo.hidden = false;

    window.scrollTo(0, 0);
  }
  // ============================ FIN DEL BYPASS ============================
}


document.addEventListener("DOMContentLoaded", () => {
  iniciarSitio();
});
