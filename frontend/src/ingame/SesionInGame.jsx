import { useEffect, useRef, useState } from "react";
import HojaPersonajeDnd5e from "../lobby/HojaPersonajeDnd5e";
import ModalCrearMapa from "../lobby/ModalCrearMapa";
import ImagenProyecto, { guardarImagenProyecto, useSrcImagenProyecto } from "../componentes/ImagenProyecto";
import VentanaFlotanteMovible from "./VentanaFlotanteMovible";
import JuegoDados from "./JuegoDados";
import { EFECTOS_VOZ_DM, useSesionTiempoReal } from "./useSesionTiempoReal";
import "./ingame.scss";

const ETAPAS = ["Prologo", "Narrador", "Mundo/Combate", "Epilogo"];

const EFECTOS_PROLOGO = ["Ninguno", "Destello suave", "Neblina", "Lluvia", "Pulso calido"];
const SONIDOS_PROLOGO = ["Silencio", "Viento en cripta", "Lluvia", "Taberna", "Tambores de guerra"];
const ANIMACIONES_TELON = [
  { id: "telon_clasico", etiqueta: "Telon clasico (cortinas)" },
  { id: "desvanecer", etiqueta: "Desvanecer a negro" },
  { id: "cierre_libro", etiqueta: "Cierre de libro" },
];

function extraerIdYoutube(url = "") {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

function construirEmbedYoutube(id, bucle = true, muteado = false) {
  const params = new URLSearchParams({
    autoplay: "1",
    controls: "0",
    rel: "0",
    modestbranding: "1",
    enablejsapi: "1",
    mute: muteado ? "1" : "0",
  });
  if (bucle) {
    params.set("loop", "1");
    params.set("playlist", id);
  }
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

function enviarComandoYoutube(iframeRef, func, args = []) {
  const win = iframeRef.current?.contentWindow;
  if (!win) return;
  win.postMessage(JSON.stringify({ event: "command", func, args }), "*");
}

export default function SesionInGame({
  campania,
  perfil,
  mapas = [],
  npcs = [],
  personajes = [],
  onCrearMapa,
  onCerrarSesionCampania,
  onSalirSesion,
}) {
  // Un DM tambien es jugador: solo controla como DM sus propias campanas
  const esDm =
    perfil.rol === "director_juego" &&
    String(campania.dm || "").trim().toLowerCase() ===
      String(perfil.nombre_usuario || "").trim().toLowerCase();
  const numeroSesionActual = Number(campania.sesion) || 1;
  const claveHistorial = `guild_historial_campania_${campania.id}`;
  const [indiceEtapa, setIndiceEtapa] = useState(0);
  const etapaActual = ETAPAS[indiceEtapa];

  // --- PROLOGO: Diapositivas, efectos y sonido ---
  const [diapositivas, setDiapositivas] = useState([]);
  const [diapositivaActivaId, setDiapositivaActivaId] = useState(null);
  const [nuevaDiapoTitulo, setNuevaDiapoTitulo] = useState("");
  const [nuevaDiapoUrl, setNuevaDiapoUrl] = useState("");
  const [nuevaDiapoTipo, setNuevaDiapoTipo] = useState("imagen");
  const [efectoPrologo, setEfectoPrologo] = useState("Ninguno");
  const [sonidoPrologo, setSonidoPrologo] = useState("Silencio");

  // --- NARRADOR: Novela visual ---
  const [npcsEnEscenaIds, setNpcsEnEscenaIds] = useState([]);
  const [npcHablanteId, setNpcHablanteId] = useState("");
  const [emocionesNpc, setEmocionesNpc] = useState({});
  const [escenografiaUrl, setEscenografiaUrl] = useState(mapas[0]?.imagenUrl || "");
  const [escenografiaTipo, setEscenografiaTipo] = useState("imagen");
  const [urlYoutubeInput, setUrlYoutubeInput] = useState("");
  const [bucleVideo, setBucleVideo] = useState(true);
  const [volumenVideo, setVolumenVideo] = useState(0.7);
  const [muteadoVideo, setMuteadoVideo] = useState(false);
  const escenografiaImagenSrc = useSrcImagenProyecto(
    escenografiaTipo === "imagen" ? escenografiaUrl : ""
  );
  const videoEscenaRef = useRef(null);
  const iframeYoutubeRef = useRef(null);
  const inputDialogoRef = useRef(null);
  const textareaNarracionRef = useRef(null);
  const [textoDialogo, setTextoDialogo] = useState("");
  const [dialogoPublicado, setDialogoPublicado] = useState(null);
  const [textoNarracion, setTextoNarracion] = useState("");
  const [narracionPublicada, setNarracionPublicada] = useState(
    campania.descripcion || "La sesion ha comenzado..."
  );

  // --- MUNDO / COMBATE: Mapa, zoom, pan, rotacion y fichas ---
  const [mapasSesion, setMapasSesion] = useState(mapas);
  const [modalCrearMapaAbierto, setModalCrearMapaAbierto] = useState(false);
  const [mapaRemotoSync, setMapaRemotoSync] = useState(null);
  const [mapaSeleccionadoId, setMapaSeleccionadoId] = useState(mapas[0]?.id || "");
  useEffect(() => {
    setMapasSesion(mapas);
  }, [mapas]);
  const mapaActual =
    mapasSesion.find((m) => m.id === mapaSeleccionadoId) ||
    (mapaRemotoSync && mapaRemotoSync.id === mapaSeleccionadoId ? mapaRemotoSync : null) ||
    mapaRemotoSync ||
    mapasSesion[0] ||
    null;
  const [zoom, setZoom] = useState(1.0);
  const [rotacion, setRotacion] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [arrastrandoMapa, setArrastrandoMapa] = useState(false);
  const [fichaArrastrada, setFichaArrastrada] = useState(null);

  const [fichasEscena, setFichasEscena] = useState(() => {
    const inicialesPj = (personajes.length > 0
      ? personajes
      : [{ id: "pj-local", nombre: perfil.nombre_usuario, imagenUrl: "" }]
    ).map((pj, idx) => ({
      id: `pj-${pj.id}`,
      tipo: "jugador",
      propietario: perfil.nombre_usuario,
      nombre: pj.nombre,
      imagenUrl: pj.imagenUrl || "",
      x: 25 + idx * 10,
      y: 65,
      enEscena: true,
    }));

    const inicialesNpc = (mapaActual?.npcsEnMapa || npcs.slice(0, 3)).map((n, idx) => ({
      id: `npc-${n.npcId || n.id}`,
      tipo: "npc",
      nombre: n.nombre,
      imagenUrl: n.imagenUrl || "",
      x: n.x ?? 55 + idx * 10,
      y: n.y ?? 35,
      oculto: Boolean(n.oculto),
      enEscena: true,
    }));

    return [...inicialesPj, ...inicialesNpc];
  });

  // --- EPILOGO: Telon ---
  const [tipoTelon, setTipoTelon] = useState("telon_clasico");
  const [telonCerrado, setTelonCerrado] = useState(false);

  // --- BARRA INFERIOR INGAME: Habla del jugador, ventanas movibles y hoja con aprobacion DM ---
  const [textoHablaJugador, setTextoHablaJugador] = useState("");
  const [ultimoMensajeJugador, setUltimoMensajeJugador] = useState(null);
  const [ventanaMonedasAbierta, setVentanaMonedasAbierta] = useState(false);
  const [ventanaInventarioAbierta, setVentanaInventarioAbierta] = useState(false);
  const [hojaAbierta, setHojaAbierta] = useState(false);
  const [personajeActivo, setPersonajeActivo] = useState(
    () =>
      personajes[0] || {
        id: "pj-local",
        nombre: perfil.nombre_usuario,
        raza: "Humano",
        clase: "Guerrero",
        nivel: "1",
        fuerza: 14,
        destreza: 12,
        constitucion: 13,
        inteligencia: 10,
        sabiduria: 11,
        carisma: 10,
        monedas: { pc: 0, pp: 10, pe: 0, po: 15, ppt: 0 },
        inventario: [
          { id: "inv-1", nombre: "Pocion de Curacion", cantidad: 2, peso: 0.5, equipado: false },
          { id: "inv-2", nombre: "Espada Larga", cantidad: 1, peso: 3, equipado: true },
        ],
      }
  );
  const [solicitudesHoja, setSolicitudesHoja] = useState([]);
  const [revisandoSolicitud, setRevisandoSolicitud] = useState(null);
  const [avisoHoja, setAvisoHoja] = useState("");
  const [panelLogsAbierto, setPanelLogsAbierto] = useState(false);
  const [notificacionLoggeo, setNotificacionLoggeo] = useState(() =>
    !esDm ? `Jugador ${perfil.nombre_usuario} se ha unido` : ""
  );
  const [logsInteraccion, setLogsInteraccion] = useState(() => {
    let previo = [];
    try {
      const raw = window.localStorage.getItem(claveHistorial);
      if (raw) previo = JSON.parse(raw);
    } catch {
      previo = [];
    }
    const entradaInicio = {
      id: `log-init-${Date.now()}`,
      sesion: numeroSesionActual,
      hora: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      autor: esDm ? `DM (${perfil.nombre_usuario})` : perfil.nombre_usuario,
      tipo: "sistema",
      mensaje: esDm
        ? `El DM ${perfil.nombre_usuario} comenzo la sesion #${numeroSesionActual} de "${campania.nombre}".`
        : `Jugador ${perfil.nombre_usuario} se ha unido a la sesion #${numeroSesionActual}.`,
    };
    return [entradaInicio, ...previo];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(claveHistorial, JSON.stringify(logsInteraccion));
    } catch {
      // Ignorar errores de cuota
    }
  }, [claveHistorial, logsInteraccion]);

  useEffect(() => {
    if (!notificacionLoggeo) return undefined;
    const temporizador = window.setTimeout(() => {
      setNotificacionLoggeo("");
    }, 4200);
    return () => window.clearTimeout(temporizador);
  }, [notificacionLoggeo]);

  const mesaActiva =
    campania?.mesaActiva ||
    (Array.isArray(campania?.mesas) && campania.mesas.length > 0 ? campania.mesas[0] : null);
  const mesaActivaId =
    campania?.mesaActivaId || mesaActiva?.identificador || mesaActiva?.id || "general";
  const numeroMesaActiva = mesaActiva?.numero_mesa ?? mesaActiva?.numeroMesa ?? null;
  const tituloMesaJuego = numeroMesaActiva ? `Mesa de juego #${numeroMesaActiva}` : "Mesa de juego";
  const salaIdMesa = `mesa-${String(campania?.id || campania?.nombre || "guild").replace(/[^a-zA-Z0-9_-]/g, "")}-${String(mesaActivaId).replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const [panelVozAbierto, setPanelVozAbierto] = useState(false);
  const [menuFichaMapa, setMenuFichaMapa] = useState(null);
  const [efectosMapaActivos, setEfectosMapaActivos] = useState([]);
  const [sonidosMapaActivos, setSonidosMapaActivos] = useState([]);

  function seleccionarYCargarMapa(idMapa) {
    setMapaSeleccionadoId(idMapa);
    setZoom(1.0);
    setRotacion(0);
    setPan({ x: 0, y: 0 });
    const mapa = mapasSesion.find((m) => m.id === idMapa);
    if (!mapa) return;

    // Cargar NPCs configurados en el mapa (conservando fichas de jugadores)
    const npcsDelMapa = Array.isArray(mapa.npcsEnMapa)
      ? mapa.npcsEnMapa
      : Array.isArray(mapa.npcs)
        ? mapa.npcs
        : [];
    if (npcsDelMapa.length > 0) {
      setFichasEscena((prev) => {
        const soloJugadores = prev.filter((f) => f.tipo === "jugador");
        const fichasNpcsMapa = npcsDelMapa.map((n, idx) => {
          const refNpc = npcs.find((item) => item.id === n.npcId || item.id === n.id);
          return {
            id: n.id || `npc-mapa-${mapa.id}-${idx}`,
            tipo: "npc",
            nombre: n.nombre || refNpc?.nombre || `NPC ${idx + 1}`,
            imagenUrl: n.imagenUrl || refNpc?.imagenUrl || "",
            x: typeof n.x === "number" ? n.x : 35 + ((idx * 12) % 40),
            y: typeof n.y === "number" ? n.y : 35 + Math.floor(idx / 4) * 14,
            enEscena: true,
            oculto: Boolean(n.oculto),
            esTarget: false,
            muerto: false,
          };
        });
        return [...soloJugadores, ...fichasNpcsMapa];
      });
    }

    // Cargar efectos ambientales y sonidos por defecto del mapa
    setEfectosMapaActivos(Array.isArray(mapa.efectosAmbientales) ? mapa.efectosAmbientales : []);
    setSonidosMapaActivos(
      Array.isArray(mapa.sonidosAmbiente)
        ? mapa.sonidosAmbiente
        : Array.isArray(mapa.sonidos)
          ? mapa.sonidos
          : [],
    );
  }

  function alternarEfectoMapa(efecto) {
    setEfectosMapaActivos((prev) =>
      prev.includes(efecto) ? prev.filter((e) => e !== efecto) : [...prev, efecto],
    );
  }

  function alternarSonidoMapa(sonido) {
    setSonidosMapaActivos((prev) =>
      prev.includes(sonido) ? prev.filter((s) => s !== sonido) : [...prev, sonido],
    );
  }

  function obtenerOpcionesRadialesFicha(ficha) {
    if (!ficha) return [];
    if (esDm && ficha.tipo === "npc") {
      return [
        {
          id: "duplicar",
          etiqueta: "Duplicar",
          icono: "⧉",
          onClick: () => {
            const copia = {
              ...ficha,
              id: `npc-copia-${Date.now()}`,
              x: Math.min(95, (ficha.x || 50) + 5),
              y: Math.min(95, (ficha.y || 50) + 5),
            };
            setFichasEscena((prev) => [...prev, copia]);
            registrarLog(perfil.nombre_usuario, `Duplico la ficha de ${ficha.nombre}.`, "accion");
          },
        },
        {
          id: "ocultar",
          etiqueta: ficha.oculto ? "Mostrar" : "Ocultar",
          icono: "👁",
          onClick: () => {
            setFichasEscena((prev) =>
              prev.map((f) => (f.id === ficha.id ? { ...f, oculto: !f.oculto } : f)),
            );
          },
        },
        {
          id: "centrar",
          etiqueta: "Centrar",
          icono: "◎",
          onClick: () => {
            setPan({ x: 0, y: 0 });
            setZoom(1.25);
          },
        },
        {
          id: "agregar_objeto",
          etiqueta: "Agregar objeto",
          icono: "+",
          onClick: () => {
            registrarLog(perfil.nombre_usuario, `Agrego un objeto a ${ficha.nombre}.`, "accion");
          },
        },
        {
          id: "target",
          etiqueta: ficha.esTarget ? "Quitar Target" : "Asignar Target",
          icono: "⌖",
          peligro: ficha.esTarget,
          onClick: () => {
            setFichasEscena((prev) =>
              prev.map((f) => (f.id === ficha.id ? { ...f, esTarget: !f.esTarget } : f)),
            );
            registrarLog(
              perfil.nombre_usuario,
              `${ficha.esTarget ? "Quito objetivo de" : "Asigno como objetivo a"} ${ficha.nombre}.`,
              "accion",
            );
          },
        },
        {
          id: "muerte",
          etiqueta: ficha.muerto ? "Revivir" : "Muerte",
          icono: "☠",
          peligro: true,
          onClick: () => {
            setFichasEscena((prev) =>
              prev.map((f) => (f.id === ficha.id ? { ...f, muerto: !f.muerto } : f)),
            );
            registrarLog(
              perfil.nombre_usuario,
              `${ficha.nombre} ${ficha.muerto ? "vuelve al combate" : "ha caido (Muerte)"}.`,
              "accion",
            );
          },
        },
      ];
    }

    if (esDm && ficha.tipo === "jugador") {
      return [
        {
          id: "ver_hoja",
          etiqueta: "Ver hoja",
          icono: "👁",
          onClick: () => setHojaAbierta(true),
        },
        {
          id: "dar_objeto",
          etiqueta: "Dar objeto/oro",
          icono: "✋",
          onClick: () => {
            registrarLog(
              perfil.nombre_usuario,
              `Entrego objeto/oro a ${ficha.nombre}.`,
              "accion",
            );
          },
        },
        {
          id: "efecto",
          etiqueta: "Generar efecto",
          icono: "⚡",
          onClick: () => {
            registrarLog(
              perfil.nombre_usuario,
              `Aplico un efecto sobre ${ficha.nombre}.`,
              "accion",
            );
          },
        },
        {
          id: "atacar",
          etiqueta: "Atacar",
          icono: "⚔",
          peligro: true,
          onClick: () => {
            registrarLog(
              perfil.nombre_usuario,
              `Lanza un ataque contra ${ficha.nombre}.`,
              "accion",
            );
          },
        },
      ];
    }

    if (!esDm && ficha.tipo === "npc") {
      return [
        {
          id: "atacar",
          etiqueta: "Atacar",
          icono: "⚔",
          peligro: true,
          onClick: () => {
            registrarLog(
              personajeActivo?.nombre || perfil.nombre_usuario,
              `Ataca a ${ficha.nombre}.`,
              "accion",
            );
          },
        },
        {
          id: "dialogar",
          etiqueta: "Dialogar",
          icono: "💬",
          onClick: () => setTextoHablaJugador(`@${ficha.nombre} `),
        },
        {
          id: "tirada",
          etiqueta: "Tirada de accion",
          icono: "🎲",
          onClick: () => {
            const resultado = Math.floor(Math.random() * 20) + 1;
            registrarLog(
              personajeActivo?.nombre || perfil.nombre_usuario,
              `Realiza tirada de accion sobre ${ficha.nombre}: 1d20 = ${resultado}.`,
              "accion",
            );
          },
        },
      ];
    }

    // Jugador -> otro jugador
    return [
      {
        id: "atacar",
        etiqueta: "Atacar",
        icono: "⚔",
        peligro: true,
        onClick: () => {
          registrarLog(
            personajeActivo?.nombre || perfil.nombre_usuario,
            `Ataca a ${ficha.nombre}.`,
            "accion",
          );
        },
      },
      {
        id: "dar",
        etiqueta: "Dar",
        icono: "✋",
        onClick: () => {
          registrarLog(
            personajeActivo?.nombre || perfil.nombre_usuario,
            `Entrega un objeto o recurso a ${ficha.nombre}.`,
            "accion",
          );
        },
      },
      {
        id: "habilidad",
        etiqueta: "Usar habilidad",
        icono: "⚡",
        onClick: () => {
          registrarLog(
            personajeActivo?.nombre || perfil.nombre_usuario,
            `Usa una habilidad sobre ${ficha.nombre}.`,
            "accion",
          );
        },
      },
    ];
  }

  const construirSnapshotMesa = () => ({
    indiceEtapa,
    diapositivas,
    diapositivaActivaId,
    efectoPrologo,
    sonidoPrologo,
    npcsEnEscenaIds,
    npcHablanteId,
    emocionesNpc,
    escenografiaUrl,
    escenografiaTipo,
    dialogoPublicado,
    narracionPublicada,
    mapaSeleccionadoId,
    mapaActivo: mapaActual
      ? { id: mapaActual.id, nombre: mapaActual.nombre, imagenUrl: mapaActual.imagenUrl || "" }
      : null,
    fichasEscena,
  });

  const aplicarSnapshotMesa = (estado) => {
    if (!estado || typeof estado !== "object") return;
    if (typeof estado.indiceEtapa === "number") setIndiceEtapa(estado.indiceEtapa);
    if (Array.isArray(estado.diapositivas)) setDiapositivas(estado.diapositivas);
    if ("diapositivaActivaId" in estado) setDiapositivaActivaId(estado.diapositivaActivaId);
    if (typeof estado.efectoPrologo === "string") setEfectoPrologo(estado.efectoPrologo);
    if (typeof estado.sonidoPrologo === "string") setSonidoPrologo(estado.sonidoPrologo);
    if (Array.isArray(estado.npcsEnEscenaIds)) setNpcsEnEscenaIds(estado.npcsEnEscenaIds);
    if (typeof estado.npcHablanteId === "string") setNpcHablanteId(estado.npcHablanteId);
    if (estado.emocionesNpc && typeof estado.emocionesNpc === "object") {
      setEmocionesNpc(estado.emocionesNpc);
    }
    if (typeof estado.escenografiaUrl === "string") setEscenografiaUrl(estado.escenografiaUrl);
    if (typeof estado.escenografiaTipo === "string") setEscenografiaTipo(estado.escenografiaTipo);
    if ("dialogoPublicado" in estado) setDialogoPublicado(estado.dialogoPublicado);
    if (typeof estado.narracionPublicada === "string") {
      setNarracionPublicada(estado.narracionPublicada);
    }
    if (typeof estado.mapaSeleccionadoId === "string") {
      setMapaSeleccionadoId(estado.mapaSeleccionadoId);
    }
    if (estado.mapaActivo && typeof estado.mapaActivo === "object") {
      setMapaRemotoSync(estado.mapaActivo);
    }
    if (Array.isArray(estado.fichasEscena)) setFichasEscena(estado.fichasEscena);
  };

  const {
    conectadoWs,
    participantes,
    enVoz,
    silenciado,
    efectoVoz,
    setEfectoVoz,
    errorVoz,
    unirseAVoz,
    salirDeVoz,
    alternarSilencio,
    enviarEvento,
  } = useSesionTiempoReal({
    salaId: salaIdMesa,
    usuario: perfil?.nombre_usuario || "Aventurero",
    esDm,
    onEventoRemoto: (msg) => {
      if (msg.tipo === "log_sesion" && msg.payload) {
        registrarLog(
          msg.payload.autor || msg.usuario || "Jugador",
          msg.payload.mensaje || "",
          msg.payload.tipo || "accion",
          false,
        );
      } else if (msg.tipo === "solicitar_estado_mesa" && esDm) {
        enviarEvento("estado_mesa_sync", construirSnapshotMesa(), msg.remitente);
      } else if (msg.tipo === "estado_mesa_sync" && !esDm && msg.payload) {
        aplicarSnapshotMesa(msg.payload);
      } else if (msg.tipo === "ficha_jugador_unirse" && msg.payload?.id) {
        setFichasEscena((prev) => {
          const existe = prev.some((f) => f.id === msg.payload.id);
          if (existe) {
            return prev.map((f) =>
              f.id === msg.payload.id
                ? {
                    ...f,
                    nombre: msg.payload.nombre || f.nombre,
                    imagenUrl: msg.payload.imagenUrl ?? f.imagenUrl,
                    enEscena: true,
                  }
                : f,
            );
          }
          const offset = (prev.length % 6) * 8;
          return [
            ...prev,
            {
              ...msg.payload,
              x: msg.payload.x ?? 30 + offset,
              y: msg.payload.y ?? 55,
              enEscena: true,
              oculto: false,
            },
          ];
        });
      } else if (msg.tipo === "ficha_mover" && msg.payload?.id) {
        setFichasEscena((prev) =>
          prev.map((f) =>
            f.id === msg.payload.id ? { ...f, x: msg.payload.x, y: msg.payload.y } : f,
          ),
        );
      }
    },
  });

  // Al conectarse un jugador, solicita al DM el estado actual y anuncia su ficha de personaje en el mapa
  useEffect(() => {
    if (!esDm && conectadoWs) {
      enviarEvento("solicitar_estado_mesa", {});
      enviarEvento("ficha_jugador_unirse", {
        id: `pj-usuario-${String(perfil?.nombre_usuario || "jugador").toLowerCase()}`,
        tipo: "jugador",
        propietario: perfil?.nombre_usuario || "Jugador",
        nombre: personajeActivo?.nombre || perfil?.nombre_usuario || "Jugador",
        imagenUrl: personajeActivo?.imagenUrl || "",
        enEscena: true,
        oculto: false,
      });
    }
  }, [esDm, conectadoWs, enviarEvento, perfil?.nombre_usuario, personajeActivo?.nombre, personajeActivo?.imagenUrl]);

  // Cuando el DM modifica cualquier elemento de la mesa, lo sincroniza en tiempo real
  useEffect(() => {
    if (!esDm || !conectadoWs) return;
    enviarEvento("estado_mesa_sync", construirSnapshotMesa());
  }, [
    esDm,
    conectadoWs,
    indiceEtapa,
    diapositivas,
    diapositivaActivaId,
    efectoPrologo,
    sonidoPrologo,
    npcsEnEscenaIds,
    npcHablanteId,
    emocionesNpc,
    escenografiaUrl,
    escenografiaTipo,
    dialogoPublicado,
    narracionPublicada,
    mapaSeleccionadoId,
    mapaActual,
    fichasEscena,
    enviarEvento,
  ]);

  function registrarLog(autor, mensaje, tipo = "accion", difundir = true) {
    const hora = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setLogsInteraccion((prev) => [
      {
        id: `log-${Date.now()}-${Math.random()}`,
        sesion: numeroSesionActual,
        hora,
        autor,
        tipo,
        mensaje,
      },
      ...prev,
    ]);
    if (difundir) {
      enviarEvento("log_sesion", { autor, mensaje, tipo });
    }
  }

  const lienzoRef = useRef(null);
  const inicioPanRef = useRef(null);

  const diapositivaActiva = diapositivas.find((d) => d.id === diapositivaActivaId) || null;

  function agregarDiapositiva(evento) {
    evento.preventDefault();
    if (!nuevaDiapoUrl.trim()) return;
    const ytId = extraerIdYoutube(nuevaDiapoUrl.trim());
    const nueva = {
      id: `diapo-${Date.now()}`,
      titulo: nuevaDiapoTitulo.trim() || (ytId ? "Video de YouTube" : "Diapositiva"),
      url: nuevaDiapoUrl.trim(),
      tipo: ytId ? "youtube" : nuevaDiapoTipo,
      youtubeId: ytId,
    };
    setDiapositivas((prev) => [...prev, nueva]);
    setDiapositivaActivaId(nueva.id);
    setNuevaDiapoTitulo("");
    setNuevaDiapoUrl("");
  }

  function subirArchivoDiapositiva(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const esVideo = archivo.type.startsWith("video/");
    const lector = new FileReader();
    lector.onload = async () => {
      if (typeof lector.result === "string") {
        try {
          const nueva = {
            id: `diapo-${Date.now()}`,
            titulo: archivo.name,
            url: esVideo ? lector.result : await guardarImagenProyecto(lector.result),
            tipo: esVideo ? "video" : "imagen",
          };
          setDiapositivas((prev) => [...prev, nueva]);
          setDiapositivaActivaId(nueva.id);
        } catch (error) {
          window.alert(`No se pudo guardar la imagen: ${error.message}`);
        }
      }
    };
    lector.readAsDataURL(archivo);
  }

  function alternarNpcEscenaNarrador(id) {
    setNpcsEnEscenaIds((prev) => {
      if (prev.includes(id)) {
        if (npcHablanteId === id) setNpcHablanteId("");
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 5) return prev;
      setNpcHablanteId(id);
      return [...prev, id];
    });
  }

  function subirEscenografiaLocal(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    const esVideo = archivo.type.startsWith("video/");
    const lector = new FileReader();
    lector.onload = async () => {
      if (typeof lector.result === "string") {
        try {
          setEscenografiaUrl(esVideo ? lector.result : await guardarImagenProyecto(lector.result));
        } catch (error) {
          window.alert(`No se pudo guardar la imagen: ${error.message}`);
          return;
        }
        setEscenografiaTipo(esVideo ? "video" : "imagen");
      }
    };
    lector.readAsDataURL(archivo);
  }

  function asignarEmocionNpc(idNpc, emocion) {
    if (!idNpc) return;
    setEmocionesNpc((prev) => ({ ...prev, [idNpc]: emocion }));
  }

  function publicarDialogo(evento) {
    evento.preventDefault();
    if (!textoDialogo.trim()) return;
    const npc = npcs.find((n) => n.id === npcHablanteId);
    const nombreHablante = npc?.nombre || "Voz misteriosa";
    setDialogoPublicado({
      npcId: npcHablanteId,
      nombre: nombreHablante,
      texto: textoDialogo.trim(),
    });
    registrarLog(`DM (${nombreHablante})`, `"${textoDialogo.trim()}"`, "dialogo");
    setTextoDialogo("");
    inputDialogoRef.current?.focus();
  }

  function manejarWheelMapa(evento) {
    evento.preventDefault();
    const delta = evento.deltaY < 0 ? 0.5 : -0.5;
    setZoom((z) => Math.max(0.5, Math.min(8.0, Number((z + delta).toFixed(1)))));
  }

  function iniciarPan(evento) {
    if (evento.button !== 0 || fichaArrastrada) return;
    setArrastrandoMapa(true);
    inicioPanRef.current = {
      mouseX: evento.clientX,
      mouseY: evento.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }

  function moverEnMapa(evento) {
    if (fichaArrastrada && lienzoRef.current) {
      const rect = lienzoRef.current.getBoundingClientRect();
      const x = Number(Math.max(2, Math.min(98, ((evento.clientX - rect.left) / rect.width) * 100)).toFixed(1));
      const y = Number(Math.max(4, Math.min(96, ((evento.clientY - rect.top) / rect.height) * 100)).toFixed(1));
      setFichasEscena((prev) =>
        prev.map((f) => (f.id === fichaArrastrada ? { ...f, x, y } : f))
      );
      if (!esDm) {
        enviarEvento("ficha_mover", { id: fichaArrastrada, x, y });
      }
      return;
    }
    if (!arrastrandoMapa || !inicioPanRef.current) return;
    const dx = evento.clientX - inicioPanRef.current.mouseX;
    const dy = evento.clientY - inicioPanRef.current.mouseY;
    setPan({ x: inicioPanRef.current.panX + dx, y: inicioPanRef.current.panY + dy });
  }

  function terminarInteraccionMapa() {
    setFichaArrastrada(null);
    setArrastrandoMapa(false);
    inicioPanRef.current = null;
  }

  function alternarFichaEnEscena(idFicha) {
    if (!esDm) return;
    setFichasEscena((prev) =>
      prev.map((f) => (f.id === idFicha ? { ...f, enEscena: !f.enEscena } : f))
    );
  }

  function enviarHablaJugador(evento) {
    evento.preventDefault();
    if (!textoHablaJugador.trim()) return;
    const autor = personajeActivo.nombre || perfil.nombre_usuario;
    setUltimoMensajeJugador({
      autor,
      texto: textoHablaJugador.trim(),
    });
    registrarLog(autor, `"${textoHablaJugador.trim()}"`, "dialogo");
    setTextoHablaJugador("");
  }

  function manejarGuardarHojaInGame(propuesto) {
    if (esDm) {
      setPersonajeActivo(propuesto);
      setAvisoHoja("Cambios aplicados directamente (DM).");
      return;
    }

    // Calcular diferencias entre hoja actual y propuesta para revision del DM (verde/rojo)
    const camposRevisables = [
      ["nivel", "Nivel"],
      ["alineamiento", "Alineamiento"],
      ["trasfondoTipo", "Trasfondo"],
      ["ca", "CA"],
      ["pgMax", "PG Maximos"],
      ["pgActual", "PG Actuales"],
      ["pgTemp", "PG Temporales"],
      ["armaduraTexto", "Armadura y escudo"],
      ["armasTexto", "Armas y ataques"],
      ["conjurosTexto", "Conjuros y rasgos"],
    ];

    const cambios = [];
    for (const [clave, etiqueta] of camposRevisables) {
      const antes = String(personajeActivo[clave] ?? "");
      const despues = String(propuesto[clave] ?? "");
      if (antes !== despues) {
        cambios.push({ clave, etiqueta, antes: antes || "(vacio)", despues: despues || "(vacio)" });
      }
    }

    if (cambios.length === 0) {
      setAvisoHoja("No se detectaron cambios nuevos para enviar al DM.");
      return;
    }

    setSolicitudesHoja((prev) => [
      {
        id: `sol-${Date.now()}`,
        jugador: perfil.nombre_usuario,
        personajeNombre: personajeActivo.nombre,
        cambios,
        propuesto,
      },
      ...prev,
    ]);
    setAvisoHoja("Solicitud de cambios enviada al DM para aprobacion.");
    setHojaAbierta(false);
  }

  function aprobarSolicitudHoja(solicitud) {
    setPersonajeActivo(solicitud.propuesto);
    setSolicitudesHoja((prev) => prev.filter((s) => s.id !== solicitud.id));
    setRevisandoSolicitud(null);
  }

  function rechazarSolicitudHoja(idSolicitud) {
    setSolicitudesHoja((prev) => prev.filter((s) => s.id !== idSolicitud));
    setRevisandoSolicitud(null);
  }

  return (
    <div className="ingame-contenedor">
      {/* Notificacion arriba central cuando se une un jugador (no aparece para el DM) */}
      {notificacionLoggeo && (
        <div className="notificacion-loggeo" role="status" aria-live="polite">
          <span className="punto activo" aria-hidden="true" />
          <span>{notificacionLoggeo}</span>
        </div>
      )}

      {/* Barra superior de sesion */}
      <header className="ingame-barra">
        <div className="ingame-titulo">
          <span className="etiqueta-estado iniciada">EN VIVO</span>
          <div>
            <h2>{campania.nombre}</h2>
            <small>
              {campania.edicion || "D&D 5e"} · Etapa actual: <strong>{etapaActual}</strong>
            </small>
          </div>
        </div>

        {/* Control de estatus tipo slider (solo DM) */}
        {esDm && (
          <div className="ingame-slider-estatus">
            <div className="slider-etiquetas">
              {ETAPAS.map((etapa, idx) => (
                <button
                  type="button"
                  key={etapa}
                  className={indiceEtapa === idx ? "activa" : ""}
                  onClick={() => {
                    setIndiceEtapa(idx);
                    if (idx !== 3) setTelonCerrado(false);
                    registrarLog("DM", `Cambio de etapa a ${etapa}.`, "sistema");
                  }}
                >
                  {etapa}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={3}
              step={1}
              value={indiceEtapa}
              onChange={(e) => {
                const nuevo = Number(e.target.value);
                setIndiceEtapa(nuevo);
                if (nuevo !== 3) setTelonCerrado(false);
              }}
              aria-label="Control de estatus de la sesion"
            />
          </div>
        )}

        <div className="ingame-acciones-barra-top">
          {esDm && solicitudesHoja.length > 0 && (
            <button
              type="button"
              className="boton-dorado"
              onClick={() => setRevisandoSolicitud(solicitudesHoja[0])}
            >
              Cambios de hoja ({solicitudesHoja.length})
            </button>
          )}
          <button type="button" className="boton-secundario" onClick={onSalirSesion}>
            Volver al lobby
          </button>
        </div>
      </header>

      {ultimoMensajeJugador && (
        <div className="globo-habla-jugador" role="status">
          <strong>{ultimoMensajeJugador.autor} dice:</strong> &quot;{ultimoMensajeJugador.texto}&quot;
        </div>
      )}

      {avisoHoja && (
        <div className="aviso-hoja-ingame" role="status">
          <span>{avisoHoja}</span>
          <button type="button" onClick={() => setAvisoHoja("")}>&times;</button>
        </div>
      )}

      {/* ETAPA 0: PROLOGO */}
      {etapaActual === "Prologo" && (
        <section className={`ingame-prologo efecto-${efectoPrologo.toLowerCase().replace(/\s+/g, "-")}`}>
          <div className="prologo-pantalla">
            {diapositivaActiva ? (
              <div className="prologo-diapositiva">
                {diapositivaActiva.tipo === "youtube" && diapositivaActiva.youtubeId ? (
                  <iframe
                    src={construirEmbedYoutube(diapositivaActiva.youtubeId, true, false)}
                    title={diapositivaActiva.titulo}
                    width="720"
                    height="405"
                    frameBorder="0"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                  />
                ) : diapositivaActiva.tipo === "video" ? (
                  <video src={diapositivaActiva.url} controls autoPlay loop />
                ) : (
                  <ImagenProyecto src={diapositivaActiva.url} alt={diapositivaActiva.titulo} />
                )}
                <p className="prologo-pie-diapo">{diapositivaActiva.titulo}</p>
              </div>
            ) : (
              <p className="prologo-negro-texto">
                {esDm
                  ? "Pantalla en negro para los jugadores. Selecciona o agrega una diapositiva."
                  : "El telon esta por levantarse..."}
              </p>
            )}
            {sonidoPrologo !== "Silencio" && (
              <span className="prologo-badge-sonido">Sonido activo: {sonidoPrologo}</span>
            )}
          </div>

          {esDm && (
            <aside className="ingame-panel-dm">
              <h3>Control de Diapositivas (DM)</h3>
              <form className="dm-form-diapo" onSubmit={agregarDiapositiva}>
                <input
                  type="text"
                  placeholder="Titulo de diapositiva"
                  value={nuevaDiapoTitulo}
                  onChange={(e) => setNuevaDiapoTitulo(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="URL de imagen / video"
                  value={nuevaDiapoUrl}
                  onChange={(e) => setNuevaDiapoUrl(e.target.value)}
                />
                <select value={nuevaDiapoTipo} onChange={(e) => setNuevaDiapoTipo(e.target.value)}>
                  <option value="imagen">Imagen / Animacion</option>
                  <option value="video">Video</option>
                </select>
                <button type="submit" className="boton-dorado">Proyectar</button>
              </form>

              <label className="dnd-subir-archivo">
                <span>Subir archivo local</span>
                <small>Imagen, GIF o video corto</small>
                <input type="file" accept="image/*,video/*" onChange={subirArchivoDiapositiva} />
              </label>

              <div className="dm-diapos-lista">
                <button
                  type="button"
                  className={`camp-chip ${!diapositivaActivaId ? "activo" : ""}`}
                  onClick={() => setDiapositivaActivaId(null)}
                >
                  Pantalla en negro
                </button>
                {diapositivas.map((d) => (
                  <button
                    type="button"
                    key={d.id}
                    className={`camp-chip ${diapositivaActivaId === d.id ? "activo" : ""}`}
                    onClick={() => setDiapositivaActivaId(d.id)}
                  >
                    {d.titulo}
                  </button>
                ))}
              </div>

              <div className="camp-grid-2">
                <label className="dm-campo-oscuro">
                  Efecto visual
                  <select value={efectoPrologo} onChange={(e) => setEfectoPrologo(e.target.value)}>
                    {EFECTOS_PROLOGO.map((ef) => <option key={ef} value={ef}>{ef}</option>)}
                  </select>
                </label>
                <label className="dm-campo-oscuro">
                  Efecto de sonido
                  <select value={sonidoPrologo} onChange={(e) => setSonidoPrologo(e.target.value)}>
                    {SONIDOS_PROLOGO.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
              </div>
            </aside>
          )}
        </section>
      )}

      {/* ETAPA 1: NARRADOR (Novela visual) */}
      {etapaActual === "Narrador" && (
        <section className="ingame-narrador">
          <div
            className="narrador-escenario"
            style={
              escenografiaUrl && escenografiaTipo === "imagen"
                ? {
                    backgroundImage: `linear-gradient(180deg, rgba(14,10,7,0.28) 0%, rgba(14,10,7,0.72) 100%), url("${escenografiaImagenSrc}")`,
                    backgroundSize: "100% 100%",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                  }
                : undefined
            }
          >
            {escenografiaUrl && escenografiaTipo === "video" && (
              <video
                ref={videoEscenaRef}
                className="narrador-video-fondo"
                src={escenografiaUrl}
                autoPlay
                loop={bucleVideo}
                muted={muteadoVideo}
                playsInline
              />
            )}
            {escenografiaUrl && escenografiaTipo === "youtube" && (
              <iframe
                ref={iframeYoutubeRef}
                className="narrador-video-fondo"
                src={construirEmbedYoutube(escenografiaUrl, bucleVideo, muteadoVideo)}
                title="Escenografia YouTube"
                frameBorder="0"
                allow="autoplay; encrypted-media"
              />
            )}
            <div className={`narrador-npcs-fila cantidad-${npcsEnEscenaIds.length}`}>
              {npcs
                .filter((n) => npcsEnEscenaIds.includes(n.id))
                .map((npc) => {
                  const hayEnfoque = Boolean(npcHablanteId);
                  const enfocado = npcHablanteId === npc.id;
                  const fueraDeFoco = hayEnfoque && !enfocado;
                  const emocionActiva = emocionesNpc[npc.id] || "";
                  return (
                    <div
                      className={`narrador-npc-personaje ${enfocado ? "enfocado" : ""} ${
                        fueraDeFoco ? "fuera-de-foco" : ""
                      }`}
                      key={npc.id}
                      onClick={() => esDm && setNpcHablanteId(npc.id)}
                    >
                      {emocionActiva && (
                        <div className="globo-dialogo-flotante" title={`Emocion: ${emocionActiva}`}>
                          <p><strong>{emocionActiva}</strong></p>
                        </div>
                      )}
                      <div className="narrador-npc-retrato">
                        {npc.imagenUrl ? (
                          <ImagenProyecto src={npc.imagenUrl} alt={npc.nombre} draggable={false} />
                        ) : (
                          <span>{npc.nombre.slice(0, 2).toUpperCase()}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Un solo texto mostrado en la caja inferior (dialogo del NPC o narracion del DM) */}
            <div className="vn-dialogo-contenedor">
              <div className="vn-placa-nombre">
                {dialogoPublicado ? dialogoPublicado.nombre : "Narracion del DM"}
              </div>
              <div className="vn-caja-dialogo">
                <p>{dialogoPublicado ? dialogoPublicado.texto : narracionPublicada}</p>
                <span className="vn-rombo" aria-hidden="true" />
              </div>
            </div>
          </div>

          {esDm && (
            <aside className="ingame-panel-dm">
              <h3>Control de Narrador (Novela visual)</h3>
              <div className="dm-npcs-cabecera">
                <span>NPCs en escena</span>
                <strong>{npcsEnEscenaIds.length} / 5</strong>
              </div>
              <div className="dm-npcs-scroll">
                {npcs.length === 0 ? (
                  <p className="flotante-vacio">No hay NPCs creados en esta campania.</p>
                ) : (
                  npcs.map((n) => {
                    const activo = npcsEnEscenaIds.includes(n.id);
                    const limiteAlcanzado = !activo && npcsEnEscenaIds.length >= 5;
                    return (
                      <button
                        type="button"
                        key={n.id}
                        disabled={limiteAlcanzado}
                        className={`dm-npc-fila-btn ${activo ? "activo" : ""}`}
                        onClick={() => alternarNpcEscenaNarrador(n.id)}
                      >
                        <span>{n.nombre}</span>
                        <small>{activo ? "En escena" : "Agregar"}</small>
                      </button>
                    );
                  })
                )}
              </div>

              <label className="dm-campo-oscuro">
                Escenografia (mapa, diapositiva o video)
                <select
                  value={escenografiaUrl}
                  onChange={(e) => {
                    const url = e.target.value;
                    const diapo = diapositivas.find((d) => d.url === url);
                    setEscenografiaUrl(url);
                    setEscenografiaTipo(diapo?.tipo === "video" ? "video" : "imagen");
                  }}
                >
                  <option value="">Fondo de taberna por defecto</option>
                  {mapas
                    .filter((m) => m.imagenUrl)
                    .map((m) => (
                      <option key={`m-${m.id}`} value={m.imagenUrl}>
                        Mapa: {m.nombre}
                      </option>
                    ))}
                  {diapositivas.map((d) => (
                    <option key={`d-${d.id}`} value={d.url}>
                      Diapositiva ({d.tipo}): {d.titulo}
                    </option>
                  ))}
                </select>
              </label>

              <label className="dnd-subir-archivo">
                <span>Subir escenografia</span>
                <small>Cualquier imagen o video de fondo</small>
                <input type="file" accept="image/*,video/*" onChange={subirEscenografiaLocal} />
              </label>

              <div className="obj-maldicion-entrada">
                <input
                  type="text"
                  placeholder="Pegar URL de YouTube..."
                  value={urlYoutubeInput}
                  onChange={(e) => setUrlYoutubeInput(e.target.value)}
                />
                <button
                  type="button"
                  className="boton-dorado"
                  onClick={() => {
                    const id = extraerIdYoutube(urlYoutubeInput.trim());
                    if (id) {
                      setEscenografiaUrl(id);
                      setEscenografiaTipo("youtube");
                      setUrlYoutubeInput("");
                    }
                  }}
                >
                  YouTube
                </button>
              </div>

              <form className="dm-form-narrador" onSubmit={publicarDialogo}>
                <label className="dm-campo-oscuro">
                  NPC enfocado / hablante
                  <select value={npcHablanteId} onChange={(e) => setNpcHablanteId(e.target.value)}>
                    <option value="">Voz en off / Sin NPC</option>
                    {npcs.map((n) => (
                      <option key={n.id} value={n.id}>{n.nombre}</option>
                    ))}
                  </select>
                </label>

                {npcHablanteId && (
                  <label className="dm-campo-oscuro">
                    Emocion del NPC (globo superior)
                    <select
                      value={emocionesNpc[npcHablanteId] || ""}
                      onChange={(e) => asignarEmocionNpc(npcHablanteId, e.target.value)}
                    >
                      <option value="">Sin emocion</option>
                      <option value="! Sorpresa">! Sorpresa</option>
                      <option value="? Duda">? Duda</option>
                      <option value="Enojo">Enojo</option>
                      <option value="Alegria">Alegria</option>
                      <option value="Miedo">Miedo</option>
                      <option value="Tristeza">Tristeza</option>
                      <option value="... Silencio">... Silencio</option>
                    </select>
                  </label>
                )}

                <input
                  ref={inputDialogoRef}
                  type="text"
                  placeholder="Escribe el dialogo del NPC..."
                  value={textoDialogo}
                  onChange={(e) => setTextoDialogo(e.target.value)}
                />
                <button type="submit" className="boton-dorado">Mostrar dialogo</button>
              </form>

              <div className="dm-form-narrador">
                <label className="dm-campo-oscuro">
                  Area exclusiva de narracion
                  <textarea
                    ref={textareaNarracionRef}
                    rows={3}
                    placeholder="Describe el entorno, pistas o sucesos relevantes... (Enter para enviar, Shift+Enter salto de linea)"
                    value={textoNarracion}
                    onChange={(e) => setTextoNarracion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (textoNarracion.trim()) {
                          setDialogoPublicado(null);
                          setNarracionPublicada(textoNarracion.trim());
                          registrarLog("DM (Narracion)", textoNarracion.trim(), "sistema");
                          setTextoNarracion("");
                          textareaNarracionRef.current?.focus();
                        }
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  className="boton-dorado"
                  onClick={() => {
                    if (textoNarracion.trim()) {
                      setDialogoPublicado(null);
                      setNarracionPublicada(textoNarracion.trim());
                      registrarLog("DM (Narracion)", textoNarracion.trim(), "sistema");
                      setTextoNarracion("");
                      textareaNarracionRef.current?.focus();
                    }
                  }}
                >
                  Mostrar narracion
                </button>
              </div>

              {/* Control de reproduccion de escenografia / audio */}
              <div className="dm-control-reproduccion">
                <span className="sobretitulo">Control de reproduccion</span>
                <div className="repro-botones">
                  <button
                    type="button"
                    onClick={() => {
                      if (escenografiaTipo === "youtube") {
                        enviarComandoYoutube(iframeYoutubeRef, "playVideo");
                      } else {
                        videoEscenaRef.current?.play();
                      }
                    }}
                    title="Reproducir"
                    aria-label="Reproducir"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <polygon points="6,4 20,12 6,20" fill="currentColor" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (escenografiaTipo === "youtube") {
                        enviarComandoYoutube(iframeYoutubeRef, "pauseVideo");
                      } else {
                        videoEscenaRef.current?.pause();
                      }
                    }}
                    title="Pausar"
                    aria-label="Pausar"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="6" y="4" width="4" height="16" fill="currentColor" />
                      <rect x="14" y="4" width="4" height="16" fill="currentColor" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (escenografiaTipo === "youtube") {
                        enviarComandoYoutube(iframeYoutubeRef, "stopVideo");
                      } else if (videoEscenaRef.current) {
                        videoEscenaRef.current.pause();
                        videoEscenaRef.current.currentTime = 0;
                      }
                    }}
                    title="Parar"
                    aria-label="Parar"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="5" y="5" width="14" height="14" fill="currentColor" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className={bucleVideo ? "activo" : ""}
                    onClick={() => setBucleVideo((v) => !v)}
                    title="Alternar bucle"
                    aria-label="Alternar bucle"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                    </svg>
                  </button>
                </div>

                <div className="repro-volumen">
                  <button
                    type="button"
                    className={muteadoVideo ? "activo" : ""}
                    onClick={() => {
                      const nuevoMute = !muteadoVideo;
                      setMuteadoVideo(nuevoMute);
                      if (escenografiaTipo === "youtube") {
                        enviarComandoYoutube(iframeYoutubeRef, nuevoMute ? "mute" : "unMute");
                      } else if (videoEscenaRef.current) {
                        videoEscenaRef.current.muted = nuevoMute;
                      }
                    }}
                    title={muteadoVideo ? "Activar sonido" : "Mutear audio"}
                    aria-label={muteadoVideo ? "Activar sonido" : "Mutear audio"}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" />
                      {muteadoVideo ? (
                        <path d="M23 9l-6 6M17 9l6 6" stroke="currentColor" strokeWidth="2" />
                      ) : (
                        <path
                          d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        />
                      )}
                    </svg>
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muteadoVideo ? 0 : volumenVideo}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setVolumenVideo(val);
                      if (val > 0 && muteadoVideo) setMuteadoVideo(false);
                      if (escenografiaTipo === "youtube") {
                        enviarComandoYoutube(iframeYoutubeRef, "setVolume", [Math.round(val * 100)]);
                        if (val === 0) enviarComandoYoutube(iframeYoutubeRef, "mute");
                        else enviarComandoYoutube(iframeYoutubeRef, "unMute");
                      } else if (videoEscenaRef.current) {
                        videoEscenaRef.current.volume = val;
                        videoEscenaRef.current.muted = val === 0;
                      }
                    }}
                    aria-label="Volumen de audio"
                  />
                  <span>{muteadoVideo ? "0%" : `${Math.round(volumenVideo * 100)}%`}</span>
                </div>
              </div>
            </aside>
          )}
        </section>
      )}

      {/* ETAPA 2: MUNDO / COMBATE */}
      {etapaActual === "Mundo/Combate" && (
        <section className="ingame-mundo">
          <div className="mundo-barra-controles">
            {esDm && mapas.length > 0 && (
              <select
                value={mapaActual?.id || ""}
                onChange={(e) => setMapaSeleccionadoId(e.target.value)}
              >
                {mapas.map((m) => (
                  <option key={m.id} value={m.id}>{m.nombre}</option>
                ))}
              </select>
            )}
            <div className="mapa-grupo-ctrl">
              <button type="button" onClick={() => setZoom((z) => Math.max(0.5, z - 0.5))}>-</button>
              <strong>x{zoom.toFixed(1)}</strong>
              <button type="button" onClick={() => setZoom((z) => Math.min(8.0, z + 0.5))}>+</button>
              <button type="button" onClick={() => { setZoom(1.0); setPan({ x: 0, y: 0 }); }}>x1.0</button>
              <button type="button" onClick={() => setRotacion((r) => (r + 90) % 360)}>Rotar 90°</button>
            </div>
          </div>

          <div className="mundo-espacio-trabajo">
            <div
              className={`mundo-visor ${arrastrandoMapa ? "arrastrando" : ""}`}
              onWheel={manejarWheelMapa}
              onPointerDown={iniciarPan}
              onPointerMove={moverEnMapa}
              onPointerUp={terminarInteraccionMapa}
              onPointerLeave={terminarInteraccionMapa}
            >
              <div
                ref={lienzoRef}
                className="mapa-lienzo-interactivo"
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
              >
                <div className="mapa-capa-imagen" style={{ transform: `rotate(${rotacion}deg)` }}>
                  {mapaActual?.imagenUrl ? (
                    <ImagenProyecto src={mapaActual.imagenUrl} alt={mapaActual.nombre} className="mapa-lienzo-img" />
                  ) : (
                    <div className="mapa-lienzo-vacio">
                      {mapaActual ? mapaActual.nombre : "Sin mapa cargado en la campania"}
                    </div>
                  )}
                </div>

                <div className="mapa-capa-fichas">
                  {fichasEscena
                    .filter((f) => f.enEscena && (esDm || !f.oculto))
                    .map((ficha) => {
                      const puedeMover =
                        esDm ||
                        (ficha.tipo === "jugador" && ficha.propietario === perfil.nombre_usuario);
                      return (
                        <div
                          key={ficha.id}
                          className={`ficha-npc-mapa ${ficha.oculto ? "oculto" : ""} ${
                            ficha.tipo === "jugador" ? "ficha-jugador-ingame" : ""
                          } ${ficha.esTarget ? "ficha-target-activo" : ""} ${
                            ficha.muerto ? "ficha-muerta" : ""
                          }`}
                          style={{
                            left: `${ficha.x}%`,
                            top: `${ficha.y}%`,
                            cursor: puedeMover ? "grab" : "default",
                          }}
                          onPointerDown={(e) => {
                            if (!puedeMover || e.button !== 0) return;
                            e.stopPropagation();
                            setFichaArrastrada(ficha.id);
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setMenuFichaMapa({
                              ficha,
                              x: Math.min(e.clientX, window.innerWidth - 220),
                              y: Math.min(e.clientY, window.innerHeight - 160),
                            });
                          }}
                          title={
                            puedeMover
                              ? `${ficha.nombre} (arrastra para mover · clic derecho: opciones)`
                              : `${ficha.nombre} (clic derecho: opciones)`
                          }
                        >
                          <span className="ficha-npc-nombre">{ficha.nombre}</span>
                          <div className="ficha-npc-circulo">
                            {ficha.imagenUrl ? (
                              <ImagenProyecto src={ficha.imagenUrl} alt={ficha.nombre} draggable={false} />
                            ) : (
                              <span>{ficha.nombre.slice(0, 2).toUpperCase()}</span>
                            )}
                            <span className="ficha-capa-protectora" aria-hidden="true" />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Area fuera del mapa exclusiva para el DM: sacar / meter NPCs sin eliminarlos */}
            {esDm && (
              <aside className="mundo-zona-fuera-dm">
                <div className="mundo-panel-mapas-dm">
                  <h4>Mapas de la campania</h4>
                  <label className="mundo-selector-mapa-label">
                    <select
                      className="mundo-select-mapa"
                      value={mapaActual?.id || ""}
                      onChange={(e) => seleccionarYCargarMapa(e.target.value)}
                    >
                      {mapasSesion.length === 0 ? (
                        <option value="">Sin mapas creados</option>
                      ) : (
                        mapasSesion.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nombre || "Mapa sin nombre"}
                          </option>
                        ))
                      )}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="boton-dorado"
                    style={{ width: "100%", marginTop: "8px", marginBottom: "12px" }}
                    onClick={() => setModalCrearMapaAbierto(true)}
                  >
                    + Crear mapa
                  </button>

                  {Array.isArray(mapaActual?.efectosAmbientales) &&
                    mapaActual.efectosAmbientales.length > 0 && (
                      <div className="mundo-subbloque-dm">
                        <small className="mundo-subtitulo-dm">Efectos ambientales</small>
                        <div className="mundo-botones-grid">
                          {mapaActual.efectosAmbientales.map((ef) => (
                            <button
                              key={ef}
                              type="button"
                              className={`camp-chip ${efectosMapaActivos.includes(ef) ? "activo" : ""}`}
                              onClick={() => alternarEfectoMapa(ef)}
                            >
                              {ef}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  {(() => {
                    const listaSonidos = Array.isArray(mapaActual?.sonidosAmbiente)
                      ? mapaActual.sonidosAmbiente
                      : Array.isArray(mapaActual?.sonidos)
                        ? mapaActual.sonidos
                        : [];
                    if (listaSonidos.length === 0) return null;
                    return (
                      <div className="mundo-subbloque-dm">
                        <small className="mundo-subtitulo-dm">Efectos de sonido</small>
                        <div className="mundo-botones-grid">
                          {listaSonidos.map((son) => (
                            <button
                              key={son}
                              type="button"
                              className={`camp-chip ${sonidosMapaActivos.includes(son) ? "activo" : ""}`}
                              onClick={() => alternarSonidoMapa(son)}
                            >
                              🔊 {son}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <h4>Area fuera del mapa (Solo DM)</h4>
                <small>Saca o devuelve NPCs a la escena sin eliminarlos.</small>
                <ul>
                  {fichasEscena
                    .filter((f) => f.tipo === "npc")
                    .map((npc) => (
                      <li key={npc.id}>
                        <span>{npc.nombre}</span>
                        <button
                          type="button"
                          className={`camp-chip ${npc.enEscena ? "activo" : ""}`}
                          onClick={() => alternarFichaEnEscena(npc.id)}
                        >
                          {npc.enEscena ? "Sacar de escena" : "Meter al mapa"}
                        </button>
                      </li>
                    ))}
                </ul>
              </aside>
            )}
          </div>
        </section>
      )}

      {/* ETAPA 3: EPILOGO */}
      {etapaActual === "Epilogo" && (
        <section className={`ingame-epilogo telon-${tipoTelon} ${telonCerrado ? "cerrado" : ""}`}>
          <div className="telon-izquierdo" aria-hidden="true" />
          <div className="telon-derecho" aria-hidden="true" />

          <div className="epilogo-contenido">
            {!telonCerrado ? (
              esDm ? (
                <div className="epilogo-panel-dm">
                  <h3>Epilogo — Cierre de sesion</h3>
                  <p>Selecciona la animacion de telon para cerrar el tablero para todos.</p>
                  <div className="camp-chips">
                    {ANIMACIONES_TELON.map((a) => (
                      <button
                        type="button"
                        key={a.id}
                        className={`camp-chip ${tipoTelon === a.id ? "activo" : ""}`}
                        onClick={() => setTipoTelon(a.id)}
                      >
                        {a.etiqueta}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="boton-dorado"
                    onClick={() => {
                      setTelonCerrado(true);
                      registrarLog(
                        `DM (${perfil.nombre_usuario})`,
                        `El DM ${perfil.nombre_usuario} termino la sesion #${numeroSesionActual} de "${campania.nombre}".`,
                        "sistema"
                      );
                      if (typeof onCerrarSesionCampania === "function") {
                        onCerrarSesionCampania();
                      }
                    }}
                  >
                    Cerrar tablero con telon
                  </button>
                </div>
              ) : (
                <p className="prologo-negro-texto">
                  El Director de Juego esta preparando el epilogo de la sesion...
                </p>
              )
            ) : (
              <div className="epilogo-fin">
                <h2>Fin de la sesion</h2>
                <p>Gracias por participar en {campania.nombre}.</p>
                <button type="button" className="boton-dorado" onClick={onSalirSesion}>
                  Salir de la sesion
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* BARRA GENERAL INFERIOR INGAME */}
      <footer className="ingame-barra-inferior">
        <div className="barra-inferior-info">
          <span className="barra-pj-badge">{personajeActivo.nombre}</span>
          {/* Chat de Voz (WebRTC) y Sincronizacion en Tiempo Real integrado en la barra inferior */}
          <div className="chat-voz-widget" aria-label="Chat de voz y conexion en tiempo real">
            {panelVozAbierto && (
              <div className="chat-voz-panel">
                <header className="chat-voz-cabecera">
                  <div>
                    <strong>{tituloMesaJuego} · Voz</strong>
                    <small className={conectadoWs ? "estado-ok" : "estado-espera"}>
                      {conectadoWs ? "● Sincronizado en vivo" : "○ Reconectando..."}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="chat-voz-cerrar"
                    onClick={() => setPanelVozAbierto(false)}
                    aria-label="Ocultar panel de voz"
                  >
                    ✕
                  </button>
                </header>

                <div className="chat-voz-participantes">
                  <div className="chat-voz-participante propio">
                    <span>
                      {perfil?.nombre_usuario} {esDm ? "(DM)" : ""}
                    </span>
                    <small>{enVoz ? (silenciado ? "Silenciado" : "Hablando / Activo") : "Sin voz"}</small>
                  </div>
                  {participantes.map((p) => (
                    <div className="chat-voz-participante" key={p.peerId}>
                      <span>
                        {p.usuario} {p.esDm ? "(DM)" : ""}
                      </span>
                      <small>{p.enVoz ? (p.silenciado ? "Silenciado" : "En voz") : "En sala"}</small>
                    </div>
                  ))}
                </div>

                {esDm && (
                  <label className="chat-voz-efectos-dm">
                    <span>Efectos de voz del DM</span>
                    <select value={efectoVoz} onChange={(e) => setEfectoVoz(e.target.value)}>
                      {EFECTOS_VOZ_DM.map((ef) => (
                        <option key={ef.id} value={ef.id} disabled={ef.deshabilitado}>
                          {ef.etiqueta}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {errorVoz && <p className="chat-voz-error">{errorVoz}</p>}
              </div>
            )}

            <div className="chat-voz-barra">
              <button
                type="button"
                className="chat-voz-btn-estado"
                onClick={() => setPanelVozAbierto((v) => !v)}
                title="Ver participantes y chat de voz"
              >
                <span className={`punto-ws ${conectadoWs ? "activo" : ""}`} />
                <span>{tituloMesaJuego} ({participantes.length + 1})</span>
              </button>

              {!enVoz ? (
                <button type="button" className="chat-voz-btn-unirse" onClick={unirseAVoz}>
                  Unirse a voz
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className={`chat-voz-btn-micro ${silenciado ? "silenciado" : ""}`}
                    onClick={alternarSilencio}
                  >
                    {silenciado ? "Activar micro" : "Silenciar"}
                  </button>
                  <button type="button" className="chat-voz-btn-salir" onClick={salirDeVoz}>
                    Colgar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <form className="barra-habla-form" onSubmit={enviarHablaJugador}>
          <input
            type="text"
            placeholder={`Hablar como ${personajeActivo.nombre}...`}
            value={textoHablaJugador}
            onChange={(e) => setTextoHablaJugador(e.target.value)}
          />
          <button type="submit" className="boton-dorado">
            Hablar
          </button>
        </form>

        <div className="barra-inferior-herramientas">
          {/* Boton circular de dinero */}
          <button
            type="button"
            className={`btn-circular-ingame ${ventanaMonedasAbierta ? "activo" : ""}`}
            onClick={() => setVentanaMonedasAbierta((v) => !v)}
            title="Abrir bolsa de monedas"
            aria-label="Abrir bolsa de monedas"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.5 2.5 1.5-1 1.5-2.5 2-2.5 1-2.5 2 1 1.5 2.5 1.5 2.5-.5 2.5-1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>

          {/* Boton circular de inventario (maletin) */}
          <button
            type="button"
            className={`btn-circular-ingame ${ventanaInventarioAbierta ? "activo" : ""}`}
            onClick={() => setVentanaInventarioAbierta((v) => !v)}
            title="Abrir inventario"
            aria-label="Abrir inventario"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>

          {/* Boton cuadrado de Hoja de Personaje */}
          <button
            type="button"
            className={`btn-cuadrado-hoja ${hojaAbierta ? "activo" : ""}`}
            onClick={() => setHojaAbierta(true)}
            title="Abrir Hoja de Personaje"
            aria-label="Abrir Hoja de Personaje"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 2h9l5 5v15H6z" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M14 2v6h6M9 12h6M9 16h6" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
        </div>
      </footer>

      {/* Ventana flotante movible: Monedas */}
      {ventanaMonedasAbierta && (
        <VentanaFlotanteMovible
          titulo={`Monedas — ${personajeActivo.nombre}`}
          posicionInicial={{ x: 90, y: 150 }}
          onCerrar={() => setVentanaMonedasAbierta(false)}
        >
          <div className="flotante-monedas-grid">
            {[
              ["PC", personajeActivo.monedas?.pc ?? 0],
              ["PP", personajeActivo.monedas?.pp ?? 0],
              ["PE", personajeActivo.monedas?.pe ?? 0],
              ["PO", personajeActivo.monedas?.po ?? 0],
              ["PPT", personajeActivo.monedas?.ppt ?? 0],
            ].map(([sigla, cant]) => (
              <div className="flotante-moneda-item" key={sigla}>
                <span>{sigla}</span>
                <strong>{cant}</strong>
              </div>
            ))}
          </div>
        </VentanaFlotanteMovible>
      )}

      {/* Ventana flotante movible: Inventario */}
      {ventanaInventarioAbierta && (
        <VentanaFlotanteMovible
          titulo={`Inventario — ${personajeActivo.nombre}`}
          posicionInicial={{ x: 380, y: 150 }}
          onCerrar={() => setVentanaInventarioAbierta(false)}
        >
          {(personajeActivo.inventario || []).length === 0 ? (
            <p className="flotante-vacio">Tu inventario esta vacio.</p>
          ) : (
            <ul className="flotante-inv-lista">
              {(personajeActivo.inventario || []).map((item) => (
                <li key={item.id}>
                  <strong>{item.nombre}</strong>
                  <span>x{item.cantidad || 1}</span>
                </li>
              ))}
            </ul>
          )}
        </VentanaFlotanteMovible>
      )}

      {/* Juego de dados flotante en esquina inferior derecha */}
      <JuegoDados esDm={esDm} />

      {/* Modal de creacion rapida de mapa desde Mundo/Combate (Solo DM) */}
      {modalCrearMapaAbierto && esDm && (
        <ModalCrearMapa
          campanias={[campania]}
          npcsDisponibles={npcs}
          onGuardar={async (datosMapa) => {
            const nuevoId = datosMapa.id || `mapas-${Date.now()}`;
            const mapaConCampania = {
              ...datosMapa,
              id: nuevoId,
              campania: datosMapa.campania || campania.nombre,
            };
            if (typeof onCrearMapa === "function") {
              await onCrearMapa(mapaConCampania);
            }
            setMapasSesion((prev) => [
              mapaConCampania,
              ...prev.filter((m) => m.id !== nuevoId),
            ]);
            setMapaSeleccionadoId(nuevoId);
            setZoom(1.0);
            setRotacion(0);
            setPan({ x: 0, y: 0 });
            setModalCrearMapaAbierto(false);
          }}
          onCerrar={() => setModalCrearMapaAbierto(false)}
        />
      )}

      {/* Menu radial con clic derecho sobre cualquier ficha (jugadores o NPCs) */}
      {menuFichaMapa && (() => {
        const opcionesRadiales = obtenerOpcionesRadialesFicha(menuFichaMapa.ficha);
        const radio = 64;
        return (
          <div
            className="menu-radial-ingame-fondo"
            onClick={() => setMenuFichaMapa(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              setMenuFichaMapa(null);
            }}
          >
            <div
              className="menu-radial-ingame"
              style={{ left: `${menuFichaMapa.x}px`, top: `${menuFichaMapa.y}px` }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="menu-radial-ingame-centro" title={menuFichaMapa.ficha.nombre}>
                <span>{menuFichaMapa.ficha.nombre.slice(0, 2).toUpperCase()}</span>
              </div>
              {opcionesRadiales.map((op, idx) => {
                const angulo = (2 * Math.PI * idx) / opcionesRadiales.length - Math.PI / 2;
                const dx = Math.round(Math.cos(angulo) * radio);
                const dy = Math.round(Math.sin(angulo) * radio);
                return (
                  <button
                    key={op.id}
                    type="button"
                    className={`menu-radial-ingame-btn ${op.peligro ? "peligro" : ""}`}
                    style={{ transform: `translate(${dx}px, ${dy}px)` }}
                    title={op.etiqueta}
                    aria-label={op.etiqueta}
                    onClick={() => {
                      op.onClick();
                      setMenuFichaMapa(null);
                    }}
                  >
                    <span className="radial-icono">{op.icono}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Hoja de personaje completa (envia solicitud al DM al guardar) */}
      {hojaAbierta && (
        <HojaPersonajeDnd5e
          personaje={personajeActivo}
          onActualizar={manejarGuardarHojaInGame}
          onEditarPersonaje={() => {}}
          onCerrar={() => setHojaAbierta(false)}
        />
      )}

      {/* Panel desplegable de Interaccion / Logs (Izquierda para DM, Derecha para Jugadores) */}
      <button
        type="button"
        className={`pestana-panel-logs ${esDm ? "lado-izquierdo" : "lado-derecho"} ${
          panelLogsAbierto ? "abierta" : ""
        }`}
        onClick={() => setPanelLogsAbierto((v) => !v)}
        aria-label={panelLogsAbierto ? "Ocultar panel de interaccion" : "Abrir panel de interaccion"}
      >
        {esDm ? (panelLogsAbierto ? "<" : ">") : panelLogsAbierto ? ">" : "<"}
      </button>

      <aside
        className={`panel-logs-interaccion ${esDm ? "lado-izquierdo" : "lado-derecho"} ${
          panelLogsAbierto ? "abierto" : ""
        }`}
        aria-label="Panel de interaccion y logs de la sesion"
      >
        <header className="panel-logs-cabecera">
          <div>
            <p className="sobretitulo">Registro en vivo</p>
            <h3>Panel de interaccion</h3>
          </div>
          <button
            type="button"
            className="boton-secundario"
            onClick={() => setPanelLogsAbierto(false)}
          >
            Cerrar
          </button>
        </header>

        <ul className="panel-logs-lista">
          {logsInteraccion.map((log, idx) => {
            const sesionLog = log.sesion || 1;
            const anterior = logsInteraccion[idx - 1];
            const mostrarSeparador = idx === 0 || (anterior?.sesion || 1) !== sesionLog;
            return (
              <li key={log.id} className="log-wrapper">
                {mostrarSeparador && (
                  <div className="log-separador-sesion">
                    <span>Sesion #{sesionLog}</span>
                  </div>
                )}
                <div className={`log-item tipo-${log.tipo}`}>
                  <div className="log-meta">
                    <strong>{log.autor}</strong>
                    <span>{log.hora}</span>
                  </div>
                  <p>{log.mensaje}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Modal de revision de cambios de hoja para el DM (Verde = nuevo, Rojo = reemplazado) */}
      {revisandoSolicitud && (
        <div className="modal-fondo">
          <article
            className="modal-diff-hoja"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Revision de cambios en hoja de personaje"
          >
            <h3>Solicitud de cambios: {revisandoSolicitud.personajeNombre}</h3>
            <p className="hoja-subtitulo">Jugador: {revisandoSolicitud.jugador}</p>
            <ul className="lista-diff-hoja">
              {revisandoSolicitud.cambios.map((c) => (
                <li key={c.clave}>
                  <strong>{c.etiqueta}:</strong>
                  <span className="diff-rojo">{c.antes}</span>
                  <span>&#8594;</span>
                  <span className="diff-verde">{c.despues}</span>
                </li>
              ))}
            </ul>
            <div className="hoja-pie">
              <button
                type="button"
                className="boton-peligro"
                onClick={() => rechazarSolicitudHoja(revisandoSolicitud.id)}
              >
                Rechazar
              </button>
              <button
                type="button"
                className="hoja5e-btn-verde"
                onClick={() => aprobarSolicitudHoja(revisandoSolicitud)}
              >
                Aprobar cambios
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
