import { useState } from "react";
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
  const [descripcion, setDescripcion] = useState(campaniaInicial?.descripcion || "");
  const [dificultad, setDificultad] = useState(
    Math.max(0, Math.min(5, Number(campaniaInicial?.dificultad) || 0))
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
  const [invitadosTexto, setInvitadosTexto] = useState(
    (campaniaInicial?.usuariosInvitados || []).join(", ")
  );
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
  const [cupoMaximo, setCupoMaximo] = useState(Number(campaniaInicial?.cupoMaximo) || 4);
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

  function alternarEnLista(lista, setLista, valor) {
    setLista((prev) =>
      prev.includes(valor) ? prev.filter((item) => item !== valor) : [...prev, valor]
    );
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    const usuariosInvitados = invitadosTexto
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);

    onGuardar({
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      // Estado automatico: siempre inicia en EN ESPERA al crear, o conserva el existente al editar
      estado: campaniaInicial?.estado || "EN ESPERA",
      dificultad: String(dificultad),
      reglamento: reglamento.trim(),
      edicion,
      monedaElectro,
      monedaPlatino,
      temasSensibles,
      tipoCampania,
      privacidad,
      usuariosInvitados,
      horario: horario.trim(),
      fechaInicioCampania,
      fechaInicioInscripcion: privacidad === "publica" ? fechaInicioInscripcion : "",
      fechaFinInscripcion: privacidad === "publica" ? fechaFinInscripcion : "",
      cupoMaximo,
      jugadores: `${campaniaInicial?.jugadoresActuales || 1}/${cupoMaximo}`,
      jugadoresActuales: campaniaInicial?.jugadoresActuales || 1,
      nivelMinimo,
      sistemaSubidaNivel,
      materialPermitido,
      reglasMuerteDescanso: reglasMuerteDescanso.trim(),
    });
  }

  return (
    <div className="modal-fondo" onClick={onCerrar}>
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

          {/* Dificultad con estrellas 0 a 5 */}
          <div className="camp-campo">
            <span>
              Dificultad: <strong>{dificultad}/5 — {ETIQUETAS_DIFICULTAD[dificultad]}</strong>
            </span>
            <div className="camp-estrellas">
              {[0, 1, 2, 3, 4, 5].map((valor) => (
                <button
                  type="button"
                  key={valor}
                  className={`camp-estrella-btn ${dificultad === valor ? "activa" : ""}`}
                  onClick={() => setDificultad(valor)}
                >
                  {valor === 0 ? "0" : "*".repeat(valor)} · {ETIQUETAS_DIFICULTAD[valor]}
                </button>
              ))}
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
            <label className="camp-campo">
              Usuarios invitados (separados por coma)
              <input
                type="text"
                placeholder="Ej. Lira, Kaelen, Thorin"
                value={invitadosTexto}
                onChange={(e) => setInvitadosTexto(e.target.value)}
              />
            </label>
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
              Cupo maximo
              <input
                type="number"
                min={1}
                max={12}
                value={cupoMaximo}
                onChange={(e) => setCupoMaximo(Number(e.target.value) || 4)}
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

          {/* Monedas booleanas */}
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

          {/* Material permitido */}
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

          {/* Temas sensibles (multi-etiqueta) */}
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

          <label className="camp-campo">
            Reglamento de la partida
            <textarea
              rows={2}
              placeholder="Reglas de convivencia, puntualidad o normas caseras del DM..."
              value={reglamento}
              onChange={(e) => setReglamento(e.target.value)}
            />
          </label>

          <label className="camp-campo">
            Reglas de muerte y descanso
            <textarea
              rows={2}
              value={reglasMuerteDescanso}
              onChange={(e) => setReglasMuerteDescanso(e.target.value)}
            />
          </label>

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
    </div>
  );
}
