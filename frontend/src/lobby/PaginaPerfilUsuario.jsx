import { useEffect, useRef, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { solicitarApi } from "../api";

const COLECCIONES = [
  { clave: "campanias", etiqueta: "Campanias" },
  { clave: "personajes", etiqueta: "Personajes" },
  { clave: "mapas", etiqueta: "Mapas" },
  { clave: "npcs", etiqueta: "NPCs" },
  { clave: "objetos", etiqueta: "Objetos" },
  { clave: "efectosSonidos", etiqueta: "Efectos y sonidos" },
];

function codificarBase64Utf8(texto) {
  const bytes = new TextEncoder().encode(texto);
  let binario = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binario += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binario);
}

function decodificarBase64Utf8(base64) {
  const limpio = base64.replace(/\s+/g, "");
  const binario = window.atob(limpio);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i += 1) {
    bytes[i] = binario.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function obtenerIdNumerico(perfil) {
  const id = Number(perfil?.id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Pagina completa de Perfil de Usuario con pestanas:
 * - Mi informacion (editar nombre, correo, contrasena, biografia)
 * - Datos sincronizados (conteos local vs MySQL, sincronizacion bidireccional,
 *   exportacion en Base64 .txt e importacion desde .txt)
 */
export default function PaginaPerfilUsuario({
  perfil,
  esDm,
  enLinea,
  datosLocales,
  colaPendiente,
  onActualizarPerfil,
  onSolicitarSerDm,
  onSincronizarBidireccional,
  onImportarDatos,
  onVolverLobby,
}) {
  const [pestana, setPestana] = useState("info");

  // Estado del formulario "Mi informacion"
  const [nombreUsuario, setNombreUsuario] = useState(perfil?.nombre_usuario || "");
  const [email, setEmail] = useState(perfil?.email || "");
  const [biografia, setBiografia] = useState(perfil?.biografia || "");
  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [mensajeInfo, setMensajeInfo] = useState("");
  const [errorInfo, setErrorInfo] = useState("");

  // Estado de "Datos sincronizados"
  const [datosMysql, setDatosMysql] = useState(null);
  const [cargandoMysql, setCargandoMysql] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);
  const [mensajeSync, setMensajeSync] = useState("");
  const [errorSync, setErrorSync] = useState("");
  const inputArchivoRef = useRef(null);

  useEffect(() => {
    setNombreUsuario(perfil?.nombre_usuario || "");
    setEmail(perfil?.email || "");
    setBiografia(perfil?.biografia || "");
  }, [perfil]);

  async function consultarDatosMysql() {
    if (!enLinea || (!isTauri() && !import.meta.env.DEV)) {
      setDatosMysql(null);
      return null;
    }
    setCargandoMysql(true);
    setErrorSync("");
    try {
      const usuarioId = obtenerIdNumerico(perfil);
      const escritorio = isTauri();
      const entradas = await Promise.all(
        COLECCIONES.map(async ({ clave }) => {
          const filas = escritorio
            ? await invoke("listar_entidades_mysql", {
                coleccion: clave,
                usuarioId: clave === "campanias" ? null : usuarioId,
                nombreUsuario: clave === "campanias" ? null : perfil.nombre_usuario,
              })
            : await solicitarApi(
                `/entities/${clave}${
                  clave === "campanias"
                    ? ""
                    : `?${usuarioId != null ? `usuarioId=${usuarioId}&` : ""}nombreUsuario=${encodeURIComponent(
                        perfil.nombre_usuario
                      )}`
                }`,
                undefined,
                "GET"
              );
          return [clave, filas.map((f) => JSON.parse(f))];
        })
      );
      const resultado = Object.fromEntries(entradas);
      setDatosMysql(resultado);
      return resultado;
    } catch (err) {
      setErrorSync(`No se pudo consultar MySQL: ${String(err.message || err)}`);
      return null;
    } finally {
      setCargandoMysql(false);
    }
  }

  useEffect(() => {
    if (pestana === "sync") {
      consultarDatosMysql();
    }
  }, [pestana, enLinea]);

  // Calcular conteos por coleccion:
  // - soloLocal: registros en datosLocales que no existen en MySQL (o estan en colaPendiente)
  // - soloMysql: registros en MySQL que no existen en datosLocales
  const resumenColecciones = COLECCIONES.map(({ clave, etiqueta }) => {
    const listaLocal = datosLocales?.[clave] || [];
    const listaRemota = datosMysql?.[clave] || [];
    const idsLocales = new Set(listaLocal.map((item) => String(item.id)));
    const idsRemotos = new Set(listaRemota.map((item) => String(item.id)));

    const pendientesCola = (colaPendiente || []).filter((item) => item.coleccion === clave).length;
    const soloLocal = datosMysql
      ? listaLocal.filter((item) => !idsRemotos.has(String(item.id))).length
      : pendientesCola;
    const soloMysql = datosMysql
      ? listaRemota.filter((item) => !idsLocales.has(String(item.id))).length
      : 0;

    return {
      clave,
      etiqueta,
      totalLocal: listaLocal.length,
      totalMysql: listaRemota.length,
      soloLocal: Math.max(soloLocal, pendientesCola),
      soloMysql,
    };
  });

  const totalSoloLocal = resumenColecciones.reduce((acc, item) => acc + item.soloLocal, 0);
  const totalSoloMysql = resumenColecciones.reduce((acc, item) => acc + item.soloMysql, 0);

  async function manejarGuardarPerfil(evento) {
    evento.preventDefault();
    setMensajeInfo("");
    setErrorInfo("");

    const nombreLimpio = nombreUsuario.trim();
    const emailLimpio = email.trim().toLowerCase();
    if (nombreLimpio.length < 2) {
      setErrorInfo("El nombre de usuario debe tener al menos 2 caracteres.");
      return;
    }
    if (!emailLimpio || !emailLimpio.includes("@")) {
      setErrorInfo("Ingresa un correo electronico valido.");
      return;
    }
    if (nuevaContrasena) {
      if (nuevaContrasena.length < 8) {
        setErrorInfo("La nueva contrasena debe tener al menos 8 caracteres.");
        return;
      }
      if (nuevaContrasena !== confirmarContrasena) {
        setErrorInfo("Las contrasenas no coinciden.");
        return;
      }
    }

    try {
      await onActualizarPerfil({
        nombre_usuario: nombreLimpio,
        email: emailLimpio,
        biografia: biografia.trim(),
        ...(nuevaContrasena ? { nuevaContrasena } : {}),
      });
      setNuevaContrasena("");
      setConfirmarContrasena("");
      setMensajeInfo("Datos del perfil actualizados correctamente.");
    } catch (err) {
      setErrorInfo(String(err.message || err));
    }
  }

  async function manejarSincronizarAmbos() {
    setSincronizando(true);
    setMensajeSync("");
    setErrorSync("");
    try {
      const remotos = (await consultarDatosMysql()) || datosMysql || {};
      const resultado = await onSincronizarBidireccional(remotos);
      await consultarDatosMysql();
      setMensajeSync(
        `Sincronizacion completada: ${resultado.subidos} subido(s) a MySQL y ${resultado.descargados} descargado(s) a local.`
      );
    } catch (err) {
      setErrorSync(`Error al sincronizar: ${String(err.message || err)}`);
    } finally {
      setSincronizando(false);
    }
  }

  function manejarExportarBase64() {
    setMensajeSync("");
    setErrorSync("");
    try {
      const paquete = {
        formato: "GUILD_BACKUP_V1",
        exportadoEn: new Date().toISOString(),
        usuario: perfil?.nombre_usuario || "usuario",
        datos: {
          campanias: datosLocales?.campanias || [],
          personajes: datosLocales?.personajes || [],
          mapas: datosLocales?.mapas || [],
          npcs: datosLocales?.npcs || [],
          objetos: datosLocales?.objetos || [],
          efectosSonidos: datosLocales?.efectosSonidos || [],
        },
      };
      const contenidoBase64 = codificarBase64Utf8(JSON.stringify(paquete));
      const blob = new Blob([contenidoBase64], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement("a");
      const fecha = new Date().toISOString().slice(0, 10);
      enlace.href = url;
      enlace.download = `guild-respaldo-${(perfil?.nombre_usuario || "usuario").replace(/\s+/g, "_")}-${fecha}.txt`;
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
      URL.revokeObjectURL(url);
      setMensajeSync("Respaldo exportado en Base64 (.txt) correctamente.");
    } catch (err) {
      setErrorSync(`Error al exportar: ${String(err.message || err)}`);
    }
  }

  function manejarImportarArchivo(evento) {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo) return;

    setMensajeSync("");
    setErrorSync("");
    const lector = new FileReader();
    lector.onload = async () => {
      try {
        const texto = String(lector.result || "").trim();
        const jsonTexto = decodificarBase64Utf8(texto);
        const paquete = JSON.parse(jsonTexto);
        const datosImportados = paquete?.datos || paquete;
        if (!datosImportados || typeof datosImportados !== "object") {
          throw new Error("El archivo no contiene datos validos de Guild.");
        }
        const totalImportados = await onImportarDatos(datosImportados);
        await consultarDatosMysql();
        setMensajeSync(
          `Importacion completada: ${totalImportados} registro(s) cargados desde "${archivo.name}".`
        );
      } catch (err) {
        setErrorSync(`No se pudo importar el archivo .txt: ${String(err.message || err)}`);
      }
    };
    lector.onerror = () => {
      setErrorSync("No se pudo leer el archivo seleccionado.");
    };
    lector.readAsText(archivo, "utf-8");
  }

  return (
    <section className="crud-seccion perfil-pagina" aria-label="Perfil de usuario">
      <header className="crud-encabezado">
        <div>
          <p className="sobretitulo">Cuenta del aventurero</p>
          <h2>Perfil de {perfil?.nombre_usuario}</h2>
          <p className="bajada">
            Administra tus datos personales, sincroniza entre almacenamiento local y MySQL, o respalda tu informacion.
          </p>
        </div>
        <div className="crud-encabezado-acciones">
          <button type="button" className="boton-secundario" onClick={onVolverLobby}>
            Volver al tablon
          </button>
        </div>
      </header>

      <div className="perfil-tabs" role="tablist" aria-label="Secciones del perfil">
        <button
          type="button"
          role="tab"
          aria-selected={pestana === "info"}
          className={`perfil-tab ${pestana === "info" ? "activo" : ""}`}
          onClick={() => setPestana("info")}
        >
          Mi informacion
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={pestana === "sync"}
          className={`perfil-tab ${pestana === "sync" ? "activo" : ""}`}
          onClick={() => setPestana("sync")}
        >
          Datos sincronizados
          {(totalSoloLocal > 0 || totalSoloMysql > 0) && (
            <span className="perfil-tab-badge">{totalSoloLocal + totalSoloMysql}</span>
          )}
        </button>
      </div>

      {pestana === "info" ? (
        <div className="perfil-panel">
          <div className="perfil-resumen-rol">
            <div>
              <strong>Rol actual:</strong>{" "}
              <span className={`insignia-rol ${esDm ? "rol-dm" : "rol-jugador"}`}>
                {esDm ? "DM / JUGADOR" : "JUGADOR"}
              </span>
            </div>
            {!esDm && typeof onSolicitarSerDm === "function" && (
              <button
                type="button"
                className="boton-dorado"
                onClick={async () => {
                  await onSolicitarSerDm();
                  setMensajeInfo("Ahora cuentas con permisos de Dungeon Master y Jugador.");
                }}
              >
                Solicitar ser DM
              </button>
            )}
          </div>

          <form className="perfil-formulario" onSubmit={manejarGuardarPerfil}>
            <div className="perfil-campos-grid">
              <div className="crud-campo">
                <label htmlFor="perfil-nombre">Nombre de usuario</label>
                <input
                  id="perfil-nombre"
                  type="text"
                  minLength={2}
                  maxLength={32}
                  value={nombreUsuario}
                  onChange={(e) => setNombreUsuario(e.target.value)}
                  required
                />
              </div>

              <div className="crud-campo">
                <label htmlFor="perfil-email">Correo electronico</label>
                <input
                  id="perfil-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="crud-campo">
                <label htmlFor="perfil-pass">Nueva contrasena (opcional)</label>
                <input
                  id="perfil-pass"
                  type="password"
                  minLength={8}
                  placeholder="Dejar vacio para mantener la actual"
                  value={nuevaContrasena}
                  onChange={(e) => setNuevaContrasena(e.target.value)}
                />
              </div>

              <div className="crud-campo">
                <label htmlFor="perfil-pass-confirm">Confirmar nueva contrasena</label>
                <input
                  id="perfil-pass-confirm"
                  type="password"
                  minLength={8}
                  placeholder="Repite la nueva contrasena"
                  value={confirmarContrasena}
                  onChange={(e) => setConfirmarContrasena(e.target.value)}
                />
              </div>
            </div>

            <div className="crud-campo">
              <label htmlFor="perfil-bio">Biografia / Notas del jugador</label>
              <textarea
                id="perfil-bio"
                rows={3}
                placeholder="Estilo de juego, horarios disponibles, preferencias de mesa..."
                value={biografia}
                onChange={(e) => setBiografia(e.target.value)}
              />
            </div>

            {errorInfo && (
              <p className="mensaje-error" role="alert">
                {errorInfo}
              </p>
            )}
            {mensajeInfo && (
              <p className="mensaje-exito" role="status">
                {mensajeInfo}
              </p>
            )}

            <div className="perfil-acciones">
              <button type="submit" className="boton-dorado">
                Guardar cambios del perfil
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="perfil-panel">
          <div className="perfil-sync-resumen">
            <article className="perfil-sync-tarjeta">
              <span>Pendientes de subir (Local &rarr; MySQL)</span>
              <strong>{totalSoloLocal}</strong>
              <small>Registros locales que aun no estan en MySQL</small>
            </article>

            <article className="perfil-sync-tarjeta">
              <span>Pendientes de bajar (MySQL &rarr; Local)</span>
              <strong>{cargandoMysql ? "..." : totalSoloMysql}</strong>
              <small>Registros en MySQL que no existen en local</small>
            </article>

            <article className="perfil-sync-tarjeta">
              <span>Estado de conexion</span>
              <strong>{enLinea ? "En linea" : "Sin conexion"}</strong>
              <small>{datosMysql ? "MySQL consultado" : "Usando datos locales"}</small>
            </article>
          </div>

          <div className="perfil-sync-tabla-wrap">
            <table className="perfil-sync-tabla">
              <thead>
                <tr>
                  <th>Coleccion</th>
                  <th>En Local</th>
                  <th>En MySQL</th>
                  <th>Solo Local</th>
                  <th>Solo MySQL</th>
                </tr>
              </thead>
              <tbody>
                {resumenColecciones.map((fila) => (
                  <tr key={fila.clave}>
                    <td>{fila.etiqueta}</td>
                    <td>{fila.totalLocal}</td>
                    <td>{datosMysql ? fila.totalMysql : "-"}</td>
                    <td className={fila.soloLocal > 0 ? "resaltado-pendiente" : ""}>
                      {fila.soloLocal}
                    </td>
                    <td className={fila.soloMysql > 0 ? "resaltado-remoto" : ""}>
                      {datosMysql ? fila.soloMysql : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {errorSync && (
            <p className="mensaje-error" role="alert">
              {errorSync}
            </p>
          )}
          {mensajeSync && (
            <p className="mensaje-exito" role="status">
              {mensajeSync}
            </p>
          )}

          <div className="perfil-sync-acciones">
            <button
              type="button"
              className="boton-dorado"
              disabled={!enLinea || sincronizando}
              onClick={manejarSincronizarAmbos}
            >
              {sincronizando ? "Sincronizando..." : "Sincronizar ambos sistemas"}
            </button>

            <button
              type="button"
              className="boton-secundario"
              disabled={!enLinea || cargandoMysql}
              onClick={consultarDatosMysql}
            >
              {cargandoMysql ? "Actualizando..." : "Actualizar conteo"}
            </button>

            <button
              type="button"
              className="boton-secundario"
              onClick={manejarExportarBase64}
            >
              Exportar informacion (.txt Base64)
            </button>

            <button
              type="button"
              className="boton-secundario"
              onClick={() => inputArchivoRef.current?.click()}
            >
              Importar informacion (.txt)
            </button>
            <input
              ref={inputArchivoRef}
              type="file"
              accept=".txt,text/plain"
              style={{ display: "none" }}
              onChange={manejarImportarArchivo}
            />
          </div>
        </div>
      )}
    </section>
  );
}
