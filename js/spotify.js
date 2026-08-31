/* ==========================================================================
   SPOTIFY.JS
   ==========================================================================
   Controla la Seccion 5 de la landing: el reproductor embebido.

   Depende de:
   - data.js (spotifyConfig, textos.spotify)
   - IDs de index.html: spotify-frase, spotify-titulo,
     spotify-embed-contenedor
   ========================================================================== */

import { spotifyConfig, textos } from "./data.js";


/**
 * initSpotify
 * --------------------------------------------------------------------
 * Punto de entrada de la seccion de Spotify. Se espera que main.js la
 * invoque una sola vez, cuando la landing page se vuelve visible.
 */
export function initSpotify() {
  const fraseEl = document.getElementById("spotify-frase");
  const tituloEl = document.getElementById("spotify-titulo");
  const contenedor = document.getElementById("spotify-embed-contenedor");

  if (!contenedor) return;

  // --- Textos personalizables desde data.js ---
  if (fraseEl) fraseEl.textContent = textos.spotify.frase;
  if (tituloEl) tituloEl.textContent = textos.spotify.titulo;

  // Si todavia no se configuro un enlace valido, se deja el
  // contenedor vacio en vez de insertar un iframe roto.
  if (!spotifyConfig || !spotifyConfig.embedUrl) return;

  const iframe = document.createElement("iframe");
  iframe.src = spotifyConfig.embedUrl;
  iframe.width = "100%";
  iframe.height = String(spotifyConfig.altura || 152);
  iframe.style.borderRadius = "12px";
  iframe.frameBorder = "0";
  iframe.loading = "lazy";
  iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  iframe.title = "Reproductor de Spotify";

  contenedor.innerHTML = "";
  contenedor.appendChild(iframe);
}
