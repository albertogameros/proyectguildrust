import { useEffect, useRef, useState } from "react";
import "./puertaBienvenida.scss";

const RETRASO_CRUCE_MS = 1050;

/**
 * Sintetiza con Web Audio API un chillido de puerta de madera seguido de pasos.
 */
function reproducirSonidoPuertaYPasos() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const ahora = ctx.currentTime;

    // 1. Chillido de bisagra de puerta (0.0s - 0.52s)
    const osc = ctx.createOscillator();
    const filtro = ctx.createBiquadFilter();
    const ganancia = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(340, ahora);
    osc.frequency.exponentialRampToValueAtTime(760, ahora + 0.22);
    osc.frequency.exponentialRampToValueAtTime(290, ahora + 0.5);

    filtro.type = "bandpass";
    filtro.frequency.setValueAtTime(620, ahora);
    filtro.Q.setValueAtTime(6, ahora);

    ganancia.gain.setValueAtTime(0.001, ahora);
    ganancia.gain.linearRampToValueAtTime(0.14, ahora + 0.08);
    ganancia.gain.exponentialRampToValueAtTime(0.001, ahora + 0.52);

    osc.connect(filtro);
    filtro.connect(ganancia);
    ganancia.connect(ctx.destination);
    osc.start(ahora);
    osc.stop(ahora + 0.54);

    // 2. Pasos sobre madera al cruzar (0.48s, 0.72s, 0.94s)
    const tiemposPasos = [0.48, 0.72, 0.94];
    for (const offset of tiemposPasos) {
      const pasoOsc = ctx.createOscillator();
      const pasoGain = ctx.createGain();
      pasoOsc.type = "triangle";
      pasoOsc.frequency.setValueAtTime(125, ahora + offset);
      pasoOsc.frequency.exponentialRampToValueAtTime(48, ahora + offset + 0.09);

      pasoGain.gain.setValueAtTime(0.001, ahora + offset);
      pasoGain.gain.linearRampToValueAtTime(0.24, ahora + offset + 0.015);
      pasoGain.gain.exponentialRampToValueAtTime(0.001, ahora + offset + 0.11);

      pasoOsc.connect(pasoGain);
      pasoGain.connect(ctx.destination);
      pasoOsc.start(ahora + offset);
      pasoOsc.stop(ahora + offset + 0.12);
    }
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
