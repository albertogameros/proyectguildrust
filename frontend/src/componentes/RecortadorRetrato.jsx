import { useRef, useState } from "react";
import ImagenProyecto, { guardarImagenProyecto } from "./ImagenProyecto";

const TAMANO_VISOR = 200;
const TAMANO_SALIDA = 256;

/**
 * Recortador cuadrado de imagen de perfil sin dependencias externas.
 * Permite arrastrar y hacer zoom antes de generar la imagen recortada en canvas.
 */
export default function RecortadorRetrato({ imagenActual, onRecorteListo, iniciarCerrado = false }) {
  const [imagenCruda, setImagenCruda] = useState(null);
  const [selectorAbierto, setSelectorAbierto] = useState(!iniciarCerrado);
  const [zoom, setZoom] = useState(1);
  const [desplazamiento, setDesplazamiento] = useState({ x: 0, y: 0 });
  const [tamanoImagen, setTamanoImagen] = useState(null);

  const imgRef = useRef(null);
  const inicioArrastreRef = useRef(null);
  const TagPreview = iniciarCerrado ? "button" : "div";

  function cargarArchivo(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === "string") {
        setImagenCruda(lector.result);
        setZoom(1);
        setDesplazamiento({ x: 0, y: 0 });
        setTamanoImagen(null);
      }
    };
    lector.readAsDataURL(archivo);
  }

  function iniciarArrastre(evento) {
    evento.currentTarget.setPointerCapture(evento.pointerId);
    inicioArrastreRef.current = {
      mouseX: evento.clientX,
      mouseY: evento.clientY,
      x: desplazamiento.x,
      y: desplazamiento.y,
    };
  }

  function moverArrastre(evento) {
    if (!inicioArrastreRef.current) return;
    const dx = evento.clientX - inicioArrastreRef.current.mouseX;
    const dy = evento.clientY - inicioArrastreRef.current.mouseY;
    setDesplazamiento({
      x: inicioArrastreRef.current.x + dx,
      y: inicioArrastreRef.current.y + dy,
    });
  }

  function aplicarRecorte() {
    const img = imgRef.current;
    if (!img || !img.naturalWidth || !tamanoImagen) return;

    const canvas = document.createElement("canvas");
    canvas.width = TAMANO_SALIDA;
    canvas.height = TAMANO_SALIDA;
    const ctx = canvas.getContext("2d");

    // La salida usa las mismas dimensiones base y transformaciones de la vista previa.
    const escalaBase = tamanoImagen.ancho / img.naturalWidth;
    const escalaTotal = escalaBase * zoom;
    const anchoDibujo = tamanoImagen.ancho * zoom;
    const altoDibujo = tamanoImagen.alto * zoom;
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
    guardarImagenProyecto(dataUrl)
      .then((ruta) => onRecorteListo(ruta))
      .then(() => setImagenCruda(null))
      .catch((error) => window.alert(`No se pudo guardar la imagen: ${error.message}`));
  }

  return (
    <div className={`recortador-bloque ${iniciarCerrado ? "recortador-bloque-compacto" : ""}`}>
      <div className={`recortador-fila ${iniciarCerrado ? "recortador-fila-compacta" : ""}`}>
        <TagPreview
          {...(iniciarCerrado ? {
            type: "button",
            onClick: () => setSelectorAbierto((abierto) => !abierto),
            "aria-label": "Mostrar u ocultar la opción para subir retrato",
            "aria-expanded": selectorAbierto,
          } : {})}
          className={`recortador-preview-final ${iniciarCerrado ? "seleccionable" : ""}`}
        >
          {imagenActual ? (
            <ImagenProyecto src={imagenActual} alt="Retrato del NPC" />
          ) : (
            !iniciarCerrado && <span>Sin retrato</span>
          )}
          {iniciarCerrado && (
            <span className="recortador-retrato-instruccion">
              Elegir retrato {selectorAbierto ? "▴" : "▾"}
            </span>
          )}
        </TagPreview>

        {selectorAbierto && (
          <div className="recortador-controles-archivo">
            <strong>Retrato del NPC (recorte cuadrado 1:1)</strong>
            <label className="dnd-subir-archivo">
              <span>Elegir imagen</span>
              <small>JPG, PNG o WEBP — se recorta antes de guardar</small>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={cargarArchivo} />
            </label>
          </div>
        )}
      </div>

      {imagenCruda && (
        <div className="recortador-editor">
          <div
            className="recortador-visor"
            style={{ width: `${TAMANO_VISOR}px`, height: `${TAMANO_VISOR}px` }}
            onPointerDown={iniciarArrastre}
            onPointerMove={moverArrastre}
            onPointerUp={() => { inicioArrastreRef.current = null; }}
            onPointerCancel={() => { inicioArrastreRef.current = null; }}
          >
            <img
              ref={imgRef}
              src={imagenCruda}
              alt="Vista previa para recortar"
              draggable={false}
              onLoad={(evento) => {
                const { naturalWidth, naturalHeight } = evento.currentTarget;
                const escalaBase = Math.max(
                  TAMANO_VISOR / naturalWidth,
                  TAMANO_VISOR / naturalHeight
                );
                setTamanoImagen({
                  ancho: naturalWidth * escalaBase,
                  alto: naturalHeight * escalaBase,
                });
              }}
              style={{
                position: "absolute",
                width: tamanoImagen ? `${tamanoImagen.ancho}px` : "auto",
                height: tamanoImagen ? `${tamanoImagen.alto}px` : "auto",
                maxWidth: "none",
                maxHeight: "none",
                left: "50%",
                top: "50%",
                transform: `translate(calc(-50% + ${desplazamiento.x}px), calc(-50% + ${desplazamiento.y}px)) scale(${zoom})`,
                transformOrigin: "center",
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
