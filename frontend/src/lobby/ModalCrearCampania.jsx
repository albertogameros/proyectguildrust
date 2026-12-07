import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import RecortadorRetrato from "../componentes/RecortadorRetrato";
import EditorTextoEnriquecido, { sanitizarHtmlSoloTexto } from "./EditorTextoEnriquecido";
import {
  construirEnlaceInvitacion,
  generarTokenInvitacion,
} from "./invitacionesCampania";
import "./modalCrearCampania.scss";

export const ETIQUETAS_DIFICULTAD = [
  "Principiantes",
  "Facil",
  "Medio",
  "Moderado",
  "Dificil",
  "Experto",
];

const EDICIONES_DND = [
  "D&D 5e (2014)",
  "D&D 5.5e (2024)",
  "D&D 3.5e",
  "AD&D 2e",
];

const TIPOS_CAMPANIA = [
  "Campana larga",
  "One-Shot",
  "Lineal",
  "Sandbox",
];

const SISTEMAS_NIVEL = [
  "Hitos (Milestones)",
  "Puntos de experiencia (XP)",
  "Sesiones jugadas",
];

const MATERIALES_OPCIONES = [
  { id: "Solo_manual_jugador", etiqueta: "Solo manual del jugador" },
  { id: "suplementos_oficiales", etiqueta: "Suplementos oficiales" },
  { id: "homebrew_permitido", etiqueta: "Homebrew permitido" },
  { id: "MultiClase_permitida", etiqueta: "Multiclase permitida" },
];

const TEMAS_SENSIBLES_CATALOGO = [
  "Tortura e interrogatorios",
  "Horror corporal",
  "Violencia contra vulnerables",
  "Sangre y gore",
  "Aracnofobia / Insectos",
  "Claustrofobia / Encierro",
  "Trauma psicologico",
  "Traicion y manipulacion",
  "Esclavitud y opresion",
  "Muerte permanente de personajes",
];

export default function ModalCrearCampania({
  campaniaInicial = null,
  onGuardar,
  onCerrar,
}) {
  const [nombre, setNombre] = useState(campaniaInicial?.nombre || "");
  const [imagen, setImagen] = useState(campaniaInicial?.imagen || "");
  const [descripcion, setDescripcion] = useState(campaniaInicial?.descripcion || "");
  const [dificultad, setDificultad] = useState(
    Math.max(0, Math.min(5, Number(campaniaInicial?.dificultad) || 0))
  );
  const [personajesHistoria, setPersonajesHistoria] = useState(
    Boolean(campaniaInicial?.personajesHistoria)
  );
  const [reglamento, setReglamento] = useState(campaniaInicial?.reglamento || "");
  const [edicion, setEdicion] = useState(campaniaInicial?.edicion || "D&D 5e (2014)");
  const [monedaElectro, setMonedaElectro] = useState(campaniaInicial?.monedaElectro ?? true);
  const [monedaPlatino, setMonedaPlatino] = useState(campaniaInicial?.monedaPlatino ?? false);
  const [temasSensibles, setTemasSensibles] = useState(campaniaInicial?.temasSensibles || []);
  const [tipoCampania, setTipoCampania] = useState(
    campaniaInicial?.tipoCampania || "Campana larga"
  );
  const [privacidad, setPrivacidad] = useState(campaniaInicial?.privacidad || "publica");
  const [tokenInvitacion] = useState(
    () => campaniaInicial?.tokenInvitacion || generarTokenInvitacion()
  );
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [enlaceCopiado, setEnlaceCopiado] = useState(false);
  const [horario, setHorario] = useState(campaniaInicial?.horario || "");
  const [fechaInicioCampania, setFechaInicioCampania] = useState(
    campaniaInicial?.fechaInicioCampania || ""
  );
  const [fechaInicioInscripcion, setFechaInicioInscripcion] = useState(
    campaniaInicial?.fechaInicioInscripcion || ""
  );
  const [fechaFinInscripcion, setFechaFinInscripcion] = useState(
    campaniaInicial?.fechaFinInscripcion || ""
  );
  const [cupoMaximo, setCupoMaximo] = useState(
    Math.max(2, Number(campaniaInicial?.cupoMaximo) || 4)
  );
  const [nivelMinimo, setNivelMinimo] = useState(Number(campaniaInicial?.nivelMinimo) || 1);
  const [sistemaSubidaNivel, setSistemaSubidaNivel] = useState(
    campaniaInicial?.sistemaSubidaNivel || "Hitos (Milestones)"
  );
  const [materialPermitido, setMaterialPermitido] = useState(
    campaniaInicial?.materialPermitido || ["Solo_manual_jugador"]
  );
  const [reglasMuerteDescanso, setReglasMuerteDescanso] = useState(
    campaniaInicial?.reglasMuerteDescanso ||
      "Salvaciones de muerte estandar 5e. Descanso corto (1h) y descanso largo (8h)."
  );

  const enlaceInvitacion = construirEnlaceInvitacion(tokenInvitacion);

  useEffect(() => {
    if (privacidad !== "privada") return;
    let cancelado = false;
    QRCode.toDataURL(enlaceInvitacion, {
      width: 180,
      margin: 1,
      color: {
        dark: "#2b1d10",
        light: "#fdf8ec",
      },
    })
      .then((url) => {
        if (!cancelado) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelado) setQrDataUrl("");
      });
    return () => {
      cancelado = true;
    };
  }, [privacidad, enlaceInvitacion]);

  async function copiarEnlaceInvitacion() {
    try {
      await navigator.clipboard.writeText(enlaceInvitacion);
      setEnlaceCopiado(true);
      setTimeout(() => setEnlaceCopiado(false), 2200);
    } catch {
      setEnlaceCopiado(false);
    }
  }

  function alternarEnLista(lista, setLista, valor) {
    setLista((prev) =>
      prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
    );
  }

  function manejarEnvio(evento) {
    evento.preventDefault();

    const cupoValidado = Math.max(2, Math.min(12, Number(cupoMaximo) || 2));

    onGuardar({
      nombre: nombre.trim(),
      imagen,
      descripcion: descripcion.trim(),
      // Estado automatico: siempre inicia en EN ESPERA al crear, o conserva el existente al editar
      estado: campaniaInicial?.estado || "EN ESPERA",
      dificultad: String(dificultad),
      personajesHistoria,
      reglamento: sanitizarHtmlSoloTexto(reglamento),
      edicion,
      monedaElectro,
      monedaPlatino,
      temasSensibles,
      tipoCampania,
      privacidad,
      tokenInvitacion: privacidad === "privada" ? tokenInvitacion : "",
      usuariosInvitados: campaniaInicial?.usuariosInvitados || [],
      horario: horario.trim(),
      fechaInicioCampania,
      fechaInicioInscripcion: privacidad === "publica" ? fechaInicioInscripcion : "",
      fechaFinInscripcion: privacidad === "publica" ? fechaFinInscripcion : "",
      cupoMaximo: cupoValidado,
      jugadores: `${campaniaInicial?.jugadoresActuales || 0}/${cupoValidado}`,
      jugadoresActuales: campaniaInicial?.jugadoresActuales || 0,
      nivelMinimo,
      sistemaSubidaNivel,
      materialPermitido,
      reglasMuerteDescanso: sanitizarHtmlSoloTexto(reglasMuerteDescanso),
    });
  }

  return createPortal(
    <div className="modal-fondo">
      <article
        className="modal-campania-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Creacion de campania"
      >
        <header className="camp-cabecera">
          <div>
            <h3>{campaniaInicial ? "EDITAR CAMPANIA" : "CREACION DE CAMPANIA"}</h3>
            <small>
              Estado automatico: <strong>{campaniaInicial?.estado || "EN ESPERA"}</strong> (cambia a
              INICIADA al abrir la partida)
            </small>
          </div>
          <button type="button" className="dnd-cerrar" onClick={onCerrar} aria-label="Cerrar">
            &times;
          </button>
        </header>

        <form className="camp-formulario" onSubmit={manejarEnvio}>
          {/* Seccion 1: Identidad e imagen */}
          <section className="camp-seccion">
            <h4 className="camp-seccion-titulo">Identidad de la campania</h4>

            <RecortadorRetrato imagenActual={imagen} onRecorteListo={setImagen} />

            <div className="camp-grid-2">
              <label className="camp-campo">
                Nombre de la campania
                <input
                  type="text"
                  placeholder="Ej. La Maldicion de la Cripta Carmesi"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </label>

              <label className="camp-campo">
                Edicion de D&amp;D
                <select value={edicion} onChange={(e) => setEdicion(e.target.value)}>
                  {EDICIONES_DND.map((ed) => (
                    <option key={ed} value={ed}>{ed}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="camp-campo">
              Descripcion
              <textarea
                rows={3}
                placeholder="Sinopsis, ambientacion y gancho inicial de la aventura..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                required
              />
            </label>
          </section>

          {/* Seccion 2: Configuracion de partida */}
          <section className="camp-seccion">
            <h4 className="camp-seccion-titulo">Configuracion de la partida</h4>

            <div className="camp-grid-2 camp-alinear-centro">
              <div className="camp-campo">
                <span>
                  Dificultad:{" "}
                  <strong>
                    {dificultad}/5 - {ETIQUETAS_DIFICULTAD[dificultad]}
                  </strong>
                </span>
                <div className="camp-estrellas-iconos" role="radiogroup" aria-label="Dificultad de la campania">
                  {[1, 2, 3, 4, 5].map((valor) => {
                    const activa = valor <= dificultad;
                    return (
                      <button
                        type="button"
                        key={valor}
                        className={`camp-estrella-icono ${activa ? "activa" : ""}`}
                        onClick={() => setDificultad(dificultad === valor ? valor - 1 : valor)}
                        aria-label={`${valor} estrellas - ${ETIQUETAS_DIFICULTAD[valor]}`}
                        title={`${valor}/5 - ${ETIQUETAS_DIFICULTAD[valor]}`}
                      >
                        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                          <path
                            d="M12 2.4l2.9 5.88 6.5.95-4.7 4.58 1.11 6.47L12 17.22l-5.81 3.06 1.11-6.47-4.7-4.58 6.5-.95L12 2.4z"
                            fill={activa ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    );
                  })}
                  {dificultad > 0 && (
                    <button
                      type="button"
                      className="camp-estrella-limpiar"
                      onClick={() => setDificultad(0)}
                    >
                      Sin estrellas (Principiantes)
                    </button>
                  )}
                </div>
              </div>

              <div className="camp-bloque-checks camp-check-destacado">
                <label className="camp-check-historia">
                  <input
                    type="checkbox"
                    checked={personajesHistoria}
                    onChange={(e) => setPersonajesHistoria(e.target.checked)}
                  />
                  <span>
                    <strong>Personajes de historia</strong>
                    <small>
                      Al activar esta opcion, la partida admitira a los jugadores y se les asignara
                      un personaje de campania.
                    </small>
                  </span>
                </label>
              </div>
            </div>

            <div className="camp-grid-3">
              <label className="camp-campo">
                Tipo de campania
                <select value={tipoCampania} onChange={(e) => setTipoCampania(e.target.value)}>
                  {TIPOS_CAMPANIA.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>

              <label className="camp-campo">
                Privacidad
                <select value={privacidad} onChange={(e) => setPrivacidad(e.target.value)}>
                  <option value="publica">Publica (visible en el tablon)</option>
                  <option value="privada">Privada (solo invitados aceptados)</option>
                </select>
              </label>

              <label className="camp-campo">
                Sistema de subida de nivel
                <select
                  value={sistemaSubidaNivel}
                  onChange={(e) => setSistemaSubidaNivel(e.target.value)}
                >
                  {SISTEMAS_NIVEL.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>

            {privacidad === "privada" ? (
              <div className="camp-invitacion-bloque">
                <div className="camp-invitacion-info">
                  <strong>Invitacion privada mediante enlace y codigo QR</strong>
                  <small>
                    Comparte este enlace o codigo QR con tus jugadores para que se unan a la
                    campania ({import.meta.env.DEV ? "servidor local de desarrollo" : "URL oficial de produccion"}).
                  </small>
                  <div className="camp-invitacion-enlace-fila">
                    <input
                      type="text"
                      readOnly
                      value={enlaceInvitacion}
                      aria-label="Enlace de invitacion a la campania"
                      onFocus={(e) => e.target.select()}
                    />
                    <button
                      type="button"
                      className="camp-estrella-btn activa"
                      onClick={copiarEnlaceInvitacion}
                    >
                      {enlaceCopiado ? "Copiado" : "Copiar enlace"}
                    </button>
                  </div>
                </div>
                <div className="camp-invitacion-qr">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="Codigo QR de invitacion a la campania"
                      width={136}
                      height={136}
                    />
                  ) : (
                    <span>Generando QR...</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="camp-grid-2">
                <label className="camp-campo">
                  Inicio de inscripcion
                  <input
                    type="date"
                    value={fechaInicioInscripcion}
                    onChange={(e) => setFechaInicioInscripcion(e.target.value)}
                  />
                </label>
                <label className="camp-campo">
                  Fin de inscripcion
                  <input
                    type="date"
                    value={fechaFinInscripcion}
                    onChange={(e) => setFechaFinInscripcion(e.target.value)}
                  />
                </label>
              </div>
            )}
          </section>

          {/* Seccion 3: Calendario y cupo */}
          <section className="camp-seccion">
            <h4 className="camp-seccion-titulo">Calendario y cupo de jugadores</h4>

            <div className="camp-grid-4">
              <label className="camp-campo">
                Horario
                <input
                  type="text"
                  placeholder="Ej. Sabados 20:00"
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                />
              </label>
              <label className="camp-campo">
                Fecha inicio campania
                <input
                  type="date"
                  value={fechaInicioCampania}
                  onChange={(e) => setFechaInicioCampania(e.target.value)}
                />
              </label>
              <label className="camp-campo">
                Cupo maximo (min. 2 jugadores, sin DM)
                <input
                  type="number"
                  min={2}
                  max={12}
                  value={cupoMaximo}
                  onChange={(e) => setCupoMaximo(Math.max(2, Number(e.target.value) || 2))}
                />
              </label>
              <label className="camp-campo">
                Nivel minimo
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={nivelMinimo}
                  onChange={(e) => setNivelMinimo(Number(e.target.value) || 1)}
                />
              </label>
            </div>
          </section>

          {/* Seccion 4: Reglas, economia y contenido */}
          <section className="camp-seccion">
            <h4 className="camp-seccion-titulo">Reglas, economia y contenido</h4>

            <div className="camp-bloque-checks">
              <strong>Economia y monedas</strong>
              <div className="camp-checks-fila">
                <label>
                  <input
                    type="checkbox"
                    checked={monedaElectro}
                    onChange={(e) => setMonedaElectro(e.target.checked)}
                  />
                  Moneda Electro (PE)
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={monedaPlatino}
                    onChange={(e) => {
                      const activo = e.target.checked;
                      setMonedaPlatino(activo);
                      if (activo) setMonedaElectro(false);
                    }}
                  />
                  Moneda Platino (cambia Electro por Platino = 100 PO)
                </label>
              </div>
            </div>

            <div className="camp-bloque-checks">
              <strong>Material permitido</strong>
              <div className="camp-chips">
                {MATERIALES_OPCIONES.map((mat) => (
                  <button
                    type="button"
                    key={mat.id}
                    className={`camp-chip ${materialPermitido.includes(mat.id) ? "activo" : ""}`}
                    onClick={() => alternarEnLista(materialPermitido, setMaterialPermitido, mat.id)}
                  >
                    {mat.etiqueta}
                  </button>
                ))}
              </div>
            </div>

            <div className="camp-bloque-checks">
              <strong>Temas sensibles (advertencias para jugadores)</strong>
              <div className="camp-chips">
                {TEMAS_SENSIBLES_CATALOGO.map((tema) => (
                  <button
                    type="button"
                    key={tema}
                    className={`camp-chip advertencia ${
                      temasSensibles.includes(tema) ? "activo" : ""
                    }`}
                    onClick={() => alternarEnLista(temasSensibles, setTemasSensibles, tema)}
                  >
                    {tema}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Seccion 5: Reglamento */}
          <section className="camp-seccion">
            <h4 className="camp-seccion-titulo">Reglamento y normas de mesa</h4>

            <div className="camp-grid-2">
              <div className="camp-campo">
                <EditorTextoEnriquecido
                  etiqueta="Reglamento de la partida"
                  valor={reglamento}
                  placeholder="Reglas de convivencia, puntualidad o normas caseras del DM..."
                  onChange={setReglamento}
                />
              </div>

              <div className="camp-campo">
                <EditorTextoEnriquecido
                  etiqueta="Reglas de muerte y descanso"
                  valor={reglasMuerteDescanso}
                  placeholder="Salvaciones de muerte, descanso corto y descanso largo..."
                  onChange={setReglasMuerteDescanso}
                />
              </div>
            </div>
          </section>

          <div className="camp-pie">
            <button type="button" className="boton-secundario" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="dnd-btn-forjar">
              {campaniaInicial ? "GUARDAR CAMBIOS DE CAMPANIA" : "PUBLICAR CAMPANIA"}
            </button>
          </div>
        </form>
      </article>
    </div>,
    document.body
  );
}
