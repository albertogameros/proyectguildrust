import { useRef, useState } from "react";

const TAMANO_VISOR = 200;
const TAMANO_SALIDA = 256;

/**
 * Recortador cuadrado de imagen de perfil sin dependencias externas.
 * Permite arrastrar y hacer zoom antes de generar la imagen recortada en canvas.
 */
export default function RecortadorRetrato({ imagenActual, onRecorteListo }) {
  const [imagenCruda, setImagenCruda] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [desplazamiento, setDesplazamiento] = useState({ x: 0, y: 0 });
  const [arrastrando, setArrastrando] = useState(false);

  const imgRef = useRef(null);
  const inicioArrastreRef = useRef(null);

  function cargarArchivo(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === "string") {
        setImagenCruda(lector.result);
        setZoom(1);
        setDesplazamiento({ x: 0, y: 0 });
      }
    };
    lector.readAsDataURL(archivo);
  }

  function iniciarArrastre(evento) {
    setArrastrando(true);
    inicioArrastreRef.current = {
      mouseX: evento.clientX,
      mouseY: evento.clientY,
      x: desplazamiento.x,
      y: desplazamiento.y,
    };
  }

  function moverArrastre(evento) {
    if (!arrastrando || !inicioArrastreRef.current) return;
    const dx = evento.clientX - inicioArrastreRef.current.mouseX;
    const dy = evento.clientY - inicioArrastreRef.current.mouseY;
    setDesplazamiento({
      x: inicioArrastreRef.current.x + dx,
      y: inicioArrastreRef.current.y + dy,
    });
  }

  function aplicarRecorte() {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;

    const canvas = document.createElement("canvas");
    canvas.width = TAMANO_SALIDA;
    canvas.height = TAMANO_SALIDA;
    const ctx = canvas.getContext("2d");

    const escalaBase = Math.max(
      TAMANO_VISOR / img.naturalWidth,
      TAMANO_VISOR / img.naturalHeight
    );
    const escalaTotal = escalaBase * zoom;
    const anchoDibujo = img.naturalWidth * escalaTotal;
    const altoDibujo = img.naturalHeight * escalaTotal;
    const factorSalida = TAMANO_SALIDA / TAMANO_VISOR;

    const dx = (TAMANO_VISOR - anchoDibujo) / 2 + desplazamiento.x;
    const dy = (TAMANO_VISOR - altoDibujo) / 2 + desplazamiento.y;

    ctx.clearRect(0, 0, TAMANO_SALIDA, TAMANO_SALIDA);
    ctx.drawImage(
      img,
      dx * factorSalida,
      dy * factorSalida,
      anchoDibujo * factorSalida,
      altoDibujo * factorSalida
    );

    // PNG preserva el canal alfa (transparencias) en retratos, NPCs y objetos
    const dataUrl = canvas.toDataURL("image/png");
    onRecorteListo(dataUrl);
    setImagenCruda(null);
  }

  return (
    <div className="recortador-bloque">
      <div className="recortador-fila">
        <div className="recortador-preview-final">
          {imagenActual ? (
            <img src={imagenActual} alt="Retrato del NPC" />
          ) : (
            <span>Sin retrato</span>
          )}
        </div>

        <div className="recortador-controles-archivo">
          <strong>Retrato del NPC (recorte cuadrado 1:1)</strong>
          <label className="dnd-subir-archivo">
            <span>Elegir imagen</span>
            <small>JPG, PNG o WEBP — se recorta antes de guardar</small>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={cargarArchivo} />
          </label>
        </div>
      </div>

      {imagenCruda && (
        <div className="recortador-editor">
          <div
            className="recortador-visor"
            style={{ width: `${TAMANO_VISOR}px`, height: `${TAMANO_VISOR}px` }}
            onPointerDown={iniciarArrastre}
            onPointerMove={moverArrastre}
            onPointerUp={() => setArrastrando(false)}
            onPointerLeave={() => setArrastrando(false)}
          >
            <img
              ref={imgRef}
              src={imagenCruda}
              alt="Vista previa para recortar"
              draggable={false}
              style={{
                transform: `translate(${desplazamiento.x}px, ${desplazamiento.y}px) scale(${zoom})`,
              }}
            />
          </div>

          <div className="recortador-herramientas">
            <label>
              Zoom ({zoom.toFixed(1)}x)
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              />
            </label>
            <small>Arrastra la imagen dentro del cuadro para encuadrar el rostro.</small>
            <div className="recortador-botones">
              <button type="button" className="hoja5e-btn-verde" onClick={aplicarRecorte}>
                Aplicar recorte
              </button>
              <button
                type="button"
                className="boton-secundario"
                onClick={() => setImagenCruda(null)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
