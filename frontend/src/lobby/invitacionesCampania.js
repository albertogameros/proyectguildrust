/**
 * Utilidades para generacion y lectura de enlaces de invitacion a campanias privadas.
 * En desarrollo utiliza la direccion local (localhost / 127.0.0.1) y en produccion
 * utiliza la URL oficial configurada mediante VITE_URL_OFICIAL (o el origen actual).
 */

export const CLAVE_CAMPANIAS_STORAGE = "guild_campanias_locales_v1";
export const CLAVE_INVITACION_PENDIENTE = "guild_invitacion_pendiente_v1";

export function generarTokenInvitacion() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `inv-${crypto.randomUUID().slice(0, 12)}`;
  }
  return `inv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function obtenerBaseUrlServidor() {
  if (import.meta.env.DEV) {
    return window.location.origin;
  }
  const urlOficial = (import.meta.env.VITE_URL_OFICIAL || "").trim().replace(/\/+$/, "");
  return urlOficial || window.location.origin;
}

export function construirEnlaceInvitacion(tokenInvitacion) {
  const base = obtenerBaseUrlServidor();
  return `${base}/?invitacion=${encodeURIComponent(tokenInvitacion)}`;
}

export function extraerTokenInvitacionDeUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("invitacion");
    return token ? token.trim() : "";
  } catch {
    return "";
  }
}

export function limpiarParametroInvitacionDeUrl() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("invitacion")) {
      url.searchParams.delete("invitacion");
      window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
    }
  } catch {
    // Ignorar si history API no esta disponible
  }
}
