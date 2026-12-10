import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import ImagenProyecto from "../componentes/ImagenProyecto";
import HojaPersonajeDnd5e from "./HojaPersonajeDnd5e";
import { exportarHojaPersonajePdf55e } from "./exportarHojaPdf55e";
import ModalCrearCampania from "./ModalCrearCampania";
import ModalGestionMesas from "./modalgestionmesas";
import ModalGestionSolicitudes from "./modalgestionsolicitudes";
import ModalCrearMapa from "./ModalCrearMapa";
import ModalCrearNpc from "./ModalCrearNpc";
import ModalCrearObjeto from "./ModalCrearObjeto";
import ModalCrearPersonaje from "./ModalCrearPersonaje";
import ModalCrearEfectoSonido, {
  MiniaturaPrimerFrame,
  ModalVistaPreviaEfecto,
  OverlayPreviaEfecto,
} from "./ModalCrearEfectoSonido";
import MenuContextual, { calcularPosicionMenu } from "./MenuContextual";
import {
  construirEnlaceInvitacion,
  generarTokenInvitacion,
} from "./invitacionesCampania";

/**
 * Panel CRUD reutilizable:
 * - Boton para abrir modal de creacion/edicion.
 * - Vista en lista (por defecto) o en fichas cuadradas (para personajes),
 *   con ventana flotante al hacer un clic y hoja de personaje al hacer doble clic.
 */
export function InsigniaOrigen({ registro }) {
  const esLocal =
    registro?._origen === "local" ||
    registro?.origen === "local" ||
    registro?.sincronizado === false ||
    String(registro?.id || "").startsWith("local_");

  return (
    <span
      className={`insignia-origen-registro ${esLocal ? "local" : "mysql"}`}
      title={esLocal ? "Registro local" : "Base de datos MySQL"}
      aria-label={esLocal ? "Registro local" : "Base de datos MySQL"}
    >
      {esLocal ? (
        <svg className="icon-home" viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
          <path d="M12 3l9 8h-3v9h-5v-6H11v6H6v-9H3l9-8z" />
        </svg>
      ) : (
        <svg className="icon-cloud" viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
          <path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
        </svg>
      )}
    </span>
  );
}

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
  onGestionarMesas,
  onVerSolicitudes,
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
  const [efectoDetalle, setEfectoDetalle] = useState(null);
  const [efectoPreviaRapida, setEfectoPreviaRapida] = useState(null);
  const [menuObjeto, setMenuObjeto] = useState(null);
  const [menuNpc, setMenuNpc] = useState(null);
  const [menuCampania, setMenuCampania] = useState(null);
  const [menuPersonaje, setMenuPersonaje] = useState(null);
  const [menuMapa, setMenuMapa] = useState(null);
  const [menuEfecto, setMenuEfecto] = useState(null);
  const [menuGenerico, setMenuGenerico] = useState(null);
  const [campaniaQr, setCampaniaQr] = useState(null);
  const [campaniaMesas, setCampaniaMesas] = useState(null);
  const [campaniaSolicitudes, setCampaniaSolicitudes] = useState(null);
  const [qrCampaniaDataUrl, setQrCampaniaDataUrl] = useState("");
  const [enlaceQrCopiado, setEnlaceQrCopiado] = useState(false);

  useEffect(() => {
    function cerrarMenusGlobales() {
      setMenuObjeto(null);
      setMenuNpc(null);
      setMenuCampania(null);
      setMenuPersonaje(null);
      setMenuMapa(null);
      setMenuEfecto(null);
      setMenuGenerico(null);
    }
    function cerrarConEscape(evento) {
      if (evento.key === "Escape") {
        setPopover(null);
        setHojaPersonaje(null);
        setNpcDetalle(null);
        setObjetoDetalle(null);
        setEfectoDetalle(null);
        setEfectoPreviaRapida(null);
        cerrarMenusGlobales();
        setCampaniaQr(null);
        setModalAbierto(false);
      }
    }
    window.addEventListener("keydown", cerrarConEscape);
    window.addEventListener("click", cerrarMenusGlobales);
    window.addEventListener("guild:cerrar-menus", cerrarMenusGlobales);
    return () => {
      window.removeEventListener("keydown", cerrarConEscape);
      window.removeEventListener("click", cerrarMenusGlobales);
      window.removeEventListener("guild:cerrar-menus", cerrarMenusGlobales);
    };
  }, []);

  useEffect(() => {
    if (!campaniaQr) {
      setQrCampaniaDataUrl("");
      setEnlaceQrCopiado(false);
      return;
    }
    let cancelado = false;
    const token = campaniaQr.tokenInvitacion || generarTokenInvitacion();
    const enlace = construirEnlaceInvitacion(token);
    QRCode.toDataURL(enlace, {
      width: 240,
      margin: 1,
      color: {
        dark: "#2b1d10",
        light: "#fdf8ec",
      },
    })
      .then((url) => {
        if (!cancelado) setQrCampaniaDataUrl(url);
      })
      .catch(() => {
        if (!cancelado) setQrCampaniaDataUrl("");
      });
    return () => {
      cancelado = true;
    };
  }, [campaniaQr]);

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
        setMenuNpc(null);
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
          (() => {
            const personajesNormales = registros.filter((r) => !r.personajeHistoria);
            const personajesHistoria = registros.filter((r) => Boolean(r.personajeHistoria));

            // Agrupar personajes de historia por cada campania dedicada
            const gruposHistoria = new Map();
            for (const pj of personajesHistoria) {
              const listaCamps =
                Array.isArray(pj.campaniasDedicadas) && pj.campaniasDedicadas.length > 0
                  ? pj.campaniasDedicadas
                  : ["Sin campania asignada"];
              for (const nombreCamp of listaCamps) {
                if (!gruposHistoria.has(nombreCamp)) {
                  gruposHistoria.set(nombreCamp, []);
                }
                gruposHistoria.get(nombreCamp).push(pj);
              }
            }

            const renderizarFicha = (registro, esHistoria) => (
              <button
                type="button"
                className={`ficha-personaje ${esHistoria ? "ficha-historia" : ""}`}
                key={`${esHistoria ? "hist-" : ""}${registro.id}`}
                onClick={(evento) => manejarClickFicha(evento, registro)}
                onDoubleClick={(evento) => manejarDobleClickFicha(evento, registro)}
                onContextMenu={(evento) => {
                  evento.preventDefault();
                  evento.stopPropagation();
                  window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
                  setPopover(null);
                  const pos = calcularPosicionMenu(evento.clientX, evento.clientY, 240, 210);
                  setMenuPersonaje({
                    personaje: registro,
                    ...pos,
                  });
                }}
              >
                <div className="ficha-imagen-marco">
                  {registro.imagenUrl ? (
                    <ImagenProyecto src={registro.imagenUrl} alt={registro.nombre} />
                  ) : (
                    <span className="ficha-iniciales" aria-hidden="true">
                      {obtenerIniciales(registro.nombre)}
                    </span>
                  )}
                  <span className="ficha-nivel">Nv. {registro.nivel || 1}</span>
                  {esHistoria && <span className="ficha-badge-historia">HISTORIA</span>}
                </div>
                <div className="ficha-pie">
                  <strong>{registro.nombre}</strong>
                  <small>
                    {registro.raza || "Raza"} - {registro.clase || "Clase"}
                  </small>
                </div>
              </button>
            );

            return (
              <div className="personajes-secciones">
                {personajesNormales.length > 0 && (
                  <div className="fichas-personajes-rejilla">
                    {personajesNormales.map((registro) => renderizarFicha(registro, false))}
                  </div>
                )}

                {personajesHistoria.length > 0 && (
                  <section className="personajes-historia-seccion">
                    <header className="personajes-historia-cabecera">
                      <h4>Personajes de historia por campania</h4>
                      <span>{personajesHistoria.length} personaje(s)</span>
                    </header>

                    <div className="personajes-historia-grupos">
                      {Array.from(gruposHistoria.entries()).map(([nombreCampania, lista]) => (
                        <div className="personajes-historia-grupo" key={nombreCampania}>
                          <h5 className="personajes-historia-campania-titulo">
                            {nombreCampania}
                          </h5>
                          <div className="fichas-personajes-rejilla">
                            {lista.map((registro) => renderizarFicha(registro, true))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            );
          })()
        ) : modoVista === "mapas" ? (
          <div className="papiros-mapas-rejilla">
            {registros.map((mapa) => (
              <article
                className="papiro-mapa-card"
                key={mapa.id}
                onContextMenu={(evento) => {
                  evento.preventDefault();
                  evento.stopPropagation();
                  window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
                  const pos = calcularPosicionMenu(evento.clientX, evento.clientY, 210, 165);
                  setMenuMapa({ mapa, ...pos });
                }}
              >
                <div className="papiro-miniatura">
                  {mapa.imagenUrl ? (
                    <ImagenProyecto src={mapa.imagenUrl} alt={mapa.nombre} />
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
                onContextMenu={(evento) => {
                  evento.preventDefault();
                  evento.stopPropagation();
                  window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
                  setPopover(null);
                  setNpcDetalle(null);
                  const pos = calcularPosicionMenu(evento.clientX, evento.clientY, 240, 200);
                  setMenuNpc({
                    npc,
                    ...pos,
                  });
                }}
                title={`${npc.nombre} — Clic: ver detalles | Doble clic: editar | Clic derecho: opciones`}
              >
                <span className="afiche-clavo" aria-hidden="true" />
                <span className="afiche-encabezado">
                  {npc.categoriaNpc === "civil" ? "AVISO LOCAL" : "SE BUSCA"}
                </span>
                <div className="afiche-retrato">
                  {npc.imagenUrl ? (
                    <ImagenProyecto src={npc.imagenUrl} alt={npc.nombre} />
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
                      window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
                      setObjetoDetalle(null);
                      const pos = calcularPosicionMenu(e.clientX, e.clientY, 195, 165);
                      setMenuObjeto({ obj, ...pos });
                    }}
                    title={`${obj.nombre} — Clic: ver detalles | Clic derecho: opciones`}
                  >
                    {obj.imagenUrl ? (
                      <ImagenProyecto src={obj.imagenUrl} alt={obj.nombre} className="casilla-imagen" />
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
        ) : tipoModal === "campania" ? (
          <ul className="campanias-tickets-lista">
            {registros.map((registro) => {
              const iniciales = (registro.nombre || "CP")
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() || "")
                .join("");
              return (
                <li
                  className="campania-ticket"
                  key={registro.id}
                  onContextMenu={(evento) => {
                    evento.preventDefault();
                    evento.stopPropagation();
                    window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
                    const pos = calcularPosicionMenu(evento.clientX, evento.clientY, 210, 195);
                    setMenuCampania({
                      campania: registro,
                      ...pos,
                    });
                  }}
                >
                  <div className="campania-ticket-imagen">
                    {registro.imagen ? (
                      <ImagenProyecto src={registro.imagen} alt={`Imagen de ${registro.nombre}`} />
                    ) : (
                      <span>{iniciales || "CP"}</span>
                    )}
                  </div>

                  <div className="campania-ticket-cuerpo">
                    <div className="campania-ticket-cabecera">
                      <strong>{registro.nombre || registro.titulo}</strong>
                      <div className="campania-ticket-etiquetas">
                        <span
                          className={`etiqueta-estado ${
                            registro.estado === "INICIADA" ? "iniciada" : "espera"
                          }`}
                        >
                          {registro.estado || "EN ESPERA"}
                        </span>
                        <span className="campania-ticket-tag">
                          {registro.edicion || "D&D 5e (2014)"}
                        </span>
                        <span className="campania-ticket-tag">
                          {registro.privacidad === "privada" ? "Privada (QR)" : "Publica"}
                        </span>
                        {registro.personajesHistoria && (
                          <span className="campania-ticket-tag historia">
                            Personajes de historia
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="campania-ticket-desc">
                      {registro.descripcion || "Sin descripcion registrada."}
                    </p>

                    <div className="campania-ticket-meta">
                      <span>Cupo: {registro.jugadores || `0/${registro.cupoMaximo || 4}`}</span>
                      <span>Dificultad: {Number(registro.dificultad) || 0}/5</span>
                      <span>Nivel min.: {registro.nivelMinimo || 1}</span>
                      {registro.horario && <span>Horario: {registro.horario}</span>}
                    </div>
                  </div>

                  <div className="campania-ticket-talon">
                    <InsigniaOrigen registro={registro} />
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
              );
            })}
          </ul>
        ) : modoVista === "efectos" ? (
          <div className="fichas-efectos-rejilla">
            {registros.map((recurso) => (
              <button
                type="button"
                className="ficha-efecto-card"
                key={recurso.id}
                onClick={() => setEfectoDetalle(recurso)}
                onContextMenu={(evento) => {
                  evento.preventDefault();
                  evento.stopPropagation();
                  window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
                  const pos = calcularPosicionMenu(evento.clientX, evento.clientY, 215, 195);
                  setMenuEfecto({ recurso, ...pos });
                }}
                title={`${recurso.nombre} — Clic: vista previa | Clic derecho: opciones`}
              >
                <div className="ficha-efecto-media">
                  {recurso.tilesetUrl ? (
                    <MiniaturaPrimerFrame
                      src={recurso.tilesetUrl}
                      columnas={recurso.tilesetColumnas || 5}
                      filas={recurso.tilesetFilas || 4}
                      alt={recurso.nombre}
                    />
                  ) : recurso.imagenAmbienteUrl ? (
                    <ImagenProyecto src={recurso.imagenAmbienteUrl} alt={recurso.nombre} />
                  ) : (
                    <span className="ficha-efecto-icono" aria-hidden="true">
                      {recurso.videoUrl ? "VID" : "SFX"}
                    </span>
                  )}
                  <span className="ficha-efecto-cat">
                    {recurso.categoria === "Animacion de combate"
                      ? "Combate"
                      : recurso.categoria === "Sonido de fondo"
                        ? "Fondo"
                        : "Ambiente"}
                  </span>
                  {recurso.bucle && <span className="ficha-efecto-bucle">Bucle</span>}
                </div>
                <div className="ficha-efecto-pie">
                  <strong>{recurso.nombre}</strong>
                  <small>
                    {[
                      recurso.audioUrl ? "Audio" : null,
                      recurso.tilesetUrl ? "30 FPS" : null,
                      recurso.videoUrl ? "Video" : null,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Recurso"}
                  </small>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <ul className="crud-lista">
            {registros.map((registro) => (
              <li
                className="crud-item"
                key={registro.id}
                onContextMenu={(evento) => {
                  evento.preventDefault();
                  evento.stopPropagation();
                  window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
                  const pos = calcularPosicionMenu(evento.clientX, evento.clientY, 200, 165);
                  setMenuGenerico({ registro, ...pos });
                }}
              >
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

      {/* Modal pequeno estilo hoja de "Se busca" del viejo oeste al dar clic */}
      {popover &&
        createPortal(
          <div className="modal-fondo">
            <article
              className={`modal-se-busca ${
                popover.registro.personajeHistoria ? "historia" : ""
              }`}
              onClick={(evento) => evento.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Cartel de informacion basica de ${popover.registro.nombre}`}
            >
              <button
                type="button"
                className="se-busca-cerrar"
                onClick={() => setPopover(null)}
                aria-label="Cerrar"
              >
                &times;
              </button>

              <header className="se-busca-encabezado">
                <span className="se-busca-lema">SE BUSCA</span>
                <small>
                  {popover.registro.personajeHistoria
                    ? "PERSONAJE DE HISTORIA"
                    : "AVENTURERO DEL GREMIO"}
                </small>
              </header>

              <div className="se-busca-retrato">
                {popover.registro.imagenUrl ? (
                  <ImagenProyecto
                    src={popover.registro.imagenUrl}
                    alt={`Retrato de ${popover.registro.nombre}`}
                  />
                ) : (
                  <span aria-hidden="true">
                    {obtenerIniciales(popover.registro.nombre)}
                  </span>
                )}
              </div>

              <div className="se-busca-identidad">
                <h3>{popover.registro.nombre}</h3>
                <p>
                  {popover.registro.raza || "Sin raza"} · {popover.registro.clase || "Sin clase"}
                  {popover.registro.subclase ? ` (${popover.registro.subclase})` : ""} · Nivel{" "}
                  {popover.registro.nivel || 1}
                </p>
                <small>
                  {popover.registro.alineamiento || "Neutral"} ·{" "}
                  {popover.registro.trasfondoTipo || "Aventurero"}
                </small>
              </div>

              <div className="se-busca-atributos">
                {[
                  ["FUE", popover.registro.fuerza],
                  ["DES", popover.registro.destreza],
                  ["CON", popover.registro.constitucion],
                  ["INT", popover.registro.inteligencia],
                  ["SAB", popover.registro.sabiduria],
                  ["CAR", popover.registro.carisma],
                ].map(([etq, val]) => (
                  <div className="se-busca-atr" key={etq}>
                    <span>{etq}</span>
                    <strong>{val ?? 10}</strong>
                  </div>
                ))}
              </div>

              <p className="se-busca-desc">
                {popover.registro.trasfondo || "Sin notas o trasfondo registrado."}
              </p>

              {popover.registro.personajeHistoria &&
                popover.registro.campaniasDedicadas?.length > 0 && (
                  <p className="se-busca-campanias">
                    <strong>Campanias:</strong> {popover.registro.campaniasDedicadas.join(", ")}
                  </p>
                )}
            </article>
          </div>,
          document.body
        )}

      {/* Menu contextual con clic derecho para fichas de personajes */}
      {menuPersonaje && (
        <MenuContextual
          x={menuPersonaje.x}
          y={menuPersonaje.y}
          titulo={menuPersonaje.personaje.nombre}
          ariaLabel={`Acciones para ${menuPersonaje.personaje.nombre}`}
          opciones={[
            {
              etiqueta: "Editar hoja de personaje",
              icono: "editar",
              onClick: () => {
                const objetivo = menuPersonaje.personaje;
                setMenuPersonaje(null);
                setPopover(null);
                setHojaPersonaje(objetivo);
              },
            },
            {
              etiqueta: "Exportar hoja de personaje",
              icono: "qr",
              onClick: () => {
                const objetivo = menuPersonaje.personaje;
                setMenuPersonaje(null);
                setPopover(null);
                exportarHojaPersonajePdf55e(objetivo);
              },
            },
            {
              etiqueta: "Duplicar personaje",
              icono: "duplicar",
              onClick: () => {
                const { id, ...resto } = menuPersonaje.personaje;
                setMenuPersonaje(null);
                onGuardar({ ...resto, nombre: `${resto.nombre} (Copia)` }, null);
              },
            },
            {
              etiqueta: menuPersonaje.personaje.personajeHistoria
                ? "Convertir en personaje normal"
                : "Convertir en personaje de historia",
              icono: menuPersonaje.personaje.personajeHistoria ? "basico" : "historia",
              onClick: () => {
                const objetivo = menuPersonaje.personaje;
                const seraHistoria = !objetivo.personajeHistoria;
                setMenuPersonaje(null);
                onGuardar(
                  {
                    ...objetivo,
                    personajeHistoria: seraHistoria,
                    campaniasDedicadas: seraHistoria ? objetivo.campaniasDedicadas || [] : [],
                  },
                  objetivo.id
                );
              },
            },
            { separador: true },
            {
              etiqueta: "Eliminar personaje",
              icono: "eliminar",
              peligro: true,
              onClick: () => {
                const idObjetivo = menuPersonaje.personaje.id;
                setMenuPersonaje(null);
                setPopover(null);
                onEliminar(idObjetivo);
              },
            },
          ]}
        />
      )}

      {/* Menu contextual con clic derecho para NPCs */}
      {menuNpc && (
        <MenuContextual
          x={menuNpc.x}
          y={menuNpc.y}
          titulo={menuNpc.npc.nombre}
          ariaLabel={`Acciones para ${menuNpc.npc.nombre}`}
          opciones={[
            {
              etiqueta: "Editar hoja",
              icono: "editar",
              onClick: () => {
                const objetivo = menuNpc.npc;
                setMenuNpc(null);
                abrirModalEdicion(objetivo);
              },
            },
            {
              etiqueta: "Duplicar",
              icono: "duplicar",
              onClick: () => {
                const { id, ...resto } = menuNpc.npc;
                setMenuNpc(null);
                onGuardar({ ...resto, nombre: `${resto.nombre} (Copia)` }, null);
              },
            },
            {
              etiqueta:
                menuNpc.npc.categoriaNpc === "combate"
                  ? "Convertir en NPC basico"
                  : "Convertir en NPC de batalla",
              icono: menuNpc.npc.categoriaNpc === "combate" ? "basico" : "batalla",
              onClick: () => {
                const objetivo = menuNpc.npc;
                const seraCombate = objetivo.categoriaNpc !== "combate";
                setMenuNpc(null);
                onGuardar(
                  {
                    ...objetivo,
                    categoriaNpc: seraCombate ? "combate" : "civil",
                    esEnemigo: seraCombate,
                    alineacion: seraCombate ? "Enemigo" : "Aliado / Neutral",
                  },
                  objetivo.id
                );
              },
            },
            { separador: true },
            {
              etiqueta: "Eliminar",
              icono: "eliminar",
              peligro: true,
              onClick: () => {
                const idObjetivo = menuNpc.npc.id;
                setMenuNpc(null);
                onEliminar(idObjetivo);
              },
            },
          ]}
        />
      )}

      {/* Menu contextual con clic derecho para campanias */}
      {menuCampania && (
        <MenuContextual
          x={menuCampania.x}
          y={menuCampania.y}
          titulo={menuCampania.campania.nombre}
          ariaLabel={`Acciones para ${menuCampania.campania.nombre}`}
          opciones={[
            ...(menuCampania.campania.privacidad === "privada"
              ? [
                  {
                    etiqueta: "Mostrar QR",
                    icono: "qr",
                    onClick: () => {
                      const objetivo = menuCampania.campania;
                      setMenuCampania(null);
                      if (!objetivo.tokenInvitacion) {
                        const nuevoToken = generarTokenInvitacion();
                        const actualizada = { ...objetivo, tokenInvitacion: nuevoToken };
                        onGuardar(actualizada, objetivo.id);
                        setCampaniaQr(actualizada);
                      } else {
                        setCampaniaQr(objetivo);
                      }
                    },
                  },
                ]
              : []),
            ...(onGestionarMesas
              ? [
                  {
                    etiqueta: "Gestionar mesas",
                    icono: "nuevo",
                    onClick: () => {
                      const objetivo = menuCampania.campania;
                      setMenuCampania(null);
                      onGestionarMesas(objetivo);
                    },
                  },
                ]
              : []),
            ...(onVerSolicitudes
              ? [
                  {
                    etiqueta: "Ver solicitudes",
                    icono: "cuenta",
                    onClick: () => {
                      const objetivo = menuCampania.campania;
                      setMenuCampania(null);
                      onVerSolicitudes(objetivo);
                    },
                  },
                ]
              : []),
            {
              etiqueta: "Gestionar mesas",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaMesas(objetivo);
              },
            },
            {
              etiqueta: "Gestionar solicitudes",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaSolicitudes(objetivo);
              },
            },
            {
              etiqueta: "Editar",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                abrirModalEdicion(objetivo);
              },
            },
            {
              etiqueta: "Duplicar",
              icono: "duplicar",
              onClick: () => {
                const { id, tokenInvitacion, ...resto } = menuCampania.campania;
                setMenuCampania(null);
                onGuardar({ ...resto, nombre: `${resto.nombre} (Copia)` }, null);
              },
            },
            { separador: true },
            {
              etiqueta: "Eliminar",
              icono: "eliminar",
              peligro: true,
              onClick: () => {
                const idObjetivo = menuCampania.campania.id;
                setMenuCampania(null);
                onEliminar(idObjetivo);
              },
            },
          ]}
        />
      )}

      {/* Menu contextual con clic derecho para mapas */}
      {menuMapa && (
        <MenuContextual
          x={menuMapa.x}
          y={menuMapa.y}
          titulo={menuMapa.mapa.nombre}
          ariaLabel={`Acciones para ${menuMapa.mapa.nombre}`}
          opciones={[
            {
              etiqueta: "Gestionar mesas",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaMesas(objetivo);
              },
            },
            {
              etiqueta: "Gestionar solicitudes",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaSolicitudes(objetivo);
              },
            },
            {
              etiqueta: "Editar",
              icono: "editar",
              onClick: () => {
                const objetivo = menuMapa.mapa;
                setMenuMapa(null);
                abrirModalEdicion(objetivo);
              },
            },
            {
              etiqueta: "Duplicar",
              icono: "duplicar",
              onClick: () => {
                const { id, ...resto } = menuMapa.mapa;
                setMenuMapa(null);
                onGuardar({ ...resto, nombre: `${resto.nombre} (Copia)` }, null);
              },
            },
            { separador: true },
            {
              etiqueta: "Eliminar",
              icono: "eliminar",
              peligro: true,
              onClick: () => {
                const idObjetivo = menuMapa.mapa.id;
                setMenuMapa(null);
                onEliminar(idObjetivo);
              },
            },
          ]}
        />
      )}

      {/* Menu contextual con clic derecho para recursos de efectos y sonidos */}
      {menuEfecto && (
        <MenuContextual
          x={menuEfecto.x}
          y={menuEfecto.y}
          titulo={menuEfecto.recurso.nombre}
          ariaLabel={`Acciones para ${menuEfecto.recurso.nombre}`}
          opciones={[
            {
              etiqueta: "Mostrar previa",
              icono: "jugar",
              onClick: () => {
                const objetivo = menuEfecto.recurso;
                setMenuEfecto(null);
                setEfectoPreviaRapida(objetivo);
              },
            },
            {
              etiqueta: "Gestionar mesas",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaMesas(objetivo);
              },
            },
            {
              etiqueta: "Gestionar solicitudes",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaSolicitudes(objetivo);
              },
            },
            {
              etiqueta: "Editar",
              icono: "editar",
              onClick: () => {
                const objetivo = menuEfecto.recurso;
                setMenuEfecto(null);
                abrirModalEdicion(objetivo);
              },
            },
            {
              etiqueta: "Duplicar",
              icono: "duplicar",
              onClick: () => {
                const { id, ...resto } = menuEfecto.recurso;
                setMenuEfecto(null);
                onGuardar({ ...resto, nombre: `${resto.nombre} (Copia)` }, null);
              },
            },
            { separador: true },
            {
              etiqueta: "Eliminar",
              icono: "eliminar",
              peligro: true,
              onClick: () => {
                const idObjetivo = menuEfecto.recurso.id;
                setMenuEfecto(null);
                onEliminar(idObjetivo);
              },
            },
          ]}
        />
      )}

      {/* Overlay oscurecido de previa rapida (clic derecho -> Mostrar previa) */}
      {efectoPreviaRapida && (
        <OverlayPreviaEfecto
          recurso={efectoPreviaRapida}
          onCerrar={() => setEfectoPreviaRapida(null)}
        />
      )}

      {/* Menu contextual con clic derecho para registros genericos */}
      {menuGenerico && (
        <MenuContextual
          x={menuGenerico.x}
          y={menuGenerico.y}
          titulo={menuGenerico.registro.nombre || menuGenerico.registro.titulo}
          ariaLabel={`Acciones para ${menuGenerico.registro.nombre || menuGenerico.registro.titulo}`}
          opciones={[
            {
              etiqueta: "Gestionar mesas",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaMesas(objetivo);
              },
            },
            {
              etiqueta: "Gestionar solicitudes",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaSolicitudes(objetivo);
              },
            },
            {
              etiqueta: "Editar",
              icono: "editar",
              onClick: () => {
                const objetivo = menuGenerico.registro;
                setMenuGenerico(null);
                abrirModalEdicion(objetivo);
              },
            },
            {
              etiqueta: "Duplicar",
              icono: "duplicar",
              onClick: () => {
                const { id, ...resto } = menuGenerico.registro;
                setMenuGenerico(null);
                onGuardar(
                  { ...resto, nombre: `${resto.nombre || resto.titulo || "Registro"} (Copia)` },
                  null
                );
              },
            },
            { separador: true },
            {
              etiqueta: "Eliminar",
              icono: "eliminar",
              peligro: true,
              onClick: () => {
                const idObjetivo = menuGenerico.registro.id;
                setMenuGenerico(null);
                onEliminar(idObjetivo);
              },
            },
          ]}
        />
      )}

      {/* Modal de codigo QR para invitacion a campania privada */}
      {campaniaMesas && (
        <ModalGestionMesas
          campania={campaniaMesas}
          onGuardarMesas={(campaniaObjetivo, mesasActualizadas) => {
            onGuardar({ ...campaniaObjetivo, mesas: mesasActualizadas }, campaniaObjetivo.id);
          }}
          onCerrar={() => setCampaniaMesas(null)}
        />
      )}

      {campaniaSolicitudes && (
        <ModalGestionSolicitudes
          campania={campaniaSolicitudes}
          onAceptarSolicitud={(campaniaObjetivo, solicitud) => {
            const usuario =
              typeof solicitud === "string"
                ? solicitud
                : solicitud?.usuario || solicitud?.nombre_usuario || solicitud?.nombre || "";
            const pendientes = (campaniaObjetivo.solicitudesPendientes || []).filter(
              (s) => s !== solicitud
            );
            const invitadosPrevios = campaniaObjetivo.usuariosInvitados || [];
            const yaInscrito = invitadosPrevios.some(
              (u) => String(u).toLowerCase() === String(usuario).toLowerCase()
            );
            const nuevosInvitados =
              usuario && !yaInscrito ? [...invitadosPrevios, usuario] : invitadosPrevios;
            const cupoMaximo = Number(campaniaObjetivo.cupoMaximo) || 4;
            const nuevosActuales = yaInscrito
              ? Number(campaniaObjetivo.jugadoresActuales) || nuevosInvitados.length
              : Math.min(cupoMaximo, (Number(campaniaObjetivo.jugadoresActuales) || 0) + 1);
            const actualizada = {
              ...campaniaObjetivo,
              solicitudesPendientes: pendientes,
              usuariosInvitados: nuevosInvitados,
              jugadoresActuales: nuevosActuales,
              jugadores: `${nuevosActuales}/${cupoMaximo}`,
            };
            setCampaniaSolicitudes(actualizada);
            onGuardar(actualizada, campaniaObjetivo.id);
          }}
          onRechazarSolicitud={(campaniaObjetivo, solicitud) => {
            const pendientes = (campaniaObjetivo.solicitudesPendientes || []).filter(
              (s) => s !== solicitud
            );
            const actualizada = {
              ...campaniaObjetivo,
              solicitudesPendientes: pendientes,
            };
            setCampaniaSolicitudes(actualizada);
            onGuardar(actualizada, campaniaObjetivo.id);
          }}
          onCerrar={() => setCampaniaSolicitudes(null)}
        />
      )}

      {campaniaQr &&
        createPortal(
          <div className="modal-fondo">
            <article
              className="modal-qr-campania"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Codigo QR de invitacion para ${campaniaQr.nombre}`}
            >
              <header className="camp-cabecera">
                <div>
                  <h3>INVITACION POR CODIGO QR</h3>
                  <small>{campaniaQr.nombre}</small>
                </div>
                <button
                  type="button"
                  className="dnd-cerrar"
                  onClick={() => setCampaniaQr(null)}
                  aria-label="Cerrar"
                >
                  &times;
                </button>
              </header>

              <div className="modal-qr-cuerpo">
                <div className="modal-qr-visor">
                  {qrCampaniaDataUrl ? (
                    <img
                      src={qrCampaniaDataUrl}
                      alt={`Codigo QR de ${campaniaQr.nombre}`}
                      width={220}
                      height={220}
                    />
                  ) : (
                    <span>Generando QR...</span>
                  )}
                </div>

                <p className="modal-qr-nota">
                  Comparte este codigo QR o enlace para que los jugadores se unan a la campania
                  privada.
                </p>

                <div className="camp-invitacion-enlace-fila">
                  <input
                    type="text"
                    readOnly
                    value={construirEnlaceInvitacion(campaniaQr.tokenInvitacion || "")}
                    aria-label="Enlace de invitacion"
                    onFocus={(e) => e.target.select()}
                  />
                  <button
                    type="button"
                    className="camp-estrella-btn activa"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(
                          construirEnlaceInvitacion(campaniaQr.tokenInvitacion || "")
                        );
                        setEnlaceQrCopiado(true);
                        setTimeout(() => setEnlaceQrCopiado(false), 2200);
                      } catch {
                        setEnlaceQrCopiado(false);
                      }
                    }}
                  >
                    {enlaceQrCopiado ? "Copiado" : "Copiar enlace"}
                  </button>
                </div>
              </div>
            </article>
          </div>,
          document.body
        )}

      {menuObjeto && (
        <MenuContextual
          x={menuObjeto.x}
          y={menuObjeto.y}
          titulo={menuObjeto.obj.nombre}
          ariaLabel={`Acciones para ${menuObjeto.obj.nombre}`}
          opciones={[
            {
              etiqueta: "Gestionar mesas",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaMesas(objetivo);
              },
            },
            {
              etiqueta: "Gestionar solicitudes",
              icono: "editar",
              onClick: () => {
                const objetivo = menuCampania.campania;
                setMenuCampania(null);
                setCampaniaSolicitudes(objetivo);
              },
            },
            {
              etiqueta: "Editar",
              icono: "editar",
              onClick: () => {
                const objetivo = menuObjeto.obj;
                setMenuObjeto(null);
                abrirModalEdicion(objetivo);
              },
            },
            {
              etiqueta: "Duplicar",
              icono: "duplicar",
              onClick: () => {
                const { id, ...resto } = menuObjeto.obj;
                onGuardar({ ...resto, nombre: `${menuObjeto.obj.nombre} (Copia)` }, null);
                setMenuObjeto(null);
              },
            },
            { separador: true },
            {
              etiqueta: "Eliminar",
              icono: "eliminar",
              peligro: true,
              onClick: () => {
                onEliminar(menuObjeto.obj.id);
                setMenuObjeto(null);
              },
            },
          ]}
        />
      )}

      {/* Modal simple y pequeno de informacion basica del objeto (clic normal) */}
      {objetoDetalle && (
        <div className="modal-fondo">
          <article
            className="modal-objeto-basico"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`Informacion basica de ${objetoDetalle.nombre}`}
          >
            <div className="obj-basico-cab">
              {objetoDetalle.imagenUrl && (
                <ImagenProyecto src={objetoDetalle.imagenUrl} alt={objetoDetalle.nombre} />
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
        <div className="modal-fondo">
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
            const idObjetivo = actualizado.id || hojaPersonaje?.id;
            const conId = idObjetivo ? { ...actualizado, id: idObjetivo } : actualizado;
            onGuardar(conId, idObjetivo);
            setHojaPersonaje(conId);
          }}
          onEditarPersonaje={() => abrirModalEdicion(hojaPersonaje)}
          onCerrar={() => setHojaPersonaje(null)}
        />
      )}

      {/* Modal de vista previa de efecto/sonido (1 clic en ficha 180px) */}
      {efectoDetalle && (
        <ModalVistaPreviaEfecto
          recurso={efectoDetalle}
          onCambiarVelocidad={(nuevaVelocidad) => {
            const actualizado = { ...efectoDetalle, velocidad: nuevaVelocidad };
            setEfectoDetalle(actualizado);
            onGuardar(actualizado, actualizado.id);
          }}
          onEditar={() => {
            const objetivo = efectoDetalle;
            setEfectoDetalle(null);
            abrirModalEdicion(objetivo);
          }}
          onEliminar={() => {
            const idObjetivo = efectoDetalle.id;
            setEfectoDetalle(null);
            onEliminar(idObjetivo);
          }}
          onCerrar={() => setEfectoDetalle(null)}
        />
      )}

      {/* Modal de creacion / edicion */}
      {modalAbierto && modoVista === "fichas" && (
        <ModalCrearPersonaje
          personajeInicial={
            editandoId ? registros.find((r) => r.id === editandoId) || null : null
          }
          campanias={campanias}
          onGuardar={(datosPersonaje) => {
            const idFinal = editandoId || datosPersonaje.id || `personajes-${Date.now()}`;
            const conId = { ...datosPersonaje, id: idFinal };
            onGuardar(conId, editandoId || (datosPersonaje.id ? idFinal : null));
            cerrarModal();
            setHojaPersonaje(conId);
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

      {modalAbierto && tipoModal === "efectoSonido" && (
        <ModalCrearEfectoSonido
          recursoInicial={
            editandoId ? registros.find((r) => r.id === editandoId) || null : null
          }
          onGuardar={(datosRecurso) => {
            onGuardar(datosRecurso, editandoId);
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
        tipoModal !== "objeto" &&
        tipoModal !== "efectoSonido" &&
        createPortal(
        <div className="modal-fondo">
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
        </div>,
        document.body
      )}
    </section>
  );
}
