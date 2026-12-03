import { useEffect, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import PuertaBienvenida from "./componentes/PuertaBienvenida";
import VistaLobby from "./lobby/VistaLobby";
import SistemaTransiciones from "./transiciones/SistemaTransiciones";

const CLAVE_PERFILES = "guild_perfiles_locales_v1";
const CLAVE_SESION_ACTIVA = "guild_sesion_activa_v1";

const roles = [
  {
    id: "director_juego",
    titulo: "Director de juego",
    descripcion: "Prepara la historia y guia la mesa.",
    iniciales: "DJ",
  },
  {
    id: "jugador",
    titulo: "Jugador",
    descripcion: "Entra en la aventura con tu grupo.",
    iniciales: "JU",
  },
];

const nombresHabitacion = {
  registro: "SALA DE ENTRADA",
  bienvenida: "UMBRAL DE LA MESA",
  salon: "SALON DEL GREMIO",
};

function cargarPerfilesGuardados() {
  try {
    const raw = window.localStorage.getItem(CLAVE_PERFILES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function cargarSesionActiva() {
  try {
    const raw = window.localStorage.getItem(CLAVE_SESION_ACTIVA);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const sesionInicial = cargarSesionActiva();

  const [perfilesGuardados, setPerfilesGuardados] = useState(cargarPerfilesGuardados);
  const [rol, setRol] = useState(sesionInicial?.perfil?.rol ?? null);
  const [nombre, setNombre] = useState(sesionInicial?.perfil?.nombre_usuario ?? "");
  const [perfil, setPerfil] = useState(sesionInicial?.perfil ?? null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [pantalla, setPantalla] = useState(
    sesionInicial?.perfil ? sesionInicial.pantalla || "bienvenida" : "registro"
  );
  const [direccionTransicion, setDireccionTransicion] = useState("avanzar");

  useEffect(() => {
    try {
      window.localStorage.setItem(CLAVE_PERFILES, JSON.stringify(perfilesGuardados));
    } catch {
      // Ignorar si localStorage no esta disponible
    }
  }, [perfilesGuardados]);

  useEffect(() => {
    try {
      if (perfil) {
        window.localStorage.setItem(
          CLAVE_SESION_ACTIVA,
          JSON.stringify({ perfil, pantalla })
        );
      } else {
        window.localStorage.removeItem(CLAVE_SESION_ACTIVA);
      }
    } catch {
      // Ignorar si localStorage no esta disponible
    }
  }, [perfil, pantalla]);

  function cambiarPantalla(nuevaPantalla, direccion = "avanzar") {
    setDireccionTransicion(direccion);
    setPantalla(nuevaPantalla);
  }

  function seleccionarPerfilGuardado(perfilElegido) {
    setPerfil(perfilElegido);
    setRol(perfilElegido.rol);
    setNombre(perfilElegido.nombre_usuario);
    setError("");
    cambiarPantalla("bienvenida", "avanzar");
  }

  function eliminarPerfilGuardado(idPerfil) {
    setPerfilesGuardados((prev) => prev.filter((p) => p.id !== idPerfil));
  }

  async function iniciarSesion(evento) {
    evento.preventDefault();
    if (!rol) return;

    setError("");
    setCargando(true);
    try {
      let perfilCreado;
      if (isTauri()) {
        perfilCreado = await invoke("crear_perfil", {
          rol,
          nombreUsuario: nombre,
        });
      } else if (import.meta.env.DEV) {
        const nombreLimpio = nombre.trim();
        const cantidadCaracteres = [...nombreLimpio].length;
        if (cantidadCaracteres < 2 || cantidadCaracteres > 24) {
          throw new Error("El nombre debe tener entre 2 y 24 caracteres.");
        }
        if (!/^[\p{L}\p{N} _-]+$/u.test(nombreLimpio)) {
          throw new Error("Usa letras, numeros, espacios, guiones o guiones bajos en el nombre.");
        }
        perfilCreado = { rol, nombre_usuario: nombreLimpio };
      } else {
        throw new Error("Guild debe iniciarse desde la aplicacion de escritorio.");
      }

      const idNormalizado = `${perfilCreado.rol}:${perfilCreado.nombre_usuario.toLowerCase()}`;
      const perfilConId = { ...perfilCreado, id: idNormalizado };

      setPerfilesGuardados((prev) => {
        const sinDuplicado = prev.filter((p) => p.id !== idNormalizado);
        return [perfilConId, ...sinDuplicado];
      });

      setPerfil(perfilConId);
      cambiarPantalla("bienvenida", "avanzar");
    } catch (errorInvocacion) {
      setError(String(errorInvocacion));
    } finally {
      setCargando(false);
    }
  }

  function volverAlInicio() {
    setPerfil(null);
    setRol(null);
    setNombre("");
    setError("");
    cambiarPantalla("registro", "retroceder");
  }

  const rolActual = roles.find((opcion) => opcion.id === (perfil?.rol ?? rol));

  function renderizarPantalla(pantallaVisible) {
    if (pantallaVisible === "bienvenida" && perfil) {
      return (
        <section className="contenido" id="inicio">
          <PuertaBienvenida onEntrar={() => cambiarPantalla("salon", "cruzar_puerta")} />

          <div className="introduccion">
            <p className="sobretitulo">La mesa esta por abrir</p>
            <h1>Bienvenido a la mesa</h1>
            <p className="bajada">Tu perfil local esta listo para esta sesion.</p>
          </div>

          <section className="perfil-listo" aria-live="polite">
            <span className="perfil-insignia">{rolActual?.iniciales}</span>
            <div>
              <p className="etiqueta">{rolActual?.titulo}</p>
              <h2>{perfil.nombre_usuario}</h2>
            </div>
            <button className="boton-secundario" onClick={volverAlInicio} type="button">
              Cambiar perfil
            </button>
          </section>
        </section>
      );
    }

    if (pantallaVisible === "salon" && perfil) {
      return (
        <VistaLobby
          key={perfil.id || perfil.nombre_usuario}
          perfil={perfil}
          onCerrarSesion={volverAlInicio}
          onVolverBienvenida={() => cambiarPantalla("bienvenida", "retroceder")}
        />
      );
    }

    return (
      <section className="contenido" id="inicio">
        <div className="introduccion">
          <p className="sobretitulo">La mesa esta por abrir</p>
          <h1>Toma tu lugar</h1>
          <p className="bajada">Elige un perfil guardado o crea uno nuevo en este dispositivo.</p>
        </div>

        {perfilesGuardados.length > 0 && (
          <section className="perfiles-guardados" aria-label="Perfiles guardados en este dispositivo">
            <p className="etiqueta">Perfiles guardados localmente</p>
            <ul className="lista-perfiles-guardados">
              {perfilesGuardados.map((guardado) => {
                const infoRol = roles.find((r) => r.id === guardado.rol);
                return (
                  <li className="item-perfil-guardado" key={guardado.id}>
                    <button
                      type="button"
                      className="btn-elegir-perfil"
                      onClick={() => seleccionarPerfilGuardado(guardado)}
                    >
                      <span className="rol-sello" aria-hidden="true">
                        {infoRol?.iniciales || "PJ"}
                      </span>
                      <span className="perfil-guardado-texto">
                        <strong>{guardado.nombre_usuario}</strong>
                        <small>{infoRol?.titulo || guardado.rol}</small>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="boton-secundario"
                      onClick={() => eliminarPerfilGuardado(guardado.id)}
                      aria-label={`Eliminar perfil ${guardado.nombre_usuario}`}
                    >
                      Quitar
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <form className="formulario" onSubmit={iniciarSesion}>
          <fieldset className="seleccion-rol">
            <legend>Crear o iniciar perfil local</legend>
            <div className="opciones-rol">
              {roles.map((opcion) => (
                <button
                  className={`opcion-rol ${rol === opcion.id ? "seleccionada" : ""}`}
                  key={opcion.id}
                  type="button"
                  aria-pressed={rol === opcion.id}
                  onClick={() => {
                    setRol(opcion.id);
                    setError("");
                  }}
                >
                  <span className="rol-sello" aria-hidden="true">{opcion.iniciales}</span>
                  <span className="rol-texto">
                    <strong>{opcion.titulo}</strong>
                    <small>{opcion.descripcion}</small>
                  </span>
                  <span className="marca-seleccion" aria-hidden="true" />
                </button>
              ))}
            </div>
          </fieldset>

          {rol && (
            <div className="campo-nombre">
              <label htmlFor="nombre-usuario">Nombre de usuario</label>
              <div className="entrada-con-prefijo">
                <span aria-hidden="true">@</span>
                <input
                  autoComplete="nickname"
                  id="nombre-usuario"
                  maxLength={24}
                  minLength={2}
                  onChange={(evento) => setNombre(evento.target.value)}
                  pattern="[\p{L}\p{N} _\x2d]{2,24}"
                  placeholder="Ej. Lira del Norte"
                  required
                  value={nombre}
                />
              </div>
              <small>De 2 a 24 caracteres. Tu perfil y datos se guardan en este dispositivo.</small>
            </div>
          )}

          {error && <p className="mensaje-error" role="alert">{error}</p>}

          <button className="boton-principal" disabled={!rol || cargando} type="submit">
            {cargando ? "Preparando perfil..." : "Entrar a la mesa"}
            <span aria-hidden="true">&#8594;</span>
          </button>
          <p className="nota-privacidad">Sesion guardada localmente en este dispositivo.</p>
        </form>
      </section>
    );
  }

  return (
    <main className="escena">
      <div className="luz-ambiente" aria-hidden="true" />
      {pantalla !== "salon" && (
        <header className="barra-superior">
          <a className="marca" href="#inicio" aria-label="Guild, inicio">
            <span className="marca-sello">G</span>
            <span>Guild</span>
          </a>
          <span className="estado-local"><i /> Mesa local</span>
        </header>
      )}

      <SistemaTransiciones
        pantallaActiva={pantalla}
        direccion={direccionTransicion}
        renderizarPantalla={renderizarPantalla}
      />

      <footer className="pie">
        <span>GUILD <b>/</b> {nombresHabitacion[pantalla]}</span>
        <span>Una mesa, muchas historias</span>
      </footer>
    </main>
  );
}
