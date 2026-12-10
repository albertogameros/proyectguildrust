import { useEffect, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import PuertaBienvenida from "./componentes/PuertaBienvenida";
import VistaLobby from "./lobby/VistaLobby";
import VistaInvitacionCampania from "./lobby/VistaInvitacionCampania";
import {
  CLAVE_CAMPANIAS_STORAGE,
  CLAVE_INVITACION_PENDIENTE,
  extraerTokenInvitacionDeUrl,
  limpiarParametroInvitacionDeUrl,
} from "./lobby/invitacionesCampania";
import SistemaTransiciones from "./transiciones/SistemaTransiciones";
import { solicitarApi } from "./api";

const CLAVE_CUENTAS_DEV = "guild_cuentas_mysql_dev_v1";
const CLAVE_TOKENS_DEV = "guild_tokens_recuperacion_dev_v1";
const CLAVE_SESION_ACTIVA = "guild_sesion_activa_v1";

const roles = [
  {
    id: "dungeon_master",
    titulo: "Dungeon Master",
    descripcion: "Prepara la historia de campañas, crea el mundo y los personajes de la aventura, además y guia la mesa.",
    iniciales: "DM",
  },
  {
    id: "jugador",
    titulo: "Jugador",
    descripcion: "Entra en la aventura con tu grupo.",
    iniciales: "PJ",
  },
];

const nombresHabitacion = {
  registro: "SALA DE ACCESO",
  bienvenida: "UMBRAL DE LA MESA",
  invitacion: "INVITACION DE CAMPANIA",
  salon: "SALON DEL GREMIO",
};

function cargarJson(clave, defecto) {
  try {
    const raw = window.localStorage.getItem(clave);
    return raw ? JSON.parse(raw) : defecto;
  } catch {
    return defecto;
  }
}

function generarCaptchaSimple() {
  const a = Math.floor(Math.random() * 9) + 1;
  const b = Math.floor(Math.random() * 9) + 1;
  return { a, b, resultado: a + b };
}

export default function App() {
  const sesionInicial = cargarJson(CLAVE_SESION_ACTIVA, null);
  const tokenUrlInicial = extraerTokenInvitacionDeUrl();
  const tokenGuardadoInicial =
    tokenUrlInicial || window.sessionStorage.getItem(CLAVE_INVITACION_PENDIENTE) || "";

  const [tokenInvitacionPendiente, setTokenInvitacionPendiente] = useState(tokenGuardadoInicial);
  const [perfil, setPerfil] = useState(sesionInicial?.perfil ?? null);
  const [pantalla, setPantalla] = useState(() => {
    if (tokenGuardadoInicial) {
      return sesionInicial?.perfil ? "invitacion" : "registro";
    }
    return sesionInicial?.perfil ? sesionInicial.pantalla || "bienvenida" : "registro";
  });
  const [direccionTransicion, setDireccionTransicion] = useState("avanzar");

  // Modo de autenticacion: "login" | "signin" | "recuperar"
  const [modoAuth, setModoAuth] = useState("login");
  const [identificadorLogin, setIdentificadorLogin] = useState("");
  const [contrasenaLogin, setContrasenaLogin] = useState("");

  // SignIn (Registro — todas las cuentas inician como jugador)
  const [usuarioRegistro, setUsuarioRegistro] = useState("");
  const [emailRegistro, setEmailRegistro] = useState("");
  const [contrasenaRegistro, setContrasenaRegistro] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [captcha, setCaptcha] = useState(generarCaptchaSimple);
  const [respuestaCaptcha, setRespuestaCaptcha] = useState("");

  // Recuperacion de contrasena por token unico
  const [emailRecuperacion, setEmailRecuperacion] = useState("");
  const [tokenIngresado, setTokenIngresado] = useState("");
  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [pasoRecuperacion, setPasoRecuperacion] = useState(1);

  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    try {
      if (tokenInvitacionPendiente) {
        window.sessionStorage.setItem(CLAVE_INVITACION_PENDIENTE, tokenInvitacionPendiente);
      } else {
        window.sessionStorage.removeItem(CLAVE_INVITACION_PENDIENTE);
      }
    } catch {
      // Ignorar si sessionStorage no esta disponible
    }
  }, [tokenInvitacionPendiente]);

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

  function limpiarMensajes() {
    setError("");
    setMensajeExito("");
  }

  async function manejarLogin(evento) {
    evento.preventDefault();
    limpiarMensajes();
    setCargando(true);
    try {
      let sesion;
      if (isTauri()) {
        sesion = await invoke("login_usuario", {
          identificador: identificadorLogin,
          contrasena: contrasenaLogin,
        });
      } else if (import.meta.env.DEV) {
        try {
          sesion = await solicitarApi("/auth/login", { identificador: identificadorLogin, contrasena: contrasenaLogin });
        } catch (apiError) {
          if (!apiError.sinConexionApi) throw apiError;
        const cuentas = cargarJson(CLAVE_CUENTAS_DEV, []);
        const idBuscado = identificadorLogin.trim().toLowerCase();
        const encontrada = cuentas.find(
          (c) =>
            (c.nombre_usuario.toLowerCase() === idBuscado || c.email.toLowerCase() === idBuscado) &&
            c.contrasena === contrasenaLogin
        );
        if (!encontrada) {
          throw new Error("Usuario/correo o contrasena incorrectos.");
        }
        sesion = {
          id: encontrada.id,
          nombre_usuario: encontrada.nombre_usuario,
          email: encontrada.email,
          rol: encontrada.rol,
        };
        }
      } else {
        throw new Error("Guild debe iniciarse desde la aplicacion de escritorio.");
      }

      setPerfil(sesion);
      setContrasenaLogin("");
      cambiarPantalla(tokenInvitacionPendiente ? "invitacion" : "bienvenida", "avanzar");
    } catch (err) {
      setError(String(err));
    } finally {
      setCargando(false);
    }
  }

  async function manejarSignIn(evento) {
    evento.preventDefault();
    limpiarMensajes();
    if (contrasenaRegistro.length < 8) {
      setError("La contrasena debe tener al menos 8 caracteres.");
      return;
    }
    if (contrasenaRegistro !== confirmarContrasena) {
      setError("Las contrasenas no coinciden.");
      return;
    }
    if (Number(respuestaCaptcha.trim()) !== captcha.resultado) {
      setError("Verificacion Captcha incorrecta. Intenta de nuevo.");
      setCaptcha(generarCaptchaSimple());
      setRespuestaCaptcha("");
      return;
    }

    setCargando(true);
    try {
      let sesion;
      if (isTauri()) {
        sesion = await invoke("sign_in_usuario", {
          nombreUsuario: usuarioRegistro,
          email: emailRegistro,
          contrasena: contrasenaRegistro,
          rol: "jugador",
        });
      } else if (import.meta.env.DEV) {
        try {
          sesion = await solicitarApi("/auth/register", { nombreUsuario: usuarioRegistro, email: emailRegistro, contrasena: contrasenaRegistro, rol: "jugador" });
        } catch (apiError) {
          if (!apiError.sinConexionApi) throw apiError;
        const cuentas = cargarJson(CLAVE_CUENTAS_DEV, []);
        const userLimpio = usuarioRegistro.trim();
        const emailLimpio = emailRegistro.trim().toLowerCase();
        const duplicado = cuentas.some(
          (c) =>
            c.nombre_usuario.toLowerCase() === userLimpio.toLowerCase() ||
            c.email.toLowerCase() === emailLimpio
        );
        if (duplicado) {
          throw new Error("Ya existe una cuenta con ese usuario o correo electronico.");
        }
        const nueva = {
          id: `usr-${Date.now()}`,
          nombre_usuario: userLimpio,
          email: emailLimpio,
          contrasena: contrasenaRegistro,
          rol: "jugador",
        };
        window.localStorage.setItem(CLAVE_CUENTAS_DEV, JSON.stringify([nueva, ...cuentas]));
        sesion = {
          id: nueva.id,
          nombre_usuario: nueva.nombre_usuario,
          email: nueva.email,
          rol: nueva.rol,
        };
        }
      } else {
        throw new Error("Guild debe iniciarse desde la aplicacion de escritorio.");
      }

      setPerfil(sesion);
      setContrasenaRegistro("");
      setConfirmarContrasena("");
      setRespuestaCaptcha("");
      setCaptcha(generarCaptchaSimple());
      cambiarPantalla(tokenInvitacionPendiente ? "invitacion" : "bienvenida", "avanzar");
    } catch (err) {
      setError(String(err));
    } finally {
      setCargando(false);
    }
  }

  async function manejarSolicitarRecuperacion(evento) {
    evento.preventDefault();
    limpiarMensajes();
    setCargando(true);
    try {
      if (isTauri()) {
        await invoke("solicitar_recuperacion", { email: emailRecuperacion });
        setMensajeExito(
          "Se envio un correo con tu token unico de restablecimiento (valido 30 min)."
        );
      } else if (import.meta.env.DEV) {
        try {
          await solicitarApi("/auth/recovery", { email: emailRecuperacion });
          setMensajeExito("Se genero la recuperacion. Revisa el correo configurado para la cuenta.");
          setPasoRecuperacion(2);
          return;
        } catch (apiError) {
          if (!apiError.sinConexionApi) throw apiError;
        const cuentas = cargarJson(CLAVE_CUENTAS_DEV, []);
        const emailLimpio = emailRecuperacion.trim().toLowerCase();
        const cuenta = cuentas.find((c) => c.email.toLowerCase() === emailLimpio);
        if (!cuenta) {
          throw new Error("No existe ninguna cuenta registrada con ese correo.");
        }
        const tokenUnico =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `tok-${Date.now()}`;
        const tokens = cargarJson(CLAVE_TOKENS_DEV, []);
        window.localStorage.setItem(
          CLAVE_TOKENS_DEV,
          JSON.stringify([
            { token: tokenUnico, email: emailLimpio, usado: false },
            ...tokens,
          ])
        );
        setMensajeExito(
          `Correo de recuperacion simulado (DEV). Token unico generado: ${tokenUnico}`
        );
        }
      }
      setPasoRecuperacion(2);
    } catch (err) {
      setError(String(err));
    } finally {
      setCargando(false);
    }
  }

  async function manejarConfirmarRestablecimiento(evento) {
    evento.preventDefault();
    limpiarMensajes();
    if (nuevaContrasena.length < 8) {
      setError("La nueva contrasena debe tener al menos 8 caracteres.");
      return;
    }

    setCargando(true);
    try {
      if (isTauri()) {
        await invoke("confirmar_restablecimiento", {
          tokenUnico: tokenIngresado,
          nuevaContrasena,
        });
      } else if (import.meta.env.DEV) {
        try {
          await solicitarApi("/auth/reset", { tokenUnico: tokenIngresado, nuevaContrasena });
        } catch (apiError) {
          if (!apiError.sinConexionApi) throw apiError;
        const tokens = cargarJson(CLAVE_TOKENS_DEV, []);
        const encontrado = tokens.find(
          (t) => t.token === tokenIngresado.trim() && !t.usado
        );
        if (!encontrado) {
          throw new Error("Token invalido o ya utilizado.");
        }
        const cuentas = cargarJson(CLAVE_CUENTAS_DEV, []);
        const actualizadas = cuentas.map((c) =>
          c.email.toLowerCase() === encontrado.email
            ? { ...c, contrasena: nuevaContrasena }
            : c
        );
        window.localStorage.setItem(CLAVE_CUENTAS_DEV, JSON.stringify(actualizadas));
        window.localStorage.setItem(
          CLAVE_TOKENS_DEV,
          JSON.stringify(
            tokens.map((t) =>
              t.token === encontrado.token ? { ...t, usado: true } : t
            )
          )
        );
        }
      }

      setMensajeExito("Contrasena restablecida correctamente. Ya puedes iniciar sesion.");
      setTokenIngresado("");
      setNuevaContrasena("");
      setPasoRecuperacion(1);
      setModoAuth("login");
    } catch (err) {
      setError(String(err));
    } finally {
      setCargando(false);
    }
  }

  function volverAlInicio() {
    setPerfil(null);
    limpiarMensajes();
    cambiarPantalla("registro", "retroceder");
  }

  async function promoverADm() {
    if (!perfil || perfil.rol === "director_juego") return;
    try {
      if (isTauri()) {
        await invoke("solicitar_rol_dm", { usuarioId: perfil.id });
      } else if (import.meta.env.DEV) {
        try {
          await solicitarApi("/auth/promote", { usuarioId: Number(perfil.id) });
        } catch (apiError) {
          if (!apiError.sinConexionApi) throw apiError;
          const cuentas = cargarJson(CLAVE_CUENTAS_DEV, []);
          const actualizadas = cuentas.map((c) =>
            c.id === perfil.id ? { ...c, rol: "director_juego" } : c
          );
          window.localStorage.setItem(CLAVE_CUENTAS_DEV, JSON.stringify(actualizadas));
        }
        const cuentas = cargarJson(CLAVE_CUENTAS_DEV, []);
        const actualizadas = cuentas.map((c) =>
          c.id === perfil.id ? { ...c, rol: "director_juego" } : c
        );
        window.localStorage.setItem(CLAVE_CUENTAS_DEV, JSON.stringify(actualizadas));
      }
      setPerfil((prev) => (prev ? { ...prev, rol: "director_juego" } : prev));
    } catch (err) {
      setError(String(err));
    }
  }

  async function revocarRolDm() {
    if (!perfil || perfil.rol !== "director_juego") return;
    try {
      if (import.meta.env.DEV) {
        const cuentas = cargarJson(CLAVE_CUENTAS_DEV, []);
        const actualizadas = cuentas.map((c) =>
          c.id === perfil.id ? { ...c, rol: "jugador" } : c
        );
        window.localStorage.setItem(CLAVE_CUENTAS_DEV, JSON.stringify(actualizadas));
      }
      setPerfil((prev) => (prev ? { ...prev, rol: "jugador" } : prev));
    } catch (err) {
      setError(String(err));
    }
  }

  async function actualizarPerfil(cambios) {
    if (!perfil) return;
    const { nuevaContrasena, ...camposPerfil } = cambios;
    try {
      const cuentas = cargarJson(CLAVE_CUENTAS_DEV, []);
      if (cuentas.length > 0) {
        const actualizadas = cuentas.map((c) => {
          if (c.id !== perfil.id && c.email?.toLowerCase() !== perfil.email?.toLowerCase()) {
            return c;
          }
          return {
            ...c,
            nombre_usuario: camposPerfil.nombre_usuario ?? c.nombre_usuario,
            email: camposPerfil.email ?? c.email,
            biografia: camposPerfil.biografia ?? c.biografia,
            ...(nuevaContrasena ? { contrasena: nuevaContrasena } : {}),
          };
        });
        window.localStorage.setItem(CLAVE_CUENTAS_DEV, JSON.stringify(actualizadas));
      }
    } catch {
      // Ignorar errores de localStorage
    }
    setPerfil((prev) => (prev ? { ...prev, ...camposPerfil } : prev));
  }

  function obtenerCampaniaPorToken(token) {
    if (!token) return null;
    const campanias = cargarJson(CLAVE_CAMPANIAS_STORAGE, []);
    return campanias.find((c) => c.tokenInvitacion === token) || null;
  }

  const [campaniaInvitadaRemota, setCampaniaInvitadaRemota] = useState(null);

  useEffect(() => {
    if (!tokenInvitacionPendiente) {
      setCampaniaInvitadaRemota(null);
      return;
    }
    const local = obtenerCampaniaPorToken(tokenInvitacionPendiente);
    if (local) {
      setCampaniaInvitadaRemota(local);
      return;
    }
    let activo = true;
    fetch("/api/entities/campanias")
      .then((res) => (res.ok ? res.json() : []))
      .then((lista) => {
        if (!activo || !Array.isArray(lista)) return;
        const encontrada = lista.find((c) => c?.tokenInvitacion === tokenInvitacionPendiente) || null;
        if (encontrada) {
          setCampaniaInvitadaRemota(encontrada);
        }
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [tokenInvitacionPendiente]);

  function limpiarInvitacionPendiente() {
    setTokenInvitacionPendiente("");
    limpiarParametroInvitacionDeUrl();
  }

  function aceptarInvitacionCampania(campaniaObjetivo) {
    if (!perfil || !campaniaObjetivo) return;
    const campanias = cargarJson(CLAVE_CAMPANIAS_STORAGE, []);
    const usuario = perfil.nombre_usuario;
    const actualizadas = campanias.map((c) => {
      if (c.id !== campaniaObjetivo.id) return c;
      const invitadosPrevios = c.usuariosInvitados || [];
      const yaExiste = invitadosPrevios.some(
        (u) => String(u).toLowerCase() === usuario.toLowerCase()
      );
      const nuevosInvitados = yaExiste ? invitadosPrevios : [...invitadosPrevios, usuario];
      const cupoMaximo = Number(c.cupoMaximo) || 4;
      const actuales = Number(c.jugadoresActuales) || 1;
      const nuevosActuales = yaExiste ? actuales : Math.min(cupoMaximo, actuales + 1);
      return {
        ...c,
        usuariosInvitados: nuevosInvitados,
        jugadoresActuales: nuevosActuales,
        jugadores: `${nuevosActuales}/${cupoMaximo}`,
      };
    });
    try {
      window.localStorage.setItem(CLAVE_CAMPANIAS_STORAGE, JSON.stringify(actualizadas));
    } catch {
      // Ignorar si localStorage no esta disponible
    }
    limpiarInvitacionPendiente();
    cambiarPantalla("salon", "cruzar_puerta");
  }

  const rolActual = roles.find((opcion) => opcion.id === perfil?.rol);

  function renderizarPantalla(pantallaVisible) {
    if (pantallaVisible === "invitacion" && perfil) {
      const campaniaInvitada =
        obtenerCampaniaPorToken(tokenInvitacionPendiente) || campaniaInvitadaRemota;
      return (
        <VistaInvitacionCampania
          campania={campaniaInvitada}
          perfil={perfil}
          onAceptarMision={aceptarInvitacionCampania}
          onIrAlSalon={() => {
            limpiarInvitacionPendiente();
            cambiarPantalla("salon", "avanzar");
          }}
        />
      );
    }

    if (pantallaVisible === "bienvenida" && perfil) {
      return (
        <section className="bienvenida-posada" id="inicio">
          <aside className="cartel-posada-bienvenida" aria-label="Cartel de bienvenida">
            <p className="sobretitulo">Posada del Gremio</p>
            <h1>Bienvenido, {perfil.nombre_usuario}</h1>
            <p>Toca la puerta para entrar a la mesa.</p>
            <button className="boton-secundario" onClick={volverAlInicio} type="button">
              Cerrar sesion
            </button>
          </aside>

          <PuertaBienvenida onEntrar={() => cambiarPantalla("salon", "cruzar_puerta")} />
        </section>
      );
    }

    if (pantallaVisible === "salon" && perfil) {
      return (
        <VistaLobby
          key={perfil.id || "sesion"}
          perfil={perfil}
          onActualizarPerfil={actualizarPerfil}
          onSolicitarSerDm={promoverADm}
          onDejarDeSerDm={revocarRolDm}
          onCerrarSesion={volverAlInicio}
          onVolverBienvenida={() => cambiarPantalla("bienvenida", "retroceder")}
        />
      );
    }

    return (
      <section className="contenido" id="inicio">
        <div className="introduccion">
          <p className="sobretitulo">Acceso de cuentas (MySQL)</p>
          {tokenInvitacionPendiente && (
            <p className="mensaje-exito" role="status">
              Tienes una invitacion a una campania privada. Inicia sesion o crea una cuenta para
              ver los detalles y aceptar la mision.
            </p>
          )}
          <h1>
            {modoAuth === "login"
              ? "Iniciar sesion"
              : modoAuth === "signin"
                ? "Crear cuenta"
                : "Recuperar contrasena"}
          </h1>
          <p className="bajada">
            {modoAuth === "login"
              ? "Ingresa con tu usuario o correo electronico y contrasena."
              : modoAuth === "signin"
                ? "Registra tu cuenta para guardar personajes y campanias."
                : "Solicita un token unico por correo para restablecer tu contrasena."}
          </p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={modoAuth === "login" ? "activo" : ""}
            onClick={() => {
              setModoAuth("login");
              limpiarMensajes();
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={modoAuth === "signin" ? "activo" : ""}
            onClick={() => {
              setModoAuth("signin");
              limpiarMensajes();
            }}
          >
            SignIn (Registro)
          </button>
          <button
            type="button"
            className={modoAuth === "recuperar" ? "activo" : ""}
            onClick={() => {
              setModoAuth("recuperar");
              limpiarMensajes();
            }}
          >
            Recuperar
          </button>
        </div>

        {modoAuth === "login" && (
          <form className="formulario" onSubmit={manejarLogin}>
            <div className="campo-nombre">
              <label htmlFor="login-id">Usuario o correo electronico</label>
              <div className="entrada-con-prefijo">
                <input
                  id="login-id"
                  type="text"
                  placeholder="Ej. GrimDarkman o correo@ejemplo.com"
                  value={identificadorLogin}
                  onChange={(e) => setIdentificadorLogin(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="campo-nombre">
              <label htmlFor="login-pass">Contrasena</label>
              <div className="entrada-con-prefijo">
                <input
                  id="login-pass"
                  type="password"
                  placeholder="Tu contrasena"
                  value={contrasenaLogin}
                  onChange={(e) => setContrasenaLogin(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && <p className="mensaje-error" role="alert">{error}</p>}
            {mensajeExito && <p className="mensaje-exito" role="status">{mensajeExito}</p>}

            <button className="boton-principal" disabled={cargando} type="submit">
              {cargando ? "Verificando..." : "Entrar a la mesa"}
              <span aria-hidden="true">&#8594;</span>
            </button>
          </form>
        )}

        {modoAuth === "signin" && (
          <form className="formulario" onSubmit={manejarSignIn}>
            <div className="campo-nombre">
              <label htmlFor="reg-usuario">Nombre de usuario</label>
              <div className="entrada-con-prefijo">
                <span aria-hidden="true">@</span>
                <input
                  id="reg-usuario"
                  type="text"
                  minLength={2}
                  maxLength={24}
                  placeholder="Ej. LiraDelNorte"
                  value={usuarioRegistro}
                  onChange={(e) => setUsuarioRegistro(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="campo-nombre">
              <label htmlFor="reg-email">Correo electronico</label>
              <div className="entrada-con-prefijo">
                <input
                  id="reg-email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={emailRegistro}
                  onChange={(e) => setEmailRegistro(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="campo-nombre">
              <label htmlFor="reg-pass">Contrasena (minimo 8 caracteres)</label>
              <div className="entrada-con-prefijo">
                <input
                  id="reg-pass"
                  type="password"
                  minLength={8}
                  value={contrasenaRegistro}
                  onChange={(e) => setContrasenaRegistro(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="campo-nombre">
              <label htmlFor="reg-pass2">Confirmar contrasena</label>
              <div className="entrada-con-prefijo">
                <input
                  id="reg-pass2"
                  type="password"
                  minLength={8}
                  value={confirmarContrasena}
                  onChange={(e) => setConfirmarContrasena(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="campo-nombre">
              <label htmlFor="reg-captcha">Verificacion humana (Captcha)</label>
              <div className="captcha-fila">
                <span className="captcha-reto">
                  Cuanto es {captcha.a} + {captcha.b}?
                </span>
                <input
                  id="reg-captcha"
                  type="number"
                  placeholder="Respuesta"
                  value={respuestaCaptcha}
                  onChange={(e) => setRespuestaCaptcha(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="boton-secundario"
                  onClick={() => {
                    setCaptcha(generarCaptchaSimple());
                    setRespuestaCaptcha("");
                  }}
                >
                  Cambiar
                </button>
              </div>
            </div>

            {error && <p className="mensaje-error" role="alert">{error}</p>}

            <button className="boton-principal" disabled={cargando} type="submit">
              {cargando ? "Registrando cuenta..." : "Crear cuenta (SignIn)"}
              <span aria-hidden="true">&#8594;</span>
            </button>
          </form>
        )}

        {modoAuth === "recuperar" && (
          <div className="formulario">
            {pasoRecuperacion === 1 ? (
              <form onSubmit={manejarSolicitarRecuperacion}>
                <div className="campo-nombre">
                  <label htmlFor="rec-email">Correo electronico registrado</label>
                  <div className="entrada-con-prefijo">
                    <input
                      id="rec-email"
                      type="email"
                      placeholder="correo@ejemplo.com"
                      value={emailRecuperacion}
                      onChange={(e) => setEmailRecuperacion(e.target.value)}
                      required
                    />
                  </div>
                </div>
                {error && <p className="mensaje-error" role="alert">{error}</p>}
                {mensajeExito && <p className="mensaje-exito" role="status">{mensajeExito}</p>}
                <button className="boton-principal" disabled={cargando} type="submit">
                  {cargando ? "Enviando correo..." : "Enviar token unico por correo"}
                  <span aria-hidden="true">&#8594;</span>
                </button>
              </form>
            ) : (
              <form onSubmit={manejarConfirmarRestablecimiento}>
                <div className="campo-nombre">
                  <label htmlFor="rec-token">Token unico recibido por correo</label>
                  <div className="entrada-con-prefijo">
                    <input
                      id="rec-token"
                      type="text"
                      placeholder="Pega aqui el token unico"
                      value={tokenIngresado}
                      onChange={(e) => setTokenIngresado(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="campo-nombre">
                  <label htmlFor="rec-pass">Nueva contrasena (minimo 8 caracteres)</label>
                  <div className="entrada-con-prefijo">
                    <input
                      id="rec-pass"
                      type="password"
                      minLength={8}
                      value={nuevaContrasena}
                      onChange={(e) => setNuevaContrasena(e.target.value)}
                      required
                    />
                  </div>
                </div>
                {error && <p className="mensaje-error" role="alert">{error}</p>}
                {mensajeExito && <p className="mensaje-exito" role="status">{mensajeExito}</p>}
                <button className="boton-principal" disabled={cargando} type="submit">
                  {cargando ? "Restableciendo..." : "Confirmar nueva contrasena"}
                  <span aria-hidden="true">&#8594;</span>
                </button>
              </form>
            )}
          </div>
        )}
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
          <span className="estado-local"><i /> MySQL Auth</span>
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
