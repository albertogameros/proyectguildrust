import { useEffect, useState } from "react";
import SesionInGame from "../ingame/SesionInGame";
import { ETIQUETAS_DIFICULTAD } from "./ModalCrearCampania";
import PanelCrudSeccion from "./PanelCrudSeccion";
import "./lobby.scss";

const CLAVE_CAMPANIAS = "guild_campanias_locales_v1";

function claveDatosPerfil(perfil) {
  const id = perfil?.id || `${perfil?.rol || "jugador"}:${(perfil?.nombre_usuario || "anon").toLowerCase()}`;
  return `guild_datos_perfil_${id}`;
}

const datosIniciales = {
  campanias: [
    {
      id: "camp-1",
      nombre: "La Maldicion de la Cripta Carmesi",
      estado: "EN ESPERA",
      jugadores: "2/4",
      dm: "GrimDarkman",
      dificultad: "4",
      descripcion:
        "Un grupo de aventureros investiga los rumores que surgen bajo las ruinas antiguas al norte del valle.",
      reglamento:
        "Reglas de 5ta edicion. Todos los personajes inician en nivel 1 con equipo basico.",
    },
    {
      id: "camp-2",
      nombre: "Sombras en la Feria de Medianoche",
      estado: "INICIADA",
      jugadores: "3/6",
      dm: "GrimDarkman",
      dificultad: "3",
      descripcion:
        "La aventura comienza en una feria itinerante que aparece cada ocho anios y oculta un portal feerico.",
      reglamento:
        "Libertad de trasfondo. Se permite cualquier raza del manual base.",
    },
  ],
  personajes: [],
  mapas: [],
  npcs: [],
  objetos: [],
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
      campanias,
    };
  } catch {
    return datosIniciales;
  }
}

function renderizarEstrellas(valor) {
  const nivel = Math.max(0, Math.min(5, Number(valor) || 0));
  const etiqueta = ETIQUETAS_DIFICULTAD[nivel] || "Principiantes";
  return `${"*".repeat(nivel)}${"-".repeat(5 - nivel)} ${nivel}/5 (${etiqueta})`;
}

/**
 * Vista principal del Lobby con navbar, tablon de pergaminos de campanias
 * y menu ocultable a la derecha para acceder a cada CRUD.
 */
export default function VistaLobby({ perfil, onCerrarSesion, onVolverBienvenida }) {
  const esDm = perfil.rol === "director_juego";
  const [datos, setDatos] = useState(() => cargarDatosLocales(perfil));
  const [seccionActiva, setSeccionActiva] = useState("lobby");
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [avisoUnion, setAvisoUnion] = useState("");
  const [sesionActivaCampania, setSesionActivaCampania] = useState(null);
  const [modalAbandonar, setModalAbandonar] = useState(null);
  const [razonAbandono, setRazonAbandono] = useState("");

  useEffect(() => {
    try {
      const { campanias, ...propios } = datos;
      window.localStorage.setItem(CLAVE_CAMPANIAS, JSON.stringify(campanias));
      window.localStorage.setItem(claveDatosPerfil(perfil), JSON.stringify(propios));
    } catch {
      // Ignora errores de cuota en almacenamiento local
    }
  }, [datos, perfil]);

  const opcionesCampanias =
    datos.campanias.length > 0
      ? datos.campanias.map((c) => ({ valor: c.nombre, etiqueta: c.nombre }))
      : [{ valor: "Sin campania", etiqueta: "Sin campania" }];

  const configuracionSecciones = {
    personajes: {
      titulo: "Creacion de personajes",
      subtitulo: "Crea, edita o elimina los personajes de tus partidas.",
      campos: [
        { nombre: "nombre", etiqueta: "Nombre del personaje", placeholder: "Ej. Kaelen", requerido: true },
        { nombre: "imagenUrl", etiqueta: "URL o ruta de imagen", placeholder: "Opcional: https://... o assets/..." },
        { nombre: "raza", etiqueta: "Raza", placeholder: "Ej. Elfo, Enano, Humano", requerido: true },
        { nombre: "clase", etiqueta: "Clase", placeholder: "Ej. Guerrero, Mago, Picaro", requerido: true },
        { nombre: "nivel", etiqueta: "Nivel", tipo: "number", min: 1, max: 20, valorInicial: "1", requerido: true },
        { nombre: "trasfondo", etiqueta: "Trasfondo", tipo: "textarea", placeholder: "Historia breve del personaje" },
      ],
    },
    campanias: {
      titulo: "Creacion de campanias",
      subtitulo: "Publica y administra las hojas de mision del tablon.",
      soloDm: true,
      campos: [
        { nombre: "nombre", etiqueta: "Nombre de la campania", placeholder: "Ej. Cronicas del Bosque", requerido: true },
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
      titulo: "Creacion de mapas",
      subtitulo: "Registra mapas con ruta de imagen y descripcion para cada campania.",
      soloDm: true,
      campos: [
        { nombre: "nombre", etiqueta: "Nombre del mapa", placeholder: "Ej. Posada del Roble", requerido: true },
        { nombre: "campania", etiqueta: "Campania", tipo: "select", valorInicial: opcionesCampanias[0].valor, opciones: opcionesCampanias, requerido: true },
        { nombre: "imagenUrl", etiqueta: "Ruta o URL de imagen", placeholder: "assets/img/mapa.png", requerido: true },
        { nombre: "descripcion", etiqueta: "Descripcion", tipo: "textarea", placeholder: "Detalles clave de la zona" },
      ],
    },
    npcs: {
      titulo: "Creacion de NPCs",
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
      titulo: "Gestion de objetos para campanias",
      subtitulo: "Crea objetos unicos de campania y botin para jugadores o NPCs.",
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
        { nombre: "descripcion", etiqueta: "Atributos y descripcion", tipo: "textarea", placeholder: "Efectos sobre estadisticas" },
      ],
    },
  };

  function guardarRegistro(clave, formulario, editandoId) {
    setDatos((anterior) => {
      const lista = anterior[clave] || [];
      if (editandoId) {
        return {
          ...anterior,
          [clave]: lista.map((item) =>
            item.id === editandoId ? { ...item, ...formulario } : item
          ),
        };
      }
      const nuevo = {
        ...formulario,
        id: `${clave}-${Date.now()}`,
        ...(clave === "campanias" ? { dm: perfil.nombre_usuario } : {}),
        ...(clave === "personajes"
          ? { propietario: perfil.nombre_usuario, propietarioId: perfil.id }
          : {}),
      };
      return {
        ...anterior,
        [clave]: [nuevo, ...lista],
      };
    });
  }

  function eliminarRegistro(clave, id) {
    setDatos((anterior) => ({
      ...anterior,
      [clave]: (anterior[clave] || []).filter((item) => item.id !== id),
    }));
  }

  function seleccionarSeccion(nuevaSeccion) {
    setSeccionActiva(nuevaSeccion);
    setMenuAbierto(false);
    setAvisoUnion("");
  }

  const elementosMenu = [
    { id: "lobby", etiqueta: "Tablon de campanias", soloDm: false },
    { id: "personajes", etiqueta: "Creacion de personajes", soloDm: false },
    { id: "campanias", etiqueta: "Creacion de campania", soloDm: true },
    { id: "mapas", etiqueta: "Creacion de mapas", soloDm: true },
    { id: "npcs", etiqueta: "Creacion de NPCs", soloDm: true },
    { id: "objetos", etiqueta: "Gestion de objetos", soloDm: true },
  ].filter((item) => !item.soloDm || esDm);

  function iniciarPartidaCampania(campania) {
    if (!esDm || campania.dm !== perfil.nombre_usuario) return;
    const actualizada = { ...campania, estado: "INICIADA" };
    setDatos((anterior) => ({
      ...anterior,
      campanias: anterior.campanias.map((c) =>
        c.id === campania.id ? actualizada : c
      ),
    }));
    setSesionActivaCampania(actualizada);
  }

  function finalizarSesionCampania(idCampania) {
    setDatos((anterior) => ({
      ...anterior,
      campanias: anterior.campanias.map((c) =>
        c.id === idCampania
          ? { ...c, sesion: (Number(c.sesion) || 1) + 1, estado: "EN ESPERA" }
          : c
      ),
    }));
  }

  function solicitarEntrarCampania(campania) {
    setDatos((anterior) => ({
      ...anterior,
      campanias: anterior.campanias.map((c) => {
        if (c.id !== campania.id) return c;
        const inscritos = c.jugadoresInscritos || [];
        if (inscritos.includes(perfil.nombre_usuario)) return c;
        return { ...c, jugadoresInscritos: [...inscritos, perfil.nombre_usuario] };
      }),
    }));
    setAvisoUnion(
      `Solicitud registrada para "${campania.nombre}". Podras entrar en cuanto el DM inicie la sesion.`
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
    if (campania.privacidad !== "privada") return true;
    if (campania.dm === perfil.nombre_usuario) return true;
    const invitados = (campania.usuariosInvitados || []).map((u) => u.toLowerCase());
    return invitados.includes(perfil.nombre_usuario.toLowerCase());
  });

  const configActual = configuracionSecciones[seccionActiva];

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
        onCerrarSesionCampania={() => finalizarSesionCampania(sesionActivaCampania.id)}
        onSalirSesion={() => setSesionActivaCampania(null)}
      />
    );
  }

  return (
    <div className="lobby-contenedor">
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
          <span className={`insignia-rol ${esDm ? "rol-dm" : "rol-jugador"}`}>
            {esDm ? "SERVIDOR - DM" : "JUGADOR"}
          </span>
          <span className="nav-usuario">{perfil.nombre_usuario}</span>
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
            {menuAbierto ? "Ocultar menu" : "Menu"}
          </button>
        </div>
      </nav>

      <div className="lobby-cuerpo">
        {seccionActiva === "lobby" ? (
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

            <section className="tablon-campanias" aria-label="Tablon de campanias activas">
              <span className="esquina-tablero esquina-si" aria-hidden="true" />
              <span className="esquina-tablero esquina-sd" aria-hidden="true" />
              <span className="esquina-tablero esquina-ii" aria-hidden="true" />
              <span className="esquina-tablero esquina-id" aria-hidden="true" />
              <header className="tablon-encabezado">
                <div>
                  <h2>TABLON DE CAMPANIAS ACTIVAS</h2>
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
                  <article className="pergamino-card" key={campania.id}>
                    <span className="tachuela" aria-hidden="true" />
                    <h3>{campania.nombre}</h3>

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
                      <h4>DESCRIPCION</h4>
                      <p>{campania.descripcion}</p>
                    </div>

                    <div className="pergamino-bloque">
                      <h4>REGLAMENTO</h4>
                      <div className="pergamino-reglamento">
                        {campania.reglamento || "Reglas estandar de la edicion activa."}
                      </div>
                    </div>

                    <div className="pergamino-acciones-camp">
                      {esDm && campania.dm === perfil.nombre_usuario ? (
                        <button
                          type="button"
                          className="boton-unirse-pergamino"
                          onClick={() => iniciarPartidaCampania(campania)}
                        >
                          {campania.estado === "INICIADA"
                            ? "Entrar a sesion (DM)"
                            : "Iniciar partida (DM)"}
                        </button>
                      ) : (campania.jugadoresInscritos || []).includes(perfil.nombre_usuario) ? (
                        <>
                          <button
                            type="button"
                            className="boton-unirse-pergamino"
                            disabled={campania.estado !== "INICIADA"}
                            onClick={() => setSesionActivaCampania(campania)}
                          >
                            {campania.estado === "INICIADA"
                              ? "Unirse a la sesion"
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
                          onClick={() => solicitarEntrarCampania(campania)}
                        >
                          Solicitar entrar
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : (
          configActual && (
            <PanelCrudSeccion
              key={seccionActiva}
              titulo={configActual.titulo}
              subtitulo={configActual.subtitulo}
              campos={configActual.campos}
              registros={
                seccionActiva === "personajes"
                  ? (datos.personajes || []).filter(
                      (p) => !p.propietario || p.propietario === perfil.nombre_usuario
                    )
                  : seccionActiva === "campanias"
                    ? (datos.campanias || []).filter((c) => c.dm === perfil.nombre_usuario)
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
                        : "generico"
              }
              campanias={datos.campanias || []}
              npcsDisponibles={datos.npcs || []}
              onGuardar={(formulario, editandoId) =>
                guardarRegistro(seccionActiva, formulario, editandoId)
              }
              onEliminar={(id) => eliminarRegistro(seccionActiva, id)}
              onVolverLobby={() => seleccionarSeccion("lobby")}
            />
          )
        )}
      </div>

      <button
        type="button"
        className={`pestana-menu-izquierdo ${menuAbierto ? "abierta" : ""}`}
        onClick={() => setMenuAbierto((abierto) => !abierto)}
        aria-label={menuAbierto ? "Ocultar menu lateral" : "Abrir menu lateral"}
      >
        {menuAbierto ? "<" : ">"}
      </button>

      <aside
        id="menu-lateral-izquierdo"
        className={`menu-lateral-izquierdo ${menuAbierto ? "abierto" : ""}`}
        aria-label="Menu de secciones de la aplicacion"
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
          {elementosMenu.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`menu-lateral-item ${seccionActiva === item.id ? "activo" : ""}`}
                onClick={() => seleccionarSeccion(item.id)}
              >
                <span>{item.etiqueta}</span>
                {item.soloDm && <small>Solo DM</small>}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Modal de confirmacion y razones de abandono */}
      {modalAbandonar && (
        <div className="modal-fondo" onClick={() => setModalAbandonar(null)}>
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
    </div>
  );
}
