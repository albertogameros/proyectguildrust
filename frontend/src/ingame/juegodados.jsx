import { useState } from "react";
import DadoObj3D from "./DadoObj3D";

const OPCIONES_JUGADOR = [
  { id: "salvacion", etiqueta: "Tirada de salvación", caras: 20 },
  { id: "habilidad", etiqueta: "Pruebas de habilidad", caras: 20 },
  { id: "ataque", etiqueta: "Tirada de ataque", caras: 20 },
  { id: "iniciativa", etiqueta: "Iniciativa", caras: 20 },
];

const OPCIONES_DM_OCULTA = [
  { id: "percepcion_oculta", etiqueta: "Percepción / Investigación oculta", caras: 20 },
  { id: "sigilo_enemigos", etiqueta: "Sigilo de enemigos / trampas", caras: 20 },
  { id: "engano_pnj", etiqueta: "Engaño / Perspicacia de PNJ", caras: 20 },
  { id: "muerte_secreta", etiqueta: "Salvación contra muerte secreta", caras: 20 },
];

const OPCIONES_DM_MUNDO = [
  { id: "encuentro", etiqueta: "Encuentro aleatorio (d20)", caras: 20 },
  { id: "botin", etiqueta: "Botín y tesoros (d100)", caras: 100 },
  { id: "clima", etiqueta: "Clima / Rumores (d12)", caras: 12 },
  { id: "suerte", etiqueta: "Suerte / Probabilidad (d6)", caras: 6 },
];

function lanzarDado(caras) {
  return Math.floor(Math.random() * caras) + 1;
}

export default function JuegoDados({ esDm = false, onRegistrarTirada }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [subpanelDm, setSubpanelDm] = useState(null); // "oculta" | "mundo" | null
  const [girando, setGirando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [enfrentamiento, setEnfrentamiento] = useState(null);
  const [trayectoria, setTrayectoria] = useState({ dmY: "-20vh", jugadorY: "20vh" });

  function generarOffsetY() {
    const valor = Math.floor(Math.random() * 50) - 25;
    return `${valor}vh`;
  }

  function ejecutarTirada({ etiqueta, caras, oculta = false }) {
    setMenuAbierto(false);
    setSubpanelDm(null);
    setEnfrentamiento(null);
    setTrayectoria({ dmY: generarOffsetY(), jugadorY: generarOffsetY() });
    setGirando(true);

    setTimeout(() => {
      const valor = lanzarDado(caras);
      const nuevoResultado = { etiqueta, caras, valor, oculta };
      setResultado(nuevoResultado);
      setGirando(false);
      if (typeof onRegistrarTirada === "function") {
        onRegistrarTirada(nuevoResultado);
      }
    }, 950);
  }

  function iniciarEnfrentamientoDm() {
    setMenuAbierto(false);
    setSubpanelDm(null);
    setResultado(null);
    const valorDm = lanzarDado(20);
    setEnfrentamiento({ valorDm, valorJugador: null, fase: "esperando_jugador" });
  }

  function tirarJugadorEnfrentamiento() {
    if (!enfrentamiento || enfrentamiento.fase !== "esperando_jugador") return;
    setTrayectoria({ dmY: generarOffsetY(), jugadorY: generarOffsetY() });
    setGirando(true);
    setTimeout(() => {
      const valorJugador = lanzarDado(20);
      setEnfrentamiento((prev) => ({
        ...prev,
        valorJugador,
        fase: "completo",
      }));
      setGirando(false);
    }, 950);
  }

  const mostrarOverlay3d =
    girando ||
    Boolean(resultado) ||
    (enfrentamiento && enfrentamiento.fase === "completo");

  const ganadorEnfrentamiento =
    enfrentamiento && enfrentamiento.fase === "completo"
      ? enfrentamiento.valorDm > enfrentamiento.valorJugador
        ? "dm"
        : enfrentamiento.valorJugador > enfrentamiento.valorDm
          ? "jugador"
          : "empate"
      : null;

  return (
    <>
      {mostrarOverlay3d && (
        <div
          className="juego-dados-overlay"
          onClick={() => {
            if (girando) return;
            setResultado(null);
            if (enfrentamiento?.fase === "completo") {
              setEnfrentamiento(null);
            }
          }}
        >
          <div className="juego-dados-escena-3d" onClick={(e) => e.stopPropagation()}>
            {girando && !enfrentamiento && (
              <div
                className="dado-3d-lanzamiento centro"
                style={{ "--origen-x": "-25vw", "--origen-y": trayectoria.dmY }}
              >
                <DadoObj3D caras={20} color="#d4a857" girando />
              </div>
            )}

            {!girando && resultado && (
              <div className={`juego-dados-resultado-central ${resultado.oculta ? "oculta" : ""}`}>
                <DadoObj3D
                  caras={resultado.caras}
                  color={resultado.oculta ? "#9d7be8" : "#d4a857"}
                  ganador
                  valor={resultado.valor}
                />
                <div className="juego-dados-resultado-texto">
                  <strong>{resultado.etiqueta}</strong>
                  <small>
                    1d{resultado.caras}
                    {resultado.oculta ? " · Tirada invisible (solo DM)" : ""}
                  </small>
                </div>
              </div>
            )}

            {enfrentamiento && (girando || enfrentamiento.fase === "completo") && (
              <div className="juego-dados-duelo-3d">
                <div
                  className={`dado-3d-lanzamiento desde-izquierda ${girando ? "en-vuelo" : ""}`}
                  style={{ "--origen-x": "-45vw", "--origen-y": trayectoria.dmY }}
                >
                  <DadoObj3D
                    caras={20}
                    color="#e6b84c"
                    girando={girando}
                    ganador={ganadorEnfrentamiento === "dm"}
                    valor={girando ? null : enfrentamiento.valorDm}
                  />
                  {!girando && <span className="duelo-etiqueta">DM (Dorado)</span>}
                </div>

                <div
                  className={`dado-3d-lanzamiento desde-derecha ${girando ? "en-vuelo" : ""}`}
                  style={{ "--origen-x": "45vw", "--origen-y": trayectoria.jugadorY }}
                >
                  <DadoObj3D
                    caras={20}
                    color="#d93b3b"
                    girando={girando}
                    ganador={ganadorEnfrentamiento === "jugador"}
                    valor={girando ? null : enfrentamiento.valorJugador}
                  />
                  {!girando && <span className="duelo-etiqueta">Jugador (Rojo)</span>}
                </div>

                {!girando && enfrentamiento.fase === "completo" && (
                  <div className="duelo-resultado-banner">
                    {ganadorEnfrentamiento === "dm"
                      ? `Gana el DM (${enfrentamiento.valorDm} vs ${enfrentamiento.valorJugador})`
                      : ganadorEnfrentamiento === "jugador"
                        ? `Gana el Jugador (${enfrentamiento.valorJugador} vs ${enfrentamiento.valorDm})`
                        : `Empate (${enfrentamiento.valorDm} vs ${enfrentamiento.valorJugador})`}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="juego-dados-widget">
        {enfrentamiento && enfrentamiento.fase === "esperando_jugador" && !girando && (
          <div className="juego-dados-visor">
            <div className="juego-dados-enfrentamiento">
              <div className="enfrentamiento-cabecera">
                <strong>Enfrentamiento activo</strong>
                <button
                  type="button"
                  className="juego-dados-cerrar"
                  onClick={() => setEnfrentamiento(null)}
                  aria-label="Cerrar enfrentamiento"
                >
                  ×
                </button>
              </div>
              <small>El DM ya preparó su dado. Presiona para lanzar tu dado rojo.</small>
              <button
                type="button"
                className="boton-tirar-jugador"
                onClick={tirarJugadorEnfrentamiento}
              >
                Tirar Jugador
              </button>
            </div>
          </div>
        )}

      {menuAbierto && !esDm && (
        <div className="juego-dados-radial" role="menu" aria-label="Opciones de tirada">
          {OPCIONES_JUGADOR.map((op, idx) => (
            <button
              key={op.id}
              type="button"
              className={`radial-opcion radial-pos-${idx}`}
              onClick={() => ejecutarTirada(op)}
            >
              {op.etiqueta}
            </button>
          ))}
        </div>
      )}

      {menuAbierto && esDm && (
        <div className="juego-dados-radial dm" role="menu" aria-label="Opciones de tirada DM">
          <button
            type="button"
            className="radial-opcion radial-pos-0"
            onClick={() => setSubpanelDm(subpanelDm === "oculta" ? null : "oculta")}
          >
            Tirada invisible
          </button>
          <button
            type="button"
            className="radial-opcion radial-pos-1"
            onClick={iniciarEnfrentamientoDm}
          >
            Tirada de enfrentamiento
          </button>
          <button
            type="button"
            className="radial-opcion radial-pos-2"
            onClick={() => setSubpanelDm(subpanelDm === "mundo" ? null : "mundo")}
          >
            Tablas aleatorias
          </button>

          {subpanelDm === "oculta" && (
            <div className="juego-dados-subpanel">
              {OPCIONES_DM_OCULTA.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => ejecutarTirada({ ...op, oculta: true })}
                >
                  {op.etiqueta}
                </button>
              ))}
            </div>
          )}

          {subpanelDm === "mundo" && (
            <div className="juego-dados-subpanel">
              {OPCIONES_DM_MUNDO.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => ejecutarTirada({ ...op, oculta: false })}
                >
                  {op.etiqueta}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        className={`juego-dados-boton ${menuAbierto ? "activo" : ""}`}
        onClick={() => {
          setMenuAbierto((prev) => !prev);
          setSubpanelDm(null);
        }}
        title="Juego de dados"
        aria-label="Abrir juego de dados"
      >
        🎲
      </button>
    </div>
    </>
  );
}
