/** Cliente HTTP usado por Vite en desarrollo; Vite lo reenvia al servidor Rust. */
export async function solicitarApi(ruta, cuerpo, metodo = "POST") {
  let respuesta;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch (error) {
    error.sinConexionApi = true;
    throw error;
  }
  if (!respuesta.ok) {
    let detalle = {};
    try { detalle = await respuesta.json(); } catch { /* respuesta sin JSON */ }
    throw new Error(detalle.error || `Error HTTP ${respuesta.status}`);
  }
  if (respuesta.status === 204) return null;
  return respuesta.json();
}
