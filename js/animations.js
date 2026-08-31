/* ==========================================================================
   ANIMATIONS.JS
   ==========================================================================
   Controla las animaciones de aparicion al hacer scroll en toda la
   landing page: cada .seccion y cada .separador-huellas dentro de
   #landing-page aparece con un fade + slide-up la primera vez que
   entra en el viewport, usando IntersectionObserver.

   Nota tecnica: en vez de alternar una clase CSS (lo que requeriria
   agregar reglas nuevas a styles.css, ya aprobado), el estado oculto
   inicial y la animacion de revelado se aplican directamente por
   JavaScript (estilo inline + Web Animations API). Esto no genera
   ningun "flash" de contenido visible de mas: mientras #landing-page
   tiene el atributo [hidden], todo su interior ya esta con
   display:none (ver reset.css), asi que ocultar tambien cada seccion
   individualmente en ese momento no tiene ningun efecto visual hasta
   que la landing se revela.

   Respeta prefers-reduced-motion: si el sistema operativo del
   dispositivo tiene esa preferencia activada, el contenido se
   muestra directo, sin ocultarlo ni animarlo.

   Depende de: ningun otro modulo del proyecto.
   ========================================================================== */

const DURACION_APARICION_MS = 700; // equivalente a --duracion-lenta de variables.css
const EASING_SUAVE = "cubic-bezier(0.22, 1, 0.36, 1)"; // equivalente a --easing-suave
const UMBRAL_VISIBILIDAD = 0.15; // 15% del elemento visible dispara la animacion


/**
 * initScrollReveal
 * --------------------------------------------------------------------
 * Punto de entrada de las animaciones de scroll. Se espera que
 * main.js la invoque una sola vez.
 */
export function initScrollReveal() {
  const elementos = document.querySelectorAll(
    "#landing-page .seccion, #landing-page .separador-huellas"
  );

  if (!elementos.length) return;

  const prefiereMovimientoReducido = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Si el usuario prefiere menos movimiento, el contenido se muestra
  // directamente, sin ocultarlo ni animarlo.
  if (prefiereMovimientoReducido) return;

  // Estado inicial oculto de cada elemento (inofensivo mientras
  // #landing-page permanece con [hidden]).
  elementos.forEach((elemento) => {
    elemento.style.opacity = "0";
    elemento.style.transform = "translateY(14px)";
  });

  const observador = new IntersectionObserver(
    (entradas, instanciaObservador) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;

        const elemento = entrada.target;
        elemento.animate(
          [
            { opacity: 0, transform: "translateY(14px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: DURACION_APARICION_MS, easing: EASING_SUAVE, fill: "forwards" }
        );

        // Se revela una unica vez por elemento.
        instanciaObservador.unobserve(elemento);
      });
    },
    { threshold: UMBRAL_VISIBILIDAD }
  );

  elementos.forEach((elemento) => observador.observe(elemento));
}
