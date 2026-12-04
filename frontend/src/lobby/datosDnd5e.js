import catalogoRazasDnd from "../../../src/CatalogoRazasDND.json";
import catalogoClasesDnd from "../../../src/CatalogoClasesDND.json";

export const ATRIBUTOS = [
  { clave: "fuerza", sigla: "FUE", nombre: "Fuerza" },
  { clave: "destreza", sigla: "DES", nombre: "Destreza" },
  { clave: "constitucion", sigla: "CON", nombre: "Constitucion" },
  { clave: "inteligencia", sigla: "INT", nombre: "Inteligencia" },
  { clave: "sabiduria", sigla: "SAB", nombre: "Sabiduria" },
  { clave: "carisma", sigla: "CAR", nombre: "Carisma" },
];

export const ALINEAMIENTOS = [
  "Legal Bueno",
  "Neutral Bueno",
  "Caotico Bueno",
  "Legal Neutral",
  "Neutral",
  "Caotico Neutral",
  "Legal Malvado",
  "Neutral Malvado",
  "Caotico Malvado",
];

export const TRASFONDOS = [
  "Heroe del Pueblo",
  "Acolito",
  "Criminal",
  "Noble",
  "Sabio",
  "Soldado",
  "Forastero",
  "Artesano del Gremio",
];

const MAPA_CLAVES_ATRIBUTO = {
  fuerza: "fuerza",
  destreza: "destreza",
  constitucion: "constitucion",
  inteligencia: "inteligencia",
  sabiduria: "sabiduria",
  carisma: "carisma",
};

const SIGLA_POR_CLAVE = {
  fuerza: "FUE",
  destreza: "DES",
  constitucion: "CON",
  inteligencia: "INT",
  sabiduria: "SAB",
  carisma: "CAR",
};

function normalizarClaveAtributo(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function construirCatalogoRazas() {
  const resultado = {};

  for (const raza of catalogoRazasDnd.razas || []) {
    const bonos = {};
    const clasico = raza.atributos?.clasico;

    if (clasico && typeof clasico === "object") {
      for (const [claveRaw, valor] of Object.entries(clasico)) {
        const normalizada = normalizarClaveAtributo(claveRaw);
        const numero = Number(valor);
        if (!Number.isFinite(numero) || numero === 0) continue;

        if (normalizada === "todos") {
          for (const k of Object.values(MAPA_CLAVES_ATRIBUTO)) {
            bonos[k] = (bonos[k] || 0) + numero;
          }
        } else if (MAPA_CLAVES_ATRIBUTO[normalizada]) {
          const destino = MAPA_CLAVES_ATRIBUTO[normalizada];
          bonos[destino] = (bonos[destino] || 0) + numero;
        }
      }
    }

    const est = raza.estadisticas || {};
    const partesBonos = Object.entries(bonos).map(
      ([k, v]) => `${SIGLA_POR_CLAVE[k]} +${v}`
    );
    const textoBonos =
      partesBonos.length > 0
        ? partesBonos.join(", ")
        : raza.atributos?.moderno || "Flexible (+2/+1 o +1/+1/+1)";

    const partesVelocidad = [`Velocidad ${est.velocidad_pies ?? 30} pies`];
    if (est.vuelo_pies) partesVelocidad.push(`Vuelo ${est.vuelo_pies} pies`);
    if (est.nado_pies) partesVelocidad.push(`Nado ${est.nado_pies} pies`);
    if (est.trepar_pies) partesVelocidad.push(`Trepar ${est.trepar_pies} pies`);
    if (est.vision_oscuridad_pies) {
      partesVelocidad.push(`Vision oscuridad ${est.vision_oscuridad_pies} pies`);
    }

    const rasgosTexto = (est.rasgos_clave || []).join(", ");
    const resumen = [
      textoBonos,
      est.tamano ? `Tamano ${est.tamano}` : "",
      partesVelocidad.join(" / "),
      rasgosTexto,
    ]
      .filter(Boolean)
      .join(" · ");

    resultado[raza.nombre] = {
      nombre: raza.nombre,
      descripcion: raza.descripcion || "",
      campanas: raza.campanas || [],
      bonos,
      atributosModerno: raza.atributos?.moderno || "",
      tamano: est.tamano || "Mediano",
      velocidadPies: est.velocidad_pies ?? 30,
      vueloPies: est.vuelo_pies ?? 0,
      nadoPies: est.nado_pies ?? 0,
      treparPies: est.trepar_pies ?? 0,
      visionOscuridadPies: est.vision_oscuridad_pies ?? 0,
      rasgosClave: est.rasgos_clave || [],
      resumen,
    };
  }

  return resultado;
}

export const RAZAS_5E = construirCatalogoRazas();

function construirCatalogoClases() {
  const resumenes = {};
  const subclases = {};
  const detalles = {};

  for (const clase of catalogoClasesDnd.clases || []) {
    const principales = (clase.atributo_principal || []).join(" o ");
    const salvaciones = (clase.salvaciones || [])
      .map((s) => SIGLA_POR_CLAVE[normalizarClaveAtributo(s)] || s)
      .join(", ");
    const rasgos = (clase.rasgos_clave || []).slice(0, 3).join(", ");

    resumenes[clase.nombre] = [
      `Dado de golpe ${clase.dado_golpe || "d8"}`,
      principales ? `Principal: ${principales}` : "",
      salvaciones ? `Salvaciones: ${salvaciones}` : "",
      rasgos,
    ]
      .filter(Boolean)
      .join(" · ");

    subclases[clase.nombre] = clase.subclases || [];
    detalles[clase.nombre] = clase;
  }

  return { resumenes, subclases, detalles };
}

const CATALOGO_CLASES_PROCESADO = construirCatalogoClases();

export const CLASES_5E = CATALOGO_CLASES_PROCESADO.resumenes;
export const DETALLES_CLASES_5E = CATALOGO_CLASES_PROCESADO.detalles;

export const RETRATOS_SISTEMA = [
  { id: "aventurero", etiqueta: "Aventurero del Gremio", fondo: "#3b2616", acento: "#e6b86a", simbolo: "escudo" },
  { id: "guerrero", etiqueta: "Guerrero / Paladin", fondo: "#441c1a", acento: "#d9b06c", simbolo: "espada" },
  { id: "mago", etiqueta: "Mago / Hechicero", fondo: "#192647", acento: "#9ec5ff", simbolo: "arcano" },
  { id: "picaro", etiqueta: "Picaro / Explorador", fondo: "#193529", acento: "#c8d98b", simbolo: "daga" },
  { id: "clerigo", etiqueta: "Clerigo / Druida", fondo: "#3f3317", acento: "#f5d782", simbolo: "sol" },
  { id: "barbaro", etiqueta: "Barbaro / Berserker", fondo: "#4a2414", acento: "#e3955b", simbolo: "hacha" },
];

export function calcularModificador(total) {
  const mod = Math.floor((total - 10) / 2);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

export const CLAVES_HABILIDADES = [
  "acrobacias",
  "arcanos",
  "atletismo",
  "engano",
  "historia",
  "interpretacion",
  "intimidacion",
  "investigacion",
  "juego_manos",
  "medicina",
  "naturaleza",
  "percepcion",
  "perspicacia",
  "persuasion",
  "religion",
  "sigilo",
  "supervivencia",
  "trato_animales",
];

function crearMapaProficiencias(activas = []) {
  const mapa = {};
  for (const hab of CLAVES_HABILIDADES) {
    mapa[hab] = activas.includes(hab);
  }
  return mapa;
}

export const PROFICIENCIAS_RAZA_5E = {
  Humano: crearMapaProficiencias([]),
  Elfo: crearMapaProficiencias(["percepcion"]),
  Enano: crearMapaProficiencias([]),
  Mediano: crearMapaProficiencias([]),
  Draconido: crearMapaProficiencias([]),
  Gnomo: crearMapaProficiencias([]),
  Semielfo: crearMapaProficiencias(["persuasion", "percepcion"]),
  Semiorco: crearMapaProficiencias(["intimidacion"]),
  Tiefling: crearMapaProficiencias([]),
};

export const PROFICIENCIAS_CLASE_5E = {
  Guerrero: crearMapaProficiencias(["atletismo", "percepcion"]),
  Mago: crearMapaProficiencias(["arcanos", "investigacion"]),
  Picaro: crearMapaProficiencias(["acrobacias", "sigilo", "juego_manos", "percepcion"]),
  Clerigo: crearMapaProficiencias(["medicina", "religion"]),
  Bardo: crearMapaProficiencias(["interpretacion", "persuasion", "engano"]),
  Explorador: crearMapaProficiencias(["naturaleza", "percepcion", "supervivencia"]),
  Paladin: crearMapaProficiencias(["atletismo", "persuasion"]),
  Barbaro: crearMapaProficiencias(["atletismo", "supervivencia"]),
  Druida: crearMapaProficiencias(["naturaleza", "supervivencia"]),
  Hechicero: crearMapaProficiencias(["arcanos", "persuasion"]),
  Brujo: crearMapaProficiencias(["arcanos", "engano"]),
  Monje: crearMapaProficiencias(["acrobacias", "sigilo"]),
};

export const PROFICIENCIAS_TRASFONDO_5E = {
  "Heroe del Pueblo": crearMapaProficiencias(["trato_animales", "supervivencia"]),
  Acolito: crearMapaProficiencias(["perspicacia", "religion"]),
  Criminal: crearMapaProficiencias(["engano", "sigilo"]),
  Noble: crearMapaProficiencias(["historia", "persuasion"]),
  Sabio: crearMapaProficiencias(["arcanos", "historia"]),
  Soldado: crearMapaProficiencias(["atletismo", "intimidacion"]),
  Forastero: crearMapaProficiencias(["atletismo", "supervivencia"]),
  "Artesano del Gremio": crearMapaProficiencias(["perspicacia", "persuasion"]),
};

/**
 * Calcula las Skill Proficiencies de D&D 5e combinando raza, clase y trasfondo.
 * Usa OR booleano para garantizar que las proficiencias no se acumulen.
 */
export function calcularProficienciasSinAcumular(raza, clase, trasfondo) {
  const deRaza = PROFICIENCIAS_RAZA_5E[raza] || crearMapaProficiencias([]);
  const deClase = PROFICIENCIAS_CLASE_5E[clase] || crearMapaProficiencias([]);
  const deTrasfondo = PROFICIENCIAS_TRASFONDO_5E[trasfondo] || crearMapaProficiencias([]);

  const resultado = {};
  for (const hab of CLAVES_HABILIDADES) {
    resultado[hab] = Boolean(deRaza[hab] || deClase[hab] || deTrasfondo[hab]);
  }
  return resultado;
}

/**
 * Genera un icono SVG por defecto (DataURL) para los objetos base sugeridos.
 */
export function generarIconoObjetoBase(tipo = "paquete") {
  let forma = `<rect x="16" y="20" width="32" height="28" rx="6" fill="none" stroke="#e6c17e" stroke-width="3"/><path d="M24 20v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#e6c17e" stroke-width="3"/>`;
  if (tipo === "armadura") {
    forma = `<path d="M20 16l12-4 12 4 6 10-8 4v20H22V30l-8-4z" fill="none" stroke="#e6c17e" stroke-width="3"/>`;
  } else if (tipo === "arma") {
    forma = `<line x1="18" y1="46" x2="46" y2="18" stroke="#e6c17e" stroke-width="4" stroke-linecap="round"/><line x1="20" y1="34" x2="30" y2="44" stroke="#e6c17e" stroke-width="3"/>`;
  } else if (tipo === "arco") {
    forma = `<path d="M22 14c16 8 16 28 0 36" fill="none" stroke="#e6c17e" stroke-width="3"/><line x1="22" y1="14" x2="22" y2="50" stroke="#f7ebd2" stroke-width="1.8"/><line x1="14" y1="32" x2="48" y2="32" stroke="#e6c17e" stroke-width="2.5"/>`;
  } else if (tipo === "escudo") {
    forma = `<path d="M32 12l18 6v12c0 12-7 19-18 24-11-5-18-12-18-24V18z" fill="none" stroke="#e6c17e" stroke-width="3"/>`;
  } else if (tipo === "foco") {
    forma = `<circle cx="32" cy="24" r="10" fill="none" stroke="#9ec5ff" stroke-width="3"/><line x1="32" y1="34" x2="32" y2="52" stroke="#e6c17e" stroke-width="3"/>`;
  } else if (tipo === "herramienta") {
    forma = `<path d="M20 44l24-24M38 16l10 10" stroke="#e6c17e" stroke-width="3.5" stroke-linecap="round"/><circle cx="22" cy="42" r="5" fill="none" stroke="#e6c17e" stroke-width="2.5"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#362314"/><rect x="3" y="3" width="58" height="58" rx="8" fill="none" stroke="#b5893e" stroke-width="2"/>${forma}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Sugerencias de equipo inicial por Clase (con grupos de opciones "o"),
 * Trasfondo y Raza segun D&D 5e.
 */
export const EQUIPO_SUGERIDO_CLASE_5E = {
  Guerrero: [
    {
      grupo: "Armadura",
      opciones: [
        { nombre: "Cota de mallas", categoria: "Armadura", peso: 55, icono: "armadura", notas: "CA 16" },
        { nombre: "Armadura de cuero + Arco largo y 20 flechas", categoria: "Armadura / Arma", peso: 13, icono: "arco", notas: "CA 11 + DES, 1d8 perforante" },
      ],
    },
    {
      grupo: "Arma principal y defensa",
      opciones: [
        { nombre: "Arma marcial + Escudo", categoria: "Arma / Escudo", peso: 9, icono: "escudo", notas: "CA +2 con escudo" },
        { nombre: "Dos armas marciales", categoria: "Arma", peso: 6, icono: "arma", notas: "Combate con dos armas" },
      ],
    },
    {
      grupo: "Arma secundaria",
      opciones: [
        { nombre: "Ballesta ligera y 20 virotes", categoria: "Arma", peso: 6.5, icono: "arco", notas: "1d8 perforante" },
        { nombre: "Dos hachas de mano", categoria: "Arma", peso: 4, icono: "arma", notas: "1d6 cortante (arrojadiza)" },
      ],
    },
    {
      grupo: "Paquete de equipo",
      opciones: [
        { nombre: "Paquete de explorador", categoria: "Paquete", peso: 59, icono: "paquete", notas: "Mochila, saco de dormir, raciones, cuerda" },
        { nombre: "Paquete de explorador de mazmorras", categoria: "Paquete", peso: 61.5, icono: "paquete", notas: "Mochila, palanca, martillo, antorchas, cuerda" },
      ],
    },
  ],
  Mago: [
    {
      grupo: "Arma",
      opciones: [
        { nombre: "Baston", categoria: "Arma", peso: 4, icono: "foco", notas: "1d6 contundente" },
        { nombre: "Daga", categoria: "Arma", peso: 1, icono: "arma", notas: "1d4 perforante" },
      ],
    },
    {
      grupo: "Foco y libro",
      opciones: [
        { nombre: "Foco arcano + Libro de conjuros", categoria: "Foco", peso: 4, icono: "foco", notas: "Necesario para conjuros" },
        { nombre: "Bolsa de componentes + Libro de conjuros", categoria: "Foco", peso: 5, icono: "paquete", notas: "Componentes materiales" },
      ],
    },
  ],
  Picaro: [
    {
      grupo: "Armas",
      opciones: [
        { nombre: "Estoque + Arco corto y 20 flechas", categoria: "Arma", peso: 5, icono: "arco", notas: "1d8 / 1d6 perforante" },
        { nombre: "Dos espadas cortas", categoria: "Arma", peso: 4, icono: "arma", notas: "1d6 perforante (sutil)" },
      ],
    },
    {
      grupo: "Equipo base",
      opciones: [
        { nombre: "Armadura de cuero + Herramientas de ladron", categoria: "Armadura / Herramienta", peso: 11, icono: "herramienta", notas: "CA 11 + DES" },
      ],
    },
  ],
  Clerigo: [
    {
      grupo: "Arma y armadura",
      opciones: [
        { nombre: "Maza + Cota de escamas + Escudo", categoria: "Arma / Armadura", peso: 55, icono: "escudo", notas: "Simbolo sagrado incluido" },
        { nombre: "Martillo de guerra + Cota de mallas + Escudo", categoria: "Arma / Armadura", peso: 63, icono: "armadura", notas: "Requiere competencia" },
      ],
    },
  ],
  Bardo: [
    {
      grupo: "Arma e instrumento",
      opciones: [
        { nombre: "Estoque + Laud + Armadura de cuero", categoria: "Arma / Instrumento", peso: 14, icono: "arma", notas: "Foco de lanzamiento" },
        { nombre: "Espada larga + Flauta + Paquete de diplomatico", categoria: "Arma / Paquete", peso: 40, icono: "paquete", notas: "Equipo social" },
      ],
    },
  ],
  Explorador: [
    {
      grupo: "Equipo de caza",
      opciones: [
        { nombre: "Armadura de escamas + Arco largo y 20 flechas", categoria: "Armadura / Arma", peso: 48, icono: "arco", notas: "CA 14 + DES (max 2)" },
        { nombre: "Armadura de cuero + Dos espadas cortas", categoria: "Armadura / Arma", peso: 14, icono: "arma", notas: "Combate agil" },
      ],
    },
  ],
};

export const EQUIPO_SUGERIDO_TRASFONDO_5E = {
  "Heroe del Pueblo": [
    { nombre: "Herramientas de artesano + Pala", categoria: "Herramienta", peso: 10, icono: "herramienta", notas: "Equipo de trasfondo" },
  ],
  Soldado: [
    { nombre: "Insignia de rango + Trofeo de batalla", categoria: "Miscelaneo", peso: 1, icono: "escudo", notas: "Recuerdo militar" },
  ],
  Acolito: [
    { nombre: "Simbolo sagrado + Libro de oraciones", categoria: "Foco", peso: 2, icono: "foco", notas: "Devocion religiosa" },
  ],
  Criminal: [
    { nombre: "Palanca + Ropa oscura con capucha", categoria: "Herramienta", peso: 8, icono: "herramienta", notas: "Equipo sigiloso" },
  ],
  Noble: [
    { nombre: "Anillo de sello + Pergamino de linaje", categoria: "Miscelaneo", peso: 1, icono: "foco", notas: "Acreditacion noble" },
  ],
  Sabio: [
    { nombre: "Tintero, pluma y libro de notas", categoria: "Herramienta", peso: 3, icono: "paquete", notas: "Estudio arcano" },
  ],
};

export const EQUIPO_SUGERIDO_RAZA_5E = {
  Elfo: [{ nombre: "Arco largo elfico (sugerencia racial)", categoria: "Arma", peso: 2, icono: "arco", notas: "Entrenamiento elfico" }],
  Enano: [{ nombre: "Hacha de batalla enana (sugerencia racial)", categoria: "Arma", peso: 4, icono: "arma", notas: "Forja enana" }],
  Humano: [{ nombre: "Mochila de viaje versatil", categoria: "Paquete", peso: 5, icono: "paquete", notas: "Uso general" }],
};

export const SUBCLASES_5E = CATALOGO_CLASES_PROCESADO.subclases;
