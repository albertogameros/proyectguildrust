import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import ImagenProyecto from "../componentes/imagenproyecto";
import "./modalGestionMesas.scss";

function generarIdMesa() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `mesa-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `mesa-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function normalizarMesa(mesa, indice, campania) {
  const listaBase = Array.isArray(mesa.listaJugadores) ? [...mesa.listaJugadores] : [];
  const dmNombre = String(campania?.dm || "").trim();
  if (
    dmNombre &&
    !listaBase.some((u) => String(u || "").trim().toLowerCase() === dmNombre.toLowerCase())
  ) {
    listaBase.unshift(dmNombre);
  }
  return {
    identificador: mesa.identificador || mesa.id || generarIdMesa(),
    campania: mesa.campania || campania.id || campania.nombre,
    numero_mesa: Number(mesa.numero_mesa ?? mesa.numeroMesa ?? indice + 1) || indice + 1,
    listaJugadores: listaBase,
    sesionActual: Number(mesa.sesionActual ?? mesa.sesion ?? campania.sesion ?? 1) || 1,
    anotacionMesaDM: typeof mesa.anotacionMesaDM === "string" ? mesa.anotacionMesaDM : "",
    activo: mesa.activo !== false,
  };
}

function resolverPersonajeJugador(nombreJugador, campania, personajes = []) {
  const objetivo = String(nombreJugador || "").trim().toLowerCase();
  if (!objetivo || !Array.isArray(personajes)) return { nombrePersonaje: "", imagenPersonaje: "" };

  const delJugador = personajes.filter((pj) => {
    const duenio = String(
      pj.propietario || pj.nombreUsuario || pj.usuario || pj.creador || "",
    )
      .trim()
      .toLowerCase();
    return duenio === objetivo;
  });

  if (delJugador.length === 0) {
    return { nombrePersonaje: "", imagenPersonaje: "" };
  }

  const enEstaCampania = delJugador.find(
    (pj) =>
      Array.isArray(pj.campaniasDedicadas) &&
      pj.campaniasDedicadas.some(
        (c) => String(c || "").trim().toLowerCase() === String(campania.nombre || "").trim().toLowerCase(),
      ),
  );
  const elegido = enEstaCampania || delJugador[0];
  return {
    nombrePersonaje: elegido.nombre || "",
    imagenPersonaje: elegido.imagenUrl || elegido.retrato || elegido.imagen || "",
  };
}

/**
 * Modal de gestion de mesas de campania con 3 paneles:
 * - Izquierda (3/12, 100% alto): Fichas de jugador arrastrables (solicitudes aceptadas).
 * - Derecha arriba (9/12, 70% alto): Panel scrolleable de mesas rectangulares de madera.
 * - Derecha abajo (9/12, 30% alto): Panel de edicion de la mesa seleccionada.
 */
export default function ModalGestionMesas({
  campania,
  personajes = [],
  onGuardarMesas,
  onCerrar,
}) {
  const [mesas, setMesas] = useState(() =>
    Array.isArray(campania?.mesas)
      ? campania.mesas.map((m, idx) => normalizarMesa(m, idx, campania))
      : [],
  );
  const [mesaSeleccionadaId, setMesaSeleccionadaId] = useState(() => {
    const iniciales = Array.isArray(campania?.mesas) ? campania.mesas : [];
    return iniciales.length > 0 ? iniciales[0].identificador || iniciales[0].id || null : null;
  });
  const [arrastrandoJugador, setArrastrandoJugador] = useState(null);
  const [mesaHoverId, setMesaHoverId] = useState(null);
  const [hoverColumnaJugadores, setHoverColumnaJugadores] = useState(false);
  const [guardadoAviso, setGuardadoAviso] = useState("");

  // Cerrar con Escape
  useEffect(() => {
    const alPresionar = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [onCerrar]);

  // Lista unificada de jugadores aceptados (por solicitud o codigo de invitacion)
  const fichasJugadores = useMemo(() => {
    const inscritos = Array.isArray(campania?.jugadoresInscritos) ? campania.jugadoresInscritos : [];
    const invitados = Array.isArray(campania?.usuariosInvitados) ? campania.usuariosInvitados : [];
    const solicitudes = Array.isArray(campania?.solicitudes) ? campania.solicitudes : [];
    const solicitudPorUsuario = new Map(
      solicitudes
        .filter((s) => s?.usuario)
        .map((s) => [String(s.usuario).trim().toLowerCase(), s]),
    );
    const mapa = new Map();

    for (const entrada of [...inscritos, ...invitados]) {
      const nombreJugador =
        typeof entrada === "string"
          ? entrada.trim()
          : String(entrada?.usuario || entrada?.nombreJugador || entrada?.nombre || "").trim();
      if (!nombreJugador || mapa.has(nombreJugador.toLowerCase())) continue;

      const sol = solicitudPorUsuario.get(nombreJugador.toLowerCase());
      const desdePersonajes = resolverPersonajeJugador(nombreJugador, campania, personajes);
      const nombrePersonaje =
        sol?.personaje ||
        (typeof entrada === "object" && (entrada?.nombrePersonaje || entrada?.personaje)) ||
        desdePersonajes.nombrePersonaje ||
        "";
      const imagenPersonaje =
        sol?.imagen ||
        sol?.imagenUrl ||
        (typeof entrada === "object" &&
          (entrada?.imagenPersonaje || entrada?.imagenUrl || entrada?.imagen || entrada?.retrato)) ||
        desdePersonajes.imagenPersonaje ||
        "";

      mapa.set(nombreJugador.toLowerCase(), {
        id: nombreJugador,
        nombreJugador,
        nombrePersonaje,
        imagenPersonaje,
      });
    }

    return Array.from(mapa.values());
  }, [campania, personajes]);

  const fichaPorNombre = useMemo(() => {
    const mapa = new Map();
    for (const ficha of fichasJugadores) {
      mapa.set(ficha.nombreJugador, ficha);
    }
    return mapa;
  }, [fichasJugadores]);

  const jugadoresAsignados = useMemo(() => {
    const conjunto = new Set();
    for (const mesa of mesas) {
      for (const jugador of mesa.listaJugadores) {
        conjunto.add(jugador);
      }
    }
    return conjunto;
  }, [mesas]);

  const fichasSinAsignar = useMemo(
    () => fichasJugadores.filter((f) => !jugadoresAsignados.has(f.nombreJugador)),
    [fichasJugadores, jugadoresAsignados],
  );

  const mesaSeleccionada = useMemo(
    () => mesas.find((m) => m.identificador === mesaSeleccionadaId) || null,
    [mesas, mesaSeleccionadaId],
  );

  function crearMesa() {
    const siguienteNumero =
      mesas.reduce((max, m) => Math.max(max, Number(m.numero_mesa) || 0), 0) + 1;
    const dmNombre = String(campania?.dm || "").trim();
    const nueva = {
      identificador: generarIdMesa(),
      campania: campania.id || campania.nombre,
      numero_mesa: siguienteNumero,
      listaJugadores: dmNombre ? [dmNombre] : [],
      sesionActual: Number(campania?.sesion) || 1,
      anotacionMesaDM: "",
      activo: true,
    };
    setMesas((prev) => [...prev, nueva]);
    setMesaSeleccionadaId(nueva.identificador);
    setGuardadoAviso("");
  }

  function eliminarMesaSeleccionada() {
    if (!mesaSeleccionada) return;
    setMesas((prev) => {
      const restantes = prev.filter((m) => m.identificador !== mesaSeleccionada.identificador);
      setMesaSeleccionadaId(restantes.length > 0 ? restantes[0].identificador : null);
      return restantes;
    });
    setGuardadoAviso("");
  }

  function actualizarCampoMesa(campo, valor) {
    if (!mesaSeleccionada) return;
    setMesas((prev) =>
      prev.map((m) =>
        m.identificador === mesaSeleccionada.identificador ? { ...m, [campo]: valor } : m,
      ),
    );
    setGuardadoAviso("");
  }

  function asignarJugadorAMesa(nombreJugador, idMesaDestino) {
    if (!nombreJugador || !idMesaDestino) return;
    const dmNombre = String(campania?.dm || "").trim().toLowerCase();
    const esElDm = dmNombre && String(nombreJugador).trim().toLowerCase() === dmNombre;
    setMesas((prev) =>
      prev.map((m) => {
        if (m.identificador === idMesaDestino) {
          const yaEsta = m.listaJugadores.some(
            (j) => String(j).toLowerCase() === String(nombreJugador).toLowerCase(),
          );
          return yaEsta ? m : { ...m, listaJugadores: [...m.listaJugadores, nombreJugador] };
        }
        // El DM es el unico usuario que puede estar en varias mesas de la misma campania
        if (esElDm) return m;
        return { ...m, listaJugadores: m.listaJugadores.filter((j) => j !== nombreJugador) };
      }),
    );
    setMesaSeleccionadaId(idMesaDestino);
    setGuardadoAviso("");
  }

  function quitarJugadorDeMesa(nombreJugador) {
    if (!nombreJugador) return;
    const dmNombre = String(campania?.dm || "").trim().toLowerCase();
    if (dmNombre && String(nombreJugador).trim().toLowerCase() === dmNombre) return;
    setMesas((prev) =>
      prev.map((m) => ({
        ...m,
        listaJugadores: m.listaJugadores.filter((j) => j !== nombreJugador),
      })),
    );
    setGuardadoAviso("");
  }

  function manejarDragStart(evento, nombreJugador) {
    setArrastrandoJugador(nombreJugador);
    evento.dataTransfer.setData("text/plain", nombreJugador);
    evento.dataTransfer.effectAllowed = "move";
  }

  function manejarDragEnd() {
    setArrastrandoJugador(null);
    setMesaHoverId(null);
    setHoverColumnaJugadores(false);
  }

  function manejarDropEnMesa(evento, idMesaDestino) {
    evento.preventDefault();
    const nombreJugador = evento.dataTransfer.getData("text/plain") || arrastrandoJugador;
    setMesaHoverId(null);
    setArrastrandoJugador(null);
    if (nombreJugador) {
      asignarJugadorAMesa(nombreJugador, idMesaDestino);
    }
  }

  function manejarDropEnColumnaJugadores(evento) {
    evento.preventDefault();
    const nombreJugador = evento.dataTransfer.getData("text/plain") || arrastrandoJugador;
    setHoverColumnaJugadores(false);
    setArrastrandoJugador(null);
    if (nombreJugador) {
      quitarJugadorDeMesa(nombreJugador);
    }
  }

  function manejarGuardar(evento) {
    if (evento) evento.preventDefault();
    onGuardarMesas(mesas);
    setGuardadoAviso("Cambios guardados");
  }

  const contenido = (
    <div className="modal-mesas-fondo" onClick={onCerrar}>
      <div
        className="modal-mesas-contenedor"
        role="dialog"
        aria-modal="true"
        aria-label={`Gestionar mesas de ${campania?.nombre || "campania"}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del modal */}
        <header className="modal-mesas-cabecera">
          <div className="modal-mesas-titulo-bloque">
            <h3>Gestionar mesas</h3>
            <span className="modal-mesas-subtitulo">{campania?.nombre}</span>
          </div>
          <button
            type="button"
            className="modal-mesas-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar gestion de mesas"
          >
            ✕
          </button>
        </header>

        {/* Cuerpo de 3 paneles */}
        <div className="modal-mesas-cuerpo">
          {/* Panel izquierdo: 3/12 ancho, 100% alto — Fichas de jugador */}
          <aside
            className={`panel-fichas-jugador ${hoverColumnaJugadores ? "arrastre-activo" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              setHoverColumnaJugadores(true);
            }}
            onDragLeave={() => setHoverColumnaJugadores(false)}
            onDrop={manejarDropEnColumnaJugadores}
          >
            <div className="panel-fichas-cabecera">
              <h4>Fichas de jugador</h4>
              <span className="panel-contador">{fichasSinAsignar.length}</span>
            </div>
            <p className="panel-fichas-ayuda">
              Arrastra un jugador hacia una mesa para asignarlo.
            </p>
            <div className="panel-fichas-lista">
              {fichasSinAsignar.length === 0 ? (
                <div className="panel-fichas-vacio">
                  {fichasJugadores.length === 0
                    ? "No hay jugadores aceptados en esta campania."
                    : "Todos los jugadores aceptados estan asignados a una mesa."}
                </div>
              ) : (
                fichasSinAsignar.map((ficha) => (
                  <div
                    key={ficha.id}
                    className={`ficha-jugador-tarjeta ${
                      arrastrandoJugador === ficha.nombreJugador ? "arrastrando" : ""
                    }`}
                    draggable
                    onDragStart={(e) => manejarDragStart(e, ficha.nombreJugador)}
                    onDragEnd={manejarDragEnd}
                    title={`Arrastra a ${ficha.nombreJugador} hacia una mesa`}
                  >
                    <div className="ficha-jugador-nombre">{ficha.nombreJugador}</div>
                    <div className="ficha-jugador-imagen-marco">
                      {ficha.imagenPersonaje ? (
                        <ImagenProyecto
                          src={ficha.imagenPersonaje}
                          alt={ficha.nombrePersonaje || ficha.nombreJugador}
                          className="ficha-jugador-imagen"
                        />
                      ) : (
                        <div className="ficha-jugador-imagen-vacia" aria-hidden="true" />
                      )}
                    </div>
                    <div className="ficha-jugador-personaje">
                      {ficha.nombrePersonaje || "\u00A0"}
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>

          {/* Columna derecha: 9/12 ancho (70% Panel de mesas + 30% Panel de edicion) */}
          <div className="panel-derecho-mesas">
            {/* Panel de mesas: 70% altura, scrolleable */}
            <section className="panel-mesas-zona">
              <div className="panel-mesas-barra">
                <div className="panel-mesas-barra-titulo">
                  <h4>Mesas de la campania</h4>
                  <span className="panel-contador">{mesas.length}</span>
                </div>
                <button type="button" className="btn-crear-mesa" onClick={crearMesa}>
                  + Nueva mesa
                </button>
              </div>

              <div className="panel-mesas-grid">
                {mesas.length === 0 ? (
                  <div className="panel-mesas-vacio">
                    <p>Aun no hay mesas creadas para esta campania.</p>
                    <button type="button" className="btn-crear-mesa" onClick={crearMesa}>
                      Crear primera mesa
                    </button>
                  </div>
                ) : (
                  mesas.map((mesa) => {
                    const seleccionada = mesa.identificador === mesaSeleccionadaId;
                    const hover = mesa.identificador === mesaHoverId;
                    return (
                      <div
                        key={mesa.identificador}
                        className={`mesa-madera ${seleccionada ? "seleccionada" : ""} ${
                          hover ? "arrastre-sobre" : ""
                        }`}
                        onClick={() => setMesaSeleccionadaId(mesa.identificador)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                          setMesaHoverId(mesa.identificador);
                        }}
                        onDragLeave={() =>
                          setMesaHoverId((prev) => (prev === mesa.identificador ? null : prev))
                        }
                        onDrop={(e) => manejarDropEnMesa(e, mesa.identificador)}
                      >
                        <div className="mesa-madera-cabecera">
                          <span className="mesa-madera-titulo">Mesa #{mesa.numero_mesa}</span>
                          <span className="mesa-madera-sesion">Sesion {mesa.sesionActual}</span>
                        </div>

                        <div className="mesa-madera-jugadores">
                          {mesa.listaJugadores.length === 0 ? (
                            <span className="mesa-madera-placeholder">
                              Suelta fichas de jugador aqui
                            </span>
                          ) : (
                            mesa.listaJugadores.map((nombreJugador) => {
                              const ficha = fichaPorNombre.get(nombreJugador) || {
                                nombreJugador,
                                nombrePersonaje: "",
                                imagenPersonaje: "",
                              };
                              return (
                                <div
                                  key={nombreJugador}
                                  className="mesa-jugador-ficha"
                                  draggable
                                  onDragStart={(e) => {
                                    e.stopPropagation();
                                    manejarDragStart(e, nombreJugador);
                                  }}
                                  onDragEnd={manejarDragEnd}
                                  onClick={(e) => e.stopPropagation()}
                                  title={`${ficha.nombreJugador}${
                                    ficha.nombrePersonaje ? ` — ${ficha.nombrePersonaje}` : ""
                                  }`}
                                >
                                  <button
                                    type="button"
                                    className="mesa-jugador-quitar"
                                    onClick={() => quitarJugadorDeMesa(nombreJugador)}
                                    title="Devolver jugador a la columna"
                                    aria-label={`Quitar a ${ficha.nombreJugador} de la mesa`}
                                  >
                                    ✕
                                  </button>
                                  <div className="mesa-jugador-nombre">{ficha.nombreJugador}</div>
                                  <div className="mesa-jugador-imagen-marco">
                                    {ficha.imagenPersonaje ? (
                                      <ImagenProyecto
                                        src={ficha.imagenPersonaje}
                                        alt={ficha.nombrePersonaje || ficha.nombreJugador}
                                        className="mesa-jugador-imagen"
                                      />
                                    ) : (
                                      <div className="mesa-jugador-imagen-vacia" aria-hidden="true" />
                                    )}
                                  </div>
                                  <div className="mesa-jugador-personaje">
                                    {ficha.nombrePersonaje || "\u00A0"}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        {mesa.anotacionMesaDM && (
                          <div className="mesa-madera-nota-preview" title={mesa.anotacionMesaDM}>
                            {mesa.anotacionMesaDM}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* Panel de edicion: 30% altura */}
            <section className="panel-edicion-mesa">
              <div className="panel-edicion-cabecera">
                <h4>
                  {mesaSeleccionada
                    ? `Editando Mesa #${mesaSeleccionada.numero_mesa}`
                    : "Panel de edicion de mesa"}
                </h4>
                {guardadoAviso && <span className="panel-edicion-aviso">{guardadoAviso}</span>}
              </div>

              {mesaSeleccionada ? (
                <form className="panel-edicion-formulario" onSubmit={manejarGuardar}>
                  <div className="panel-edicion-campos">
                    <label className="campo-edicion-corto">
                      <span>numero_mesa</span>
                      <input
                        type="number"
                        min={1}
                        value={mesaSeleccionada.numero_mesa}
                        onChange={(e) =>
                          actualizarCampoMesa("numero_mesa", Math.max(1, Number(e.target.value) || 1))
                        }
                      />
                    </label>

                    <label className="campo-edicion-corto">
                      <span>Sesion</span>
                      <input
                        type="number"
                        min={1}
                        value={mesaSeleccionada.sesionActual}
                        onChange={(e) =>
                          actualizarCampoMesa("sesionActual", Math.max(1, Number(e.target.value) || 1))
                        }
                      />
                    </label>

                    <label className="campo-edicion-nota">
                      <span>Nota</span>
                      <textarea
                        rows={2}
                        placeholder="Anotaciones del DM para esta mesa..."
                        value={mesaSeleccionada.anotacionMesaDM}
                        onChange={(e) => actualizarCampoMesa("anotacionMesaDM", e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="panel-edicion-acciones">
                    <button
                      type="button"
                      className="btn-eliminar-mesa"
                      onClick={eliminarMesaSeleccionada}
                    >
                      Eliminar mesa
                    </button>
                    <button type="submit" className="btn-guardar-mesas">
                      Guardar
                    </button>
                  </div>
                </form>
              ) : (
                <div className="panel-edicion-sin-seleccion">
                  <span>Selecciona una mesa con un clic para editar sus datos.</span>
                  <button type="button" className="btn-guardar-mesas" onClick={manejarGuardar}>
                    Guardar
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(contenido, document.body);
}
