import { useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";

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

export default function App() {
  const [rol, setRol] = useState(null);
  const [nombre, setNombre] = useState("");
  const [perfil, setPerfil] = useState(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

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
      setPerfil(perfilCreado);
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
  }

  const rolActual = roles.find((opcion) => opcion.id === rol);

  return (
    <main className="escena">
      <div className="luz-ambiente" aria-hidden="true" />
      <header className="barra-superior">
        <a className="marca" href="#inicio" aria-label="Guild, inicio">
          <span className="marca-sello">G</span>
          <span>Guild</span>
        </a>
        <span className="estado-local"><i /> Mesa local</span>
      </header>

      <section className="contenido" id="inicio">
        <div className="introduccion">
          <p className="sobretitulo">La mesa esta por abrir</p>
          <h1>{perfil ? "Bienvenido a la mesa" : "Toma tu lugar"}</h1>
          <p className="bajada">
            {perfil
              ? "Tu perfil local esta listo para esta sesion."
              : "Elige como participar y con que nombre te conoceran."}
          </p>
        </div>

        {perfil ? (
          <section className="perfil-listo" aria-live="polite">
            <span className="perfil-insignia">{rolActual?.iniciales}</span>
            <div>
              <p className="etiqueta">{rolActual?.titulo}</p>
              <h2>{perfil.nombre_usuario}</h2>
            </div>
            <button className="boton-secundario" onClick={volverAlInicio}>
              Cambiar perfil
            </button>
          </section>
        ) : (
          <form className="formulario" onSubmit={iniciarSesion}>
            <fieldset className="seleccion-rol">
              <legend>Como participas hoy?</legend>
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
                <small>De 2 a 24 caracteres. No necesitas crear una cuenta.</small>
              </div>
            )}

            {error && <p className="mensaje-error" role="alert">{error}</p>}

            <button className="boton-principal" disabled={!rol || cargando} type="submit">
              {cargando ? "Preparando perfil..." : "Entrar a la mesa"}
              <span aria-hidden="true">&#8594;</span>
            </button>
            <p className="nota-privacidad">Perfil temporal, sin registro ni cuenta.</p>
          </form>
        )}
      </section>

      <footer className="pie">
        <span>GUILD <b>/</b> SALA DE ENTRADA</span>
        <span>Una mesa, muchas historias</span>
      </footer>
    </main>
  );
}
