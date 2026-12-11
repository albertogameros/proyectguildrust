/**
 * CatalogoTrasfondos.js
 * Catalogo oficial de trasfondos de D&D 5e (2014) y 5.5e (2024)
 * con descripcion, atributos que modifican, habilidades, rasgo y ediciones permitidas.
 */

export const EDICIONES_BASE = ["D&D 5e (2014)", "D&D 5.5e (2024)"];

export const TRASFONDOS_CATALOGO = [
  {
    id: "heroe_pueblo",
    nombre: "Héroe del Pueblo",
    descripcion:
      "Provienes de un origen humilde, pero un acto de valentia te convirtio en defensor de la gente comun.",
    atributosModificados: "FUE, CON o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Trato con Animales", "Supervivencia"],
    rasgo: "Hospitalidad rustica: la gente sencilla te ofrece refugio y ayuda.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "acolito",
    nombre: "Acolito",
    descripcion:
      "Has dedicado tu vida al servicio de un templo, realizando ritos sagrados y sirviendo de puente entre los fieles y lo divino.",
    atributosModificados: "INT, SAB o CAR (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Perspicacia", "Religion"],
    rasgo: "Refugio de los fieles: recibes sanacion y apoyo en templos de tu fe.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "criminal",
    nombre: "Criminal",
    descripcion:
      "Conoces los callejones, códigos clandestinos y contactos del submundo tras años operando al margen de la ley.",
    atributosModificados: "DES, CON o INT (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Engano", "Sigilo"],
    rasgo: "Contacto criminal: dispones de un enlace confiable en redes delictivas.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "noble",
    nombre: "Noble",
    descripcion:
      "Creciste entre riqueza, privilegios y politica cortesana; sabes negociar con la alta sociedad y comandar respeto.",
    atributosModificados: "FUE, INT o CAR (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Historia", "Persuasion"],
    rasgo: "Posicion de privilegio: acceso a audiencias nobles y trato preferente.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "sabio",
    nombre: "Sabio",
    descripcion:
      "Pasaste años estudiando tomos antiguos, archivos arcanos y tratados academicos en busca del conocimiento perdido.",
    atributosModificados: "CON, INT o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Arcanos", "Historia"],
    rasgo: "Investigador: sabes donde encontrar información que desconoces.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "soldado",
    nombre: "Soldado",
    descripcion:
      "La guerra y la disciplina marcial forjaron tu caracter; dominas tacticas de escuadron y la vida en campaña.",
    atributosModificados: "FUE, DES o CON (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Atletismo", "Intimidacion"],
    rasgo: "Rango militar: los soldados leales reconocen tu autoridad y experiencia.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "forastero",
    nombre: "Forastero",
    descripcion:
      "Te criaste en tierras salvajes lejos de las murallas urbanas, leyendo el clima, las huellas y el terreno.",
    atributosModificados: "FUE, DES o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Atletismo", "Supervivencia"],
    rasgo: "Vagabundo: memoria excelente de mapas y capacidad para hallar alimento y agua.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "artesano_gremio",
    nombre: "Artesano del Gremio",
    descripcion:
      "Formas parte de una cofradia de maestros artesanos o mercaderes con gran destreza tecnica y contactos comerciales.",
    atributosModificados: "FUE, DES o INT (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Perspicacia", "Persuasion"],
    rasgo: "Miembro del gremio: acceso a talleres, alojamiento y respaldo comercial.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "charlatan",
    nombre: "Charlatan",
    descripcion:
      "Dominas el arte del engaño, los disfraces y la labia para convencer a cualquiera de una historia bien construida.",
    atributosModificados: "DES, CON o CAR (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Engano", "Juego de Manos"],
    rasgo: "Identidad falsa: mantienes documentos y contactos para una segunda personalidad.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "ermitano",
    nombre: "Ermitano",
    descripcion:
      "Viviste en retiro solitario buscando iluminacion espiritual, paz interior o respuestas a un gran misterio.",
    atributosModificados: "CON, SAB o CAR (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Medicina", "Religion"],
    rasgo: "Descubrimiento: posees una verdad única revelada durante tu aislamiento.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "marinero",
    nombre: "Marinero",
    descripcion:
      "Navegaste mares turbulentos durante años, enfrentando tormentas, piratas y criaturas marinas.",
    atributosModificados: "FUE, DES o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Atletismo", "Percepcion"],
    rasgo: "Pasaje en barco: puedes conseguir transporte maritimo gratuito para ti y tu grupo.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "huerfano",
    nombre: "Huerfano",
    descripcion:
      "Sobreviviste en las calles de una gran ciudad aprendiendo a moverte en silencio y leer el peligro al instante.",
    atributosModificados: "DES, INT o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Juego de Manos", "Sigilo"],
    rasgo: "Secretos de la ciudad: conoces atajos urbanos para desplazarte el doble de rápido.",
    ediciones: ["D&D 5e (2014)"],
  },
  {
    id: "artista",
    nombre: "Artista (Animador)",
    descripcion:
      "Te criaste frente al publico como musico, actor, acrobata o narrador; sabes cautivar multitudes y ganarte la vida con tu talento.",
    atributosModificados: "FUE, DES o CAR (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Acrobacias", "Interpretacion"],
    rasgo: "Por peticion popular: siempre encuentras un lugar donde actuar a cambio de alojamiento y comida.",
    ediciones: EDICIONES_BASE,
  },
  {
    id: "granjero",
    nombre: "Granjero",
    descripcion:
      "Creciste trabajando la tierra y cuidando ganado; el esfuerzo físico constante te dio resistencia, paciencia y sentido practico.",
    atributosModificados: "FUE, CON o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Trato con Animales", "Naturaleza"],
    rasgo: "Dote de origen Duro (5.5e): gran vigor físico y dominio de herramientas de carpintero.",
    ediciones: ["D&D 5.5e (2024)"],
  },
  {
    id: "guardia",
    nombre: "Guardia",
    descripcion:
      "Serviste vigilando murallas, puertas o patrullas urbanas; estas entrenado para detectar amenazas y mantener el orden.",
    atributosModificados: "FUE, INT o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Atletismo", "Percepcion"],
    rasgo: "Dote de origen Alerta (5.5e): reflejos entrenados para reaccionar primero ante emboscadas.",
    ediciones: ["D&D 5.5e (2024)"],
  },
  {
    id: "guia",
    nombre: "Guia",
    descripcion:
      "Pasaste tu vida recorriendo senderos indomitos, guiando viajeros a traves de bosques, desiertos o ruinas peligrosas.",
    atributosModificados: "DES, CON o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Sigilo", "Supervivencia"],
    rasgo: "Dote de origen Iniciado en la Magia (Druida, 5.5e): vinculo practico con la magia natural.",
    ediciones: ["D&D 5.5e (2024)"],
  },
  {
    id: "mercader",
    nombre: "Mercader",
    descripcion:
      "Has viajado con caravanas y barcos mercantes negociando bienes, evaluando tesoros y cultivando contactos comerciales.",
    atributosModificados: "CON, INT o CAR (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Trato con Animales", "Persuasion"],
    rasgo: "Dote de origen Afortunado (5.5e): instinto para cerrar tratos favorables y salir bien librado.",
    ediciones: ["D&D 5.5e (2024)"],
  },
  {
    id: "escriba",
    nombre: "Escriba",
    descripcion:
      "Trabajaste copiando manuscritos, registros legales y mapas detallados; tienes ojo clinico para los detalles y la investigación.",
    atributosModificados: "DES, INT o SAB (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Investigacion", "Percepcion"],
    rasgo: "Dote de origen Habilidoso (5.5e): dominio de caligrafia y amplia versatilidad tecnica.",
    ediciones: ["D&D 5.5e (2024)"],
  },
  {
    id: "caminante",
    nombre: "Caminante (Trotamundos)",
    descripcion:
      "Creciste en caminos y calles sin hogar fijo, sobreviviendo gracias a tu astucia, sigilo y suerte en situaciones limite.",
    atributosModificados: "DES, SAB o CAR (+2/+1 o +1/+1/+1 en 5.5e)",
    habilidades: ["Perspicacia", "Sigilo"],
    rasgo: "Dote de origen Afortunado (5.5e): reflejos callejeros y competencia con herramientas de ladron.",
    ediciones: ["D&D 5.5e (2024)"],
  },
];

export const TRASFONDOS_POR_ID = Object.fromEntries(
  TRASFONDOS_CATALOGO.map((t) => {
    const siglas = [];
    const txt = String(t.atributosModificados || "").toLowerCase();
    for (const s of ["fue", "des", "con", "int", "sab", "car"]) {
      if (new RegExp(`\\b${s}\\b`).test(txt)) siglas.push(s);
    }
    return [t.id, { ...t, atributosSiglas: siglas }];
  }),
);

export default TRASFONDOS_CATALOGO;
