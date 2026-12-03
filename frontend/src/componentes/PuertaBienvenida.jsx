import { useEffect, useRef, useState } from "react";
import "./puertaBienvenida.scss";

const RETRASO_CRUCE_MS = 680;

/**
 * Imagen interactiva de puerta medieval en la vista de bienvenida.
 * Al hacer clic ejecuta la animacion de apertura y notifica el cruce de habitacion.
 */
export default function PuertaBienvenida({ onEntrar }) {
  const [abierta, setAbierta] = useState(false);
  const temporizadorCruce = useRef(null);

  useEffect(() => {
    return () => {
      window.clearTimeout(temporizadorCruce.current);
    };
  }, []);

  function manejarClickPuerta() {
    if (abierta) return;
    setAbierta(true);

    temporizadorCruce.current = window.setTimeout(() => {
      if (typeof onEntrar === "function") {
        onEntrar();
      }
    }, RETRASO_CRUCE_MS);
  }

  return (
    <div className="bloque-puerta">
      <button
        type="button"
        className={`puerta-boton ${abierta ? "abierta" : ""}`}
        onClick={manejarClickPuerta}
        aria-label="Abrir puerta de la taberna y entrar al salon"
        aria-expanded={abierta}
      >
        <span className="puerta-marco" aria-hidden="true">
          <span className="puerta-interior" />

          <span className="puerta-hoja puerta-hoja-izquierda">
            <svg viewBox="0 0 60 132" className="puerta-svg" focusable="false">
              <line x1="20" y1="0" x2="20" y2="132" stroke="rgba(24, 16, 10, 0.65)" strokeWidth="2" />
              <line x1="40" y1="0" x2="40" y2="132" stroke="rgba(24, 16, 10, 0.65)" strokeWidth="2" />
              <rect x="0" y="24" width="60" height="8" fill="rgba(32, 23, 16, 0.85)" />
              <rect x="0" y="98" width="60" height="8" fill="rgba(32, 23, 16, 0.85)" />
              <circle cx="10" cy="28" r="2.2" fill="#d3a762" />
              <circle cx="10" cy="102" r="2.2" fill="#d3a762" />
              <circle cx="49" cy="68" r="5" fill="none" stroke="#d3a762" strokeWidth="2.4" />
              <circle cx="49" cy="64" r="2" fill="#e0b974" />
            </svg>
          </span>

          <span className="puerta-hoja puerta-hoja-derecha">
            <svg viewBox="0 0 60 132" className="puerta-svg" focusable="false">
              <line x1="20" y1="0" x2="20" y2="132" stroke="rgba(24, 16, 10, 0.65)" strokeWidth="2" />
              <line x1="40" y1="0" x2="40" y2="132" stroke="rgba(24, 16, 10, 0.65)" strokeWidth="2" />
              <rect x="0" y="24" width="60" height="8" fill="rgba(32, 23, 16, 0.85)" />
              <rect x="0" y="98" width="60" height="8" fill="rgba(32, 23, 16, 0.85)" />
              <circle cx="50" cy="28" r="2.2" fill="#d3a762" />
              <circle cx="50" cy="102" r="2.2" fill="#d3a762" />
              <circle cx="11" cy="68" r="5" fill="none" stroke="#d3a762" strokeWidth="2.4" />
              <circle cx="11" cy="64" r="2" fill="#e0b974" />
            </svg>
          </span>
        </span>
      </button>
      <p className="puerta-indicacion">
        {abierta ? "Abriendo paso al salon..." : "Haz clic en la puerta para entrar"}
      </p>
    </div>
  );
}
