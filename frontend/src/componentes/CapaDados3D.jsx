import { useEffect, useRef } from "react";
import d4Obj from "../../../assets/utils/dices/rd4.obj?raw";
import d6Obj from "../../../assets/utils/dices/rd6.obj?raw";
import d8Obj from "../../../assets/utils/dices/rd8.obj?raw";
import d10Obj from "../../../assets/utils/dices/rd10.obj?raw";
import d12Obj from "../../../assets/utils/dices/rd12.obj?raw";
import d20Obj from "../../../assets/utils/dices/rd20.obj?raw";
import "./capaDados3D.scss";

const MODELOS_OBJ = {
  D4: d4Obj,
  D6: d6Obj,
  D8: d8Obj,
  D10: d10Obj,
  D12: d12Obj,
  D20: d20Obj,
};

/**
 * Parsea un archivo Wavefront .obj en vertices normalizados y caras triangulares/poligonales.
 */
function parsearObj(contenido) {
  const vertices = [];
  const caras = [];
  const lineas = contenido.split(/\r?\n/);

  for (const linea of lineas) {
    const l = linea.trim();
    if (l.startsWith("v ")) {
      const partes = l.split(/\s+/);
      vertices.push([
        parseFloat(partes[1]) || 0,
        parseFloat(partes[2]) || 0,
        parseFloat(partes[3]) || 0,
      ]);
    } else if (l.startsWith("f ")) {
      const partes = l.split(/\s+/).slice(1);
      const indices = partes
        .map((p) => parseInt(p.split("/")[0], 10) - 1)
        .filter((idx) => !Number.isNaN(idx) && idx >= 0);
      if (indices.length >= 3) {
        caras.push(indices);
      }
    }
  }

  // Centrar y normalizar escala a radio ~1
  if (vertices.length === 0) return { vertices: [], caras: [] };
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const [x, y, z] of vertices) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cz = (minZ + maxZ) / 2;
  const maxDim = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 0.001);
  const escala = 2 / maxDim;

  const normalizados = vertices.map(([x, y, z]) => [
    (x - cx) * escala,
    (y - cy) * escala,
    (z - cz) * escala,
  ]);

  return { vertices: normalizados, caras };
}

function rotarPunto([x, y, z], rx, ry, rz) {
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return [x1 * cz - y2 * sz, x1 * sz + y2 * cz, z2];
}

/**
 * Capa superior que reproduce la animacion de arrojar dados 3D (.obj)
 * desde una esquina aleatoria hasta el centro sin colisionar entre si.
 */
export default function CapaDados3D({
  tipoDado = "D6",
  resultados = [],
  indiceDescartado = -1,
  onTerminar,
}) {
  const canvasRef = useRef(null);
  const onTerminarRef = useRef(onTerminar);
  onTerminarRef.current = onTerminar;

  useEffect(() => {
    if (!resultados || resultados.length === 0) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const ancho = window.innerWidth;
    const alto = window.innerHeight;
    canvas.width = ancho;
    canvas.height = alto;

    const malla = parsearObj(MODELOS_OBJ[tipoDado] || d6Obj);

    // Elegir una esquina aleatoria de lanzamiento
    const esquinas = [
      { x: 60, y: 60 },
      { x: ancho - 60, y: 60 },
      { x: 60, y: alto - 60 },
      { x: ancho - 60, y: alto - 60 },
    ];
    const esquina = esquinas[Math.floor(Math.random() * esquinas.length)];

    // Posiciones finales separadas alrededor del centro sin colisionar
    const cantidad = resultados.length;
    const radioSeparacion = cantidad === 1 ? 0 : 95;
    const centroX = ancho / 2;
    const centroY = alto / 2;

    const dados = resultados.map((valor, i) => {
      const angulo = (i / cantidad) * Math.PI * 2 + Math.PI / 4;
      const destinoX = centroX + Math.cos(angulo) * radioSeparacion;
      const destinoY = centroY + Math.sin(angulo) * radioSeparacion;
      return {
        valor,
        descartado: i === indiceDescartado,
        origenX: esquina.x + (i - cantidad / 2) * 18,
        origenY: esquina.y + (i - cantidad / 2) * 18,
        destinoX,
        destinoY,
        rotInicialX: Math.random() * 6,
        rotInicialY: Math.random() * 6,
        rotInicialZ: Math.random() * 6,
        vueltasX: 6 + Math.random() * 4,
        vueltasY: 7 + Math.random() * 4,
        vueltasZ: 4 + Math.random() * 3,
      };
    });

    const duracionVuelo = 1150;
    const duracionPausa = 1100;
    const inicio = performance.now();
    let frameId = null;

    function dibujarDado(dado, t) {
      const progreso = Math.min(1, t);
      const easeOut = 1 - Math.pow(1 - progreso, 3);
      const x = dado.origenX + (dado.destinoX - dado.origenX) * easeOut;
      const y = dado.origenY + (dado.destinoY - dado.origenY) * easeOut;

      const rx = dado.rotInicialX + dado.vueltasX * easeOut;
      const ry = dado.rotInicialY + dado.vueltasY * easeOut;
      const rz = dado.rotInicialZ + dado.vueltasZ * easeOut;

      const escalaPx = 36;
      const rotados = malla.vertices.map((v) => rotarPunto(v, rx, ry, rz));

      // Sombra proyectada
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(x, y + 36, 30, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Ordenar caras por profundidad (painter's algorithm)
      const carasOrdenadas = malla.caras
        .map((indices) => {
          const pts = indices.map((idx) => rotados[idx]);
          const zProm = pts.reduce((acc, p) => acc + p[2], 0) / pts.length;
          return { pts, zProm };
        })
        .sort((a, b) => a.zProm - b.zProm);

      for (const { pts } of carasOrdenadas) {
        const [p0, p1, p2] = pts;
        const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
        const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
        const nz = ux * vy - uy * vx;
        if (nz < 0) continue;

        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const mag = Math.hypot(nx, ny, nz) || 1;
        const luz = Math.max(0.25, (nx * 0.35 + ny * -0.45 + nz * 0.82) / mag);

        const r = Math.round((dado.descartado ? 185 : 228) * luz);
        const g = Math.round((dado.descartado ? 105 : 196) * luz);
        const b = Math.round((dado.descartado ? 105 : 138) * luz);

        ctx.beginPath();
        pts.forEach((p, idx) => {
          const sx = x + p[0] * escalaPx;
          const sy = y + p[1] * escalaPx;
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.closePath();
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fill();
        ctx.strokeStyle = "rgba(43, 29, 16, 0.55)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Mostrar numero resultante al detenerse
      if (progreso >= 0.92) {
        ctx.save();
        ctx.fillStyle = dado.descartado ? "#9e2a2b" : "#24190e";
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f5d896";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#f8efd9";
        ctx.font = "bold 16px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(dado.valor), x, y + 1);
        ctx.restore();
      }
    }

    function animar(ahora) {
      const transcurrido = ahora - inicio;
      ctx.clearRect(0, 0, ancho, alto);

      const t = transcurrido / duracionVuelo;
      for (const dado of dados) {
        dibujarDado(dado, t);
      }

      if (transcurrido < duracionVuelo + duracionPausa) {
        frameId = requestAnimationFrame(animar);
      } else if (typeof onTerminarRef.current === "function") {
        onTerminarRef.current();
      }
    }

    frameId = requestAnimationFrame(animar);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [tipoDado, resultados, indiceDescartado]);

  return (
    <div className="capa-dados-3d" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
