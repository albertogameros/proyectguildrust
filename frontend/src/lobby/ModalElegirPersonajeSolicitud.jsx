import { useEffect } from "react";
import { createPortal } from "react-dom";
import ImagenProyecto from "../componentes/imagenproyecto";
import "./modalElegirPersonajeSolicitud.scss";

/**
 * Modal transparente para elegir un personaje al solicitar unirse a una campania
 * (o para asignar/cambiar personaje en una solicitud ya enviada).
 */
export default function ModalElegirPersonajeSolicitud({
  campania,
  personajesUsuario = [],
  tienePersonajesHistoria = false,
  modoEdicion = false,
  onSeleccionarPersonaje,
  onEnviarSinPersonaje,
  onCerrar,
}) {
  useEffect(() => {
    const alPresionar = (e) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [onCerrar]);

  const contenido = (
    <div className="modal-personaje-sol-fondo" onClick={onCerrar}>
      <div
        className="modal-personaje-sol-contenedor"
        role="dialog"
        aria-modal="true"
        aria-label={`Elegir personaje para ${campania?.nombre || "campania"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-personaje-sol-cabecera">
          <div>
            <h3>{modoEdicion ? "Elegir personaje para la solicitud" : "Solicitar entrar a la campania"}</h3>
            <p className="modal-personaje-sol-subtitulo">
              {campania?.nombre} — Haz clic en una ficha para{" "}
              {modoEdicion ? "asignar ese personaje" : "enviar tu solicitud con ese personaje"}.
            </p>
          </div>
          <button
            type="button"
            className="modal-personaje-sol-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar selector de personaje"
          >
            ✕
          </button>
        </header>

        {tienePersonajesHistoria && (
          <div className="modal-personaje-sol-aviso-historia">
            Esta campania cuenta con <strong>personajes de historia</strong> propios. El DM te
            asignara tu personaje de historia al aceptar tu solicitud.
          </div>
        )}

        <div className="modal-personaje-sol-cuerpo">
          {!tienePersonajesHistoria && personajesUsuario.length > 0 ? (
            <div className="modal-personaje-sol-rejilla">
              {personajesUsuario.map((pj) => {
                const imagen = pj.imagenUrl || pj.retrato || pj.imagen || "";
                return (
                  <button
                    key={pj.id}
                    type="button"
                    className="ficha-personaje-seleccion"
                    onClick={() => onSeleccionarPersonaje(pj)}
                  >
                    <div className="ficha-pj-sel-imagen-marco">
                      {imagen ? (
                        <ImagenProyecto
                          src={imagen}
                          alt={pj.nombre || "Personaje"}
                          className="ficha-pj-sel-imagen"
                        />
                      ) : (
                        <div className="ficha-pj-sel-iniciales" aria-hidden="true">
                          {(pj.nombre || "PJ").slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <strong className="ficha-pj-sel-nombre">{pj.nombre || "Sin nombre"}</strong>
                    <span className="ficha-pj-sel-meta">
                      {[pj.raza, pj.clase, pj.nivel ? `Nv. ${pj.nivel}` : ""]
                        .filter(Boolean)
                        .join(" · ") || "Aventurero"}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : !tienePersonajesHistoria ? (
            <div className="modal-personaje-sol-vacio">
              Aun no has creado personajes. Puedes enviar tu solicitud sin personaje y elegirlo mas
              tarde desde el menu contextual de la campania.
            </div>
          ) : null}
        </div>

        <footer className="modal-personaje-sol-pie">
          <button type="button" className="btn-sol-cancelar" onClick={onCerrar}>
            Cancelar
          </button>
          {!modoEdicion && (
            <button type="button" className="btn-sol-sin-personaje" onClick={onEnviarSinPersonaje}>
              {tienePersonajesHistoria
                ? "Enviar solicitud (personaje asignado por DM)"
                : "Enviar solicitud sin personaje"}
            </button>
          )}
        </footer>
      </div>
    </div>
  );

  return createPortal(contenido, document.body);
}
