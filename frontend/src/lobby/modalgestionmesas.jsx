import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const ESTATUS_MESA_OPCIONES = ["Activa", "Terminada", "Abandonada"];

function obtenerClaveJugador(jugador) {
  return typeof jugador === "string" ? jugador : jugador?.id || jugador?.nombre || "";
}

function obtenerNombreJugador(jugador) {
  return typeof jugador === "string" ? jugador : jugador?.personaje || jugador?.nombre || "Jugador";
}

function obtenerImagenJugador(jugador) {
  return typeof jugador === "object" && jugador ? jugador.imagen || jugador.avatar || "" : "";
}

function FichaJugador({ jugador, onDragStart, onDragEnd }) {
  const clave = obtenerClaveJugador(jugador);
  const nombre = obtenerNombreJugador(jugador);
  const imagen = obtenerImagenJugador(jugador);

  return (
    <li
      className="gestion-mesas-ficha-jugador"
      draggable
      title={nombre}
      data-nombre={nombre}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", clave);
        onDragStart(clave);
      }}
      onDragEnd={onDragEnd}
    >
      {imagen ? (
        <img src={imagen} alt={nombre} className="gestion-mesas-ficha-img" />
      ) : (
        <span className="gestion-mesas-ficha-inicial">{nombre.slice(0, 2).toUpperCase()}</span>
      )}
      <span className="gestion-mesas-ficha-tooltip">{nombre}</span>
    </li>
  );
}

export default function ModalGestionMesas({
  campania,
  jugadoresDisponibles = [],
  onGuardarMesas,
  onCerrar,
}) {
  const [mesas, setMesas] = useState([]);
  const [mesaSeleccionadaId, setMesaSeleccionadaId] = useState(null);
  const [jugadorArrastrado, setJugadorArrastrado] = useState(null);

  useEffect(() => {
    const iniciales = Array.isArray(campania?.mesas) && campania.mesas.length > 0
      ? campania.mesas
      : [
          {
            id: `mesa-${Date.now()}`,
            numeroMesa: 1,
            campaniaId: campania?.id || "",
            jugadores: [],
            sesionActual: 1,
            estatus: "Activa",
            anotacionesExtras: "",
          },
        ];
    setMesas(iniciales);
    setMesaSeleccionadaId(iniciales[0]?.id || null);
  }, [campania]);

  const jugadoresRegistrados = jugadoresDisponibles.length > 0
    ? jugadoresDisponibles
    : Array.isArray(campania?.usuariosInvitados)
      ? campania.usuariosInvitados
      : [];

  const jugadoresAsignadosEnMesas = new Set(
    mesas.flatMap((m) => (m.jugadores || []).map(obtenerClaveJugador))
  );
  const jugadoresSinAsignar = jugadoresRegistrados.filter(
    (jugador) => !jugadoresAsignadosEnMesas.has(obtenerClaveJugador(jugador))
  );

  const mesaSeleccionada = mesas.find((m) => m.id === mesaSeleccionadaId) || null;

  function agregarMesa() {
    const siguienteNumero = mesas.reduce((max, m) => Math.max(max, Number(m.numeroMesa) || 0), 0) + 1;
    const nueva = {
      id: `mesa-${Date.now()}-${siguienteNumero}`,
      numeroMesa: siguienteNumero,
      campaniaId: campania?.id || "",
      jugadores: [],
      sesionActual: 1,
      estatus: "Activa",
      anotacionesExtras: "",
    };
    setMesas((prev) => [...prev, nueva]);
    setMesaSeleccionadaId(nueva.id);
  }

  function asignarJugadorAMesa(claveJugador, mesaDestinoId) {
    if (!claveJugador || !mesaDestinoId) return;
    const jugadorObj =
      jugadoresRegistrados.find((j) => obtenerClaveJugador(j) === claveJugador) || claveJugador;
    setMesas((prev) =>
      prev.map((mesa) => {
        const sinJugador = (mesa.jugadores || []).filter(
          (j) => obtenerClaveJugador(j) !== claveJugador
        );
        if (mesa.id === mesaDestinoId) {
          return { ...mesa, jugadores: [...sinJugador, jugadorObj] };
        }
        return { ...mesa, jugadores: sinJugador };
      })
    );
  }

  function desasignarJugadorDeMesas(claveJugador) {
    if (!claveJugador) return;
    setMesas((prev) =>
      prev.map((mesa) => ({
        ...mesa,
        jugadores: (mesa.jugadores || []).filter((j) => obtenerClaveJugador(j) !== claveJugador),
      }))
    );
  }

  function actualizarMesaSeleccionada(campo, valor) {
    if (!mesaSeleccionadaId) return;
    setMesas((prev) =>
      prev.map((mesa) =>
        mesa.id === mesaSeleccionadaId ? { ...mesa, [campo]: valor } : mesa
      )
    );
  }

  function guardarYcierre() {
    if (typeof onGuardarMesas === "function") {
      onGuardarMesas(campania, mesas);
    }
    onCerrar();
  }

  if (!campania) return null;

  return createPortal(
    <div
      className="modal-fondo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div
        className="modal-tarjeta modal-gestion-mesas"
        role="dialog"
        aria-modal="true"
        aria-label={`Gestionar mesas de ${campania.nombre}`}
      >
        <header className="modal-gestion-mesas-cabecera">
          <div>
            <h3>Gestionar mesas</h3>
            <small>{campania.nombre}</small>
          </div>
          <div className="modal-gestion-mesas-acciones">
            <button type="button" className="boton-secundario" onClick={agregarMesa}>
              + Nueva mesa
            </button>
            <button type="button" className="boton-cerrar-modal" onClick={onCerrar} aria-label="Cerrar">
              ×
            </button>
          </div>
        </header>

        <div className="modal-gestion-mesas-cuerpo">
          <aside
            className="gestion-mesas-panel-izquierdo"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const jugador = e.dataTransfer.getData("text/plain") || jugadorArrastrado;
              desasignarJugadorDeMesas(jugador);
              setJugadorArrastrado(null);
            }}
          >
            <h4>Jugadores registrados</h4>
            <p className="gestion-mesas-ayuda">
              Arrastra un jugador hacia una mesa para asignarlo, o de regreso aqui para desasignarlo.
            </p>
            <ul className="gestion-mesas-lista-fichas">
              {jugadoresSinAsignar.length === 0 ? (
                <li className="gestion-mesas-vacio">No hay jugadores sin asignar.</li>
              ) : (
                jugadoresSinAsignar.map((jugador) => (
                  <FichaJugador
                    key={obtenerClaveJugador(jugador)}
                    jugador={jugador}
                    onDragStart={setJugadorArrastrado}
                    onDragEnd={() => setJugadorArrastrado(null)}
                  />
                ))
              )}
            </ul>
          </aside>

          <section className="gestion-mesas-panel-derecho">
            <div className="gestion-mesas-contenedores">
              {mesas.map((mesa) => {
                const seleccionada = mesa.id === mesaSeleccionadaId;
                return (
                  <div
                    key={mesa.id}
                    className={`gestion-mesa-caja ${seleccionada ? "seleccionada" : ""}`}
                    onClick={() => setMesaSeleccionadaId(mesa.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const jugador = e.dataTransfer.getData("text/plain") || jugadorArrastrado;
                      asignarJugadorAMesa(jugador, mesa.id);
                      setJugadorArrastrado(null);
                    }}
                  >
                    <div className="gestion-mesa-caja-titulo">
                      <strong>Mesa #{mesa.numeroMesa}</strong>
                      <span>{mesa.estatus}</span>
                    </div>
                    <small>Sesion actual: {mesa.sesionActual}</small>
                    <ul
                      className={`gestion-mesa-dropzone ${
                        (mesa.jugadores || []).length > 0 ? "con-jugadores" : ""
                      }`}
                    >
                      {(mesa.jugadores || []).length === 0 ? (
                        <li className="gestion-mesas-vacio">Suelta jugadores aqui</li>
                      ) : (
                        mesa.jugadores.map((jugador) => (
                          <FichaJugador
                            key={obtenerClaveJugador(jugador)}
                            jugador={jugador}
                            onDragStart={setJugadorArrastrado}
                            onDragEnd={() => setJugadorArrastrado(null)}
                          />
                        ))
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="gestion-mesas-detalle">
              {mesaSeleccionada ? (
                <div className="gestion-mesas-formulario">
                  <h4>Datos de Mesa #{mesaSeleccionada.numeroMesa}</h4>
                  <div className="gestion-mesas-campos">
                    <label>
                      Numero de mesa
                      <input
                        type="number"
                        min={1}
                        value={mesaSeleccionada.numeroMesa}
                        onChange={(e) =>
                          actualizarMesaSeleccionada("numeroMesa", Number(e.target.value) || 1)
                        }
                      />
                    </label>
                    <label>
                      Sesion actual
                      <input
                        type="number"
                        min={1}
                        value={mesaSeleccionada.sesionActual}
                        onChange={(e) =>
                          actualizarMesaSeleccionada("sesionActual", Number(e.target.value) || 1)
                        }
                      />
                    </label>
                    <label>
                      Estatus
                      <select
                        value={mesaSeleccionada.estatus}
                        onChange={(e) => actualizarMesaSeleccionada("estatus", e.target.value)}
                      >
                        {ESTATUS_MESA_OPCIONES.map((op) => (
                          <option key={op} value={op}>
                            {op}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="gestion-mesas-anotaciones">
                    Anotaciones extras
                    <textarea
                      rows={3}
                      value={mesaSeleccionada.anotacionesExtras || ""}
                      onChange={(e) =>
                        actualizarMesaSeleccionada("anotacionesExtras", e.target.value)
                      }
                      placeholder="Notas del DM sobre horarios, progreso o detalles de esta mesa..."
                    />
                  </label>
                </div>
              ) : (
                <p className="gestion-mesas-vacio">Selecciona una mesa para ver o editar sus datos.</p>
              )}
            </div>
          </section>
        </div>

        <footer className="modal-gestion-mesas-pie">
          <button type="button" className="boton-secundario" onClick={onCerrar}>
            Cancelar
          </button>
          <button type="button" className="boton-primario" onClick={guardarYcierre}>
            Guardar mesas
          </button>
        </footer>
      </div>
    </div>,
    document.body
  );
}
