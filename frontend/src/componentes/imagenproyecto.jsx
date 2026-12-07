import { useEffect, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";

function esImagenDelProyecto(src) {
  return typeof src === "string" && src.startsWith("assets/imagenes/");
}

/** Resuelve rutas relativas de imagen en la API web o dentro de Tauri. */
export function useSrcImagenProyecto(src) {
  const [srcResuelta, setSrcResuelta] = useState(src || "");

  useEffect(() => {
    let vigente = true;
    if (!esImagenDelProyecto(src)) {
      setSrcResuelta(src || "");
      return () => { vigente = false; };
    }

    if (isTauri()) {
      invoke("leer_imagen_mysql", { ruta: src })
        .then((dataUrl) => { if (vigente) setSrcResuelta(dataUrl); })
        .catch(() => { if (vigente) setSrcResuelta(""); });
    } else {
      const nombre = src.slice("assets/imagenes/".length);
      setSrcResuelta(`/api/imagenes/${encodeURIComponent(nombre)}`);
    }

    return () => { vigente = false; };
  }, [src]);

  return srcResuelta;
}

/** Persiste una imagen en assets/imagenes y devuelve su ruta relativa. */
export async function guardarImagenProyecto(dataUri) {
  if (typeof dataUri !== "string" || !dataUri.startsWith("data:image/")) {
    return dataUri;
  }
  if (isTauri()) return invoke("guardar_imagen_mysql", { dataUri });

  const respuesta = await fetch("/api/imagenes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dataUri }),
  });
  if (!respuesta.ok) {
    const detalle = await respuesta.json().catch(() => ({}));
    throw new Error(detalle.error || `No se pudo guardar la imagen (HTTP ${respuesta.status}).`);
  }
  const resultado = await respuesta.json();
  return resultado.ruta;
}

/** Muestra rutas de imagen del proyecto tanto en la API web como en Tauri. */
export default function ImagenProyecto({ src, ...props }) {
  const srcResuelta = useSrcImagenProyecto(src);
  return <img {...props} src={srcResuelta} />;
}
