import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { solicitarApi } from "../api";
import ImagenProyecto, { guardarImagenProyecto } from "../componentes/imagenproyecto";
import "./paginaPerfilUsuario.scss";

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
  onDejarDeSerDm,
  onSincronizarBidireccional,
  onImportarDatos,
  onVolverLobby,
}) {
  const [pestana, setPestana] = useState("info");

  // Estado del formulario "Mi informacion"
  const [nombreUsuario, setNombreUsuario] = useState(perfil?.nombre_usuario || "");
  const [email, setEmail] = useState(perfil?.email || "");
  const [fotoPerfil, setFotoPerfil] = useState(perfil?.fotoPerfil || perfil?.retrato || "");
  const [imagenCrudaRecorte, setImagenCrudaRecorte] = useState(null);
  const [zoomRecorte, setZoomRecorte] = useState(1);
  const [desplazamientoRecorte, setDesplazamientoRecorte] = useState({ x: 0, y: 0 });
  const [tamanoImagenRecorte, setTamanoImagenRecorte] = useState(null);
  const [guardandoFoto, setGuardandoFoto] = useState(false);
  const inputFotoRef = useRef(null);
  const imgRecorteRef = useRef(null);
  const inicioArrastreFotoRef = useRef(null);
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

  function manejarSeleccionFoto(evento) {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => {
      if (typeof lector.result === "string") {
        setImagenCrudaRecorte(lector.result);
        setZoomRecorte(1);
        setDesplazamientoRecorte({ x: 0, y: 0 });
        setTamanoImagenRecorte(null);
      }
    };
    lector.readAsDataURL(archivo);
  }

  function iniciarArrastreFoto(evento) {
    evento.currentTarget.setPointerCapture(evento.pointerId);
    inicioArrastreFotoRef.current = {
      mouseX: evento.clientX,
      mouseY: evento.clientY,
      x: desplazamientoRecorte.x,
      y: desplazamientoRecorte.y,
    };
  }

  function moverArrastreFoto(evento) {
    if (!inicioArrastreFotoRef.current) return;
    setDesplazamientoRecorte({
      x: inicioArrastreFotoRef.current.x + (evento.clientX - inicioArrastreFotoRef.current.mouseX),
      y: inicioArrastreFotoRef.current.y + (evento.clientY - inicioArrastreFotoRef.current.mouseY),
    });
  }

  function finalizarArrastreFoto() {
    inicioArrastreFotoRef.current = null;
  }

  async function aplicarRecorteFoto() {
    const img = imgRecorteRef.current;
    if (!img || !img.naturalWidth || !tamanoImagenRecorte) return;
    const TAMANO_VISOR = 240;
    const TAMANO_SALIDA = 256;
    const canvas = document.createElement("canvas");
    canvas.width = TAMANO_SALIDA;
    canvas.height = TAMANO_SALIDA;
    const ctx = canvas.getContext("2d");

    const anchoDibujo = tamanoImagenRecorte.ancho * zoomRecorte;
    const altoDibujo = tamanoImagenRecorte.alto * zoomRecorte;
    const factorSalida = TAMANO_SALIDA / TAMANO_VISOR;
    const dx = (TAMANO_VISOR - anchoDibujo) / 2 + desplazamientoRecorte.x;
    const dy = (TAMANO_VISOR - altoDibujo) / 2 + desplazamientoRecorte.y;

    ctx.clearRect(0, 0, TAMANO_SALIDA, TAMANO_SALIDA);
    ctx.drawImage(
      img,
      dx * factorSalida,
      dy * factorSalida,
      anchoDibujo * factorSalida,
      altoDibujo * factorSalida,
    );

    const dataUrl = canvas.toDataURL("image/png");
    setGuardandoFoto(true);
    try {
      const ruta = await guardarImagenProyecto(dataUrl);
      setFotoPerfil(ruta);
      await onActualizarPerfil({ fotoPerfil: ruta });
      setMensajeInfo("Foto de perfil actualizada.");
      setImagenCrudaRecorte(null);
    } catch (error) {
      setErrorInfo(`No se pudo guardar la foto de perfil: ${error.message || error}`);
    } finally {
      setGuardandoFoto(false);
    }
  }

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
        fotoPerfil,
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

      <div className="perfil-credencial-escena">
        <div className={`perfil-credencial-3d ${pestana === "sync" ? "girada" : ""}`}>
          {/* CARA FRONTAL: Documento de identificacion / Mi informacion */}
          <div className="perfil-credencial-cara perfil-credencial-frente">
            <div className="credencial-banda-superior">
              <div className="credencial-banda-titulo">
                <span>CREDENCIAL DEL GREMIO · IDENTIFICACION OFICIAL</span>
                <small>Registro de aventurero y permisos de mesa</small>
              </div>
              <span className="credencial-folio">
                ID #{String(perfil?.id ?? "0001").padStart(4, "0")}
              </span>
            </div>

            <div className="credencial-cuerpo-frente">
              <aside className="credencial-columna-foto">
                <span className="credencial-foto-etiqueta">Foto de perfil</span>
                <button
                  type="button"
                  className="credencial-foto-marco credencial-foto-boton"
                  onClick={() => inputFotoRef.current?.click()}
                  title="Haz clic para subir y recortar tu foto de perfil"
                >
                  {fotoPerfil ? (
                    <ImagenProyecto
                      src={fotoPerfil}
                      alt={`Foto de perfil de ${nombreUsuario || perfil?.nombre_usuario || "usuario"}`}
                      className="credencial-foto-img"
                    />
                  ) : (
                    <span className="credencial-foto-iniciales" aria-hidden="true">
                      {(nombreUsuario || perfil?.nombre_usuario || "AV").slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <span className="credencial-foto-overlay">Elegir retrato</span>
                </button>

                <input
                  ref={inputFotoRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: "none" }}
                  onChange={manejarSeleccionFoto}
                />

                <div className="credencial-sello-miembro">
                  {esDm ? "Acreditado como DM y Jugador" : "Acreditado como Jugador"}
                </div>
              </aside>

              <div className="credencial-columna-datos">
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
            {esDm && typeof onDejarDeSerDm === "function" && (
              <button
                type="button"
                className="boton-secundario"
                onClick={async () => {
                  await onDejarDeSerDm();
                  setMensajeInfo(
                    "Has dejado el perfil de DM. Tus campanias, mesas y recursos se conservaron deshabilitados."
                  );
                }}
                title="Desactiva tu perfil de DM sin eliminar tus campanias ni mesas"
              >
                Dejar de ser DM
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
              <br />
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
            </div>
          </div>

          {/* CARA POSTERIOR (giro 180°): Datos sincronizados */}
          <div className="perfil-credencial-cara perfil-credencial-reverso">
            <div className="credencial-banda-superior">
              <div className="credencial-banda-titulo">
                <span>DATOS SINCRONIZADOS · ARCHIVO DEL GREMIO</span>
                <small>Respaldo local, MySQL y exportacion de registros</small>
              </div>
              <span className="credencial-folio">
                {enLinea ? "EN LINEA" : "OFFLINE"}
              </span>
            </div>

            <div className="credencial-cuerpo-reverso">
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
          </div>
        </div>
      </div>

      {/* Modal de recorte de foto de perfil */}
      {imagenCrudaRecorte &&
        createPortal(
          <div
            className="modal-recorte-perfil-fondo"
            onClick={() => !guardandoFoto && setImagenCrudaRecorte(null)}
          >
            <div
              className="modal-recorte-perfil-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Recortar foto de perfil"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="modal-recorte-perfil-cabecera">
                <h4>Recortar foto de perfil</h4>
                <button
                  type="button"
                  className="modal-recorte-perfil-cerrar"
                  onClick={() => setImagenCrudaRecorte(null)}
                  disabled={guardandoFoto}
                  aria-label="Cerrar recorte"
                >
                  ✕
                </button>
              </header>

              <p className="modal-recorte-perfil-ayuda">
                Arrastra la imagen y ajusta el zoom para encuadrar tu retrato (1:1).
              </p>

              <div
                className="modal-recorte-perfil-visor"
                onPointerDown={iniciarArrastreFoto}
                onPointerMove={moverArrastreFoto}
                onPointerUp={finalizarArrastreFoto}
                onPointerCancel={finalizarArrastreFoto}
              >
                <img
                  ref={imgRecorteRef}
                  src={imagenCrudaRecorte}
                  alt="Vista previa de recorte"
                  draggable={false}
                  onLoad={(e) => {
                    const el = e.currentTarget;
                    const visor = 240;
                    const escala = Math.max(visor / el.naturalWidth, visor / el.naturalHeight);
                    setTamanoImagenRecorte({
                      ancho: el.naturalWidth * escala,
                      alto: el.naturalHeight * escala,
                    });
                  }}
                  style={
                    tamanoImagenRecorte
                      ? {
                          width: `${tamanoImagenRecorte.ancho * zoomRecorte}px`,
                          height: `${tamanoImagenRecorte.alto * zoomRecorte}px`,
                          left: `${(240 - tamanoImagenRecorte.ancho * zoomRecorte) / 2 + desplazamientoRecorte.x}px`,
                          top: `${(240 - tamanoImagenRecorte.alto * zoomRecorte) / 2 + desplazamientoRecorte.y}px`,
                        }
                      : undefined
                  }
                />
              </div>

              <label className="modal-recorte-perfil-zoom">
                <span>Zoom ({Math.round(zoomRecorte * 100)}%)</span>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoomRecorte}
                  onChange={(e) => setZoomRecorte(Number(e.target.value))}
                />
              </label>

              <div className="modal-recorte-perfil-acciones">
                <button
                  type="button"
                  className="boton-secundario"
                  onClick={() => setImagenCrudaRecorte(null)}
                  disabled={guardandoFoto}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="boton-dorado"
                  onClick={aplicarRecorteFoto}
                  disabled={guardandoFoto}
                >
                  {guardandoFoto ? "Guardando..." : "Guardar recorte"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
