import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { invoke, isTauri } from "@tauri-apps/api/core";
import SesionInGame from "../ingame/SesionInGame";
import DioramaTaberna3D, {
  CLAVE_PUNTOS_VISTA_3D,
  PUNTOS_VISTA_DEFECTO,
} from "./DioramaTaberna3D";
import { ETIQUETAS_DIFICULTAD } from "./ModalCrearCampania";
import { solicitarApi } from "../api";
import ImagenProyecto from "../componentes/ImagenProyecto";
import PanelCrudSeccion, { InsigniaOrigen } from "./PanelCrudSeccion";
import ModalGestionMesas from "./ModalGestionMesas";
import ModalSolicitudesCampania from "./ModalSolicitudesCampania";
import ModalElegirPersonajeSolicitud from "./ModalElegirPersonajeSolicitud";
import SeccionTerminologia from "./SeccionTerminologia";
import PaginaPerfilUsuario from "./PaginaPerfilUsuario";
import MenuContextual, { calcularPosicionMenu } from "./MenuContextual";
import { sanitizarHtmlSoloTexto } from "./EditorTextoEnriquecido";
import "./lobby.scss";

const CLAVE_CAMPANIAS = "guild_campanias_locales_v1";

/**
 * Texto colapsable a 5 renglones para las secciones de Descripcion y Reglamento
 * en el tablon de campanias. Muestra el boton "ver más..." solo cuando el texto
 * supera los 5 renglones visibles.
 */
function TextoExpandiblePergamino({ texto, claseTexto = "", esHtml = false }) {
  const [expandido, setExpandido] = useState(false);
  const [excedeLimite, setExcedeLimite] = useState(false);
  const textoRef = useRef(null);

  useEffect(() => {
    function verificarDesborde() {
      const el = textoRef.current;
      if (!el || expandido) return;
      setExcedeLimite(el.scrollHeight > el.clientHeight + 1);
    }
    verificarDesborde();
    window.addEventListener("resize", verificarDesborde);
    return () => window.removeEventListener("resize", verificarDesborde);
  }, [texto, expandido]);

  return (
    <div className="pergamino-texto-expandible">
      {esHtml ? (
        <div
          ref={textoRef}
          className={`${claseTexto} texto-enriquecido-render ${expandido ? "expandido" : "colapsado-5"}`.trim()}
          dangerouslySetInnerHTML={{ __html: sanitizarHtmlSoloTexto(texto) }}
        />
      ) : (
        <div
          ref={textoRef}
          className={`${claseTexto} ${expandido ? "expandido" : "colapsado-5"}`.trim()}
        >
          {texto}
        </div>
      )}
      {(excedeLimite || expandido) && (
        <button
          type="button"
          className="pergamino-ver-mas-btn"
          onClick={() => setExpandido((prev) => !prev)}
        >
          {expandido ? "ver menos" : "ver más..."}
        </button>
      )}
    </div>
  );
}

function claveDatosPerfil(perfil) {
  const id = perfil?.id || `${perfil?.rol || "jugador"}:${(perfil?.nombre_usuario || "anon").toLowerCase()}`;
  return `guild_datos_perfil_${id}`;
}

function claveColaSync(perfil) {
  const id = perfil?.id || `${perfil?.rol || "jugador"}:${(perfil?.nombre_usuario || "anon").toLowerCase()}`;
  return `guild_cola_sync_${id}`;
}

function obtenerIdUsuarioNumerico(perfil) {
  const id = Number(perfil?.id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function perteneceAlUsuario(registro, perfil, campoId, campoNombre) {
  if (!registro || !perfil) return false;
  const usuarioId = obtenerIdUsuarioNumerico(perfil);
  if (registro[campoId] != null && usuarioId != null) {
    if (String(registro[campoId]) === String(usuarioId)) return true;
  }
  if (registro[campoId] != null && perfil.id != null) {
    if (String(registro[campoId]) === String(perfil.id)) return true;
  }
  const nombreRegistro = String(registro[campoNombre] || "").trim().toLowerCase();
  const nombrePerfil = String(perfil.nombre_usuario || "").trim().toLowerCase();
  return Boolean(nombreRegistro && nombrePerfil && nombreRegistro === nombrePerfil);
}

function cargarColaSync(perfil) {
  try {
    const raw = window.localStorage.getItem(claveColaSync(perfil));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const datosIniciales = {
  campanias: [],
  personajes: [],
  mapas: [],
  npcs: [],
  objetos: [],
  efectosSonidos: [],
};

function cargarDatosLocales(perfil) {
  try {
    const campaniasRaw = window.localStorage.getItem(CLAVE_CAMPANIAS);
    const perfilRaw = window.localStorage.getItem(claveDatosPerfil(perfil));
    const campanias = campaniasRaw ? JSON.parse(campaniasRaw) : datosIniciales.campanias;
    const propios = perfilRaw ? JSON.parse(perfilRaw) : {};
    return {
      ...datosIniciales,
      ...propios,
      mapas: [],
      campanias,
    };
  } catch {
    return datosIniciales;
  }
}

function renderizarEstrellas(valor) {
  const nivel = Math.max(0, Math.min(5, Number(valor) || 0));
  const etiqueta = ETIQUETAS_DIFICULTAD[nivel] || "Principiantes";
  return (
    <span
      className="star-rating"
      role="img"
      aria-label={`Dificultad ${nivel} de 5 (${etiqueta})`}
      title={`${nivel}/5 (${etiqueta})`}
    >
      <span className="star-rating-iconos" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => {
          const activa = i <= nivel;
          return (
            <svg
              key={i}
              className={`star-rating-estrella ${activa ? "activa" : "inactiva"}`}
              viewBox="0 0 24 24"
              width="15"
              height="15"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          );
        })}
      </span>
      <span className="star-rating-texto">
        {nivel}/5 ({etiqueta})
      </span>
    </span>
  );
}

/**
 * Vista principal del Lobby con navbar, tablon de pergaminos de campanias
 * y menu ocultable a la derecha para acceder a cada CRUD.
 */
export default function VistaLobby({
  perfil,
  onActualizarPerfil,
  onSolicitarSerDm,
  onDejarDeSerDm,
  onCerrarSesion,
  onVolverBienvenida,
}) {
  const esDm = perfil.rol === "director_juego";
  const [datos, setDatos] = useState(() => cargarDatosLocales(perfil));
  const datosPreviosRef = useRef(null);
  const wsLobbyRef = useRef(null);
  const [seccionActiva, setSeccionActiva] = useState("lobby");
  const [seccionVisible, setSeccionVisible] = useState("lobby");
  const [enDesplazamiento3d, setEnDesplazamiento3d] = useState(false);
  const [vistasOcultas, setVistasOcultas] = useState(false);
  const [editorCamaraAbierto, setEditorCamaraAbierto] = useState(false);
  const [puntoEditando, setPuntoEditando] = useState("pared-tablon");
  const [avisoCopiadoCamara, setAvisoCopiadoCamara] = useState("");
  const [puntosVista, setPuntosVista] = useState(() => {
    try {
      const raw = window.localStorage.getItem(CLAVE_PUNTOS_VISTA_3D);
      return raw ? { ...PUNTOS_VISTA_DEFECTO, ...JSON.parse(raw) } : PUNTOS_VISTA_DEFECTO;
    } catch {
      return PUNTOS_VISTA_DEFECTO;
    }
  });
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [avisoUnion, setAvisoUnion] = useState("");
  const [enLinea, setEnLinea] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [colaPendiente, setColaPendiente] = useState(() => cargarColaSync(perfil));
  const [modalMiCuenta, setModalMiCuenta] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);
  const [sesionActivaCampania, setSesionActivaCampania] = useState(null);
  const [menuNavegacion, setMenuNavegacion] = useState(null);
  const [menuCampaniaTablon, setMenuCampaniaTablon] = useState(null);
  const [campaniaMesasAbierta, setCampaniaMesasAbierta] = useState(null);
  const [campaniaSolicitudesAbierta, setCampaniaSolicitudesAbierta] = useState(null);
  const [modalPersonajeSolicitud, setModalPersonajeSolicitud] = useState(null);
  const [notificaciones, setNotificaciones] = useState(() => {
    try {
      const raw = window.localStorage.getItem("guild_notificaciones_usuario_v1");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [bandejaNotifAbierta, setBandejaNotifAbierta] = useState(false);
  const btnCampanaRef = useRef(null);
  const [posBandejaNotif, setPosBandejaNotif] = useState({ top: 64, right: 24 });

  useEffect(() => {
    function cerrarMenus() {
      setMenuNavegacion(null);
      setMenuCampaniaTablon(null);
    }
    function cerrarConEscape(evento) {
      if (evento.key === "Escape") cerrarMenus();
    }
    window.addEventListener("click", cerrarMenus);
    window.addEventListener("keydown", cerrarConEscape);
    window.addEventListener("guild:cerrar-menus", cerrarMenus);
    return () => {
      window.removeEventListener("click", cerrarMenus);
      window.removeEventListener("keydown", cerrarConEscape);
      window.removeEventListener("guild:cerrar-menus", cerrarMenus);
    };
  }, []);

  useEffect(() => {
    function manejarOnline() { setEnLinea(true); }
    function manejarOffline() { setEnLinea(false); }
    window.addEventListener("online", manejarOnline);
    window.addEventListener("offline", manejarOffline);
    return () => {
      window.removeEventListener("online", manejarOnline);
      window.removeEventListener("offline", manejarOffline);
    };
  }, []);

  // Carga desde MySQL en escritorio y en modo web de desarrollo.
  useEffect(() => {
    const escritorio = isTauri();
    if ((!escritorio && !import.meta.env.DEV) || !enLinea) return;
    let cancelado = false;
    (async () => {
      try {
        const colecciones = ["campanias", "personajes", "mapas", "npcs", "objetos", "efectosSonidos"];
        const usuarioId = obtenerIdUsuarioNumerico(perfil);
        const cargadas = await Promise.all(colecciones.map(async (coleccion) => {
          const filas = escritorio
            ? await invoke("listar_entidades_mysql", {
                coleccion,
                usuarioId: coleccion === "campanias" ? null : usuarioId,
                nombreUsuario: coleccion === "campanias" ? null : perfil.nombre_usuario,
              })
            : await solicitarApi(
                `/entities/${coleccion}${coleccion === "campanias" ? "" : `?${usuarioId != null ? `usuarioId=${usuarioId}&` : ""}nombreUsuario=${encodeURIComponent(perfil.nombre_usuario)}`}`,
                undefined,
                "GET",
              );
          return [coleccion, filas.map((fila) => JSON.parse(fila))];
        }));
        if (!cancelado) {
          const actuales = Object.fromEntries(cargadas);
          datosPreviosRef.current = actuales;
          setDatos(actuales);
        }
      } catch (error) {
        if (!cancelado && !error.sinConexionApi) {
          setAvisoUnion(`Error cargando datos MySQL: ${String(error)}`);
        }
      }
    })();
    return () => { cancelado = true; };
  }, [perfil.id, enLinea]);

  useEffect(() => {
    if (isTauri() || !import.meta.env.DEV || !enLinea || !datosPreviosRef.current) return;
    const anteriores = datosPreviosRef.current;
    datosPreviosRef.current = datos;
    const colecciones = ["campanias", "personajes", "mapas", "npcs", "objetos", "efectosSonidos"];
    for (const coleccion of colecciones) {
      const antes = new Map((anteriores[coleccion] || []).map((item) => [item.id, item]));
      const ahora = new Map((datos[coleccion] || []).map((item) => [item.id, item]));
      for (const [id, item] of ahora) {
        if (JSON.stringify(antes.get(id)) === JSON.stringify(item)) continue;
        solicitarApi("/entities", {
          id: String(id), coleccion, usuarioId: obtenerIdUsuarioNumerico(perfil) || 0,
          datosJson: JSON.stringify(item),
        }).catch((error) => setAvisoUnion(`Error guardando cambios MySQL: ${error.message}`));
      }
      for (const id of antes.keys()) {
        if (!ahora.has(id)) solicitarApi(`/entities/${encodeURIComponent(id)}`, undefined, "DELETE")
          .catch((error) => setAvisoUnion(`Error eliminando en MySQL: ${error.message}`));
      }
    }
  }, [datos, perfil.id, enLinea]);

  useEffect(() => {
    try {
      window.localStorage.setItem(claveColaSync(perfil), JSON.stringify(colaPendiente));
    } catch {
      // Ignorar errores de cuota
    }
  }, [colaPendiente, perfil]);
  const [modalAbandonar, setModalAbandonar] = useState(null);
  const [razonAbandono, setRazonAbandono] = useState("");

  useEffect(() => {
    // Si no hay internet, siempre se respalda en localStorage
    if (enLinea) return;
    try {
      const { campanias, ...propios } = datos;
      window.localStorage.setItem(CLAVE_CAMPANIAS, JSON.stringify(campanias));
      window.localStorage.setItem(claveDatosPerfil(perfil), JSON.stringify(propios));
    } catch {
      // Ignora errores de cuota en almacenamiento local
    }
  }, [datos, perfil, enLinea]);

  const opcionesCampanias =
    datos.campanias.length > 0
      ? datos.campanias.map((c) => ({ valor: c.nombre, etiqueta: c.nombre }))
      : [{ valor: "Sin campaña", etiqueta: "Sin campaña" }];

  const configuracionSecciones = {
    personajes: {
      titulo: "Creación de personajes",
      subtitulo: "Crea, edita o elimina los personajes de tus partidas.",
      campos: [
        { nombre: "nombre", etiqueta: "Nombre del personaje", placeholder: "Ej. Kaelen", requerido: true },
        { nombre: "imagenUrl", etiqueta: "URL o ruta de imagen", placeholder: "Opcional: https://... o assets/..." },
        { nombre: "raza", etiqueta: "Raza", placeholder: "Ej. Elfo, Enano, Humano", requerido: true },
        { nombre: "clase", etiqueta: "Clase", placeholder: "Ej. Guerrero, Mago, Pícaro", requerido: true },
        { nombre: "nivel", etiqueta: "Nivel", tipo: "number", min: 1, max: 20, valorInicial: "1", requerido: true },
        { nombre: "trasfondo", etiqueta: "Trasfondo", tipo: "textarea", placeholder: "Historia breve del personaje" },
      ],
    },
    campanias: {
      titulo: "Creación de campañas",
      subtitulo: "Publica y administra las hojas de mision del tablón.",
      soloDm: true,
      campos: [
        { nombre: "nombre", etiqueta: "Nombre de la campaña", placeholder: "Ej. Cronicas del Bosque", requerido: true },
        {
          nombre: "estado",
          etiqueta: "Estado",
          tipo: "select",
          valorInicial: "EN ESPERA",
          opciones: [
            { valor: "EN ESPERA", etiqueta: "EN ESPERA" },
            { valor: "INICIADA", etiqueta: "INICIADA" },
          ],
          requerido: true,
        },
        { nombre: "jugadores", etiqueta: "Cupo de jugadores", placeholder: "Ej. 1/4", valorInicial: "1/4", requerido: true },
        { nombre: "dificultad", etiqueta: "Dificultad (0 a 6)", tipo: "number", min: 0, max: 6, valorInicial: "2", requerido: true },
        { nombre: "descripcion", etiqueta: "Descripcion", tipo: "textarea", placeholder: "Sinopsis de la aventura", requerido: true },
        { nombre: "reglamento", etiqueta: "Reglamento", tipo: "textarea", placeholder: "Reglas especiales de la mesa" },
      ],
    },
    mapas: {
      titulo: "Creación de mapas",
      subtitulo: "Registra mapas con ruta de imagen y descripción para cada campaña.",
      soloDm: true,
      campos: [
        { nombre: "nombre", etiqueta: "Nombre del mapa", placeholder: "Ej. Posada del Roble", requerido: true },
        { nombre: "campania", etiqueta: "Campania", tipo: "select", valorInicial: opcionesCampanias[0].valor, opciones: opcionesCampanias, requerido: true },
        { nombre: "imagenUrl", etiqueta: "Ruta o URL de imagen", placeholder: "assets/img/mapa.png", requerido: true },
        { nombre: "descripcion", etiqueta: "Descripcion", tipo: "textarea", placeholder: "Detalles clave de la zona" },
      ],
    },
    npcs: {
      titulo: "Creación de NPCs",
      subtitulo: "Administra aliados y enemigos controlados por el Director de Juego.",
      soloDm: true,
      campos: [
        { nombre: "nombre", etiqueta: "Nombre del NPC", placeholder: "Ej. Posadero Baren", requerido: true },
        { nombre: "campania", etiqueta: "Campania", tipo: "select", valorInicial: opcionesCampanias[0].valor, opciones: opcionesCampanias, requerido: true },
        { nombre: "tipoCriatura", etiqueta: "Tipo de criatura", placeholder: "Ej. Humanoide, No-muerto", requerido: true },
        {
          nombre: "alineacion",
          etiqueta: "Rol en combate",
          tipo: "select",
          valorInicial: "Aliado / Neutral",
          opciones: [
            { valor: "Aliado / Neutral", etiqueta: "Aliado / Neutral" },
            { valor: "Enemigo", etiqueta: "Enemigo" },
          ],
        },
        { nombre: "descripcion", etiqueta: "Descripcion", tipo: "textarea", placeholder: "Personalidad y notas del DM" },
      ],
    },
    objetos: {
      titulo: "Gestión de objetos para campañas",
      subtitulo: "Crea objetos unicos de campaña y botin para jugadores o NPCs.",
      soloDm: true,
      campos: [
        { nombre: "nombre", etiqueta: "Nombre del objeto", placeholder: "Ej. Espada de Ceniza", requerido: true },
        { nombre: "campania", etiqueta: "Campania", tipo: "select", valorInicial: opcionesCampanias[0].valor, opciones: opcionesCampanias, requerido: true },
        {
          nombre: "tipoObjeto",
          etiqueta: "Tipo de objeto",
          tipo: "select",
          valorInicial: "arma",
          opciones: [
            { valor: "armadura", etiqueta: "Armadura" },
            { valor: "arma", etiqueta: "Arma" },
            { valor: "cristal", etiqueta: "Cristal" },
            { valor: "libro", etiqueta: "Libro" },
            { valor: "consumible", etiqueta: "Consumible" },
            { valor: "miscelaneo", etiqueta: "Miscelaneo" },
          ],
          requerido: true,
        },
        { nombre: "rareza", etiqueta: "Rareza", placeholder: "Ej. Comun, Raro, Legendario", valorInicial: "Comun" },
        { nombre: "descripcion", etiqueta: "Atributos y descripción", tipo: "textarea", placeholder: "Efectos sobre estadisticas" },
      ],
    },
    efectosSonidos: {
      titulo: "Libreria de Efectos y Sonidos",
      subtitulo: "Administra efectos visuales, ambientes y pistas de sonido para tus sesiones.",
      soloDm: true,
      campos: [
        { nombre: "nombre", etiqueta: "Nombre del recurso", placeholder: "Ej. Lluvia en taberna / Destello arcano", requerido: true },
        {
          nombre: "categoria",
          etiqueta: "Categoria",
          tipo: "select",
          valorInicial: "Animación de ambiente",
          opciones: [
            { valor: "Animación de ambiente", etiqueta: "Animación de ambiente" },
            { valor: "Sonido de fondo", etiqueta: "Sonido de fondo" },
            { valor: "Animación de combate", etiqueta: "Animación de combate" },
          ],
          requerido: true,
        },
        { nombre: "recursoUrl", etiqueta: "Ruta o URL del archivo", placeholder: "assets/FXs/Fire1.png o URL de audio" },
        { nombre: "descripcion", etiqueta: "Descripción / Uso", tipo: "textarea", placeholder: "Cuando usar este efecto o sonido" },
      ],
    },
  };

  const COLECCIONES_DM = ["campanias", "mapas", "npcs", "objetos", "efectosSonidos"];

  function cambiarEstadoRegistrosDm(activo) {
    setDatos((anterior) => {
      const siguiente = { ...anterior };
      for (const coleccion of COLECCIONES_DM) {
        siguiente[coleccion] = (anterior[coleccion] || []).map((registro) => {
          const esPropio =
            coleccion === "campanias"
              ? perteneceAlUsuario(registro, perfil, "dmId", "dm")
              : !registro.dmId && !registro.dm
                ? true
                : perteneceAlUsuario(registro, perfil, "dmId", "dm");
          if (!esPropio) return registro;
          if (coleccion === "campanias" && Array.isArray(registro.mesas)) {
            return {
              ...registro,
              activo,
              mesas: registro.mesas.map((m) => ({ ...m, activo })),
            };
          }
          return { ...registro, activo };
        });
      }
      return siguiente;
    });
  }

  async function manejarSolicitarSerDm() {
    if (typeof onSolicitarSerDm !== "function") return;
    await onSolicitarSerDm();
    cambiarEstadoRegistrosDm(true);
    setAvisoUnion("Solicitud aprobada: ahora cuentas con permisos de DM y Jugador.");
  }

  async function manejarDejarDeSerDm() {
    if (typeof onDejarDeSerDm !== "function") return;
    cambiarEstadoRegistrosDm(false);
    setCampaniaMesasAbierta(null);
    setCampaniaSolicitudesAbierta(null);
    setMenuCampaniaTablon(null);
    if (COLECCIONES_DM.includes(seccionActiva)) {
      seleccionarSeccion("lobby");
    }
    await onDejarDeSerDm();
    setAvisoUnion(
      "Has dejado el perfil de DM. Tus campañas, mesas y recursos se conservaron deshabilitados (activo = false)."
    );
  }

  async function guardarRegistro(clave, formulario, editandoId) {
    const idFinal = editandoId || formulario?.id || `${clave}-${Date.now()}`;
    const esColeccionDm = COLECCIONES_DM.includes(clave);
    const registroFinal = {
      ...formulario,
      id: idFinal,
      activo: formulario.activo !== false,
      ...(esColeccionDm
        ? { dm: perfil.nombre_usuario, dmId: perfil.id }
        : {}),
      ...(clave === "personajes"
        ? { propietario: perfil.nombre_usuario, propietarioId: perfil.id }
        : {}),
    };

    // 1. Si hay internet en Tauri, enviar directamente a MySQL (ProyectoGUILD)
    if (enLinea && (isTauri() || import.meta.env.DEV)) {
      try {
        const args = {
          id: idFinal,
          coleccion: clave,
          usuarioId: obtenerIdUsuarioNumerico(perfil) || 0,
          datosJson: JSON.stringify(registroFinal),
        };
        if (isTauri()) await invoke("guardar_entidad_mysql", args);
        else await solicitarApi("/entities", args);
      } catch (err) {
        setAvisoUnion(`Error guardando en MySQL (ProyectoGUILD): ${String(err)}`);
        return;
      }
    } else if (!enLinea) {
      // Sin internet: encolar cambio en localStorage para sincronizar desde Mi Cuenta al reconectar
      setColaPendiente((prev) => [
        ...prev.filter((item) => item.id !== idFinal),
        {
          tipo: "guardar",
          id: idFinal,
          coleccion: clave,
          registro: registroFinal,
          fecha: new Date().toLocaleTimeString(),
        },
      ]);
      setAvisoUnion("Sin conexion: cambio guardado en localStorage para sincronizar después.");
    }

    // 2. Actualizar estado en memoria (y sincronizar con localStorage solo si esta activado)
    setDatos((anterior) => {
      const lista = anterior[clave] || [];
      const existe = lista.some((item) => String(item.id) === String(idFinal));
      if (existe) {
        return {
          ...anterior,
          [clave]: lista.map((item) =>
            String(item.id) === String(idFinal) ? { ...item, ...registroFinal, id: idFinal } : item
          ),
        };
      }
      return {
        ...anterior,
        [clave]: [registroFinal, ...lista],
      };
    });
    return registroFinal;
  }

  async function eliminarRegistro(clave, id) {
    const campania = clave === "campanias"
      ? datos.campanias.find((item) => item.id === id)
      : null;
    if (enLinea && (isTauri() || import.meta.env.DEV)) {
      try {
        if (campania) {
          if (isTauri()) await invoke("eliminar_campania_mysql", { id: String(id) });
          else await solicitarApi(`/campaigns/${encodeURIComponent(id)}`, undefined, "DELETE");
        } else if (isTauri()) await invoke("eliminar_entidad_mysql", { id });
        else await solicitarApi(`/entities/${encodeURIComponent(id)}`, undefined, "DELETE");
      } catch (err) {
        setAvisoUnion(`Error eliminando en MySQL (ProyectoGUILD): ${String(err)}`);
        return;
      }
    } else if (!enLinea) {
      setColaPendiente((prev) => [
        ...prev.filter((item) => item.id !== id),
        {
          tipo: campania ? "eliminar_campania" : "eliminar",
          id,
          coleccion: clave,
          nombreCampania: campania?.nombre,
          fecha: new Date().toLocaleTimeString(),
        },
      ]);
    }
    if (campania) {
      const esDependiente = (item) => {
        const referencia = item.campania;
        const nombreReferencia = typeof referencia === "string" ? referencia : referencia?.nombre;
        return nombreReferencia === campania.nombre ||
          String(item.campaniaId ?? "") === String(campania.id);
      };
      setDatos((anterior) => ({
        ...anterior,
        campanias: anterior.campanias.filter((item) => item.id !== id),
        mapas: anterior.mapas.filter((item) => !esDependiente(item)),
        npcs: anterior.npcs.filter((item) => !esDependiente(item)),
        objetos: anterior.objetos.filter((item) => !esDependiente(item)),
        efectosSonidos: anterior.efectosSonidos.filter((item) => !esDependiente(item)),
        personajes: anterior.personajes.filter((item) => !esDependiente(item)),
      }));
      setSesionActivaCampania((actual) => actual?.id === id ? null : actual);
    } else {
      setDatos((anterior) => ({
        ...anterior,
        [clave]: (anterior[clave] || []).filter((item) => item.id !== id),
      }));
    }
  }

  async function sincronizarPendientesConMysql() {
    if (!enLinea || colaPendiente.length === 0) return;
    setSincronizando(true);
    try {
      if (isTauri() || import.meta.env.DEV) {
        for (const item of colaPendiente) {
          if (item.tipo === "eliminar_campania") {
            if (isTauri()) await invoke("eliminar_campania_mysql", { id: String(item.id) });
            else await solicitarApi(`/campaigns/${encodeURIComponent(item.id)}`, undefined, "DELETE");
          } else if (item.tipo === "eliminar") {
            if (isTauri()) await invoke("eliminar_entidad_mysql", { id: item.id });
            else await solicitarApi(`/entities/${encodeURIComponent(item.id)}`, undefined, "DELETE");
          } else {
            const args = {
              id: item.id,
              coleccion: item.coleccion,
              usuarioId: obtenerIdUsuarioNumerico(perfil) || 0,
              datosJson: JSON.stringify(item.registro),
            };
            if (isTauri()) await invoke("guardar_entidad_mysql", args);
            else await solicitarApi("/entities", args);
          }
        }
      }
      setColaPendiente([]);
      setAvisoUnion("Sincronización completada con MySQL (ProyectoGUILD).");
    } catch (err) {
      setAvisoUnion(`Error durante la sincronizacion: ${String(err)}`);
    } finally {
      setSincronizando(false);
    }
  }

  async function sincronizarAmbosSistemas(datosRemotos = {}) {
    if (!enLinea) {
      throw new Error("Necesitas conexion a internet para sincronizar con MySQL.");
    }
    const colecciones = ["campanias", "personajes", "mapas", "npcs", "objetos", "efectosSonidos"];
    let subidos = 0;
    let descargados = 0;

    // 1. Procesar cola pendiente offline
    if (colaPendiente.length > 0 && (isTauri() || import.meta.env.DEV)) {
      for (const item of colaPendiente) {
        if (item.tipo === "eliminar_campania") {
          if (isTauri()) await invoke("eliminar_campania_mysql", { id: String(item.id) });
          else await solicitarApi(`/campaigns/${encodeURIComponent(item.id)}`, undefined, "DELETE");
        } else if (item.tipo === "eliminar") {
          if (isTauri()) await invoke("eliminar_entidad_mysql", { id: item.id });
          else await solicitarApi(`/entities/${encodeURIComponent(item.id)}`, undefined, "DELETE");
        } else {
          const args = {
            id: item.id,
            coleccion: item.coleccion,
            usuarioId: obtenerIdUsuarioNumerico(perfil) || 0,
            datosJson: JSON.stringify(item.registro),
          };
          if (isTauri()) await invoke("guardar_entidad_mysql", args);
          else await solicitarApi("/entities", args);
        }
        subidos += 1;
      }
      setColaPendiente([]);
    }

    // 2. Subir registros locales que no existen en MySQL y bajar los de MySQL que no existen en local
    const siguienteDatos = { ...datos };
    for (const coleccion of colecciones) {
      const listaLocal = datos[coleccion] || [];
      const listaRemota = datosRemotos[coleccion] || [];
      const idsRemotos = new Set(listaRemota.map((r) => String(r.id)));
      const idsLocales = new Set(listaLocal.map((l) => String(l.id)));

      for (const itemLocal of listaLocal) {
        if (!idsRemotos.has(String(itemLocal.id)) && (isTauri() || import.meta.env.DEV)) {
          const args = {
            id: String(itemLocal.id),
            coleccion,
            usuarioId: obtenerIdUsuarioNumerico(perfil) || 0,
            datosJson: JSON.stringify(itemLocal),
          };
          if (isTauri()) await invoke("guardar_entidad_mysql", args);
          else await solicitarApi("/entities", args);
          subidos += 1;
        }
      }

      const faltantesLocales = listaRemota.filter((r) => !idsLocales.has(String(r.id)));
      if (faltantesLocales.length > 0) {
        siguienteDatos[coleccion] = [...faltantesLocales, ...listaLocal];
        descargados += faltantesLocales.length;
      }
    }

    datosPreviosRef.current = siguienteDatos;
    setDatos(siguienteDatos);
    try {
      const { campanias, ...propios } = siguienteDatos;
      window.localStorage.setItem(CLAVE_CAMPANIAS, JSON.stringify(campanias));
      window.localStorage.setItem(claveDatosPerfil(perfil), JSON.stringify(propios));
    } catch {
      // Ignorar cuota localStorage
    }
    return { subidos, descargados };
  }

  async function importarDatosRespaldo(datosImportados) {
    const colecciones = ["campanias", "personajes", "mapas", "npcs", "objetos", "efectosSonidos"];
    let totalImportados = 0;
    const siguienteDatos = { ...datos };

    for (const coleccion of colecciones) {
      const entrantes = Array.isArray(datosImportados[coleccion]) ? datosImportados[coleccion] : [];
      if (entrantes.length === 0) continue;
      const mapaActual = new Map((siguienteDatos[coleccion] || []).map((item) => [String(item.id), item]));
      for (const registro of entrantes) {
        if (!registro || typeof registro !== "object") continue;
        const idFinal = String(registro.id || `${coleccion}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
        const normalizado = { ...registro, id: idFinal };
        mapaActual.set(idFinal, normalizado);
        totalImportados += 1;
        if (enLinea && (isTauri() || import.meta.env.DEV)) {
          const args = {
            id: idFinal,
            coleccion,
            usuarioId: obtenerIdUsuarioNumerico(perfil) || 0,
            datosJson: JSON.stringify(normalizado),
          };
          if (isTauri()) await invoke("guardar_entidad_mysql", args);
          else await solicitarApi("/entities", args);
        }
      }
      siguienteDatos[coleccion] = Array.from(mapaActual.values());
    }

    datosPreviosRef.current = siguienteDatos;
    setDatos(siguienteDatos);
    try {
      const { campanias, ...propios } = siguienteDatos;
      window.localStorage.setItem(CLAVE_CAMPANIAS, JSON.stringify(campanias));
      window.localStorage.setItem(claveDatosPerfil(perfil), JSON.stringify(propios));
    } catch {
      // Ignorar cuota localStorage
    }
    return totalImportados;
  }

  function obtenerZona(idSeccion) {
    if (idSeccion === "lobby" || idSeccion === "terminologia" || idSeccion === "perfil") return "pared-tablon";
    if (idSeccion === "personajes") return "rincon-personajes";
    return "mesa-central";
  }

  function seleccionarSeccion(nuevaSeccion) {
    setMenuAbierto(false);
    setAvisoUnion("");
    if (nuevaSeccion === seccionActiva) return;

    const zonaActual = obtenerZona(seccionActiva);
    const zonaNueva = obtenerZona(nuevaSeccion);
    setSeccionActiva(nuevaSeccion);

    if (zonaActual !== zonaNueva) {
      // Ocultar la vista mientras la camara 3D se desplaza por el STL hasta enfocar el destino
      setEnDesplazamiento3d(true);
      window.setTimeout(() => {
        setSeccionVisible(nuevaSeccion);
        setEnDesplazamiento3d(false);
      }, 720);
    } else {
      // Misma mesa central: cambiar de herramienta sin mover la camara
      setSeccionVisible(nuevaSeccion);
    }
  }

  const seccionesMesaCentral = ["campanias", "mapas", "npcs", "objetos", "efectosSonidos"];
  const zonaHabitacion =
    seccionActiva === "lobby" || seccionActiva === "terminologia" || seccionActiva === "perfil"
      ? "pared-tablon"
      : seccionActiva === "personajes"
        ? "rincon-personajes"
        : "mesa-central";

  const subSeccionesCampania = [
    { id: "mapas", etiqueta: "Creación de mapas" },
    { id: "npcs", etiqueta: "Creación de NPCs" },
    { id: "objetos", etiqueta: "Creación de objetos" },
    { id: "efectosSonidos", etiqueta: "Libreria de Efectos y sonidos" },
  ];

  function esDmDeCampania(campania) {
    if (!campania || !perfil) return false;
    return (
      perteneceAlUsuario(campania, perfil, "dmId", "dm") ||
      (campania.dmId !== undefined && campania.dmId === perfil.id) ||
      (campania.dm &&
        perfil.nombre_usuario &&
        String(campania.dm).toLowerCase() === String(perfil.nombre_usuario).toLowerCase())
    );
  }

  function estaEnPeriodoInscripcion(campania) {
    if (!campania || campania.privacidad === "privada") return false;
    const hoy = new Date().toISOString().slice(0, 10);
    if (campania.fechaInicioInscripcion && hoy < campania.fechaInicioInscripcion) return false;
    if (campania.fechaFinInscripcion && hoy > campania.fechaFinInscripcion) return false;
    return true;
  }

  const [modalElegirMesaIniciar, setModalElegirMesaIniciar] = useState(null);

  // Sincronizacion en tiempo real del tablon de campanias (inicio/cierre de mesas por el DM)
  useEffect(() => {
    if (!import.meta.env.DEV && !isTauri()) return undefined;
    let desmontado = false;
    let reconectarTimer = null;

    function conectarLobby() {
      if (desmontado) return;
      const urlWs = import.meta.env.DEV
        ? "ws://127.0.0.1:1421/api/ws/lobby"
        : `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/api/ws/lobby`;
      const ws = new WebSocket(urlWs);
      wsLobbyRef.current = ws;

      ws.onmessage = (evento) => {
        try {
          const msg = JSON.parse(evento.data);
          if (msg?.tipo === "campania_estado_actualizado" && msg.campania?.id) {
            setDatos((anterior) => ({
              ...anterior,
              campanias: (anterior.campanias || []).map((c) =>
                String(c.id) === String(msg.campania.id) ? { ...c, ...msg.campania } : c,
              ),
            }));
          } else if (msg?.tipo === "notificacion_usuario" && msg.notificacion?.id) {
            setNotificaciones((prev) => {
              if (prev.some((n) => n.id === msg.notificacion.id)) return prev;
              const siguiente = [msg.notificacion, ...prev];
              try {
                window.localStorage.setItem(
                  "guild_notificaciones_usuario_v1",
                  JSON.stringify(siguiente),
                );
              } catch {
                // Ignorar cuota
              }
              return siguiente;
            });
          }
        } catch {
          // Ignorar mensajes no JSON
        }
      };

      ws.onclose = () => {
        if (!desmontado) {
          reconectarTimer = window.setTimeout(conectarLobby, 3000);
        }
      };
      ws.onerror = () => ws.close();
    }

    conectarLobby();
    return () => {
      desmontado = true;
      window.clearTimeout(reconectarTimer);
      wsLobbyRef.current?.close();
    };
  }, []);

  function enviarNotificacionUsuario(notificacion) {
    setNotificaciones((prev) => {
      const siguiente = [notificacion, ...prev];
      try {
        window.localStorage.setItem("guild_notificaciones_usuario_v1", JSON.stringify(siguiente));
      } catch {
        // Ignorar cuota
      }
      return siguiente;
    });
    const ws = wsLobbyRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ tipo: "notificacion_usuario", notificacion }));
    }
  }

  function abrirBandejaNotificaciones() {
    const nuevoEstado = !bandejaNotifAbierta;
    setBandejaNotifAbierta(nuevoEstado);
    if (nuevoEstado) {
      const miUsuario = String(perfil?.nombre_usuario || "").trim().toLowerCase();
      setNotificaciones((prev) => {
        const actualizadas = prev.map((n) =>
          String(n.usuario_recibe || "").trim().toLowerCase() === miUsuario && !n.visto
            ? { ...n, visto: true }
            : n,
        );
        try {
          window.localStorage.setItem(
            "guild_notificaciones_usuario_v1",
            JSON.stringify(actualizadas),
          );
        } catch {
          // Ignorar cuota
        }
        return actualizadas;
      });
    }
  }

  const misNotificaciones = notificaciones.filter(
    (n) =>
      String(n.usuario_recibe || "").trim().toLowerCase() ===
      String(perfil?.nombre_usuario || "").trim().toLowerCase(),
  );
  const notificacionesNoLeidas = misNotificaciones.filter((n) => !n.visto).length;

  function difundirEstadoCampaniaLobby(campaniaActualizada) {
    const ws = wsLobbyRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          tipo: "campania_estado_actualizado",
          campania: {
            id: campaniaActualizada.id,
            estado: campaniaActualizada.estado,
            sesion: campaniaActualizada.sesion,
            mesaActivaId: campaniaActualizada.mesaActivaId ?? null,
            mesaActiva: campaniaActualizada.mesaActiva ?? null,
          },
        }),
      );
    }
  }

  function confirmarIniciarMesa(campania, mesaElegida) {
    const mesaId = mesaElegida?.identificador || mesaElegida?.id || null;
    const actualizada = {
      ...campania,
      estado: "INICIADA",
      mesaActivaId: mesaId,
      mesaActiva: mesaElegida || null,
    };
    setDatos((anterior) => ({
      ...anterior,
      campanias: anterior.campanias.map((c) =>
        c.id === campania.id ? actualizada : c
      ),
    }));
    difundirEstadoCampaniaLobby(actualizada);
    setModalElegirMesaIniciar(null);
    setSesionActivaCampania(actualizada);
  }

  function iniciarPartidaCampania(campania) {
    if (!esDmDeCampania(campania)) return;
    if (Array.isArray(campania.mesas) && campania.mesas.length > 0) {
      setModalElegirMesaIniciar(campania);
      return;
    }
    confirmarIniciarMesa(campania, null);
  }

  function finalizarSesionCampania(idCampania) {
    setDatos((anterior) => {
      let actualizadaParaDifusion = null;
      const campanias = anterior.campanias.map((c) => {
        if (c.id !== idCampania) return c;
        actualizadaParaDifusion = {
          ...c,
          sesion: (Number(c.sesion) || 1) + 1,
          estado: "EN ESPERA",
          mesaActivaId: null,
          mesaActiva: null,
        };
        return actualizadaParaDifusion;
      });
      if (actualizadaParaDifusion) {
        difundirEstadoCampaniaLobby(actualizadaParaDifusion);
      }
      return { ...anterior, campanias };
    });
  }

  function guardarMesasCampania(idCampania, mesasActualizadas) {
    setDatos((anterior) => ({
      ...anterior,
      campanias: (anterior.campanias || []).map((c) =>
        c.id === idCampania ? { ...c, mesas: mesasActualizadas } : c,
      ),
    }));
    setCampaniaMesasAbierta((actual) =>
      actual && actual.id === idCampania ? { ...actual, mesas: mesasActualizadas } : actual,
    );
  }

  function actualizarSolicitudesCampania(
    idCampania,
    solicitudesActualizadas,
    jugadoresInscritosActualizados,
  ) {
    setDatos((anterior) => ({
      ...anterior,
      campanias: (anterior.campanias || []).map((c) =>
        c.id === idCampania
          ? {
              ...c,
              solicitudes: solicitudesActualizadas,
              jugadoresInscritos: jugadoresInscritosActualizados,
            }
          : c,
      ),
    }));
    setCampaniaSolicitudesAbierta((actual) =>
      actual && actual.id === idCampania
        ? {
            ...actual,
            solicitudes: solicitudesActualizadas,
            jugadoresInscritos: jugadoresInscritosActualizados,
          }
        : actual,
    );
  }

  function campaniaTienePersonajesHistoria(campania) {
    if (!campania) return false;
    const nombreCamp = String(campania.nombre || "").trim().toLowerCase();
    return (datos.personajes || []).some(
      (pj) =>
        pj.esPersonajeHistoria === true ||
        (Array.isArray(pj.campaniasDedicadas) &&
          pj.campaniasDedicadas.some((c) => String(c || "").trim().toLowerCase() === nombreCamp)),
    );
  }

  function solicitarEntrarCampania(campania) {
    setModalPersonajeSolicitud({ campania, modoEdicion: false });
  }

  function confirmarSolicitudConPersonaje(campania, personajeElegido, modoEdicion) {
    const nombrePersonaje = personajeElegido?.nombre || "";
    const imagenPersonaje =
      personajeElegido?.imagenUrl || personajeElegido?.retrato || personajeElegido?.imagen || "";
    const personajeId = personajeElegido?.id ?? null;

    setDatos((anterior) => ({
      ...anterior,
      campanias: anterior.campanias.map((c) => {
        if (c.id !== campania.id) return c;
        const inscritos = c.jugadoresInscritos || [];
        const solicitudesPrevias = Array.isArray(c.solicitudes) ? c.solicitudes : [];
        const indiceExistente = solicitudesPrevias.findIndex(
          (s) => String(s?.usuario || "").toLowerCase() === perfil.nombre_usuario.toLowerCase(),
        );
        let nuevasSolicitudes;
        if (indiceExistente >= 0) {
          nuevasSolicitudes = solicitudesPrevias.map((s, idx) =>
            idx === indiceExistente
              ? {
                  ...s,
                  personajeId,
                  personaje: nombrePersonaje,
                  imagen: imagenPersonaje,
                }
              : s,
          );
        } else {
          nuevasSolicitudes = [
            ...solicitudesPrevias,
            {
              id: `sol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
              usuario: perfil.nombre_usuario,
              correo: perfil.email || perfil.correo || "",
              fotoPerfil: perfil.fotoPerfil || perfil.retrato || "",
              personajeId,
              personaje: nombrePersonaje,
              imagen: imagenPersonaje,
              fecha: new Date().toISOString(),
              estado: "PENDIENTE",
            },
          ];
        }
        return {
          ...c,
          jugadoresInscritos: inscritos.includes(perfil.nombre_usuario)
            ? inscritos
            : [...inscritos, perfil.nombre_usuario],
          solicitudes: nuevasSolicitudes,
        };
      }),
    }));
    setModalPersonajeSolicitud(null);
    setAvisoUnion(
      modoEdicion
        ? `Personaje "${nombrePersonaje}" asignado a tu solicitud en "${campania.nombre}".`
        : nombrePersonaje
          ? `Solicitud enviada para "${campania.nombre}" con el personaje "${nombrePersonaje}".`
          : `Solicitud registrada para "${campania.nombre}". Podras elegir personaje desde el menu contextual.`,
    );
  }

  function confirmarAbandono(evento) {
    evento.preventDefault();
    if (!modalAbandonar) return;
    setDatos((anterior) => ({
      ...anterior,
      campanias: anterior.campanias.map((c) => {
        if (c.id !== modalAbandonar.id) return c;
        return {
          ...c,
          jugadoresInscritos: (c.jugadoresInscritos || []).filter(
            (u) => u !== perfil.nombre_usuario
          ),
          historialAbandonos: [
            ...(c.historialAbandonos || []),
            {
              usuario: perfil.nombre_usuario,
              razon: razonAbandono.trim() || "Sin motivo especificado",
              fecha: new Date().toISOString(),
            },
          ],
        };
      }),
    }));
    setAvisoUnion(`Has abandonado la campania "${modalAbandonar.nombre}".`);
    setModalAbandonar(null);
    setRazonAbandono("");
  }

  const campaniasVisibles = datos.campanias.filter((campania) => {
    if (campania.activo === false) return false;
    if (campania.privacidad !== "privada") return true;
    if (perteneceAlUsuario(campania, perfil, "dmId", "dm")) return true;
    const invitados = (campania.usuariosInvitados || []).map((u) => u.toLowerCase());
    return invitados.includes(perfil.nombre_usuario.toLowerCase());
  });

  const configActual = configuracionSecciones[seccionVisible];

  if (sesionActivaCampania) {
    return (
      <SesionInGame
        campania={sesionActivaCampania}
        perfil={perfil}
        mapas={datos.mapas.filter(
          (m) => !m.campania || m.campania === sesionActivaCampania.nombre
        )}
        npcs={datos.npcs.filter(
          (n) => !n.campania || n.campania === sesionActivaCampania.nombre
        )}
        personajes={datos.personajes || []}
        onCrearMapa={(datosMapa) => guardarRegistro("mapas", datosMapa, null)}
        onCerrarSesionCampania={() => finalizarSesionCampania(sesionActivaCampania.id)}
        onSalirSesion={() => setSesionActivaCampania(null)}
      />
    );
  }

  function actualizarPuntoVista(valores) {
    setPuntosVista((prev) => {
      const siguiente = { ...prev, [puntoEditando]: valores };
      try {
        window.localStorage.setItem(CLAVE_PUNTOS_VISTA_3D, JSON.stringify(siguiente));
      } catch {
        // Ignorar errores de cuota
      }
      return siguiente;
    });
  }

  function restablecerPuntosVista() {
    setPuntosVista(PUNTOS_VISTA_DEFECTO);
    try {
      window.localStorage.removeItem(CLAVE_PUNTOS_VISTA_3D);
    } catch {
      // Ignorar errores de cuota
    }
  }

  function copiarPuntosVista() {
    const texto = JSON.stringify(puntosVista, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(() => {
        setAvisoCopiadoCamara("Copiado al portapapeles");
        window.setTimeout(() => setAvisoCopiadoCamara(""), 2000);
      }).catch(() => {});
    }
  }

  const puntoActualEditor = puntosVista[puntoEditando] || PUNTOS_VISTA_DEFECTO["pared-tablon"];
  const opcionesPuntosVista = [
    { id: "pared-tablon", etiqueta: "Tablón de campañas" },
    { id: "rincon-personajes", etiqueta: "Personajes (armario)" },
    { id: "mesa-central", etiqueta: "Creación de campañas (mesa)" },
    { id: "vista-completa", etiqueta: "Vista completa del diorama" },
    { id: "cenital-90", etiqueta: "Vista cenital 90 grados" },
  ];

  function manejarMenuContextualNavegacion(evento) {
    if (editorCamaraAbierto || vistasOcultas) return;
    evento.preventDefault();
    window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
    const pos = calcularPosicionMenu(evento.clientX, evento.clientY, 240, esDm ? 360 : 220);
    setMenuNavegacion(pos);
  }

  return (
    <div className="lobby-contenedor" onContextMenu={manejarMenuContextualNavegacion}>
      <DioramaTaberna3D
        zona={zonaHabitacion}
        enMovimiento={enDesplazamiento3d}
        puntosVista={puntosVista}
        camaraManual={editorCamaraAbierto ? puntoActualEditor : null}
        interactivo={editorCamaraAbierto || vistasOcultas}
        onCambiarCamaraManual={actualizarPuntoVista}
      />

      {vistasOcultas && (
        <div className="barra-flotante-vistas">
          <button
            type="button"
            className="boton-dorado"
            onClick={() => setVistasOcultas(false)}
          >
            Mostrar vistas
          </button>
          <button
            type="button"
            className="boton-secundario"
            onClick={() => setEditorCamaraAbierto((abierto) => !abierto)}
          >
            {editorCamaraAbierto ? "Cerrar camara" : "Puntos de vista"}
          </button>
        </div>
      )}

      {editorCamaraAbierto && (
        <aside className="herramienta-camara-3d" aria-label="Editor de puntos de vista 3D">
          <header className="herramienta-camara-cabecera">
            <strong>Puntos de vista 3D</strong>
            <button
              type="button"
              className="boton-secundario"
              onClick={() => setEditorCamaraAbierto(false)}
            >
              Cerrar
            </button>
          </header>

          <label className="campo-camara">
            <span>Punto de vista</span>
            <select
              value={puntoEditando}
              onChange={(e) => setPuntoEditando(e.target.value)}
            >
              {opcionesPuntosVista.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.etiqueta}
                </option>
              ))}
            </select>
          </label>

          <label className="campo-camara">
            <span>Rotacion horizontal (rotY): {puntoActualEditor.rotY.toFixed(3)}</span>
            <input
              type="range"
              min={-3.142}
              max={3.142}
              step={0.01}
              value={puntoActualEditor.rotY}
              onChange={(e) =>
                actualizarPuntoVista({
                  ...puntoActualEditor,
                  rotY: Number(e.target.value),
                })
              }
            />
          </label>

          <label className="campo-camara">
            <span>Rotacion vertical (rotX): {puntoActualEditor.rotX.toFixed(3)}</span>
            <input
              type="range"
              min={-1.571}
              max={1.571}
              step={0.01}
              value={puntoActualEditor.rotX}
              onChange={(e) =>
                actualizarPuntoVista({
                  ...puntoActualEditor,
                  rotX: Number(e.target.value),
                })
              }
            />
          </label>

          <label className="campo-camara">
            <span>Acercamiento (zoom): {(puntoActualEditor.zoom || 1).toFixed(2)}</span>
            <input
              type="range"
              min={0.4}
              max={4.5}
              step={0.05}
              value={puntoActualEditor.zoom || 1}
              onChange={(e) =>
                actualizarPuntoVista({
                  ...puntoActualEditor,
                  zoom: Number(e.target.value),
                })
              }
            />
          </label>

          <label className="campo-camara">
            <span>Desplazar X: {(puntoActualEditor.panX || 0).toFixed(2)}</span>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.02}
              value={puntoActualEditor.panX || 0}
              onChange={(e) =>
                actualizarPuntoVista({
                  ...puntoActualEditor,
                  panX: Number(e.target.value),
                })
              }
            />
          </label>

          <label className="campo-camara">
            <span>Desplazar Y: {(puntoActualEditor.panY || 0).toFixed(2)}</span>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.02}
              value={puntoActualEditor.panY || 0}
              onChange={(e) =>
                actualizarPuntoVista({
                  ...puntoActualEditor,
                  panY: Number(e.target.value),
                })
              }
            />
          </label>

          <label className="campo-camara">
            <span>Desplazar Z: {(puntoActualEditor.panZ || 0).toFixed(2)}</span>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.02}
              value={puntoActualEditor.panZ || 0}
              onChange={(e) =>
                actualizarPuntoVista({
                  ...puntoActualEditor,
                  panZ: Number(e.target.value),
                })
              }
            />
          </label>

          <p className="nota-camara">
            Click izquierdo: rotar | Click derecho: desplazar X/Y (Shift + click derecho: eje Z) | Rueda: zoom.
          </p>

          <div className="herramienta-camara-acciones">
            <button
              type="button"
              className="boton-dorado"
              onClick={() => setVistasOcultas((ocultas) => !ocultas)}
            >
              {vistasOcultas ? "Mostrar vistas" : "Ocultar vistas"}
            </button>
            <button
              type="button"
              className="boton-secundario"
              onClick={copiarPuntosVista}
            >
              Copiar JSON
            </button>
            <button
              type="button"
              className="boton-secundario"
              onClick={restablecerPuntosVista}
            >
              Restablecer
            </button>
          </div>
          {avisoCopiadoCamara && <p className="aviso-camara">{avisoCopiadoCamara}</p>}
        </aside>
      )}

      {!vistasOcultas && (
      <nav className="lobby-navbar" aria-label="Navegacion principal del lobby">
        <div className="lobby-navbar-izq">
          <button
            type="button"
            className="marca marca-boton"
            onClick={() => seleccionarSeccion("lobby")}
          >
            <span className="marca-sello">G</span>
            <span>PROYECTO GUILD</span>
          </button>
        </div>

        <div className="lobby-navbar-der">
          <button
            type="button"
            className="nav-enlace"
            onClick={onVolverBienvenida}
          >
            Entrada
          </button>
          <button
            type="button"
            className={`nav-enlace ${seccionActiva === "terminologia" ? "nav-enlace-activo" : ""}`}
            onClick={() => seleccionarSeccion("terminologia")}
          >
            Terminologia
          </button>
          <div className="nav-notificaciones-wrap">
            <button
              ref={btnCampanaRef}
              type="button"
              className={`nav-enlace nav-btn-campana ${
                notificacionesNoLeidas > 0 ? "tiene-no-leidas" : "sin-no-leidas"
              }`}
              onClick={() => {
                const rect = btnCampanaRef.current?.getBoundingClientRect();
                if (rect) {
                  setPosBandejaNotif({
                    top: Math.round(rect.bottom + 10),
                    right: Math.max(12, Math.round(window.innerWidth - rect.right)),
                  });
                }
                abrirBandejaNotificaciones();
              }}
              title="Notificaciones"
              aria-label="Notificaciones"
            >
              <svg
                className="nav-campana-svg"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
              </svg>
              {notificacionesNoLeidas > 0 && (
                <span className="nav-notif-badge">{notificacionesNoLeidas}</span>
              )}
            </button>
            {bandejaNotifAbierta &&
              createPortal(
                <div
                  className="nav-notif-bandeja"
                  style={{
                    position: "fixed",
                    top: `${posBandejaNotif.top}px`,
                    right: `${posBandejaNotif.right}px`,
                    zIndex: 99999,
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="nav-notif-cabecera">
                    <strong>Notificaciones</strong>
                    <button
                      type="button"
                      className="nav-notif-cerrar"
                      onClick={() => setBandejaNotifAbierta(false)}
                    >
                      ✕
                    </button>
                  </div>
                  {misNotificaciones.length === 0 ? (
                    <p className="nav-notif-vacio">No tienes notificaciones pendientes.</p>
                  ) : (
                    <ul className="nav-notif-lista">
                      {misNotificaciones.map((n) => (
                        <li key={n.id} className="nav-notif-item">
                          <div className="nav-notif-meta">
                            <strong>{n.tipo}</strong>
                            <small>
                              De: {n.usuario_envia} ·{" "}
                              {new Date(n.fecha).toLocaleString("es-MX", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </small>
                          </div>
                          <p className="nav-notif-mensaje">{n.mensaje}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>,
                document.body,
              )}
          </div>
          <span className={`insignia-rol ${esDm ? "rol-dm" : "rol-jugador"}`}>
            {esDm ? "DM / JUGADOR" : "JUGADOR"}
          </span>
          <button
            type="button"
            className={`nav-enlace nav-usuario ${seccionActiva === "perfil" ? "nav-enlace-activo" : ""}`}
            onClick={() => seleccionarSeccion("perfil")}
            title="Abrir perfil de usuario y sincronización"
          >
            {perfil.nombre_usuario}
            {colaPendiente.length > 0 ? ` (${colaPendiente.length})` : ""}
          </button>
          <button
            type="button"
            className="boton-secundario"
            onClick={onCerrarSesion}
          >
            Cerrar sesion
          </button>
          <button
            type="button"
            className="boton-menu-izquierdo"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
            aria-expanded={menuAbierto}
            aria-controls="menu-lateral-izquierdo"
          >
            {menuAbierto ? "Ocultar menú" : "Menu"}
          </button>
        </div>
      </nav>
      )}

      {!vistasOcultas && (
      <>
      <div
        className={`lobby-cuerpo habitacion-3d-escena zona-${zonaHabitacion} ${
          enDesplazamiento3d ? "oculto-en-viaje" : ""
        }`}
      >
        {!enDesplazamiento3d && (
          <div className="habitacion-3d-camara" key={obtenerZona(seccionVisible)}>
            {obtenerZona(seccionVisible) === "mesa-central" && esDm && (
              <div className="mesa-central-barra">
                <span className="sobretitulo">Mesa central del DM</span>
                <div className="mesa-central-tabs">
                  <button
                    type="button"
                    className={seccionVisible === "campanias" ? "activo" : ""}
                    onClick={() => seleccionarSeccion("campanias")}
                  >
                    Campanias
                  </button>
                  {subSeccionesCampania.map((sub) => (
                    <button
                      type="button"
                      key={sub.id}
                      className={seccionVisible === sub.id ? "activo" : ""}
                      onClick={() => seleccionarSeccion(sub.id)}
                    >
                      {sub.etiqueta}
                    </button>
                  ))}
                </div>
              </div>
            )}
          {seccionVisible === "lobby" ? (
          <>
            <section className="lobby-bienvenida-barra">
              <div className="cartel-bienvenida">
                <h1>BIENVENIDO, {perfil.nombre_usuario.toUpperCase()}</h1>
              </div>

              <div className="lobby-acciones-rapidas">
                <button
                  type="button"
                  className="boton-dorado"
                  onClick={() => seleccionarSeccion("personajes")}
                >
                  + Nuevo personaje
                </button>
                <button
                  type="button"
                  className="boton-dorado"
                  onClick={() => seleccionarSeccion("terminologia")}
                >
                  Terminologia
                </button>
                {esDm && (
                  <button
                    type="button"
                    className="boton-dorado"
                    onClick={() => seleccionarSeccion("campanias")}
                  >
                    + Nueva campania
                  </button>
                )}
              </div>
            </section>

            <section className="tablon-campanias" aria-label="Tablón de campañas activas">
              <span className="esquina-tablero esquina-si" aria-hidden="true" />
              <span className="esquina-tablero esquina-sd" aria-hidden="true" />
              <span className="esquina-tablero esquina-ii" aria-hidden="true" />
              <span className="esquina-tablero esquina-id" aria-hidden="true" />
              <header className="tablon-encabezado">
                <div>
                  <h2>TABLÓN DE CAMPAÑAS ACTIVAS</h2>
                  <p>
                    Hojas de mision publicadas por los Dungeon Masters. Dificultad (0 = Principiantes a 5 = Experto) y advertencias.
                  </p>
                </div>
                <span className="contador-misiones">
                  {campaniasVisibles.length} mision(es) en el tablon
                </span>
              </header>

              {avisoUnion && (
                <p className="aviso-union" role="status">
                  {avisoUnion}
                </p>
              )}

              <div className="pergaminos-rejilla">
                {campaniasVisibles.map((campania) => (
                  <article
                    className="pergamino-card"
                    key={campania.id}
                    onContextMenu={(evento) => {
                      evento.preventDefault();
                      evento.stopPropagation();
                      window.dispatchEvent(new CustomEvent("guild:cerrar-menus"));
                      const pos = calcularPosicionMenu(evento.clientX, evento.clientY, 230, 180);
                      setMenuCampaniaTablon({ campania, ...pos });
                    }}
                  >
                    <span className="tachuela" aria-hidden="true" />
                    <div className="pergamino-cabecera-media">
                      <div className="pergamino-imagen-marco">
                        {campania.imagen ? (
                          <ImagenProyecto src={campania.imagen} alt={`Imagen de ${campania.nombre}`} />
                        ) : (
                          <span>
                            {(campania.nombre || "CP")
                              .split(/\s+/)
                              .slice(0, 2)
                              .map((p) => p[0]?.toUpperCase() || "")
                              .join("")}
                          </span>
                        )}
                      </div>
                      <h3>{campania.nombre}</h3>
                    </div>

                    <div className="pergamino-etiquetas">
                      <span
                        className={`etiqueta-estado ${
                          campania.estado === "INICIADA" ? "iniciada" : "espera"
                        }`}
                      >
                        {campania.estado}
                      </span>
                      <span className="etiqueta-cupo">{campania.jugadores} JUGADORES</span>
                      <span className="etiqueta-estado espera">
                        SESION #{Number(campania.sesion) || 1}
                      </span>
                      {campania.privacidad === "privada" && (
                        <span className="etiqueta-estado espera">PRIVADA</span>
                      )}
                    </div>

                    <p className="pergamino-dm">
                      DM: {campania.dm} · {campania.edicion || "D&D 5e"} · {campania.tipoCampania || "Campana"}
                    </p>
                    <p className="pergamino-dificultad">
                      Dificultad: {renderizarEstrellas(campania.dificultad)}
                    </p>

                    {campania.temasSensibles && campania.temasSensibles.length > 0 && (
                      <div className="pergamino-etiquetas">
                        {campania.temasSensibles.map((tema) => (
                          <span className="etiqueta-estado iniciada" key={tema}>
                            {tema}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pergamino-bloque">
                      <h4>DESCRIPCIÓN</h4>
                      <TextoExpandiblePergamino
                        texto={campania.descripcion || "Sin descripción registrada."}
                        claseTexto="pergamino-descripcion-texto"
                      />
                    </div>

                    <div className="pergamino-bloque">
                      <h4>REGLAMENTO</h4>
                      <TextoExpandiblePergamino
                        texto={campania.reglamento || "Reglas estándar de la edición activa."}
                        claseTexto="pergamino-reglamento"
                        esHtml
                      />
                    </div>

                    {campania.reglasMuerteDescanso && (
                      <div className="pergamino-bloque">
                        <h4>MUERTE Y DESCANSO</h4>
                        <TextoExpandiblePergamino
                          texto={campania.reglasMuerteDescanso}
                          claseTexto="pergamino-reglamento"
                          esHtml
                        />
                      </div>
                    )}

                    <div className="pergamino-acciones-camp">
                      <InsigniaOrigen registro={campania} />
                      {perteneceAlUsuario(campania, perfil, "dmId", "dm") ||
                      (campania.dm &&
                        perfil?.nombre_usuario &&
                        String(campania.dm).toLowerCase() ===
                          String(perfil.nombre_usuario).toLowerCase()) ? (
                        <button
                          type="button"
                          className="boton-unirse-pergamino"
                          onClick={() => iniciarPartidaCampania(campania)}
                        >
                          {campania.estado === "INICIADA" || campania.estado === "On air"
                            ? "Entrar a sesión (DM)"
                            : "Iniciar partida (DM)"}
                        </button>
                      ) : (campania.jugadoresInscritos || []).includes(perfil.nombre_usuario) ||
                        (campania.usuariosInvitados || []).includes(perfil.nombre_usuario) ? (
                        <>
                          <button
                            type="button"
                            className="boton-unirse-pergamino"
                            disabled={campania.estado !== "INICIADA" && campania.estado !== "On air"}
                            onClick={() => setSesionActivaCampania(campania)}
                          >
                            {campania.estado === "INICIADA" || campania.estado === "On air"
                              ? campania.mesaActiva
                                ? `Entrar a Mesa #${campania.mesaActiva.numero_mesa ?? campania.mesaActiva.numeroMesa ?? 1}`
                                : "Entrar a Mesa de juego"
                              : "Esperando al DM..."}
                          </button>
                          <button
                            type="button"
                            className="boton-peligro"
                            onClick={() => {
                              setModalAbandonar(campania);
                              setRazonAbandono("");
                            }}
                          >
                            Abandonar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="boton-unirse-pergamino"
                          disabled={campania.privacidad === "privada" || !estaEnPeriodoInscripcion(campania)}
                          onClick={() => solicitarEntrarCampania(campania)}
                        >
                          {campania.privacidad === "privada"
                            ? "Solo por invitación"
                            : !estaEnPeriodoInscripcion(campania)
                              ? "Inscripción cerrada"
                              : "Solicitar entrar"}
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : seccionVisible === "terminologia" ? (
          <SeccionTerminologia onVolverLobby={() => seleccionarSeccion("lobby")} />
        ) : seccionVisible === "perfil" ? (
          <PaginaPerfilUsuario
            perfil={perfil}
            esDm={esDm}
            enLinea={enLinea}
            datosLocales={datos}
            colaPendiente={colaPendiente}
            onActualizarPerfil={onActualizarPerfil}
            onSolicitarSerDm={manejarSolicitarSerDm}
            onDejarDeSerDm={manejarDejarDeSerDm}
            onSincronizarBidireccional={sincronizarAmbosSistemas}
            onImportarDatos={importarDatosRespaldo}
            onVolverLobby={() => seleccionarSeccion("lobby")}
          />
        ) : (
          configActual && (
            <PanelCrudSeccion
              key={seccionActiva}
              titulo={configActual.titulo}
              subtitulo={configActual.subtitulo}
              campos={configActual.campos}
              registros={
                seccionActiva === "personajes"
                  ? (datos.personajes || []).filter((p) =>
                      (!p.propietarioId && !p.propietario) ||
                      perteneceAlUsuario(p, perfil, "propietarioId", "propietario")
                    )
                  : seccionActiva === "campanias"
                    ? (datos.campanias || []).filter((c) =>
                        perteneceAlUsuario(c, perfil, "dmId", "dm")
                      )
                    : datos[seccionActiva] || []
              }
              modoVista={
                seccionActiva === "personajes"
                  ? "fichas"
                  : seccionActiva === "mapas"
                    ? "mapas"
                    : seccionActiva === "npcs"
                      ? "npcs"
                      : seccionActiva === "objetos"
                        ? "cofre"
                        : seccionActiva === "efectosSonidos"
                          ? "efectos"
                          : "lista"
              }
              tipoModal={
                seccionActiva === "campanias"
                  ? "campania"
                  : seccionActiva === "mapas"
                    ? "mapa"
                    : seccionActiva === "npcs"
                      ? "npc"
                      : seccionActiva === "objetos"
                        ? "objeto"
                        : seccionActiva === "efectosSonidos"
                          ? "efectoSonido"
                          : "generico"
              }
              campanias={datos.campanias || []}
              npcsDisponibles={datos.npcs || []}
              onGuardar={(formulario, editandoId) =>
                guardarRegistro(seccionActiva, formulario, editandoId)
              }
              onEliminar={(id) => eliminarRegistro(seccionActiva, id)}
              onGestionarMesas={
                esDm && seccionActiva === "campanias"
                  ? (camp) => setCampaniaMesasAbierta(camp)
                  : undefined
              }
              onVerSolicitudes={
                esDm && seccionActiva === "campanias"
                  ? (camp) => setCampaniaSolicitudesAbierta(camp)
                  : undefined
              }
              onVolverLobby={() => seleccionarSeccion("lobby")}
            />
          )
        )}
          </div>
        )}
      </div>

      <button
        type="button"
        className={`pestana-menu-izquierdo ${menuAbierto ? "abierta" : ""}`}
        onClick={() => setMenuAbierto((abierto) => !abierto)}
        aria-label={menuAbierto ? "Ocultar menú lateral" : "Abrir menú lateral"}
      >
        {menuAbierto ? "<" : ">"}
      </button>

      <aside
        id="menu-lateral-izquierdo"
        className={`menu-lateral-izquierdo ${menuAbierto ? "abierto" : ""}`}
        aria-label="Menú de secciones de la aplicacion"
      >
        <div className="menu-lateral-cabecera">
          <div>
            <p className="sobretitulo">Navegacion</p>
            <h3>Sitios del gremio</h3>
          </div>
          <button
            type="button"
            className="boton-secundario"
            onClick={() => setMenuAbierto(false)}
          >
            Cerrar
          </button>
        </div>

        <ul className="menu-lateral-lista">
          <li>
            <button
              type="button"
              className={`menu-lateral-item ${seccionActiva === "lobby" ? "activo" : ""}`}
              onClick={() => seleccionarSeccion("lobby")}
            >
              <span>Tablón de campañas</span>
              <small>Pared</small>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`menu-lateral-item ${seccionActiva === "personajes" ? "activo" : ""}`}
              onClick={() => seleccionarSeccion("personajes")}
            >
              <span>Personajes</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`menu-lateral-item ${seccionActiva === "terminologia" ? "activo" : ""}`}
              onClick={() => seleccionarSeccion("terminologia")}
            >
              <span>Terminología</span>
              <small>Glosario</small>
            </button>
          </li>

          {esDm && (
            <li className="menu-grupo-dm">
              <button
                type="button"
                className={`menu-lateral-item ${
                  seccionesMesaCentral.includes(seccionActiva) ? "activo" : ""
                }`}
                onClick={() => seleccionarSeccion("campanias")}
              >
                <span>Creación de campañas</span>
                <small>Mesa central</small>
              </button>

              <ul className="menu-sublista">
                {subSeccionesCampania.map((sub) => (
                  <li key={sub.id}>
                    <button
                      type="button"
                      className={`menu-subitem ${seccionActiva === sub.id ? "activo" : ""}`}
                      onClick={() => seleccionarSeccion(sub.id)}
                    >
                      {sub.etiqueta}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          )}
        </ul>
      </aside>
      </>
      )}

      {/* Modal Mi Cuenta / Perfil de Usuario y Sincronizacion */}
      {modalMiCuenta && (
        <div className="modal-fondo">
          <article
            className="modal-npc-basico"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Mi cuenta y sincronización"
          >
            <header className="hoja-cabecera">
              <div>
                <p className="hoja-etiqueta">Perfil de usuario</p>
                <h3>{perfil.nombre_usuario}</h3>
                <p className="hoja-subtitulo">
                  {perfil.email || "Cuenta local"} · {esDm ? "DM / Jugador" : "Jugador"}
                </p>
              </div>
              <button
                type="button"
                className="boton-secundario"
                onClick={() => setModalMiCuenta(false)}
              >
                Cerrar
              </button>
            </header>

            <div className="npc-basico-detalles">
              <p>
                <strong>Estado de red:</strong>{" "}
                {enLinea ? "Conectado a internet (envio directo a MySQL)" : "Sin conexion (guardando en localStorage)"}
              </p>
              <p>
                <strong>Cambios pendientes por sincronizar:</strong> {colaPendiente.length}
              </p>
            </div>

            <footer className="hoja-pie">
              <button
                type="button"
                className="boton-dorado"
                disabled={!enLinea || colaPendiente.length === 0 || sincronizando}
                onClick={sincronizarPendientesConMysql}
              >
                {sincronizando
                  ? "Sincronizando..."
                  : `Sincronizar con MySQL (${colaPendiente.length})`}
              </button>
            </footer>
          </article>
        </div>
      )}

      {/* Menu contextual de navegacion general (fuera de ingame) */}
      {menuNavegacion && (
        <MenuContextual
          x={menuNavegacion.x}
          y={menuNavegacion.y}
          titulo="Navegacion del Gremio"
          ariaLabel="Menú contextual de navegacion"
          opciones={[
            {
              etiqueta: "Tablón de campañas",
              icono: "tablon",
              deshabilitado: seccionActiva === "lobby",
              onClick: () => {
                setMenuNavegacion(null);
                seleccionarSeccion("lobby");
              },
            },
            {
              etiqueta: "Personajes",
              icono: "basico",
              deshabilitado: seccionActiva === "personajes",
              onClick: () => {
                setMenuNavegacion(null);
                seleccionarSeccion("personajes");
              },
            },
            {
              etiqueta: "Terminologia",
              icono: "historia",
              deshabilitado: seccionActiva === "terminologia",
              onClick: () => {
                setMenuNavegacion(null);
                seleccionarSeccion("terminologia");
              },
            },
            ...(esDm
              ? [
                  { separador: true },
                  {
                    etiqueta: "Campanias",
                    icono: "tablon",
                    deshabilitado: seccionActiva === "campanias",
                    onClick: () => {
                      setMenuNavegacion(null);
                      seleccionarSeccion("campanias");
                    },
                  },
                  {
                    etiqueta: "Mapas",
                    icono: "mapa",
                    deshabilitado: seccionActiva === "mapas",
                    onClick: () => {
                      setMenuNavegacion(null);
                      seleccionarSeccion("mapas");
                    },
                  },
                  {
                    etiqueta: "NPCs",
                    icono: "batalla",
                    deshabilitado: seccionActiva === "npcs",
                    onClick: () => {
                      setMenuNavegacion(null);
                      seleccionarSeccion("npcs");
                    },
                  },
                  {
                    etiqueta: "Objetos",
                    icono: "objeto",
                    deshabilitado: seccionActiva === "objetos",
                    onClick: () => {
                      setMenuNavegacion(null);
                      seleccionarSeccion("objetos");
                    },
                  },
                  {
                    etiqueta: "Efectos y sonidos",
                    icono: "sonido",
                    deshabilitado: seccionActiva === "efectosSonidos",
                    onClick: () => {
                      setMenuNavegacion(null);
                      seleccionarSeccion("efectosSonidos");
                    },
                  },
                ]
              : []),
            { separador: true },
            {
              etiqueta: "Mi cuenta / Perfil",
              icono: "cuenta",
              deshabilitado: seccionActiva === "perfil",
              onClick: () => {
                setMenuNavegacion(null);
                seleccionarSeccion("perfil");
              },
            },
            {
              etiqueta: "Volver a la entrada",
              icono: "volver",
              onClick: () => {
                setMenuNavegacion(null);
                onVolverBienvenida();
              },
            },
            {
              etiqueta: "Cerrar sesión",
              icono: "salir",
              peligro: true,
              onClick: () => {
                setMenuNavegacion(null);
                onCerrarSesion();
              },
            },
          ]}
        />
      )}

      {/* Menu contextual de campania en el tablon principal */}
      {menuCampaniaTablon && (() => {
        const camp = menuCampaniaTablon.campania;
        const esPropietarioDm = esDm && perteneceAlUsuario(camp, perfil, "dmId", "dm");
        const estaInscrito = (camp.jugadoresInscritos || []).includes(perfil.nombre_usuario);
        const opciones = [];
        if (esPropietarioDm) {
          opciones.push({
            etiqueta: camp.estado === "INICIADA" ? "Entrar a sesión (DM)" : "Iniciar partida (DM)",
            icono: "jugar",
            onClick: () => {
              setMenuCampaniaTablon(null);
              iniciarPartidaCampania(camp);
            },
          });
          opciones.push({
            etiqueta: "Gestionar mesas",
            icono: "nuevo",
            onClick: () => {
              setMenuCampaniaTablon(null);
              setCampaniaMesasAbierta(camp);
            },
          });
          opciones.push({
            etiqueta: "Ver solicitudes",
            icono: "cuenta",
            onClick: () => {
              setMenuCampaniaTablon(null);
              setCampaniaSolicitudesAbierta(camp);
            },
          });
          opciones.push({
            etiqueta: "Administrar campañas",
            icono: "editar",
            onClick: () => {
              setMenuCampaniaTablon(null);
              seleccionarSeccion("campanias");
            },
          });
        } else if (estaInscrito) {
          const miSolicitud = (Array.isArray(camp.solicitudes) ? camp.solicitudes : []).find(
            (s) => String(s?.usuario || "").toLowerCase() === perfil.nombre_usuario.toLowerCase(),
          );
          opciones.push({
            etiqueta: camp.estado === "INICIADA" ? "Unirse a la sesión" : "Esperando al DM...",
            icono: "jugar",
            deshabilitado: camp.estado !== "INICIADA",
            onClick: () => {
              setMenuCampaniaTablon(null);
              setSesionActivaCampania(camp);
            },
          });
          if (!miSolicitud?.personaje && !campaniaTienePersonajesHistoria(camp)) {
            opciones.push({
              etiqueta: "Elegir personaje",
              icono: "editar",
              onClick: () => {
                setMenuCampaniaTablon(null);
                setModalPersonajeSolicitud({ campania: camp, modoEdicion: true });
              },
            });
          }
          opciones.push({
            etiqueta: "Abandonar campaña",
            icono: "eliminar",
            peligro: true,
            onClick: () => {
              setMenuCampaniaTablon(null);
              setModalAbandonar(camp);
              setRazonAbandono("");
            },
          });
        } else if (
          !(
            perteneceAlUsuario(camp, perfil, "dmId", "dm") ||
            (camp.dm &&
              perfil?.nombre_usuario &&
              String(camp.dm).toLowerCase() === String(perfil.nombre_usuario).toLowerCase())
          )
        ) {
          opciones.push({
            etiqueta: esDm ? "Solicitar entrar (como Jugador)" : "Solicitar entrar",
            icono: "nuevo",
            onClick: () => {
              setMenuCampaniaTablon(null);
              solicitarEntrarCampania(camp);
            },
          });
        }
        return (
          <MenuContextual
            x={menuCampaniaTablon.x}
            y={menuCampaniaTablon.y}
            titulo={camp.nombre}
            ariaLabel={`Acciones para ${camp.nombre}`}
            opciones={opciones}
          />
        );
      })()}

      {/* Modal de gestion de mesas de campania */}
      {campaniaMesasAbierta && (
        <ModalGestionMesas
          campania={
            (datos.campanias || []).find((c) => c.id === campaniaMesasAbierta.id) ||
            campaniaMesasAbierta
          }
          perfil={perfil}
          personajes={datos.personajes || []}
          onGuardarMesas={(mesasActualizadas) =>
            guardarMesasCampania(campaniaMesasAbierta.id, mesasActualizadas)
          }
          onEnviarNotificacion={enviarNotificacionUsuario}
          onCerrar={() => setCampaniaMesasAbierta(null)}
        />
      )}

      {/* Modal de solicitudes de campania (solo DM) */}
      {campaniaSolicitudesAbierta && esDm && (
        <ModalSolicitudesCampania
          campania={
            (datos.campanias || []).find((c) => c.id === campaniaSolicitudesAbierta.id) ||
            campaniaSolicitudesAbierta
          }
          personajes={datos.personajes || []}
          onActualizarSolicitudes={(solicitudesActualizadas, jugadoresInscritosActualizados) =>
            actualizarSolicitudesCampania(
              campaniaSolicitudesAbierta.id,
              solicitudesActualizadas,
              jugadoresInscritosActualizados,
            )
          }
          onCerrar={() => setCampaniaSolicitudesAbierta(null)}
        />
      )}

      {/* Modal transparente de seleccion de personaje para solicitud */}
      {modalPersonajeSolicitud && (
        <ModalElegirPersonajeSolicitud
          campania={modalPersonajeSolicitud.campania}
          personajesUsuario={(datos.personajes || []).filter(
            (p) =>
              (!p.propietarioId && !p.propietario) ||
              perteneceAlUsuario(p, perfil, "propietarioId", "propietario"),
          )}
          tienePersonajesHistoria={campaniaTienePersonajesHistoria(
            modalPersonajeSolicitud.campania,
          )}
          modoEdicion={modalPersonajeSolicitud.modoEdicion}
          onSeleccionarPersonaje={(pj) =>
            confirmarSolicitudConPersonaje(
              modalPersonajeSolicitud.campania,
              pj,
              modalPersonajeSolicitud.modoEdicion,
            )
          }
          onEnviarSinPersonaje={() =>
            confirmarSolicitudConPersonaje(
              modalPersonajeSolicitud.campania,
              null,
              modalPersonajeSolicitud.modoEdicion,
            )
          }
          onCerrar={() => setModalPersonajeSolicitud(null)}
        />
      )}

      {/* Modal para elegir mesa al iniciar partida */}
      {modalElegirMesaIniciar && (
        <div
          className="modal-fondo"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalElegirMesaIniciar(null);
          }}
        >
          <div className="modal-tarjeta modal-elegir-mesa" role="dialog" aria-modal="true">
            <header className="modal-gestion-mesas-cabecera">
              <div>
                <h3>Elegir mesa para iniciar</h3>
                <small>{modalElegirMesaIniciar.nombre}</small>
              </div>
              <button
                type="button"
                className="boton-cerrar-modal"
                onClick={() => setModalElegirMesaIniciar(null)}
                aria-label="Cerrar"
              >
                ×
              </button>
            </header>
            <div className="gestion-solicitudes-cuerpo">
              <ul className="gestion-solicitudes-lista">
                {(modalElegirMesaIniciar.mesas || []).map((mesa) => (
                  <li
                    key={mesa.identificador || mesa.id}
                    className="gestion-solicitud-item"
                  >
                    <div className="gestion-solicitud-info">
                      <strong>Mesa #{mesa.numero_mesa ?? mesa.numeroMesa}</strong>
                      <small>
                        Sesión #{mesa.sesionActual} ·{" "}
                        {(mesa.listaJugadores || mesa.jugadores || []).length} jugador(es)
                      </small>
                    </div>
                    <button
                      type="button"
                      className="boton-primario"
                      onClick={() => confirmarIniciarMesa(modalElegirMesaIniciar, mesa)}
                    >
                      Iniciar esta mesa
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmacion y razones de abandono */}
      {modalAbandonar && (
        <div className="modal-fondo">
          <form
            className="modal-npc-basico"
            onClick={(e) => e.stopPropagation()}
            onSubmit={confirmarAbandono}
          >
            <h3>Abandonar &quot;{modalAbandonar.nombre}&quot;</h3>
            <p className="hoja-subtitulo">
              Confirma si deseas abandonar esta campania y escribe tus razones para el DM.
            </p>
            <textarea
              rows={3}
              placeholder="Razones de abandono..."
              value={razonAbandono}
              onChange={(e) => setRazonAbandono(e.target.value)}
              required
            />
            <div className="hoja-pie">
              <button
                type="button"
                className="boton-secundario"
                onClick={() => setModalAbandonar(null)}
              >
                Cancelar
              </button>
              <button type="submit" className="boton-peligro">
                Confirmar abandono
              </button>
            </div>
          </form>
        </div>
      )}
      {modalElegirMesaIniciar && (
        <div
          className="modal-fondo"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalElegirMesaIniciar(null);
          }}
        >
          <div className="modal-tarjeta modal-elegir-mesa" role="dialog" aria-modal="true">
            <header className="modal-gestion-mesas-cabecera">
              <div>
                <h3>Elegir mesa para iniciar</h3>
                <small>{modalElegirMesaIniciar.nombre}</small>
              </div>
              <button
                type="button"
                className="boton-cerrar-modal"
                onClick={() => setModalElegirMesaIniciar(null)}
                aria-label="Cerrar"
              >
                ×
              </button>
            </header>
            <div className="gestion-solicitudes-cuerpo">
              <ul className="gestion-solicitudes-lista">
                {(modalElegirMesaIniciar.mesas || []).map((mesa) => (
                  <li key={mesa.id} className="gestion-solicitud-item">
                    <div className="gestion-solicitud-info">
                      <strong>Mesa #{mesa.numeroMesa}</strong>
                      <small>
                        Estatus: {mesa.estatus} · Sesión #{mesa.sesionActual} ·{" "}
                        {(mesa.jugadores || []).length} jugador(es)
                      </small>
                    </div>
                    <button
                      type="button"
                      className="boton-primario"
                      onClick={() => confirmarIniciarMesa(modalElegirMesaIniciar, mesa)}
                    >
                      Iniciar esta mesa
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
