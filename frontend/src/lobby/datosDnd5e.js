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

export const RAZAS_5E = {
  Humano: {
    bonos: { fuerza: 1, destreza: 1, constitucion: 1, inteligencia: 1, sabiduria: 1, carisma: 1 },
    resumen: "FUE +1, DES +1, CON +1, INT +1, SAB +1, CAR +1 · Velocidad 30 pies · Versatil (+1 a todos los atributos), Idioma adicional.",
  },
  Elfo: {
    bonos: { destreza: 2, inteligencia: 1 },
    resumen: "DES +2, INT +1 · Velocidad 30 pies · Vision en la oscuridad, Sentidos agudos, Linaje feerico, Trance.",
  },
  Enano: {
    bonos: { constitucion: 2, fuerza: 2 },
    resumen: "CON +2, FUE +2 · Velocidad 25 pies · Vision en la oscuridad, Resistencia enana, Afinidad con la piedra.",
  },
  Mediano: {
    bonos: { destreza: 2, carisma: 1 },
    resumen: "DES +2, CAR +1 · Velocidad 25 pies · Afortunado, Valiente, Agilidad mediana.",
  },
  Draconido: {
    bonos: { fuerza: 2, carisma: 1 },
    resumen: "FUE +2, CAR +1 · Velocidad 30 pies · Linaje draconico, Arma de aliento, Resistencia al dano.",
  },
  Gnomo: {
    bonos: { inteligencia: 2, constitucion: 1 },
    resumen: "INT +2, CON +1 · Velocidad 25 pies · Vision en la oscuridad, Astucia gnoma.",
  },
  Semielfo: {
    bonos: { carisma: 2, destreza: 1, sabiduria: 1 },
    resumen: "CAR +2, DES +1, SAB +1 · Velocidad 30 pies · Vision en la oscuridad, Linaje feerico, Versatilidad en habilidades.",
  },
  Semiorco: {
    bonos: { fuerza: 2, constitucion: 1 },
    resumen: "FUE +2, CON +1 · Velocidad 30 pies · Vision en la oscuridad, Resistencia implacable, Ataques salvajes.",
  },
  Tiefling: {
    bonos: { carisma: 2, inteligencia: 1 },
    resumen: "CAR +2, INT +1 · Velocidad 30 pies · Vision en la oscuridad, Resistencia infernal, Legado infernal.",
  },
};

export const CLASES_5E = {
  Guerrero: "Dado de golpe d10 · Principal: Fuerza o Destreza · Salvaciones: FUE, CON · Estilo de combate, Tomar aliento.",
  Mago: "Dado de golpe d6 · Principal: Inteligencia · Salvaciones: INT, SAB · Lanzamiento de conjuros, Recuperacion arcana.",
  Picaro: "Dado de golpe d8 · Principal: Destreza · Salvaciones: DES, INT · Pericia, Ataque furtivo, Jerga de ladrones.",
  Clerigo: "Dado de golpe d8 · Principal: Sabiduria · Salvaciones: SAB, CAR · Lanzamiento de conjuros, Dominio divino.",
  Bardo: "Dado de golpe d8 · Principal: Carisma · Salvaciones: DES, CAR · Inspiracion bardica, Lanzamiento de conjuros.",
  Explorador: "Dado de golpe d10 · Principal: Destreza y Sabiduria · Salvaciones: FUE, DES · Enemigo predilecto, Explorador nato.",
  Paladin: "Dado de golpe d10 · Principal: Fuerza y Carisma · Salvaciones: SAB, CAR · Sentido divino, Imposicion de manos.",
  Barbaro: "Dado de golpe d12 · Principal: Fuerza · Salvaciones: FUE, CON · Furia, Defensa sin armadura.",
  Druida: "Dado de golpe d8 · Principal: Sabiduria · Salvaciones: INT, SAB · Druidico, Lanzamiento de conjuros.",
  Hechicero: "Dado de golpe d6 · Principal: Carisma · Salvaciones: CON, CAR · Origen hechicero, Lanzamiento de conjuros.",
  Brujo: "Dado de golpe d8 · Principal: Carisma · Salvaciones: SAB, CAR · Patron sobrenatural, Magia de pacto.",
  Monje: "Dado de golpe d8 · Principal: Destreza y Sabiduria · Salvaciones: FUE, DES · Defensa sin armadura, Artes marciales.",
};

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
