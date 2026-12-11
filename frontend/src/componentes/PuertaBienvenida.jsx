import { useEffect, useRef, useState } from "react";
import sonidoPuertaUrl from "../../../assets/sounds/door.mp3";
import sonidoPasosUrl from "../../../assets/sounds/steps.mp3";
import "./puertaBienvenida.scss";

const RETRASO_CRUCE_MS = 1050;
const RETRASO_PASOS_MS = 420;
const DURACION_PASOS_MS = 1500;

/**
 * Reproduce el sonido real de la puerta abriendose seguido de los primeros 3 segundos de pasos.
 */
function reproducirSonidoPuertaYPasos() {
  try {
    const audioPuerta = new Audio(sonidoPuertaUrl);
    audioPuerta.volume = 0.85;
    audioPuerta.play().catch(() => {});

    window.setTimeout(() => {
      try {
        const audioPasos = new Audio(sonidoPasosUrl);
        audioPasos.volume = 0.85;
        audioPasos.play().catch(() => {});
        window.setTimeout(() => {
          audioPasos.pause();
          audioPasos.currentTime = 0;
        }, DURACION_PASOS_MS);
      } catch {
        // Ignorar si el navegador bloquea audio
      }
    }, RETRASO_PASOS_MS);
  } catch {
    // Si el navegador bloquea audio, continuar la animacion sin error
  }
}

/**
 * Puerta grande (80% de la vista) en la pantalla de bienvenida.
 * Al hacer clic reproduce chillido de puerta + pasos, se abre y cruza al salon.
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
    reproducirSonidoPuertaYPasos();

    temporizadorCruce.current = window.setTimeout(() => {
      if (typeof onEntrar === "function") {
        onEntrar();
      }
    }, RETRASO_CRUCE_MS);
  }

  return (
    <div className="bloque-puerta bloque-puerta-grande">
      <button
        type="button"
        className={`puerta-boton ${abierta ? "abierta" : ""}`}
        onClick={manejarClickPuerta}
        aria-label="Abrir puerta de la posada y entrar"
        aria-expanded={abierta}
      >
        <span className="puerta-marco puerta-marco-80" aria-hidden="true">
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
      <p className="puerta-indicacion-posada">
        {abierta ? "Abriendo paso a la posada..." : "La posada esta por abrir, pasa!"}
      </p>
    </div>
  );
}
