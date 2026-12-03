import { useEffect, useState } from "react";
import HojaPersonajeDnd5e from "./HojaPersonajeDnd5e";
import ModalCrearCampania from "./ModalCrearCampania";
import ModalCrearMapa from "./ModalCrearMapa";
import ModalCrearNpc from "./ModalCrearNpc";
import ModalCrearObjeto from "./ModalCrearObjeto";
import ModalCrearPersonaje from "./ModalCrearPersonaje";

/**
 * Panel CRUD reutilizable:
 * - Boton para abrir modal de creacion/edicion.
 * - Vista en lista (por defecto) o en fichas cuadradas (para personajes),
 *   con ventana flotante al hacer un clic y hoja de personaje al hacer doble clic.
 */
export default function PanelCrudSeccion({
  titulo,
  subtitulo,
  campos,
  registros,
  modoVista = "lista",
  tipoModal = "generico",
  campanias = [],
  npcsDisponibles = [],
  onGuardar,
  onEliminar,
  onVolverLobby,
}) {
  const crearEstadoInicial = () => {
    const inicial = {};
    for (const campo of campos) {
      inicial[campo.nombre] = campo.valorInicial ?? "";
    }
    return inicial;
  };

  const [formulario, setFormulario] = useState(crearEstadoInicial);
  const [editandoId, setEditandoId] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [popover, setPopover] = useState(null);
  const [hojaPersonaje, setHojaPersonaje] = useState(null);
  const [npcDetalle, setNpcDetalle] = useState(null);
  const [objetoDetalle, setObjetoDetalle] = useState(null);
  const [menuObjeto, setMenuObjeto] = useState(null);

  useEffect(() => {
    function cerrarConEscape(evento) {
      if (evento.key === "Escape") {
        setPopover(null);
        setHojaPersonaje(null);
        setNpcDetalle(null);
        setObjetoDetalle(null);
        setMenuObjeto(null);
        setModalAbierto(false);
      }
    }
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, []);

  function actualizarCampo(nombre, valor) {
    setFormulario((anterior) => ({ ...anterior, [nombre]: valor }));
  }

  function abrirModalNuevo() {
    setFormulario(crearEstadoInicial());
    setEditandoId(null);
    setPopover(null);
    setModalAbierto(true);
  }

  function abrirModalEdicion(registro) {
    const datos = {};
    for (const campo of campos) {
      datos[campo.nombre] = registro[campo.nombre] ?? campo.valorInicial ?? "";
    }
    setFormulario(datos);
    setEditandoId(registro.id);
    setPopover(null);
    setHojaPersonaje(null);
    setModalAbierto(true);
  }

  function cerrarModal() {
    setModalAbierto(false);
    setEditandoId(null);
    setFormulario(crearEstadoInicial());
  }

  function manejarEnvio(evento) {
    evento.preventDefault();
    onGuardar(formulario, editandoId);
    cerrarModal();
  }

  function manejarClickFicha(evento, registro) {
    evento.stopPropagation();
    const anchoPopover = 260;
    const altoPopover = 210;
    const x = Math.min(evento.clientX + 10, window.innerWidth - anchoPopover - 16);
    const y = Math.min(evento.clientY + 10, window.innerHeight - altoPopover - 16);
    setPopover({
      registro,
      x: Math.max(12, x),
      y: Math.max(12, y),
    });
  }

  function manejarDobleClickFicha(evento, registro) {
    evento.stopPropagation();
    setPopover(null);
    setHojaPersonaje(registro);
  }

  function obtenerIniciales(nombre) {
    return (nombre || "PJ")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte[0]?.toUpperCase() || "")
      .join("");
  }

  return (
    <section
      className="crud-seccion"
      onClick={() => {
        setPopover(null);
        setMenuObjeto(null);
      }}
    >
      <header className="crud-encabezado">
        <div>
          <p className="sobretitulo">Gestion de la mesa</p>
          <h2>{titulo}</h2>
          <p className="bajada">{subtitulo}</p>
        </div>
        <div className="crud-encabezado-acciones">
          <button type="button" className="boton-dorado" onClick={abrirModalNuevo}>
            + Nuevo registro
          </button>
          <button type="button" className="boton-secundario" onClick={onVolverLobby}>
            Volver al tablon
          </button>
        </div>
      </header>

      <div className="crud-listado-completo">
        <div className="crud-listado-cabecera">
          <h3>
            {modoVista === "fichas"
              ? `Fichas de personajes (${registros.length})`
              : modoVista === "npcs"
                ? `Tablon de NPCs (${registros.length})`
                : `Registros (${registros.length})`}
          </h3>
          {modoVista === "fichas" && (
            <span className="crud-ayuda-fichas">
              1 clic: datos basicos | Doble clic: abrir hoja de personaje
            </span>
          )}
          {modoVista === "npcs" && (
            <span className="crud-ayuda-fichas">
              1 clic: informacion basica | Doble clic: editar NPC
            </span>
          )}
        </div>

        {registros.length === 0 ? (
          <p className="crud-vacio">
            Aun no hay elementos registrados. Pulsa &quot;+ Nuevo registro&quot; para comenzar.
          </p>
        ) : modoVista === "fichas" ? (
          <div className="fichas-personajes-rejilla">
            {registros.map((registro) => (
              <button
                type="button"
                className="ficha-personaje"
                key={registro.id}
                onClick={(evento) => manejarClickFicha(evento, registro)}
                onDoubleClick={(evento) => manejarDobleClickFicha(evento, registro)}
              >
                <div className="ficha-imagen-marco">
                  {registro.imagenUrl ? (
                    <img src={registro.imagenUrl} alt={registro.nombre} />
                  ) : (
                    <span className="ficha-iniciales" aria-hidden="true">
                      {obtenerIniciales(registro.nombre)}
                    </span>
                  )}
                  <span className="ficha-nivel">Nv. {registro.nivel || 1}</span>
                </div>
                <div className="ficha-pie">
                  <strong>{registro.nombre}</strong>
                  <small>
                    {registro.raza || "Raza"} - {registro.clase || "Clase"}
                  </small>
                </div>
              </button>
            ))}
          </div>
        ) : modoVista === "mapas" ? (
          <div className="papiros-mapas-rejilla">
            {registros.map((mapa) => (
              <article className="papiro-mapa-card" key={mapa.id}>
                <div className="papiro-miniatura">
                  {mapa.imagenUrl ? (
                    <img src={mapa.imagenUrl} alt={mapa.nombre} />
                  ) : (
                    <span>Sin imagen</span>
                  )}
                </div>

                <div className="papiro-cuerpo">
                  <h4>{mapa.nombre}</h4>
                  <p className="papiro-meta">
                    {mapa.campania || "Sin campania"} · {mapa.tipoMapa || "Escenografia"}
                  </p>
                  <p className="papiro-desc">
                    {mapa.descripcion || "Sin descripcion registrada."}
                  </p>
                  <p className="papiro-datos-extra">
                    NPCs: {(mapa.npcsEnMapa || []).length} · Efectos:{" "}
                    {(mapa.efectosAmbientales || []).length > 0
                      ? mapa.efectosAmbientales.join(", ")
                      : "Ninguno"}
                  </p>
                </div>

                <div className="papiro-acciones">
                  <button
                    type="button"
                    className="boton-secundario"
                    onClick={() => abrirModalEdicion(mapa)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="boton-peligro"
                    onClick={() => onEliminar(mapa.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : modoVista === "npcs" ? (
          <div className="afiches-npcs-rejilla">
            {registros.map((npc) => (
              <button
                type="button"
                className="afiche-se-busca"
                key={npc.id}
                onClick={() => setNpcDetalle(npc)}
                onDoubleClick={() => {
                  setNpcDetalle(null);
                  abrirModalEdicion(npc);
                }}
              >
                <span className="afiche-clavo" aria-hidden="true" />
                <span className="afiche-encabezado">
                  {npc.categoriaNpc === "civil" ? "AVISO LOCAL" : "SE BUSCA"}
                </span>
                <div className="afiche-retrato">
                  {npc.imagenUrl ? (
                    <img src={npc.imagenUrl} alt={npc.nombre} />
                  ) : (
                    <span>{obtenerIniciales(npc.nombre)}</span>
                  )}
                </div>
                <strong className="afiche-nombre">{npc.nombre}</strong>
                <small className="afiche-sub">
                  {npc.ocupacion || npc.tipoCriatura || "Humanoide"}
                </small>
                <span className="afiche-recompensa">
                  VD {npc.valorDesafio || "0"} · {npc.puntosExperiencia || 10} PX
                </span>
              </button>
            ))}
          </div>
        ) : modoVista === "cofre" ? (
          <div className="cofre-interior">
            <div className="cofre-tapa-borde" aria-hidden="true">
              <span className="cofre-cerradura" />
            </div>
            <div className="cofre-grid">
              {Array.from({ length: Math.max(18, Math.ceil(registros.length / 6) * 6) }, (_, idx) => {
                const obj = registros[idx];
                if (!obj) {
                  return <div className="cofre-casilla vacia" key={`vacia-${idx}`} />;
                }
                const claseRareza = (obj.rareza || "Comun")
                  .toLowerCase()
                  .replace(/\s+/g, "-");
                return (
                  <button
                    type="button"
                    key={obj.id}
                    className={`cofre-casilla ocupada rareza-${claseRareza}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuObjeto(null);
                      setObjetoDetalle(obj);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setObjetoDetalle(null);
                      const x = Math.min(e.clientX, window.innerWidth - 170);
                      const y = Math.min(e.clientY, window.innerHeight - 130);
                      setMenuObjeto({ obj, x: Math.max(8, x), y: Math.max(8, y) });
                    }}
                    title={`${obj.nombre} — Clic: ver detalles | Clic derecho: opciones`}
                  >
                    {obj.imagenUrl ? (
                      <img src={obj.imagenUrl} alt={obj.nombre} className="casilla-imagen" />
                    ) : (
                      <span className="casilla-tipo">
                        {(obj.tipoObjeto || "OBJ").slice(0, 3).toUpperCase()}
                      </span>
                    )}
                    <strong className="casilla-nombre">{obj.nombre}</strong>
                    <span className="casilla-pie">
                      {obj.valorOro || 0} PO
                      {obj.esta_maldito ? " · M" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <ul className="crud-lista">
            {registros.map((registro) => (
              <li className="crud-item" key={registro.id}>
                <div className="crud-item-datos">
                  <strong>{registro.nombre || registro.titulo}</strong>
                  <div className="crud-item-meta">
                    {campos.slice(1, 4).map((campo) => (
                      <span key={campo.nombre}>
                        {campo.etiqueta}: {String(registro[campo.nombre] ?? "-")}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="crud-item-botones">
                  <button
                    type="button"
                    className="boton-secundario"
                    onClick={() => abrirModalEdicion(registro)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="boton-peligro"
                    onClick={() => onEliminar(registro.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Ventana pequena flotante desde la posicion del clic */}
      {popover && (
        <div
          className="popover-personaje"
          style={{ left: `${popover.x}px`, top: `${popover.y}px` }}
          onClick={(evento) => evento.stopPropagation()}
          role="dialog"
          aria-label={`Datos basicos de ${popover.registro.nombre}`}
        >
          <div className="popover-cabecera">
            <strong>{popover.registro.nombre}</strong>
            <span>Nv. {popover.registro.nivel || 1}</span>
          </div>
          <p className="popover-sub">
            {popover.registro.raza || "Sin raza"} / {popover.registro.clase || "Sin clase"}
          </p>
          <p className="popover-desc">
            {popover.registro.trasfondo || "Sin trasfondo registrado."}
          </p>
          <div className="popover-acciones">
            <button
              type="button"
              className="boton-dorado"
              onClick={() => {
                setHojaPersonaje(popover.registro);
                setPopover(null);
              }}
            >
              Hoja
            </button>
            <button
              type="button"
              className="boton-secundario"
              onClick={() => abrirModalEdicion(popover.registro)}
            >
              Editar
            </button>
            <button
              type="button"
              className="boton-peligro"
              onClick={() => {
                onEliminar(popover.registro.id);
                setPopover(null);
              }}
            >
              Borrar
            </button>
          </div>
        </div>
      )}

      {/* Menu contextual no radial para objetos del baul (clic derecho) */}
      {menuObjeto && (
        <ul
          className="menu-contextual-objeto"
          style={{ left: `${menuObjeto.x}px`, top: `${menuObjeto.y}px` }}
          onClick={(e) => e.stopPropagation()}
          role="menu"
        >
          <li>
            <button
              type="button"
              onClick={() => {
                const { id, ...resto } = menuObjeto.obj;
                onGuardar({ ...resto, nombre: `${menuObjeto.obj.nombre} (Copia)` }, null);
                setMenuObjeto(null);
              }}
            >
              Duplicar
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                const objetivo = menuObjeto.obj;
                setMenuObjeto(null);
                abrirModalEdicion(objetivo);
              }}
            >
              Editar
            </button>
          </li>
          <li>
            <button
              type="button"
              className="opcion-eliminar"
              onClick={() => {
                onEliminar(menuObjeto.obj.id);
                setMenuObjeto(null);
              }}
            >
              Eliminar
            </button>
          </li>
        </ul>
      )}

      {/* Modal simple y pequeno de informacion basica del objeto (clic normal) */}
      {objetoDetalle && (
        <div className="modal-fondo" onClick={() => setObjetoDetalle(null)}>
          <article
            className="modal-objeto-basico"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Informacion basica de ${objetoDetalle.nombre}`}
          >
            <div className="obj-basico-cab">
              {objetoDetalle.imagenUrl && (
                <img src={objetoDetalle.imagenUrl} alt={objetoDetalle.nombre} />
              )}
              <div>
                <h3>{objetoDetalle.nombre}</h3>
                <p>
                  <strong>Tipo:</strong> {objetoDetalle.tipoObjeto || "Objeto"}
                </p>
                <p>
                  <strong>Rareza:</strong> {objetoDetalle.rareza || "Comun"}
                </p>
              </div>
            </div>
            <p className="obj-basico-desc">
              {objetoDetalle.descripcion || "Sin descripcion registrada."}
            </p>
            <div className="obj-basico-pie">
              <button
                type="button"
                className="boton-secundario"
                onClick={() => setObjetoDetalle(null)}
              >
                Cerrar
              </button>
            </div>
          </article>
        </div>
      )}

      {/* Modal de informacion basica del NPC (1 clic en afiche) */}
      {npcDetalle && (
        <div className="modal-fondo" onClick={() => setNpcDetalle(null)}>
          <article
            className="modal-npc-basico"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Informacion basica de ${npcDetalle.nombre}`}
          >
            <header className="hoja-cabecera">
              <div>
                <p className="hoja-etiqueta">
                  {npcDetalle.categoriaNpc === "civil"
                    ? "NPC Civil (Plantilla Plebeyo)"
                    : npcDetalle.esEnemigo
                      ? "NPC Enemigo"
                      : "NPC Aliado de Combate"}
                </p>
                <h3>{npcDetalle.nombre}</h3>
                <p className="hoja-subtitulo">
                  {npcDetalle.raza || "Humano"} · {npcDetalle.tipoCriatura || "Humanoide"} ·{" "}
                  {npcDetalle.tamano || "Mediano"} · {npcDetalle.alineamiento || "Neutral"}
                </p>
              </div>
              <button
                type="button"
                className="boton-secundario"
                onClick={() => setNpcDetalle(null)}
              >
                Cerrar
              </button>
            </header>

            <div className="npc-basico-stats">
              <div><span>CA</span><strong>{npcDetalle.ca || 10}</strong></div>
              <div><span>PG</span><strong>{npcDetalle.pgActual ?? 4}/{npcDetalle.pgMax ?? 4}</strong></div>
              <div><span>VD</span><strong>{npcDetalle.valorDesafio || "0"}</strong></div>
              <div><span>PX</span><strong>{npcDetalle.puntosExperiencia || 10}</strong></div>
            </div>

            <div className="npc-basico-detalles">
              {npcDetalle.ocupacion && <p><strong>Ocupacion:</strong> {npcDetalle.ocupacion}</p>}
              {npcDetalle.personalidad && <p><strong>Personalidad:</strong> {npcDetalle.personalidad}</p>}
              {npcDetalle.queSabe && <p><strong>Que sabe:</strong> {npcDetalle.queSabe}</p>}
              {npcDetalle.acciones && <p><strong>Acciones:</strong> {npcDetalle.acciones}</p>}
              {npcDetalle.relacionesNpcs && <p><strong>Relaciones:</strong> {npcDetalle.relacionesNpcs}</p>}
            </div>

            <footer className="hoja-pie">
              <button
                type="button"
                className="boton-peligro"
                onClick={() => {
                  onEliminar(npcDetalle.id);
                  setNpcDetalle(null);
                }}
              >
                Eliminar
              </button>
              <button
                type="button"
                className="boton-dorado"
                onClick={() => {
                  const objetivo = npcDetalle;
                  setNpcDetalle(null);
                  abrirModalEdicion(objetivo);
                }}
              >
                Editar NPC
              </button>
            </footer>
          </article>
        </div>
      )}

      {/* Modal de Hoja de Personaje D&D 5e (doble clic) */}
      {hojaPersonaje && (
        <HojaPersonajeDnd5e
          personaje={hojaPersonaje}
          onActualizar={(actualizado) => {
            onGuardar(actualizado, actualizado.id);
            setHojaPersonaje(actualizado);
          }}
          onEditarPersonaje={() => abrirModalEdicion(hojaPersonaje)}
          onCerrar={() => setHojaPersonaje(null)}
        />
      )}

      {/* Modal de creacion / edicion */}
      {modalAbierto && modoVista === "fichas" && (
        <ModalCrearPersonaje
          personajeInicial={
            editandoId ? registros.find((r) => r.id === editandoId) || null : null
          }
          onGuardar={(datosPersonaje) => {
            onGuardar(datosPersonaje, editandoId);
            cerrarModal();
            setHojaPersonaje(datosPersonaje);
          }}
          onCerrar={cerrarModal}
        />
      )}

      {modalAbierto && tipoModal === "campania" && (
        <ModalCrearCampania
          campaniaInicial={
            editandoId ? registros.find((r) => r.id === editandoId) || null : null
          }
          onGuardar={(datosCampania) => {
            onGuardar(datosCampania, editandoId);
            cerrarModal();
          }}
          onCerrar={cerrarModal}
        />
      )}

      {modalAbierto && tipoModal === "mapa" && (
        <ModalCrearMapa
          mapaInicial={
            editandoId ? registros.find((r) => r.id === editandoId) || null : null
          }
          campanias={campanias}
          npcsDisponibles={npcsDisponibles}
          onGuardar={(datosMapa) => {
            onGuardar(datosMapa, editandoId);
            cerrarModal();
          }}
          onCerrar={cerrarModal}
        />
      )}

      {modalAbierto && tipoModal === "npc" && (
        <ModalCrearNpc
          npcInicial={
            editandoId ? registros.find((r) => r.id === editandoId) || null : null
          }
          campanias={campanias}
          onGuardar={(datosNpc) => {
            onGuardar(datosNpc, editandoId);
            cerrarModal();
          }}
          onCerrar={cerrarModal}
        />
      )}

      {modalAbierto && tipoModal === "objeto" && (
        <ModalCrearObjeto
          objetoInicial={
            editandoId ? registros.find((r) => r.id === editandoId) || null : null
          }
          campanias={campanias}
          onGuardar={(datosObjeto) => {
            onGuardar(datosObjeto, editandoId);
            cerrarModal();
          }}
          onCerrar={cerrarModal}
        />
      )}

      {modalAbierto &&
        modoVista !== "fichas" &&
        tipoModal !== "campania" &&
        tipoModal !== "mapa" &&
        tipoModal !== "npc" &&
        tipoModal !== "objeto" && (
        <div className="modal-fondo" onClick={cerrarModal}>
          <div
            className="modal-panel"
            onClick={(evento) => evento.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={editandoId ? "Editar registro" : "Crear nuevo registro"}
          >
            <header className="modal-cabecera">
              <h3>{editandoId ? "Editar registro" : `Nuevo: ${titulo}`}</h3>
              <button type="button" className="boton-secundario" onClick={cerrarModal}>
                Cerrar
              </button>
            </header>

            <form className="crud-formulario-modal" onSubmit={manejarEnvio}>
              <div className="crud-campos">
                {campos.map((campo) => (
                  <div className="crud-campo" key={campo.nombre}>
                    <label htmlFor={`campo-${campo.nombre}`}>{campo.etiqueta}</label>

                    {campo.tipo === "select" ? (
                      <select
                        id={`campo-${campo.nombre}`}
                        value={formulario[campo.nombre]}
                        onChange={(evento) => actualizarCampo(campo.nombre, evento.target.value)}
                        required={campo.requerido}
                      >
                        {campo.opciones.map((opcion) => (
                          <option key={opcion.valor} value={opcion.valor}>
                            {opcion.etiqueta}
                          </option>
                        ))}
                      </select>
                    ) : campo.tipo === "textarea" ? (
                      <textarea
                        id={`campo-${campo.nombre}`}
                        rows={3}
                        placeholder={campo.placeholder}
                        value={formulario[campo.nombre]}
                        onChange={(evento) => actualizarCampo(campo.nombre, evento.target.value)}
                        required={campo.requerido}
                      />
                    ) : (
                      <input
                        id={`campo-${campo.nombre}`}
                        type={campo.tipo || "text"}
                        min={campo.min}
                        max={campo.max}
                        placeholder={campo.placeholder}
                        value={formulario[campo.nombre]}
                        onChange={(evento) => actualizarCampo(campo.nombre, evento.target.value)}
                        required={campo.requerido}
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="crud-acciones-form">
                <button type="submit" className="boton-dorado">
                  {editandoId ? "Guardar cambios" : "Crear registro"}
                </button>
                <button type="button" className="boton-secundario" onClick={cerrarModal}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
