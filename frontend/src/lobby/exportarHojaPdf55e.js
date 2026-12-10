import { invoke, isTauri } from "@tauri-apps/api/core";

/**
 * Exportador de Hoja de Personaje basado en el formato oficial de Wizards of the Coast
 * (dnd_blankcharactersheet_es.pdf), con diseno limpio y respetando la distribucion oficial
 * de 3 columnas y espacios designados.
 */

const ATRIBUTOS_OFICIALES = [
  { clave: "FUE", nombre: "Fuerza", alias: ["fuerza", "FUE", "STR"] },
  { clave: "DES", nombre: "Destreza", alias: ["destreza", "DES", "DEX"] },
  { clave: "CON", nombre: "Constitucion", alias: ["constitucion", "CON"] },
  { clave: "INT", nombre: "Inteligencia", alias: ["inteligencia", "INT"] },
  { clave: "SAB", nombre: "Sabiduria", alias: ["sabiduria", "SAB", "WIS"] },
  { clave: "CAR", nombre: "Carisma", alias: ["carisma", "CAR", "CHA"] },
];

const HABILIDADES_OFICIALES_ES = [
  { clave: "acrobacias", nombre: "Acrobacias", attr: "DES" },
  { clave: "atletismo", nombre: "Atletismo", attr: "FUE" },
  { clave: "arcana", nombre: "Conocimiento Arcano", attr: "INT" },
  { clave: "engano", nombre: "Engano", attr: "CAR" },
  { clave: "historia", nombre: "Historia", attr: "INT" },
  { clave: "interpretacion", nombre: "Interpretacion", attr: "CAR" },
  { clave: "intimidacion", nombre: "Intimidacion", attr: "CAR" },
  { clave: "investigacion", nombre: "Investigacion", attr: "INT" },
  { clave: "juego_de_manos", nombre: "Juego de Manos", attr: "DES" },
  { clave: "medicina", nombre: "Medicina", attr: "SAB" },
  { clave: "naturaleza", nombre: "Naturaleza", attr: "INT" },
  { clave: "percepcion", nombre: "Percepcion", attr: "SAB" },
  { clave: "perspicacia", nombre: "Perspicacia", attr: "SAB" },
  { clave: "persuasion", nombre: "Persuasion", attr: "CAR" },
  { clave: "religion", nombre: "Religion", attr: "INT" },
  { clave: "sigilo", nombre: "Sigilo", attr: "DES" },
  { clave: "supervivencia", nombre: "Supervivencia", attr: "SAB" },
  { clave: "trato_animales", nombre: "Trato con Animales", attr: "SAB" },
];

function escaparHtml(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function mod(puntuacion) {
  return Math.floor(((Number(puntuacion) || 10) - 10) / 2);
}

function fmtSigno(num) {
  const n = Number(num) || 0;
  return n >= 0 ? `+${n}` : `${n}`;
}

function obtenerPuntuacionAtributo(personaje, alias) {
  const attrs = personaje?.atributos || personaje?.caracteristicas || {};
  for (const key of alias) {
    if (attrs[key] != null) return Number(attrs[key]) || 10;
    if (personaje?.[key] != null) return Number(personaje[key]) || 10;
  }
  return 10;
}

function tieneCompetencia(lista, clave) {
  if (!lista) return false;
  const objetivo = String(clave).toLowerCase();
  if (Array.isArray(lista)) {
    return lista.some((item) => String(item).toLowerCase() === objetivo);
  }
  if (typeof lista === "object") {
    return Boolean(lista[clave] || lista[objetivo]);
  }
  return false;
}

async function resolverImagenPersonaje(src) {
  if (!src || typeof src !== "string") return "";
  if (src.startsWith("assets/imagenes/")) {
    if (isTauri()) {
      try {
        return await invoke("leer_imagen_mysql", { ruta: src });
      } catch {
        return "";
      }
    }
    const nombre = src.slice("assets/imagenes/".length);
    return `${window.location.origin}/api/imagenes/${encodeURIComponent(nombre)}`;
  }
  return src;
}

export async function exportarHojaPersonajePdf55e(personaje) {
  if (!personaje) return;

  const imagenPersonajeUrl = await resolverImagenPersonaje(
    personaje.imagenUrl ||
      personaje.retrato ||
      personaje.imagen ||
      personaje.hoja?.imagenUrl ||
      personaje.hoja?.retrato ||
      "",
  );

  const nivel = Math.max(1, Number(personaje.nivel) || 1);
  const bonifComp = Math.ceil(nivel / 4) + 1;
  const hoja = personaje.hoja || {};
  const salvacionesComp = personaje.salvacionesCompetentes || hoja.salvaciones || [];
  const habilidadesComp = personaje.habilidadesCompetentes || hoja.habilidades || [];
  const pericia = personaje.habilidadesPericia || hoja.pericia || [];

  const puntuaciones = {};
  const mods = {};
  for (const a of ATRIBUTOS_OFICIALES) {
    puntuaciones[a.clave] = obtenerPuntuacionAtributo(personaje, a.alias);
    mods[a.clave] = mod(puntuaciones[a.clave]);
  }

  const percepcionComp = tieneCompetencia(habilidadesComp, "percepcion");
  const percepcionPasiva = 10 + mods.SAB + (percepcionComp ? bonifComp : 0);

  const ca = personaje.claseArmadura ?? hoja.ca ?? 10 + mods.DES;
  const pgMax = personaje.puntosGolpeMax ?? hoja.pgMax ?? personaje.vidaMax ?? 10;
  const pgActual = personaje.puntosGolpeActuales ?? hoja.pgActual ?? pgMax;
  const pgTemp = personaje.puntosGolpeTemp ?? hoja.pgTemp ?? 0;
  const velocidad = personaje.velocidad ?? hoja.velocidad ?? "30 pies";
  const iniciativa = personaje.iniciativa ?? hoja.iniciativa ?? mods.DES;
  const dadoGolpe = personaje.dadoGolpe ?? hoja.dadoGolpe ?? "1d8";

  const armas = Array.isArray(personaje.armas)
    ? personaje.armas
    : Array.isArray(hoja.armas)
      ? hoja.armas
      : [];
  const inventario = Array.isArray(personaje.inventario)
    ? personaje.inventario
    : Array.isArray(hoja.inventario)
      ? hoja.inventario
      : [];
  const conjuros = Array.isArray(personaje.conjuros)
    ? personaje.conjuros
    : Array.isArray(hoja.conjuros)
      ? hoja.conjuros
      : [];
  const monedas = personaje.monedas || hoja.monedas || {};

  const cajasAtributosHtml = ATRIBUTOS_OFICIALES.map(
    (a) => `
      <div class="attr-caja">
        <span class="attr-label">${a.nombre}</span>
        <strong class="attr-mod">${fmtSigno(mods[a.clave])}</strong>
        <span class="attr-score">${puntuaciones[a.clave]}</span>
      </div>`,
  ).join("");

  const filasSalvacionesHtml = ATRIBUTOS_OFICIALES.map((a) => {
    const comp =
      tieneCompetencia(salvacionesComp, a.clave) || tieneCompetencia(salvacionesComp, a.nombre);
    const bono = mods[a.clave] + (comp ? bonifComp : 0);
    return `
      <div class="linea-stat">
        <span class="circulo">${comp ? "●" : "○"}</span>
        <span class="valor-linea">${fmtSigno(bono)}</span>
        <span class="nombre-linea">${a.nombre}</span>
      </div>`;
  }).join("");

  const filasHabilidadesHtml = HABILIDADES_OFICIALES_ES.map((h) => {
    const comp =
      tieneCompetencia(habilidadesComp, h.clave) || tieneCompetencia(habilidadesComp, h.nombre);
    const esPericia =
      tieneCompetencia(pericia, h.clave) || tieneCompetencia(pericia, h.nombre);
    const bono = mods[h.attr] + (esPericia ? bonifComp * 2 : comp ? bonifComp : 0);
    const marca = esPericia ? "◉" : comp ? "●" : "○";
    return `
      <div class="linea-stat">
        <span class="circulo">${marca}</span>
        <span class="valor-linea">${fmtSigno(bono)}</span>
        <span class="nombre-linea">${h.nombre} <small>(${h.attr})</small></span>
      </div>`;
  }).join("");

  const filasArmasHtml =
    armas.length > 0
      ? armas
          .slice(0, 6)
          .map(
            (a) => `
          <tr>
            <td>${escaparHtml(a.nombre || a)}</td>
            <td class="centro">${escaparHtml(a.bonoAtaque || a.ataque || "—")}</td>
            <td>${escaparHtml(a.dano || a.danio || "—")}</td>
          </tr>`,
          )
          .join("")
      : `
          <tr><td>&nbsp;</td><td></td><td></td></tr>
          <tr><td>&nbsp;</td><td></td><td></td></tr>
          <tr><td>&nbsp;</td><td></td><td></td></tr>`;

  const listaEquipoHtml =
    inventario.length > 0
      ? inventario
          .map((item) => {
            const nombre = typeof item === "string" ? item : item.nombre || "Objeto";
            const cant = typeof item === "object" && item.cantidad ? ` ×${item.cantidad}` : "";
            return `<li>${escaparHtml(nombre)}${escaparHtml(cant)}</li>`;
          })
          .join("")
      : `<li class="vacio">Espacio para equipo e inventario...</li>`;

  const listaConjurosHtml =
    conjuros.length > 0
      ? conjuros
          .map((c) => {
            const nombre = typeof c === "string" ? c : c.nombre || "Conjuro";
            const niv = typeof c === "object" && c.nivel != null ? `Nv. ${c.nivel}` : "";
            return `<li><strong>${escaparHtml(nombre)}</strong> ${niv ? `<span>(${escaparHtml(niv)})</span>` : ""}</li>`;
          })
          .join("")
      : `<li class="vacio">Sin conjuros preparados registrados</li>`;

  const rasgosCombinados = [
    personaje.rasgosClase || hoja.rasgosClase,
    personaje.dotes || hoja.dotes,
    personaje.rasgosRaza || hoja.rasgosRaza,
  ]
    .filter(Boolean)
    .join("\n\n");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Hoja de Personaje — ${escaparHtml(personaje.nombre || "Aventurero")}</title>
  <style>
    @page { size: letter portrait; margin: 8mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Segoe UI", Arial, sans-serif;
      color: #1c1917;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .pagina {
      width: 100%;
      page-break-after: always;
    }
    .pagina:last-child { page-break-after: auto; }

    /* Encabezado oficial (Nombre a la izquierda, 2x3 campos a la derecha) */
    .cabecera-oficial {
      display: grid;
      grid-template-columns: 1.15fr 1.85fr;
      gap: 10px;
      border: 1.5px solid #292524;
      border-radius: 8px;
      padding: 8px 12px;
      margin-bottom: 8px;
      background: #fafaf9;
    }
    .cabecera-nombre {
      display: flex;
      flex-direction: column;
      justify-content: center;
      border-right: 1.5px solid #d6d3d1;
      padding-right: 10px;
    }
    .cabecera-nombre h1 {
      margin: 0;
      font-family: Georgia, serif;
      font-size: 19px;
      color: #1c1917;
    }
    .cabecera-nombre small {
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #78716c;
      font-weight: 700;
      margin-top: 2px;
    }
    .cabecera-campos {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px 10px;
    }
    .campo-linea {
      border-bottom: 1px solid #a8a29e;
      padding-bottom: 2px;
      font-size: 10.5px;
    }
    .campo-linea small {
      display: block;
      font-size: 7.5px;
      text-transform: uppercase;
      color: #78716c;
      font-weight: 700;
    }

    /* Distribucion oficial de 3 columnas */
    .rejilla-3col {
      display: grid;
      grid-template-columns: 1.05fr 1fr 0.95fr;
      gap: 8px;
      align-items: start;
    }

    /* Columna 1: Atributos (izq) + Salvaciones/Habilidades (der) */
    .col1-superior {
      display: grid;
      grid-template-columns: 66px minmax(0, 1fr);
      gap: 7px;
      margin-bottom: 7px;
    }
    .atributos-columna {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .attr-caja {
      border: 1.5px solid #292524;
      border-radius: 7px;
      padding: 4px 3px 6px;
      text-align: center;
      background: #fafaf9;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }
    .attr-label {
      font-size: 7px;
      text-transform: uppercase;
      font-weight: 800;
      letter-spacing: 0.03em;
      color: #44403c;
    }
    .attr-mod {
      font-size: 16px;
      line-height: 1.1;
      color: #1c1917;
    }
    .attr-score {
      font-size: 9.5px;
      font-weight: 700;
      border: 1px solid #57534e;
      border-radius: 999px;
      padding: 0 7px;
      background: #ffffff;
    }

    .pildora-stat {
      display: flex;
      align-items: center;
      gap: 6px;
      border: 1.5px solid #292524;
      border-radius: 6px;
      padding: 4px 7px;
      margin-bottom: 6px;
      background: #fafaf9;
    }
    .pildora-valor {
      min-width: 24px;
      text-align: center;
      font-size: 12px;
      font-weight: 800;
      border-right: 1px solid #d6d3d1;
      padding-right: 5px;
    }
    .pildora-etiqueta {
      font-size: 8px;
      text-transform: uppercase;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #44403c;
    }

    .caja-oficial {
      border: 1.5px solid #292524;
      border-radius: 7px;
      padding: 6px 8px;
      margin-bottom: 7px;
      background: #ffffff;
    }
    .caja-titulo {
      margin: 4px 0 0;
      text-align: center;
      font-size: 7.5px;
      text-transform: uppercase;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #57534e;
      border-top: 1px solid #e7e5e4;
      padding-top: 3px;
    }
    .caja-titulo-arriba {
      margin: 0 0 5px;
      font-size: 8px;
      text-transform: uppercase;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #44403c;
      border-bottom: 1px solid #d6d3d1;
      padding-bottom: 3px;
    }
    .linea-stat {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 9px;
      line-height: 1.32;
    }
    .circulo { width: 9px; font-size: 8px; color: #292524; }
    .valor-linea {
      width: 20px;
      text-align: right;
      font-weight: 700;
      border-bottom: 1px solid #d6d3d1;
      margin-right: 2px;
    }
    .nombre-linea small { color: #78716c; font-size: 7.5px; }

    /* Columna 2: Combate, PG, Dados, Ataques, Equipo */
    .combate-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-bottom: 7px;
    }
    .stat-cuadro {
      border: 1.5px solid #292524;
      border-radius: 7px;
      padding: 6px 4px;
      text-align: center;
      background: #fafaf9;
    }
    .stat-cuadro strong { display: block; font-size: 16px; }
    .stat-cuadro small {
      display: block;
      font-size: 7px;
      text-transform: uppercase;
      font-weight: 800;
      color: #57534e;
      margin-top: 2px;
    }
    .pg-max-linea {
      font-size: 8.5px;
      color: #57534e;
      border-bottom: 1px solid #d6d3d1;
      padding-bottom: 3px;
      margin-bottom: 5px;
      display: flex;
      justify-content: space-between;
    }
    .pg-actual-valor {
      text-align: center;
      font-size: 20px;
      font-weight: 800;
      padding: 4px 0;
    }
    .combate-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 7px;
    }
    .salv-muerte { font-size: 8.5px; line-height: 1.6; }

    table.tabla-ataques {
      width: 100%;
      border-collapse: collapse;
      font-size: 9px;
      margin-bottom: 4px;
    }
    table.tabla-ataques th, table.tabla-ataques td {
      border: 1px solid #d6d3d1;
      padding: 3px 4px;
      text-align: left;
    }
    table.tabla-ataques th { background: #f5f5f4; font-size: 7.5px; text-transform: uppercase; }
    .centro { text-align: center !important; }

    .equipo-layout {
      display: grid;
      grid-template-columns: 48px minmax(0, 1fr);
      gap: 7px;
    }
    .monedas-col {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .moneda-box {
      border: 1px solid #57534e;
      border-radius: 5px;
      padding: 2px 3px;
      text-align: center;
      background: #fafaf9;
    }
    .moneda-box small { display: block; font-size: 6.5px; font-weight: 800; color: #57534e; }
    .moneda-box strong { font-size: 10px; }

    .texto-campo {
      font-size: 9.5px;
      line-height: 1.38;
      white-space: pre-wrap;
      min-height: 36px;
    }
    .texto-campo-alto { min-height: 220px; }
    .lista-equipo {
      margin: 0;
      padding-left: 14px;
      font-size: 9.5px;
      line-height: 1.4;
      min-height: 110px;
    }
    .vacio { color: #a8a29e; font-style: italic; }

    .pagina3-grid {
      display: grid;
      grid-template-columns: 230px minmax(0, 1fr);
      gap: 10px;
      align-items: start;
    }
    .retrato-apariencia-marco {
      width: 100%;
      aspect-ratio: 3 / 4;
      border: 1.5px solid #57534e;
      border-radius: 6px;
      overflow: hidden;
      background: #f5f5f4;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .retrato-apariencia-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .retrato-apariencia-vacio {
      font-size: 10px;
      color: #78716c;
      font-style: italic;
      text-align: center;
      padding: 12px;
    }

    .pie-pagina {
      margin-top: 4px;
      text-align: right;
      font-size: 7.5px;
      color: #78716c;
    }
  </style>
</head>
<body>
  <!-- PAGINA 1: HOJA OFICIAL DE 3 COLUMNAS -->
  <section class="pagina">
    <header class="cabecera-oficial">
      <div class="cabecera-nombre">
        <h1>${escaparHtml(personaje.nombre || "Sin nombre")}</h1>
        <small>Nombre del Personaje · D&amp;D 5.5e (2024)</small>
      </div>
      <div class="cabecera-campos">
        <div class="campo-linea"><small>Clase y Nivel</small>${escaparHtml(personaje.clase || "—")} ${nivel}</div>
        <div class="campo-linea"><small>Trasfondo</small>${escaparHtml(personaje.trasfondo || "—")}</div>
        <div class="campo-linea"><small>Nombre del Jugador</small>${escaparHtml(personaje.propietario || personaje.nombreUsuario || "—")}</div>
        <div class="campo-linea"><small>Raza / Especie</small>${escaparHtml(personaje.raza || personaje.especie || "—")}</div>
        <div class="campo-linea"><small>Alineamiento</small>${escaparHtml(personaje.alineamiento || "—")}</div>
        <div class="campo-linea"><small>Puntos de Experiencia</small>${escaparHtml(personaje.experiencia ?? 0)}</div>
      </div>
    </header>

    <div class="rejilla-3col">
      <!-- COLUMNA 1 -->
      <div>
        <div class="col1-superior">
          <div class="atributos-columna">
            ${cajasAtributosHtml}
          </div>
          <div>
            <div class="pildora-stat">
              <span class="pildora-valor">${personaje.inspiracionHeroica ? "★" : ""}</span>
              <span class="pildora-etiqueta">Inspiracion</span>
            </div>
            <div class="pildora-stat">
              <span class="pildora-valor">${fmtSigno(bonifComp)}</span>
              <span class="pildora-etiqueta">Bonificador por Competencia</span>
            </div>

            <div class="caja-oficial">
              ${filasSalvacionesHtml}
              <div class="caja-titulo">Tiradas de Salvacion</div>
            </div>

            <div class="caja-oficial">
              ${filasHabilidadesHtml}
              <div class="caja-titulo">Habilidades</div>
            </div>
          </div>
        </div>

        <div class="pildora-stat">
          <span class="pildora-valor">${percepcionPasiva}</span>
          <span class="pildora-etiqueta">Sabiduria Pasiva (Percepcion)</span>
        </div>

        <div class="caja-oficial">
          <div class="texto-campo" style="min-height:68px;">${escaparHtml(personaje.idiomas || hoja.idiomas || "Comun")}</div>
          <div class="caja-titulo">Otras Competencias e Idiomas</div>
        </div>
      </div>

      <!-- COLUMNA 2 -->
      <div>
        <div class="combate-3">
          <div class="stat-cuadro"><strong>${escaparHtml(ca)}</strong><small>Clase de Armadura</small></div>
          <div class="stat-cuadro"><strong>${fmtSigno(iniciativa)}</strong><small>Iniciativa</small></div>
          <div class="stat-cuadro"><strong>${escaparHtml(velocidad)}</strong><small>Velocidad</small></div>
        </div>

        <div class="caja-oficial">
          <div class="pg-max-linea"><span>Puntos de Golpe Maximos</span><strong>${escaparHtml(pgMax)}</strong></div>
          <div class="pg-actual-valor">${escaparHtml(pgActual)}</div>
          <div class="caja-titulo">Puntos de Golpe Actuales</div>
        </div>

        <div class="caja-oficial">
          <div class="pg-actual-valor" style="font-size:15px;">${escaparHtml(pgTemp || "—")}</div>
          <div class="caja-titulo">Puntos de Golpe Temporales</div>
        </div>

        <div class="combate-2">
          <div class="caja-oficial" style="margin-bottom:0;">
            <div class="pg-max-linea"><span>Total</span><strong>${nivel}</strong></div>
            <div style="text-align:center;font-weight:800;font-size:13px;padding:3px 0;">${escaparHtml(dadoGolpe)}</div>
            <div class="caja-titulo">Dados de Golpe</div>
          </div>
          <div class="caja-oficial" style="margin-bottom:0;">
            <div class="salv-muerte">
              <div>Exitos &nbsp;&nbsp; ○ ○ ○</div>
              <div>Fallos &nbsp;&nbsp;&nbsp; ○ ○ ○</div>
            </div>
            <div class="caja-titulo">Salvaciones Muerte</div>
          </div>
        </div>

        <div class="caja-oficial" style="margin-top:7px;">
          <table class="tabla-ataques">
            <thead><tr><th>Nombre</th><th class="centro">Bonif.</th><th>Dano / Tipo</th></tr></thead>
            <tbody>${filasArmasHtml}</tbody>
          </table>
          <div class="caja-titulo">Ataques y Lanzamiento de Conjuros</div>
        </div>

        <div class="caja-oficial">
          <div class="equipo-layout">
            <div class="monedas-col">
              <div class="moneda-box"><small>PC</small><strong>${Number(monedas.pc ?? monedas.cp ?? 0)}</strong></div>
              <div class="moneda-box"><small>PP</small><strong>${Number(monedas.pp ?? monedas.sp ?? 0)}</strong></div>
              <div class="moneda-box"><small>PE</small><strong>${Number(monedas.pe ?? monedas.ep ?? 0)}</strong></div>
              <div class="moneda-box"><small>PO</small><strong>${Number(monedas.po ?? monedas.gp ?? 0)}</strong></div>
              <div class="moneda-box"><small>PPT</small><strong>${Number(monedas.ppt ?? monedas.platino ?? 0)}</strong></div>
            </div>
            <ul class="lista-equipo">${listaEquipoHtml}</ul>
          </div>
          <div class="caja-titulo">Equipo</div>
        </div>
      </div>

      <!-- COLUMNA 3 -->
      <div>
        <div class="caja-oficial">
          <div class="texto-campo">${escaparHtml(personaje.rasgosPersonalidad || hoja.rasgosPersonalidad || "")}</div>
          <div class="caja-titulo">Rasgos de Personalidad</div>
        </div>
        <div class="caja-oficial">
          <div class="texto-campo">${escaparHtml(personaje.ideales || hoja.ideales || "")}</div>
          <div class="caja-titulo">Ideales</div>
        </div>
        <div class="caja-oficial">
          <div class="texto-campo">${escaparHtml(personaje.vinculos || hoja.vinculos || "")}</div>
          <div class="caja-titulo">Vinculos</div>
        </div>
        <div class="caja-oficial">
          <div class="texto-campo">${escaparHtml(personaje.defectos || hoja.defectos || "")}</div>
          <div class="caja-titulo">Defectos</div>
        </div>
        <div class="caja-oficial">
          <div class="texto-campo texto-campo-alto">${escaparHtml(rasgosCombinados || "Sin rasgos o dotes registrados.")}</div>
          <div class="caja-titulo">Rasgos y Atributos</div>
        </div>
      </div>
    </div>

    <div class="pie-pagina">Proyecto GUILD · Hoja de Personaje basada en formato oficial Wizards of the Coast — Pagina 1 de 3</div>
  </section>

  <!-- PAGINA 2: LANZAMIENTO DE CONJUROS -->
  <section class="pagina">
    <header class="cabecera-oficial">
      <div class="cabecera-nombre">
        <h1>${escaparHtml(personaje.nombre || "Sin nombre")}</h1>
        <small>Lanzamiento de Conjuros · D&amp;D 5.5e (2024)</small>
      </div>
      <div class="cabecera-campos">
        <div class="campo-linea"><small>Clase Lanzadora</small>${escaparHtml(personaje.clase || "—")}</div>
        <div class="campo-linea"><small>Aptitud Magica</small>${escaparHtml(personaje.aptitudMagica || hoja.aptitudMagica || "—")}</div>
        <div class="campo-linea"><small>CD Salvacion Conjuros</small>${escaparHtml(personaje.cdConjuros || hoja.cdConjuros || 8 + bonifComp)}</div>
        <div class="campo-linea"><small>Bonif. Ataque Conjuros</small>${escaparHtml(personaje.bonoAtaqueConjuro || hoja.bonoAtaqueConjuro || fmtSigno(bonifComp))}</div>
        <div class="campo-linea"><small>Nivel</small>Nivel ${nivel}</div>
        <div class="campo-linea"><small>Conjuros Preparados</small>${conjuros.length}</div>
      </div>
    </header>

    <div class="caja-oficial">
      <div class="caja-titulo-arriba">Trucos y Conjuros Preparados</div>
      <ul class="lista-equipo" style="min-height:520px;">${listaConjurosHtml}</ul>
    </div>

    <div class="pie-pagina">Proyecto GUILD · Hoja de Personaje basada en formato oficial Wizards of the Coast — Pagina 2 de 3</div>
  </section>

  <!-- PAGINA 3: APARIENCIA, TRASFONDO E HISTORIA -->
  <section class="pagina">
    <header class="cabecera-oficial">
      <div class="cabecera-nombre">
        <h1>${escaparHtml(personaje.nombre || "Sin nombre")}</h1>
        <small>Apariencia, Trasfondo e Historia</small>
      </div>
      <div class="cabecera-campos">
        <div class="campo-linea"><small>Edad</small>${escaparHtml(personaje.edad || "—")}</div>
        <div class="campo-linea"><small>Altura</small>${escaparHtml(personaje.altura || "—")}</div>
        <div class="campo-linea"><small>Peso</small>${escaparHtml(personaje.peso || "—")}</div>
        <div class="campo-linea"><small>Ojos</small>${escaparHtml(personaje.ojos || "—")}</div>
        <div class="campo-linea"><small>Piel</small>${escaparHtml(personaje.piel || "—")}</div>
        <div class="campo-linea"><small>Pelo</small>${escaparHtml(personaje.pelo || "—")}</div>
      </div>
    </header>

    <div class="pagina3-grid">
      <div class="caja-oficial">
        <div class="caja-titulo-arriba">Apariencia del Personaje</div>
        <div class="retrato-apariencia-marco">
          ${
            imagenPersonajeUrl
              ? `<img class="retrato-apariencia-img" src="${escaparHtml(imagenPersonajeUrl)}" alt="Retrato de ${escaparHtml(personaje.nombre || "personaje")}" />`
              : `<div class="retrato-apariencia-vacio">Sin imagen de personaje</div>`
          }
        </div>
      </div>

      <div>
        <div class="caja-oficial">
          <div class="caja-titulo-arriba">Trasfondo</div>
          <div class="texto-campo" style="min-height:170px;">${escaparHtml(
            Array.from(
              new Set(
                [
                  personaje.trasfondo,
                  personaje.trasfondoCompleto || personaje.detalleTrasfondo || hoja.trasfondoDetalle,
                ]
                  .map((v) => String(v || "").trim())
                  .filter(Boolean),
              ),
            ).join("\n\n") || "Sin trasfondo registrado.",
          )}</div>
        </div>

        <div class="caja-oficial">
          <div class="caja-titulo-arriba">Historia del Personaje</div>
          <div class="texto-campo" style="min-height:310px;">${escaparHtml(
            personaje.historiaCompleta ||
              personaje.historia ||
              personaje.descripcion ||
              personaje.notas ||
              "Sin historia registrada.",
          )}</div>
        </div>
      </div>
    </div>

    <div class="pie-pagina">Proyecto GUILD · Hoja de Personaje basada en formato oficial Wizards of the Coast — Pagina 3 de 3</div>
  </section>

  <script>
    window.addEventListener("load", () => {
      setTimeout(() => { window.print(); }, 250);
    });
  </script>
</body>
</html>`;

  const ventana = window.open("", "_blank", "width=920,height=1080");
  if (!ventana) {
    window.alert("Permite las ventanas emergentes para exportar la hoja de personaje en PDF.");
    return;
  }
  ventana.document.open();
  ventana.document.write(html);
  ventana.document.close();
}
