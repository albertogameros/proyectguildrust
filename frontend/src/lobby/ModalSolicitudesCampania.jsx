import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import ImagenProyecto from "../componentes/imagenproyecto";
import "./modalSolicitudesCampania.scss";

function resolverPersonajeSolicitud(usuario, campania, personajes = []) {
  const objetivo = String(usuario || "").trim().toLowerCase();
  if (!objetivo || !Array.isArray(personajes)) return { nombrePersonaje: "", imagenPersonaje: "" };

  const delJugador = personajes.filter((pj) => {
    const duenio = String(pj.nombreUsuario || pj.usuario || pj.creador || "").trim().toLowerCase();
    return duenio === objetivo;
  });
  if (delJugador.length === 0) return { nombrePersonaje: "", imagenPersonaje: "" };

  const enCampania = delJugador.find(
    (pj) =>
      Array.isArray(pj.campaniasDedicadas) &&
      pj.campaniasDedicadas.some(
        (c) => String(c || "").trim().toLowerCase() === String(campania?.nombre || "").trim().toLowerCase(),
      ),
  );
  const elegido = enCampania || delJugador[0];
  return {
    nombrePersonaje: elegido.nombre || "",
    imagenPersonaje: elegido.retrato || elegido.imagen || "",
  };
}

function formatearFecha(iso) {
  if (!iso) return "Reciente";
  try {
    return new Date(iso).toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "Reciente";
  }
}

/**
 * Modal de gestion de solicitudes de union a una campania (exclusivo para el DM).
 * Muestra cartas de identificacion de cada jugador con menu contextual radial
 * (check verde aceptar / tacha roja rechazar) y animacion de sello en un div de marca.
 */
export default function ModalSolicitudesCampania({
  campania,
  personajes = [],
  onActualizarSolicitudes,
  onCerrar,
}) {
  const [menuRadial, setMenuRadial] = useState(null);
  const [animandoId, setAnimandoId] = useState(null);

  // Cerrar menu radial o modal con Escape / clic fuera
  useEffect(() => {
    const alPresionar = (e) => {
      if (e.key === "Escape") {
        if (menuRadial) setMenuRadial(null);
        else onCerrar();
      }
    };
    const alClicVentana = () => setMenuRadial(null);
    window.addEventListener("keydown", alPresionar);
    window.addEventListener("click", alClicVentana);
    return () => {
      window.removeEventListener("keydown", alPresionar);
      window.removeEventListener("click", alClicVentana);
    };
  }, [menuRadial, onCerrar]);

  // Construye la lista normalizada de solicitudes (combinando campania.solicitudes y jugadoresInscritos previos)
  const solicitudes = useMemo(() => {
    const listaBase = Array.isArray(campania?.solicitudes) ? campania.solicitudes : [];
    const inscritos = Array.isArray(campania?.jugadoresInscritos) ? campania.jugadoresInscritos : [];
    const mapa = new Map();

    for (const sol of listaBase) {
      const usuario = String(sol?.usuario || "").trim();
      if (!usuario) continue;
      const pj = resolverPersonajeSolicitud(usuario, campania, personajes);
      mapa.set(usuario.toLowerCase(), {
        id: sol.id || `sol-${usuario.toLowerCase()}`,
        usuario,
        correo: sol.correo || "",
        personaje: sol.personaje || pj.nombrePersonaje || "",
        imagen: sol.imagen || pj.imagenPersonaje || "",
        fecha: sol.fecha || "",
        estado: sol.estado || "PENDIENTE",
      });
    }

    for (const entrada of inscritos) {
      const usuario =
        typeof entrada === "string"
          ? entrada.trim()
          : String(entrada?.usuario || entrada?.nombre || "").trim();
      if (!usuario || mapa.has(usuario.toLowerCase())) continue;
      const pj = resolverPersonajeSolicitud(usuario, campania, personajes);
      mapa.set(usuario.toLowerCase(), {
        id: `sol-${usuario.toLowerCase()}`,
        usuario,
        correo: "",
        personaje: pj.nombrePersonaje || "",
        imagen: pj.imagenPersonaje || "",
        fecha: "",
        estado: "PENDIENTE",
      });
    }

    return Array.from(mapa.values());
  }, [campania, personajes]);

  function abrirMenuRadial(evento, solicitud) {
    evento.preventDefault();
    evento.stopPropagation();
    const margen = 76;
    const x = Math.min(Math.max(evento.clientX, margen), window.innerWidth - margen);
    const y = Math.min(Math.max(evento.clientY, margen), window.innerHeight - margen);
    setMenuRadial({ solicitud, x, y });
  }

  function resolverSolicitud(solicitudObjetivo, nuevoEstado) {
    setMenuRadial(null);
    setAnimandoId(solicitudObjetivo.id);

    const actualizadas = solicitudes.map((s) =>
      s.id === solicitudObjetivo.id ? { ...s, estado: nuevoEstado } : s,
    );

    const inscritosSet = new Set(
      (Array.isArray(campania?.jugadoresInscritos) ? campania.jugadoresInscritos : []).filter(
        (u) => typeof u === "string",
      ),
    );
    if (nuevoEstado === "ACEPTADA") {
      inscritosSet.add(solicitudObjetivo.usuario);
    } else if (nuevoEstado === "RECHAZADA") {
      inscritosSet.delete(solicitudObjetivo.usuario);
    }

    onActualizarSolicitudes(actualizadas, Array.from(inscritosSet));

    window.setTimeout(() => {
      setAnimandoId((actual) => (actual === solicitudObjetivo.id ? null : actual));
    }, 650);
  }

  const contenido = (
    <div className="modal-solicitudes-fondo" onClick={onCerrar}>
      <div
        className="modal-solicitudes-contenedor"
        role="dialog"
        aria-modal="true"
        aria-label={`Solicitudes de ${campania?.nombre || "campania"}`}
        onClick={(e) => {
          e.stopPropagation();
          if (menuRadial) setMenuRadial(null);
        }}
      >
        <header className="modal-solicitudes-cabecera">
          <div className="modal-solicitudes-titulo-bloque">
            <h3>Solicitudes de ingreso</h3>
            <span className="modal-solicitudes-subtitulo">{campania?.nombre}</span>
          </div>
          <button
            type="button"
            className="modal-solicitudes-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar modal de solicitudes"
          >
            ✕
          </button>
        </header>

        <div className="modal-solicitudes-barra-info">
          <span>
            Haz <strong>clic derecho</strong> sobre cualquier carta de identificacion para aceptar o
            rechazar la solicitud.
          </span>
          <span className="modal-solicitudes-contador">{solicitudes.length} solicitudes</span>
        </div>

        <div className="modal-solicitudes-cuerpo">
          {solicitudes.length === 0 ? (
            <div className="modal-solicitudes-vacio">
              Aun no hay solicitudes de jugadores para esta campania.
            </div>
          ) : (
            <div className="solicitudes-cartas-grid">
              {solicitudes.map((sol) => {
                const esAceptada = sol.estado === "ACEPTADA";
                const esRechazada = sol.estado === "RECHAZADA";
                const animando = animandoId === sol.id;

                return (
                  <article
                    key={sol.id}
                    className={`carta-identificacion ${
                      esAceptada ? "estado-aceptada" : esRechazada ? "estado-rechazada" : ""
                    }`}
                    onContextMenu={(e) => abrirMenuRadial(e, sol)}
                    title="Clic derecho para aceptar o rechazar"
                  >
                    {/* Div de marca / sello arriba de la solicitud */}
                    {(esAceptada || esRechazada) && (
                      <div
                        className={`solicitud-marca ${
                          esAceptada ? "sello-verde" : "sello-rojo"
                        } ${animando ? "sello-animar" : ""}`}
                        aria-label={esAceptada ? "Solicitud aceptada" : "Solicitud rechazada"}
                      >
                        <span className="solicitud-marca-icono">{esAceptada ? "✓" : "✕"}</span>
                        <span className="solicitud-marca-texto">
                          {esAceptada ? "ACEPTADA" : "RECHAZADA"}
                        </span>
                      </div>
                    )}

                    <div className="carta-id-banda">
                      <span className="carta-id-etiqueta">IDENTIFICACION DE AVENTURERO</span>
                      <span className="carta-id-fecha">{formatearFecha(sol.fecha)}</span>
                    </div>

                    <div className="carta-id-contenido">
                      <div className="carta-id-foto-marco">
                        {sol.imagen ? (
                          <ImagenProyecto
                            src={sol.imagen}
                            alt={sol.personaje || sol.usuario}
                            className="carta-id-foto"
                          />
                        ) : (
                          <div className="carta-id-foto-vacia" aria-hidden="true">
                            {sol.usuario.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="carta-id-datos">
                        <div className="carta-id-campo">
                          <small>Jugador</small>
                          <strong>{sol.usuario}</strong>
                        </div>
                        <div className="carta-id-campo">
                          <small>Personaje</small>
                          <span>{sol.personaje || "Sin personaje asignado"}</span>
                        </div>
                        {sol.correo && (
                          <div className="carta-id-campo">
                            <small>Contacto</small>
                            <span>{sol.correo}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="carta-id-pie">
                      <span className="carta-id-estado-texto">
                        Estado:{" "}
                        <strong>
                          {esAceptada ? "Aceptada" : esRechazada ? "Rechazada" : "Pendiente"}
                        </strong>
                      </span>
                      <span className="carta-id-pista">Clic derecho</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Menu contextual radial (Aceptar / Rechazar) */}
      {menuRadial && (
        <div
          className="menu-radial-solicitud"
          style={{ left: `${menuRadial.x}px`, top: `${menuRadial.y}px` }}
          role="menu"
          aria-label={`Acciones para solicitud de ${menuRadial.solicitud.usuario}`}
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="menu-radial-centro" aria-hidden="true" />
          <button
            type="button"
            role="menuitem"
            className="menu-radial-opcion opcion-aceptar"
            onClick={() => resolverSolicitud(menuRadial.solicitud, "ACEPTADA")}
            title="Aceptar solicitud"
            aria-label="Aceptar solicitud"
          >
            <span className="menu-radial-simbolo">✓</span>
            <span className="menu-radial-etiqueta">Aceptar</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="menu-radial-opcion opcion-rechazar"
            onClick={() => resolverSolicitud(menuRadial.solicitud, "RECHAZADA")}
            title="Rechazar solicitud"
            aria-label="Rechazar solicitud"
          >
            <span className="menu-radial-simbolo">✕</span>
            <span className="menu-radial-etiqueta">Rechazar</span>
          </button>
        </div>
      )}
    </div>
  );

  return createPortal(contenido, document.body);
}
