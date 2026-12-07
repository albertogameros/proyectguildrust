import { useEffect, useRef } from "react";

const ETIQUETAS_PERMITIDAS = new Set([
  "P",
  "BR",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "S",
  "STRIKE",
  "UL",
  "OL",
  "LI",
  "DIV",
]);

const ETIQUETAS_DESCARTADAS = new Set([
  "IMG",
  "SVG",
  "CANVAS",
  "VIDEO",
  "AUDIO",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "PICTURE",
  "SCRIPT",
  "STYLE",
  "LINK",
  "META",
]);

// Elimina emoticonos / emojis Unicode y selectores de variacion
const REGEX_EMOJIS = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;

export function eliminarEmojis(texto) {
  return String(texto || "").replace(REGEX_EMOJIS, "");
}

/**
 * Sanitiza HTML permitiendo unicamente etiquetas basicas de texto enriquecido
 * (negrita, italica, subrayado, tachado, listas ul/ol, parrafos y saltos).
 * Elimina imagenes, elementos graficos, atributos de estilo/tipografia y emoticonos.
 */
export function sanitizarHtmlSoloTexto(htmlEntrada) {
  if (!htmlEntrada) return "";
  if (typeof document === "undefined") {
    return eliminarEmojis(String(htmlEntrada));
  }

  const contenedor = document.createElement("div");
  contenedor.innerHTML = String(htmlEntrada);

  function limpiarNodo(nodo) {
    if (nodo.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(eliminarEmojis(nodo.textContent || ""));
    }
    if (nodo.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const tag = nodo.tagName.toUpperCase();
    if (ETIQUETAS_DESCARTADAS.has(tag)) {
      return null;
    }

    // Normalizar <b> -> <strong>, <i> -> <em>, <strike> -> <s>
    const mapaTag = {
      B: "strong",
      I: "em",
      STRIKE: "s",
    };

    if (!ETIQUETAS_PERMITIDAS.has(tag)) {
      const frag = document.createDocumentFragment();
      for (const hijo of Array.from(nodo.childNodes)) {
        const limpio = limpiarNodo(hijo);
        if (limpio) frag.appendChild(limpio);
      }
      return frag;
    }

    const nuevoTag = mapaTag[tag] || tag.toLowerCase();
    const elemento = document.createElement(nuevoTag);
    for (const hijo of Array.from(nodo.childNodes)) {
      const limpio = limpiarNodo(hijo);
      if (limpio) elemento.appendChild(limpio);
    }
    return elemento;
  }

  const salida = document.createElement("div");
  for (const hijo of Array.from(contenedor.childNodes)) {
    const limpio = limpiarNodo(hijo);
    if (limpio) salida.appendChild(limpio);
  }

  const resultado = salida.innerHTML.trim();
  const textoPlano = (salida.textContent || "").trim();
  return textoPlano ? resultado : "";
}

/**
 * Editor estilo Word ligero para texto enriquecido (solo texto, sin imagenes ni emojis).
 */
export default function EditorTextoEnriquecido({
  etiqueta,
  valor = "",
  placeholder = "",
  onChange,
}) {
  const editorRef = useRef(null);
  const ultimoValorRef = useRef(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const sanitizado = sanitizarHtmlSoloTexto(valor);
    if (ultimoValorRef.current !== sanitizado && el.innerHTML !== sanitizado) {
      el.innerHTML = sanitizado;
      ultimoValorRef.current = sanitizado;
    }
  }, [valor]);

  function emitirCambio() {
    const el = editorRef.current;
    if (!el) return;
    const htmlLimpio = sanitizarHtmlSoloTexto(el.innerHTML);
    ultimoValorRef.current = htmlLimpio;
    onChange(htmlLimpio);
  }

  function ejecutarComando(comando) {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(comando, false, null);
    emitirCambio();
  }

  function manejarPegado(evento) {
    evento.preventDefault();
    const textoPlano = eliminarEmojis(
      evento.clipboardData?.getData("text/plain") || ""
    );
    document.execCommand("insertText", false, textoPlano);
    emitirCambio();
  }

  function manejarSoltar(evento) {
    // Bloquear arrastre de imagenes, archivos o HTML externo
    evento.preventDefault();
  }

  function manejarInput() {
    const el = editorRef.current;
    if (!el) return;
    if (REGEX_EMOJIS.test(el.innerHTML)) {
      const limpio = sanitizarHtmlSoloTexto(el.innerHTML);
      el.innerHTML = limpio;
    }
    emitirCambio();
  }

  return (
    <div className="editor-enriquecido">
      {etiqueta && <span className="editor-enriquecido-etiqueta">{etiqueta}</span>}

      <div className="editor-enriquecido-barra" role="toolbar" aria-label={`Formato de ${etiqueta || "texto"}`}>
        <button
          type="button"
          title="Negrita (Ctrl+B)"
          onMouseDown={(e) => {
            e.preventDefault();
            ejecutarComando("bold");
          }}
        >
          <strong>N</strong>
        </button>
        <button
          type="button"
          title="Italica (Ctrl+I)"
          onMouseDown={(e) => {
            e.preventDefault();
            ejecutarComando("italic");
          }}
        >
          <em>I</em>
        </button>
        <button
          type="button"
          title="Subrayado (Ctrl+U)"
          onMouseDown={(e) => {
            e.preventDefault();
            ejecutarComando("underline");
          }}
        >
          <u>S</u>
        </button>
        <button
          type="button"
          title="Tachado"
          onMouseDown={(e) => {
            e.preventDefault();
            ejecutarComando("strikeThrough");
          }}
        >
          <s>T</s>
        </button>

        <span className="editor-enriquecido-sep" aria-hidden="true" />

        <button
          type="button"
          title="Lista con vinetas"
          onMouseDown={(e) => {
            e.preventDefault();
            ejecutarComando("insertUnorderedList");
          }}
        >
          &bull; Lista
        </button>
        <button
          type="button"
          title="Lista numerada"
          onMouseDown={(e) => {
            e.preventDefault();
            ejecutarComando("insertOrderedList");
          }}
        >
          1. Lista
        </button>

        <span className="editor-enriquecido-sep" aria-hidden="true" />

        <button
          type="button"
          title="Quitar formato"
          onMouseDown={(e) => {
            e.preventDefault();
            ejecutarComando("removeFormat");
          }}
        >
          Limpiar
        </button>
      </div>

      <div
        ref={editorRef}
        className="editor-enriquecido-area"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={manejarInput}
        onBlur={emitirCambio}
        onPaste={manejarPegado}
        onDrop={manejarSoltar}
        role="textbox"
        aria-multiline="true"
        aria-label={etiqueta || "Editor de texto enriquecido"}
      />
      <small className="editor-enriquecido-nota">
        Solo texto enriquecido (sin imagenes, graficos ni emoticonos).
      </small>
    </div>
  );
}
