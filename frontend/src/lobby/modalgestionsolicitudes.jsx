import { createPortal } from "react-dom";

export default function ModalGestionSolicitudes({
  campania,
  onAceptarSolicitud,
  onRechazarSolicitud,
  onCerrar,
}) {
  if (!campania) return null;

  const solicitudes = Array.isArray(campania.solicitudesPendientes)
    ? campania.solicitudesPendientes
    : Array.isArray(campania.solicitudes)
      ? campania.solicitudes
      : [];

  return createPortal(
    <div
      className="modal-fondo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div
        className="modal-tarjeta modal-gestion-solicitudes"
        role="dialog"
        aria-modal="true"
        aria-label={`Solicitudes de ${campania.nombre}`}
      >
        <header className="modal-gestion-mesas-cabecera">
          <div>
            <h3>Solicitudes de ingreso</h3>
            <small>{campania.nombre}</small>
          </div>
          <button type="button" className="boton-cerrar-modal" onClick={onCerrar} aria-label="Cerrar">
            ×
          </button>
        </header>

        <div className="gestion-solicitudes-cuerpo">
          {solicitudes.length === 0 ? (
            <p className="gestion-mesas-vacio">No hay solicitudes pendientes en esta campaña.</p>
          ) : (
            <ul className="gestion-solicitudes-lista">
              {solicitudes.map((solicitud, idx) => {
                const usuario =
                  typeof solicitud === "string"
                    ? solicitud
                    : solicitud?.usuario || solicitud?.nombre_usuario || solicitud?.nombre || `Jugador ${idx + 1}`;
                const personaje =
                  typeof solicitud === "object" && solicitud ? solicitud.personaje || "" : "";

                return (
                  <li key={`${usuario}-${idx}`} className="gestion-solicitud-item">
                    <div className="gestion-solicitud-info">
                      <strong>{usuario}</strong>
                      {personaje && <small>Personaje: {personaje}</small>}
                    </div>
                    <div className="gestion-solicitud-acciones">
                      <button
                        type="button"
                        className="boton-primario"
                        onClick={() => onAceptarSolicitud(campania, solicitud)}
                      >
                        Aceptar
                      </button>
                      <button
                        type="button"
                        className="boton-secundario"
                        onClick={() => onRechazarSolicitud(campania, solicitud)}
                      >
                        Rechazar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <footer className="modal-gestion-mesas-pie">
          <button type="button" className="boton-secundario" onClick={onCerrar}>
            Cerrar
          </button>
        </footer>
      </div>
    </div>,
    document.body
  );
}
