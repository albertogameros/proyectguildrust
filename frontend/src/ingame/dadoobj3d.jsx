import { useEffect, useRef, useState } from "react";
import d4Obj from "../../../assets/utils/dices/rd4.obj?raw";
import d6Obj from "../../../assets/utils/dices/rd6.obj?raw";
import d8Obj from "../../../assets/utils/dices/rd8.obj?raw";
import d10Obj from "../../../assets/utils/dices/rd10.obj?raw";
import d12Obj from "../../../assets/utils/dices/rd12.obj?raw";
import d20Obj from "../../../assets/utils/dices/rd20.obj?raw";
import d100Obj from "../../../assets/utils/dices/d100.obj?raw";

const MAPA_OBJ_DADOS = {
  4: d4Obj,
  6: d6Obj,
  8: d8Obj,
  10: d10Obj,
  12: d12Obj,
  20: d20Obj,
  100: d100Obj,
};

function parsearObj(texto) {
  const vertices = [];
  const caras = [];
  const lineas = texto.split(/\r?\n/);

  for (const linea of lineas) {
    const partes = linea.trim().split(/\s+/);
    if (partes[0] === "v" && partes.length >= 4) {
      vertices.push([
        parseFloat(partes[1]) || 0,
        parseFloat(partes[2]) || 0,
        parseFloat(partes[3]) || 0,
      ]);
    } else if (partes[0] === "f" && partes.length >= 4) {
      const indices = partes.slice(1).map((token) => {
        const idx = parseInt(token.split("/")[0], 10);
        return idx < 0 ? vertices.length + idx : idx - 1;
      });
      for (let i = 1; i + 1 < indices.length; i += 1) {
        caras.push([indices[0], indices[i], indices[i + 1]]);
      }
    }
  }

  if (vertices.length === 0) return { vertices: [], caras: [] };

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const [x, y, z] of vertices) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cz = (minZ + maxZ) / 2;
  const escala = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 0.001);

  const normalizados = vertices.map(([x, y, z]) => [
    (x - cx) / escala,
    (y - cy) / escala,
    (z - cz) / escala,
  ]);

  return { vertices: normalizados, caras };
}

function obtenerRutaObj(caras) {
  if (caras === 100) return "/assets/utils/dices/d100.obj";
  return `/assets/utils/dices/rd${caras}.obj`;
}

function hexARgb(hex) {
  const limpio = hex.replace("#", "");
  const num = parseInt(limpio, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export default function DadoObj3D({
  caras = 20,
  color = "#d4a857",
  girando = false,
  ganador = false,
  valor = null,
}) {
  const canvasRef = useRef(null);
  const [malla, setMalla] = useState(() => parsearObj(MAPA_OBJ_DADOS[caras] || d20Obj));

  useEffect(() => {
    setMalla(parsearObj(MAPA_OBJ_DADOS[caras] || d20Obj));
  }, [caras]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || malla.vertices.length === 0) return undefined;
    const ctx = canvas.getContext("2d");
    const [rBase, gBase, bBase] = hexARgb(color);

    let frameId;
    let angulo = 0;

    function dibujar() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const rx = angulo * 0.9;
      const ry = angulo * 1.3;
      const cosX = Math.cos(rx), sinX = Math.sin(rx);
      const cosY = Math.cos(ry), sinY = Math.sin(ry);

      const rotados = malla.vertices.map(([x, y, z]) => {
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        return [x1, y2, z2];
      });

      const triangulos = [];
      for (const [i0, i1, i2] of malla.caras) {
        const v0 = rotados[i0];
        const v1 = rotados[i1];
        const v2 = rotados[i2];
        if (!v0 || !v1 || !v2) continue;

        const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
        const vx = v2[0] - v0[0], vy = v2[1] - v0[1], vz = v2[2] - v0[2];
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;

        if (nz <= 0) continue;
        const len = Math.hypot(nx, ny, nz) || 1;
        const luz = Math.max(0.25, (nx * 0.35 + ny * -0.45 + nz * 0.82) / len);
        const zProm = (v0[2] + v1[2] + v2[2]) / 3;

        triangulos.push({ v0, v1, v2, luz, zProm });
      }

      triangulos.sort((a, b) => a.zProm - b.zProm);

      const escalaPx = w * 0.72;
      for (const t of triangulos) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + t.v0[0] * escalaPx, h / 2 - t.v0[1] * escalaPx);
        ctx.lineTo(w / 2 + t.v1[0] * escalaPx, h / 2 - t.v1[1] * escalaPx);
        ctx.lineTo(w / 2 + t.v2[0] * escalaPx, h / 2 - t.v2[1] * escalaPx);
        ctx.closePath();

        const factor = ganador ? Math.min(1.25, t.luz + 0.2) : t.luz;
        ctx.fillStyle = `rgb(${Math.min(255, Math.round(rBase * factor))}, ${Math.min(255, Math.round(gBase * factor))}, ${Math.min(255, Math.round(bBase * factor))})`;
        ctx.fill();
        ctx.strokeStyle = "rgba(0, 0, 0, 0.28)";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      if (girando) {
        angulo += 0.09;
        frameId = requestAnimationFrame(dibujar);
      }
    }

    dibujar();
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [malla, color, girando, ganador]);

  return (
    <div className={`dado-obj-contenedor ${ganador ? "ganador" : ""}`}>
      <canvas ref={canvasRef} width={120} height={120} className="dado-obj-canvas" />
      {!girando && valor !== null && <span className="dado-obj-valor">{valor}</span>}
    </div>
  );
}
