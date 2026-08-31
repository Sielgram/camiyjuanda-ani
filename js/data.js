/* ==========================================================================
   DATA.JS
   ==========================================================================
   Este es el UNICO archivo que deberias necesitar editar para
   personalizar el contenido del sitio: nombres, fechas, textos,
   fotos, playlist de Spotify, etc.

   Ningun otro archivo JS contiene texto ni datos "quemados" -- todos
   los modulos (countdown.js, gallery.js, carta.js, etc.) leen desde
   aqui. Cambiar algo en este archivo actualiza automaticamente todo
   el sitio, sin tocar HTML, CSS ni el resto del JS.

   Los valores de ejemplo que encontraras aqui abajo son placeholders
   de contenido (nombres, fechas, fotos de ejemplo) -- reemplazalos
   por los tuyos. La ESTRUCTURA (los nombres de cada propiedad) no
   deberia cambiarse, porque el resto del codigo depende de ella.

   Este archivo no importa nada y exporta unicamente datos (no logica).
   ========================================================================== */


/* --------------------------------------------------------------------------
   DATOS DE LA PAREJA
   --------------------------------------------------------------------------
   fechaInicio debe escribirse en formato "YYYY-MM-DDTHH:mm:ss".
   Como definimos, el contador arranca desde las 00:00 del dia indicado
   si no se conoce la hora exacta -- por eso el ejemplo usa "T00:00:00".
   -------------------------------------------------------------------- */
export const datosPareja = {
  nombre1: "Juanda",
  nombre2: "Cami",
  fechaInicio: "2024-09-13T00:00:00"
};


/* --------------------------------------------------------------------------
   CODIGO DE ACCESO
   --------------------------------------------------------------------------
   Los 4 digitos que desbloquean el rompecabezas. Debe ser un string
   de exactamente 4 caracteres numericos.
   -------------------------------------------------------------------- */
export const codigoAcceso = "1309";


/* --------------------------------------------------------------------------
   TEXTOS DE CADA PANTALLA
   --------------------------------------------------------------------------
   Todo en primera persona, como si le hablaras directamente a ella.
   Las caritas permitidas son unicamente :) c: :3 :( -- nunca emojis.

   mensajesError / mensajesAliento son arreglos: codigo.js elige uno
   distinto segun cuantos intentos fallidos lleve el usuario, para
   que el mensaje no se sienta repetitivo si falla varias veces.
   -------------------------------------------------------------------- */
export const textos = {

  pantallaCarga: {
    texto: "preparando tu sorpresaaa..."
  },

  pantallaCodigo: {
    titulo: "este recuerdo tiene una llave...",
    mensajesError: [
      "ese no esss jijijiji",
      "casiiii... sigue pensando c:",
      "tu puedes wife :)"
    ]
  },

  pantallaPuzzle: {
    tituloPrincipal: "solo falta un pequeño pasito c:",
    tituloSecundario: "armanooooooooos",
    mensajeFinal: "LO LOGRASTE WIFEEE :)"
  },

  hero: {
    kicker: "dos años juntitos",
    fecha: "13 de septiembre",
    mensaje: "Bienvenida a este rinconcito hecho para ti."
  },

  contador: {
    frase: "todo este tiempo juntitos :)",
    fraseFinal: "y contando..."
  },

  collage: {
    titulo: "nuestros recuerdos"
  },

  carta: {
    textoAyudaSobre: "toca para abrir",
    /* Cada elemento del arreglo es un parrafo independiente. Podes
       agregar tantos como necesites -- el papel soporta textos
       largos con scroll interno propio, sin romper el diseño. */
    parrafos: [
      "Hola mi niña,",
      "Escribo esto pensando en todo lo que hemos vivido juntitos, y en lo agradecido que estoy de tenerte en mi vida. Cada día a tu lado es un regalo, y quise armarte este rinconcito para celebrar estos dos añitos.",
      "Gracias por acompañarme, por reirte conmigo, por sostenerme en los dias dificiles y por hacer que los dias comunes se sientan llenos de brillitos.",
      "Te amodoro esposita, hoy y siempreeee c:"
    ],
    firma: "Juanda"
  },

  spotify: {
    frase: "una cancioncita",
    titulo: "que siempre me recuerda a tí"
  },

  cierre: {
    mensaje: "Gracias por abrir este regalito wife. Espero que cada vez que vuelvas aquí recuerdes lo mucho que significas para mí bonita :)"
  },

  footer: {
    mensaje: "Hecho con mucho cariño para Cami c:"
  }

};


/* --------------------------------------------------------------------------
   GALERIA (COLLAGE)
   --------------------------------------------------------------------------
   Cada foto es un objeto con:
   - src:     ruta del archivo dentro de assets/img/gallery/
   - estilo:  "polaroid" | "cinta" | "borde-simple"
   - rotacion: "izq" | "der" | "recta"
   - alt:     texto alternativo breve (accesibilidad)

   El diseño soporta entre 12 y 30 fotos sin romperse. Agregar una
   foto nueva es: copiar el archivo a assets/img/gallery/ + agregar
   un objeto aqui. gallery.js se encarga de distribuirlas en el
   collage tipo album automaticamente.

   Los 12 ejemplos de abajo usan nombres de archivo genericos -- 
   reemplaza el "src" por tus fotos reales (mismo nombre de archivo
   o cambia la ruta) y ajusta el "alt" con una descripcion breve.
   -------------------------------------------------------------------- */
export const galeria = [
  { src: "assets/img/gallery/foto-01.jpg", estilo: "polaroid",     rotacion: "izq",   alt: "Nosotros dos" },
  { src: "assets/img/gallery/foto-02.jpg", estilo: "cinta",        rotacion: "recta", alt: "Un dia especial" },
  { src: "assets/img/gallery/foto-03.jpg", estilo: "borde-simple", rotacion: "der",   alt: "Riendo juntos" },
  { src: "assets/img/gallery/foto-04.jpg", estilo: "polaroid",     rotacion: "recta", alt: "Un viaje" },
  { src: "assets/img/gallery/foto-05.jpg", estilo: "cinta",        rotacion: "izq",   alt: "Una cena" },
  { src: "assets/img/gallery/foto-06.jpg", estilo: "borde-simple", rotacion: "recta", alt: "Un paseo" },
  { src: "assets/img/gallery/foto-07.jpg", estilo: "polaroid",     rotacion: "der",   alt: "Un abrazo" },
  { src: "assets/img/gallery/foto-08.jpg", estilo: "cinta",        rotacion: "recta", alt: "Un atardecer juntos" },
  { src: "assets/img/gallery/foto-09.jpg", estilo: "borde-simple", rotacion: "izq",   alt: "Una celebracion" },
  { src: "assets/img/gallery/foto-10.jpg", estilo: "polaroid",     rotacion: "recta", alt: "Un dia de lluvia" },
  { src: "assets/img/gallery/foto-11.jpg", estilo: "cinta",        rotacion: "der",   alt: "Una sonrisa" },
  { src: "assets/img/gallery/foto-12.jpg", estilo: "borde-simple", rotacion: "recta", alt: "Nosotros" }
];


/* --------------------------------------------------------------------------
   FOTO DE CIERRE
   --------------------------------------------------------------------------
   Fotografia protagonista del final de la experiencia. Debe ser
   EXCLUSIVA -- una foto distinta a las que ya aparecen en "galeria".
   -------------------------------------------------------------------- */
export const fotoCierre = {
  src: "assets/img/closing/foto-cierre.jpg",
  alt: "Nuestra foto"
};


/* --------------------------------------------------------------------------
   CONFIGURACION DEL ROMPECABEZAS
   --------------------------------------------------------------------------
   La imagen puede ser vertical, horizontal o cuadrada -- puzzle.js
   la recorta automaticamente a formato cuadrado con object-fit/
   background-size, no hace falta editarla vos mismo.
   -------------------------------------------------------------------- */
export const puzzleConfig = {
  imagen: "assets/img/puzzle/puzzle.jpg",
  filas: 3,
  columnas: 3
};


/* --------------------------------------------------------------------------
   CONFIGURACION DE SPOTIFY
   --------------------------------------------------------------------------
   embedUrl: la URL de embed oficial de Spotify. Se obtiene desde la
   app o el sitio de Spotify: boton "Compartir" -> "Insertar" (Embed)
   sobre la cancion o playlist, y copiando la URL que aparece dentro
   del atributo src del iframe que Spotify genera.

   Ejemplo de formato valido:
   "https://open.spotify.com/embed/track/AQUI_VA_EL_ID"
   -------------------------------------------------------------------- */
export const spotifyConfig = {
  embedUrl: "https://open.spotify.com/embed/track/1rWxLx4OAL8ryf0tZiSmGg?si=53e5b186014f4431",
  altura: 152
};


/* --------------------------------------------------------------------------
   CONFIGURACION DE PERSISTENCIA
   --------------------------------------------------------------------------
   Definimos que el sitio NO usa localStorage: cada visita debe vivir
   el flujo completo (carga -> codigo -> puzzle -> landing) de nuevo.
   Esta bandera queda documentada aqui para que main.js la lea en vez
   de tener el comportamiento "hardcodeado" sin explicacion.
   -------------------------------------------------------------------- */
export const usarPersistencia = false;
