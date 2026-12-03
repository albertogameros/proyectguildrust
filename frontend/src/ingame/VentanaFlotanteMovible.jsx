import { useRef, useState } from "react";

/**
 * Ventana flotante independiente que el usuario puede mover libremente
 * arrastrando su barra de titulo y cerrar con el boton X.
 */
export default function VentanaFlotanteMovible({
  titulo,
  posicionInicial = { x: 120, y: 140 },
  onCerrar,
  children,
}) {
  const [pos, setPos] = useState(posicionInicial);
  const [arrastrando, setArrastrando] = useState(false);
  const origenRef = useRef(null);

  function iniciarArrastre(evento) {
    if (evento.button !== 0) return;
    setArrastrando(true);
    origenRef.current = {
      mouseX: evento.clientX,
      mouseY: evento.clientY,
      x: pos.x,
      y: pos.y,
    };
  }

  function mover(evento) {
    if (!arrastrando || !origenRef.current) return;
    const dx = evento.clientX - origenRef.current.mouseX;
    const dy = evento.clientY - origenRef.current.mouseY;
    setPos({
      x: Math.max(8, Math.min(window.innerWidth - 260, origenRef.current.x + dx)),
      y: Math.max(8, Math.min(window.innerHeight - 120, origenRef.current.y + dy)),
    });
  }

  function terminar() {
    setArrastrando(false);
    origenRef.current = null;
  }

  return (
    <div
      className="ventana-flotante"
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      onPointerMove={mover}
      onPointerUp={terminar}
      onPointerLeave={terminar}
    >
      <header
        className={`ventana-flotante-cab ${arrastrando ? "arrastrando" : ""}`}
        onPointerDown={iniciarArrastre}
      >
        <strong>{titulo}</strong>
        <button
          type="button"
          className="ventana-flotante-cerrar"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onCerrar}
          aria-label={`Cerrar ${titulo}`}
        >
          &times;
        </button>
      </header>
      <div className="ventana-flotante-cuerpo">{children}</div>
    </div>
  );
}
