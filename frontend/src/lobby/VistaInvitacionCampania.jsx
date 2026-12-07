import { ETIQUETAS_DIFICULTAD } from "./ModalCrearCampania";
import ImagenProyecto from "../componentes/ImagenProyecto";
import "./vistaInvitacionCampania.scss";

const ETIQUETAS_MATERIAL = {
  Solo_manual_jugador: "Solo manual del jugador",
  suplementos_oficiales: "Suplementos oficiales",
  homebrew_permitido: "Homebrew permitido",
  MultiClase_permitida: "Multiclase permitida",
};

/**
 * Vista dedicada de invitacion a una campania privada.
 * Muestra el nombre de la campania como titulo principal, su descripcion,
 * toda la informacion relevante y el boton final "Aceptar Mision".
 */
export default function VistaInvitacionCampania({
  campania,
  perfil,
  onAceptarMision,
  onIrAlSalon,
}) {
  if (!campania) {
    return (
      <main className="invitacion-escena">
        <article className="invitacion-pergamino invitacion-vacia">
          <p className="invitacion-etiqueta">INVITACION AL GREMIO</p>
          <h1>Invitacion no disponible</h1>
          <p className="invitacion-descripcion">
            No se encontro ninguna campania asociada a este enlace o la invitacion ya no esta activa
            en este servidor.
          </p>
          <div className="invitacion-acciones">
            <button type="button" className="invitacion-btn-aceptar" onClick={onIrAlSalon}>
              Ir al Salon del Gremio
            </button>
          </div>
        </article>
      </main>
    );
  }

  const dificultadNum = Math.max(0, Math.min(5, Number(campania.dificultad) || 0));
  const etiquetaDificultad = ETIQUETAS_DIFICULTAD[dificultadNum] || "Principiantes";
  const invitados = campania.usuariosInvitados || [];
  const nombreUsuario = (perfil?.nombre_usuario || "").toLowerCase();
  const esDm = (campania.dm || "").toLowerCase() === nombreUsuario;
  const yaAceptada =
    esDm || invitados.some((u) => String(u).toLowerCase() === nombreUsuario);
  const cupoMaximo = Number(campania.cupoMaximo) || 4;
  const jugadoresActuales = Number(campania.jugadoresActuales) || 1;
  const cupoLleno = !yaAceptada && jugadoresActuales >= cupoMaximo;

  const monedasActivas = [
    campania.monedaElectro ? "Moneda Electro (PE)" : null,
    campania.monedaPlatino ? "Moneda Platino (PP)" : null,
  ].filter(Boolean);

  const materiales = (campania.materialPermitido || []).map(
    (id) => ETIQUETAS_MATERIAL[id] || id
  );

  return (
    <main className="invitacion-escena">
      <article className="invitacion-pergamino">
        <header className="invitacion-cabecera">
          <div className="invitacion-cabecera-fila">
            {campania.imagen && (
              <ImagenProyecto
                className="invitacion-avatar"
                src={campania.imagen}
                alt={`Imagen de ${campania.nombre}`}
              />
            )}
            <div className="invitacion-cabecera-texto">
              <span className="invitacion-etiqueta">INVITACION PRIVADA DE CAMPANIA</span>
              <h1 className="invitacion-titulo">{campania.nombre}</h1>
              <p className="invitacion-subtitulo">
                Convocatoria emitida por el Director de Juego:{" "}
                <strong>{campania.dm || "Director del Gremio"}</strong>
              </p>
            </div>
          </div>
        </header>

        <section className="invitacion-bloque">
          <h2>Descripcion de la aventura</h2>
          <p className="invitacion-descripcion">
            {campania.descripcion || "Sin descripcion registrada."}
          </p>
        </section>

        <section className="invitacion-grid">
          <div className="invitacion-dato">
            <span>Edicion de D&amp;D</span>
            <strong>{campania.edicion || "D&D 5e (2014)"}</strong>
          </div>
          <div className="invitacion-dato">
            <span>Tipo de campania</span>
            <strong>{campania.tipoCampania || "Campana larga"}</strong>
          </div>
          <div className="invitacion-dato">
            <span>Dificultad</span>
            <strong>
              {dificultadNum}/5 - {etiquetaDificultad}
            </strong>
          </div>
          <div className="invitacion-dato">
            <span>Sistema de subida de nivel</span>
            <strong>{campania.sistemaSubidaNivel || "Hitos (Milestones)"}</strong>
          </div>
          <div className="invitacion-dato">
            <span>Horario</span>
            <strong>{campania.horario || "Por definir con el grupo"}</strong>
          </div>
          <div className="invitacion-dato">
            <span>Fecha de inicio</span>
            <strong>{campania.fechaInicioCampania || "Por confirmar"}</strong>
          </div>
          <div className="invitacion-dato">
            <span>Cupo de aventureros</span>
            <strong>
              {jugadoresActuales} / {cupoMaximo}
            </strong>
          </div>
          <div className="invitacion-dato">
            <span>Nivel minimo</span>
            <strong>Nivel {campania.nivelMinimo || 1}</strong>
          </div>
          <div className="invitacion-dato">
            <span>Personajes de historia</span>
            <strong>
              {campania.personajesHistoria
                ? "Si (se asignara personaje de campania)"
                : "No (personaje propio)"}
            </strong>
          </div>
        </section>

        {monedasActivas.length > 0 && (
          <section className="invitacion-bloque">
            <h2>Economia y monedas</h2>
            <div className="invitacion-chips">
              {monedasActivas.map((moneda) => (
                <span className="invitacion-chip" key={moneda}>
                  {moneda}
                </span>
              ))}
            </div>
          </section>
        )}

        {materiales.length > 0 && (
          <section className="invitacion-bloque">
            <h2>Material permitido</h2>
            <div className="invitacion-chips">
              {materiales.map((mat) => (
                <span className="invitacion-chip permitido" key={mat}>
                  {mat}
                </span>
              ))}
            </div>
          </section>
        )}

        {campania.temasSensibles?.length > 0 && (
          <section className="invitacion-bloque">
            <h2>Temas sensibles (advertencias)</h2>
            <div className="invitacion-chips">
              {campania.temasSensibles.map((tema) => (
                <span className="invitacion-chip advertencia" key={tema}>
                  {tema}
                </span>
              ))}
            </div>
          </section>
        )}

        {campania.reglamento && (
          <section className="invitacion-bloque">
            <h2>Reglamento de la partida</h2>
            <p className="invitacion-texto">{campania.reglamento}</p>
          </section>
        )}

        {campania.reglasMuerteDescanso && (
          <section className="invitacion-bloque">
            <h2>Reglas de muerte y descanso</h2>
            <p className="invitacion-texto">{campania.reglasMuerteDescanso}</p>
          </section>
        )}

        <footer className="invitacion-acciones">
          {yaAceptada ? (
            <>
              <p className="invitacion-estado-info">
                Ya formas parte de esta campania como <strong>{perfil?.nombre_usuario}</strong>.
              </p>
              <button type="button" className="invitacion-btn-aceptar" onClick={onIrAlSalon}>
                Ir al Salon del Gremio
              </button>
            </>
          ) : cupoLleno ? (
            <>
              <p className="invitacion-estado-info">
                Esta campania ha alcanzado su cupo maximo de aventureros.
              </p>
              <button type="button" className="invitacion-btn-secundario" onClick={onIrAlSalon}>
                Volver al Salon del Gremio
              </button>
            </>
          ) : (
            <>
              <button type="button" className="invitacion-btn-secundario" onClick={onIrAlSalon}>
                Volver al salon
              </button>
              <button
                type="button"
                className="invitacion-btn-aceptar"
                onClick={() => onAceptarMision(campania)}
              >
                Aceptar Mision
              </button>
            </>
          )}
        </footer>
      </article>
    </main>
  );
}
