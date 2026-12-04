import { useEffect, useRef } from "react";
import tabernaStlUrl from "../../../assets/utils/taberna_medieval_3d.stl?url";

// Posiciones objetivo de la camara 3D orbitando sobre el centro absoluto del diorama (0, 0, 0)
export const CLAVE_PUNTOS_VISTA_3D = "guild_puntos_vista_3d_v1";

export const PUNTOS_VISTA_DEFECTO = {
  "vista-completa": { rotY: -3.142, rotX: -0.468, zoom: 1.87, panX: -0.012, panY: -0.092, panZ: 0 },
  "cenital-90": { rotY: -3.142, rotX: -1.091, zoom: 1.52, panX: 0, panY: 0, panZ: 0 },
  "pared-tablon": { rotY: 3.142, rotX: 0.009, zoom: 4.5, panX: -0.568, panY: 0.072, panZ: 1.04 },
  "rincon-personajes": { rotY: 2.384, rotX: -0.517, zoom: 3.8, panX: 0.508, panY: 0.212, panZ: 0.3 },
  "mesa-central": { rotY: 3.142, rotX: -0.883, zoom: 4.5, panX: 0.004, panY: -0.28, panZ: 0.3 },
};

/**
 * Parsea un archivo STL binario en triangulos normalizados en [-1, 1].
 */
function parsearStlBinario(buffer) {
  const vista = new DataView(buffer);
  const cantidad = vista.getUint32(80, true);
  const triangulos = [];

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  let offset = 84;
  for (let i = 0; i < cantidad && offset + 50 <= buffer.byteLength; i += 1) {
    offset += 12; // saltar normal
    const v0 = [vista.getFloat32(offset, true), vista.getFloat32(offset + 4, true), vista.getFloat32(offset + 8, true)];
    const v1 = [vista.getFloat32(offset + 12, true), vista.getFloat32(offset + 16, true), vista.getFloat32(offset + 20, true)];
    const v2 = [vista.getFloat32(offset + 24, true), vista.getFloat32(offset + 28, true), vista.getFloat32(offset + 32, true)];
    offset += 38; // 36 bytes vertices + 2 bytes atributo

    for (const [x, y, z] of [v0, v1, v2]) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
    triangulos.push([v0, v1, v2]);
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cz = (minZ + maxZ) / 2;
  const escala = 2 / Math.max(maxX - minX, maxY - minY, maxZ - minZ, 0.001);

  return triangulos.map((tri) =>
    tri.map(([x, y, z]) => [(x - cx) * escala, (z - cz) * -escala, (y - cy) * escala])
  );
}

function rotar([x, y, z], rx, ry) {
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
}

/**
 * Renderiza el diorama 3D de la taberna (taberna_medieval_3d.stl) en el fondo
 * y desplaza suavemente la camara 3D al cambiar entre secciones del lobby.
 */
export default function DioramaTaberna3D({
  zona = "pared-tablon",
  enMovimiento = false,
  puntosVista = PUNTOS_VISTA_DEFECTO,
  camaraManual = null,
  interactivo = false,
  onCambiarCamaraManual = null,
}) {
  const canvasRef = useRef(null);
  const mallaRef = useRef(null);
  const puntos = puntosVista || PUNTOS_VISTA_DEFECTO;
  const inicial = camaraManual || puntos[zona] || PUNTOS_VISTA_DEFECTO["pared-tablon"];
  const objetivoRef = useRef(inicial);
  const actualRef = useRef({ ...inicial });
  const arrastreRef = useRef(null);

  useEffect(() => {
    if (camaraManual) {
      objetivoRef.current = camaraManual;
      return undefined;
    }
    const destino = puntos[zona] || PUNTOS_VISTA_DEFECTO["pared-tablon"];
    if (enMovimiento) {
      // Fase 1: Para mesa-central, subir a 90 grados (vista desde arriba);
      // para otras zonas, alejarse a vista completa del diorama
      objetivoRef.current =
        zona === "mesa-central"
          ? puntos["cenital-90"] || PUNTOS_VISTA_DEFECTO["cenital-90"]
          : puntos["vista-completa"] || PUNTOS_VISTA_DEFECTO["vista-completa"];
      // Fase 2: Acercarse al objeto objetivo (mesa, pizarra o armario)
      const t = window.setTimeout(() => {
        objetivoRef.current = destino;
      }, 340);
      return () => window.clearTimeout(t);
    }
    objetivoRef.current = destino;
    return undefined;
  }, [zona, enMovimiento, puntos, camaraManual]);

  useEffect(() => {
    let activo = true;
    let frameId = null;

    async function iniciar() {
      try {
        const res = await fetch(tabernaStlUrl);
        const buf = await res.arrayBuffer();
        if (!activo) return;
        mallaRef.current = parsearStlBinario(buf);
      } catch {
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");

      function ajustarTamano() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      ajustarTamano();
      window.addEventListener("resize", ajustarTamano);

      function render() {
        if (!activo) return;
        const malla = mallaRef.current;
        const cam = actualRef.current;
        const obj = objetivoRef.current;

        // Interpolacion suave de la camara orbitando por el camino angular mas corto en rotY
        let diffRotY = obj.rotY - cam.rotY;
        while (diffRotY > Math.PI) diffRotY -= Math.PI * 2;
        while (diffRotY < -Math.PI) diffRotY += Math.PI * 2;
        cam.rotY += diffRotY * 0.11;
        cam.rotX += (obj.rotX - cam.rotX) * 0.11;
        cam.zoom += (obj.zoom - cam.zoom) * 0.11;
        cam.panX = (cam.panX || 0) + ((obj.panX || 0) - (cam.panX || 0)) * 0.11;
        cam.panY = (cam.panY || 0) + ((obj.panY || 0) - (cam.panY || 0)) * 0.11;
        cam.panZ = (cam.panZ || 0) + ((obj.panZ || 0) - (cam.panZ || 0)) * 0.11;

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        if (malla && malla.length > 0) {
          const focal = Math.min(w, h) * 0.95;
          const distCamara = 3.1 / Math.max(0.5, cam.zoom);
          const cx = w * 0.5;
          const cy = h * 0.5;
          const px = cam.panX || 0;
          const py = cam.panY || 0;
          const pz = cam.panZ || 0;

          const proyectados = [];
          for (let i = 0; i < malla.length; i += 1) {
            const [a, b, c] = malla[i];
            const p0 = rotar(a, cam.rotX, cam.rotY);
            const p1 = rotar(b, cam.rotX, cam.rotY);
            const p2 = rotar(c, cam.rotX, cam.rotY);

            // Recorte de plano cercano para permitir que la camara entre dentro del STL
            const z0 = distCamara - (p0[2] + pz);
            const z1 = distCamara - (p1[2] + pz);
            const z2 = distCamara - (p2[2] + pz);
            if (z0 < 0.25 || z1 < 0.25 || z2 < 0.25) continue;

            const s0 = [cx + ((p0[0] + px) * focal) / z0, cy + ((p0[1] + py) * focal) / z0];
            const s1 = [cx + ((p1[0] + px) * focal) / z1, cy + ((p1[1] + py) * focal) / z1];
            const s2 = [cx + ((p2[0] + px) * focal) / z2, cy + ((p2[1] + py) * focal) / z2];

            const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
            const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
            const nx = uy * vz - uz * vy;
            const ny = uz * vx - ux * vz;
            const nz = ux * vy - uy * vx;
            const mag = Math.hypot(nx, ny, nz) || 1;
            const luz = Math.max(0.18, Math.abs((nx * 0.3 + ny * -0.5 + nz * 0.8) / mag));
            const zProm = (z0 + z1 + z2) / 3;

            proyectados.push({ s0, s1, s2, zProm, luz });
          }

          proyectados.sort((a, b) => b.zProm - a.zProm);

          for (const { s0, s1, s2, luz } of proyectados) {
            const r = Math.round(145 * luz);
            const g = Math.round(102 * luz);
            const b = Math.round(62 * luz);
            ctx.beginPath();
            ctx.moveTo(s0[0], s0[1]);
            ctx.lineTo(s1[0], s1[1]);
            ctx.lineTo(s2[0], s2[1]);
            ctx.closePath();
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.62)`;
            ctx.fill();
          }
        }

        frameId = requestAnimationFrame(render);
      }

      frameId = requestAnimationFrame(render);
      return () => window.removeEventListener("resize", ajustarTamano);
    }

    iniciar();
    return () => {
      activo = false;
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  function iniciarArrastre(e) {
    if (!interactivo || !onCambiarCamaraManual) return;
    if (e.button !== 0 && e.button !== 2) return;
    const base = camaraManual || actualRef.current;
    arrastreRef.current = {
      modo: e.button === 2 ? "desplazar" : "rotar",
      x: e.clientX,
      y: e.clientY,
      rotY: base.rotY || 0,
      rotX: base.rotX || 0,
      zoom: base.zoom || 1,
      panX: base.panX || 0,
      panY: base.panY || 0,
      panZ: base.panZ || 0,
    };
  }

  function moverArrastre(e) {
    if (!arrastreRef.current || !onCambiarCamaraManual) return;
    const inicio = arrastreRef.current;
    const dx = e.clientX - inicio.x;
    const dy = e.clientY - inicio.y;

    if (inicio.modo === "desplazar") {
      if (e.shiftKey) {
        const panZ = Math.max(-2.5, Math.min(2.5, inicio.panZ - dy * 0.005));
        onCambiarCamaraManual({
          rotY: Number(inicio.rotY.toFixed(3)),
          rotX: Number(inicio.rotX.toFixed(3)),
          zoom: Number(inicio.zoom.toFixed(2)),
          panX: Number(inicio.panX.toFixed(3)),
          panY: Number(inicio.panY.toFixed(3)),
          panZ: Number(panZ.toFixed(3)),
        });
      } else {
        const panX = Math.max(-2.5, Math.min(2.5, inicio.panX + dx * 0.004));
        const panY = Math.max(-2.5, Math.min(2.5, inicio.panY + dy * 0.004));
        onCambiarCamaraManual({
          rotY: Number(inicio.rotY.toFixed(3)),
          rotX: Number(inicio.rotX.toFixed(3)),
          zoom: Number(inicio.zoom.toFixed(2)),
          panX: Number(panX.toFixed(3)),
          panY: Number(panY.toFixed(3)),
          panZ: Number(inicio.panZ.toFixed(3)),
        });
      }
      return;
    }

    const rotY = Math.max(-Math.PI, Math.min(Math.PI, inicio.rotY + dx * 0.008));
    const rotX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, inicio.rotX + dy * 0.008));
    onCambiarCamaraManual({
      rotY: Number(rotY.toFixed(3)),
      rotX: Number(rotX.toFixed(3)),
      zoom: Number(inicio.zoom.toFixed(2)),
      panX: Number(inicio.panX.toFixed(3)),
      panY: Number(inicio.panY.toFixed(3)),
      panZ: Number(inicio.panZ.toFixed(3)),
    });
  }

  function terminarArrastre() {
    arrastreRef.current = null;
  }

  function manejarRueda(e) {
    if (!interactivo || !onCambiarCamaraManual) return;
    e.preventDefault();
    const base = camaraManual || actualRef.current;
    const zoom = Math.max(0.4, Math.min(4.5, (base.zoom || 1) - e.deltaY * 0.0015));
    onCambiarCamaraManual({
      rotY: Number((base.rotY || 0).toFixed(3)),
      rotX: Number((base.rotX || 0).toFixed(3)),
      zoom: Number(zoom.toFixed(2)),
      panX: Number((base.panX || 0).toFixed(3)),
      panY: Number((base.panY || 0).toFixed(3)),
      panZ: Number((base.panZ || 0).toFixed(3)),
    });
  }

  return (
    <canvas
      ref={canvasRef}
      className={`diorama-taberna-canvas ${interactivo ? "interactivo" : ""}`}
      aria-hidden="true"
      onContextMenu={(e) => {
        if (interactivo) e.preventDefault();
      }}
      onMouseDown={iniciarArrastre}
      onMouseMove={moverArrastre}
      onMouseUp={terminarArrastre}
      onMouseLeave={terminarArrastre}
      onWheel={manejarRueda}
    />
  );
}
