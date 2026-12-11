import { useEffect, useRef, useState } from "react";
import sonidoAbrirModal from "../../../assets/sounds/paper_slide.mp3";
import sonidoCerrarModal from "../../../assets/sounds/paper_colect.mp3";

const BASE_Z_INDEX_MODAL = 2000;
const PASO_Z_INDEX_MODAL = 20;

const SELECTOR_MODAL = [
  '[role="dialog"]',
  '[aria-modal="true"]',
  ".modal-fondo",
  ".modal-mesas-fondo",
  ".modal-notificar-fondo",
  ".modal-solicitudes-fondo",
  ".modal-elegir-pj-fondo",
].join(", ");

let contadorOrdenModal = 0;
let pilaModales = [];
let ultimoSonidoAbrir = 0;
let ultimoSonidoCerrar = 0;
let observadorModalesInicializado = false;

export function reproducirSonidoAbrirModal() {
  const ahora = Date.now();
  if (ahora - ultimoSonidoAbrir < 120) return;
  ultimoSonidoAbrir = ahora;
  try {
    const audio = new Audio(sonidoAbrirModal);
    audio.volume = 0.65;
    audio.play().catch(() => {});
  } catch {
    // Ignorar si el navegador bloquea la reproduccion automatica
  }
}

export function reproducirSonidoCerrarModal() {
  const ahora = Date.now();
  if (ahora - ultimoSonidoCerrar < 120) return;
  ultimoSonidoCerrar = ahora;
  try {
    const audio = new Audio(sonidoCerrarModal);
    audio.volume = 0.65;
    audio.play().catch(() => {});
  } catch {
    // Ignorar si el navegador bloquea la reproduccion automatica
  }
}

function nodoEsOContieneModal(nodo) {
  if (!nodo || nodo.nodeType !== 1) return false;
  if (typeof nodo.matches === "function" && nodo.matches(SELECTOR_MODAL)) {
    return true;
  }
  return typeof nodo.querySelector === "function" && Boolean(nodo.querySelector(SELECTOR_MODAL));
}

/**
 * Observa globalmente la apertura y cierre de cualquier modal en el DOM
 * para reproducir paper_slide.mp3 al abrir y paper_colect.mp3 al cerrar.
 */
export function inicializarSonidosModalesGlobales() {
  if (observadorModalesInicializado || typeof document === "undefined" || !document.body) {
    return;
  }
  observadorModalesInicializado = true;

  const observador = new MutationObserver((mutaciones) => {
    let seAbrio = false;
    let seCerro = false;

    for (const m of mutaciones) {
      for (const nodo of m.addedNodes) {
        if (nodoEsOContieneModal(nodo)) {
          seAbrio = true;
          break;
        }
      }
      for (const nodo of m.removedNodes) {
        if (nodoEsOContieneModal(nodo)) {
          seCerro = true;
          break;
        }
      }
    }

    if (seAbrio) {
      reproducirSonidoAbrirModal();
    } else if (seCerro) {
      reproducirSonidoCerrarModal();
    }
  });

  observador.observe(document.body, { childList: true, subtree: true });
}

function registrarModal(id) {
  contadorOrdenModal += 1;
  const zIndex = BASE_Z_INDEX_MODAL + contadorOrdenModal * PASO_Z_INDEX_MODAL;
  pilaModales = [...pilaModales.filter((m) => m.id !== id), { id, zIndex }];
  return zIndex;
}

function desregistrarModal(id) {
  pilaModales = pilaModales.filter((m) => m.id !== id);
  if (pilaModales.length === 0) {
    contadorOrdenModal = 0;
  }
}

export function esModalSuperior(id) {
  if (pilaModales.length === 0) return false;
  return pilaModales[pilaModales.length - 1].id === id;
}

/**
 * Asigna un z-index creciente segun el orden de apertura de cada modal.
 * - Un modal abierto dentro de otro siempre aparece por encima.
 * - Al presionar Escape solo se cierra el modal superior de la pila.
 * - Los modales inferiores quedan bloqueados por el fondo del modal superior.
 */
export function useJerarquiaModal(activo = true, onCerrar = null) {
  const idRef = useRef(`modal-${Math.random().toString(36).slice(2, 10)}`);
  const onCerrarRef = useRef(onCerrar);
  onCerrarRef.current = onCerrar;

  const [zIndex, setZIndex] = useState(() =>
    activo ? registrarModal(idRef.current) : BASE_Z_INDEX_MODAL,
  );

  useEffect(() => {
    const id = idRef.current;
    if (!activo) {
      desregistrarModal(id);
      return undefined;
    }

    const existente = pilaModales.find((m) => m.id === id);
    if (existente) {
      setZIndex(existente.zIndex);
    } else {
      setZIndex(registrarModal(id));
    }

    function manejarEscape(evento) {
      if (evento.key !== "Escape") return;
      if (!esModalSuperior(id)) return;
      if (typeof onCerrarRef.current === "function") {
        evento.preventDefault();
        evento.stopPropagation();
        onCerrarRef.current();
      }
    }

    window.addEventListener("keydown", manejarEscape, true);
    return () => {
      window.removeEventListener("keydown", manejarEscape, true);
      desregistrarModal(id);
    };
  }, [activo]);

  return { zIndex };
}
