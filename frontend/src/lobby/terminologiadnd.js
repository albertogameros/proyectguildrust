export const CATEGORIAS_TERMINOLOGIA = [
  { id: "todas", etiqueta: "Todas" },
  { id: "esenciales", etiqueta: "10 esenciales" },
  { id: "mesa", etiqueta: "La mesa y las personas" },
  { id: "dados", etiqueta: "Dados y pruebas" },
  { id: "combate", etiqueta: "Combate" },
  { id: "magia", etiqueta: "Magia" },
  { id: "personaje", etiqueta: "Tu personaje" },
  { id: "mundo", etiqueta: "Aventura y mundo" },
  { id: "jerga", etiqueta: "Jerga de mesa" },
  { id: "abreviaturas", etiqueta: "Abreviaturas" },
];

export const TERMINOS_DND = [
  // ========================
  // 1. LA MESA Y LAS PERSONAS
  // ========================
  {
    id: "master-dm-dj",
    termino: "Máster / Director de Juego",
    siglas: "DM / DJ / GM",
    categoria: "mesa",
    esencial: true,
    resumen: "Quien arbitra la partida, narra el entorno e interpreta a todo el mundo fuera de los héroes.",
    descripcionDetallada:
      "Es la persona encargada de preparar o dirigir el escenario de la aventura. Describe lo que ven, oyen y sienten los jugadores, da vida a aliados, comerciantes y villanos, decide qué obstáculos requieren una tirada de dados, fija las dificultades y aplica las reglas para resolver las acciones de forma justa y coherente.",
    ejemplo: "Cuando el grupo entra a una taberna, el DM describe el ambiente, habla con la voz del posadero y pide una tirada de Percepción para notar a un espía en la esquina.",
  },
  {
    id: "personaje-jugador",
    termino: "Personaje Jugador",
    siglas: "PJ / PC",
    categoria: "mesa",
    esencial: true,
    resumen: "El protagonista individual que cada participante crea, personaliza y controla durante la historia.",
    descripcionDetallada:
      "Representa el avatar de un jugador dentro del mundo de fantasía. Cada participante suele llevar un único PJ con su propia hoja de estadísticas, trasfondo, equipo, motivaciones y decisiones libres; el jugador declara sus intenciones y acciones mientras el DM resuelve cómo responde el entorno.",
    ejemplo: "Tu elfa exploradora llamada Lyra, con su arco largo y sus conjuros preparados, es tu PJ dentro de la campaña.",
  },
  {
    id: "personaje-no-jugador",
    termino: "Personaje No Jugador",
    siglas: "PNJ / NPC",
    categoria: "mesa",
    esencial: true,
    resumen: "Cualquier habitante, criatura, aliado o antagonista del mundo controlado por el Máster.",
    descripcionDetallada:
      "Abarca a todos los personajes del escenario que no pertenecen a los jugadores: desde reyes, taberneros y guardias hasta monstruos o animales que acompañan al grupo. Tienen sus propios objetivos, actitudes y personalidad interpretados por el DM.",
    ejemplo: "El herrero que repara las armaduras del grupo y el nigromante que amenaza la comarca son ambos PNJ.",
  },
  {
    id: "grupo-party",
    termino: "Grupo de Aventureros",
    siglas: "Party",
    categoria: "mesa",
    esencial: false,
    resumen: "El conjunto de Personajes Jugadores que cooperan y viajan juntos en una aventura.",
    descripcionDetallada:
      "Es la compañía formada por los héroes de los jugadores. Aunque cada personaje tenga metas personales o personalidades distintas, comparten misiones, recursos, combates y decisiones para sobrevivir y avanzar en la historia.",
    ejemplo: "Un guerrero, una clériga, un pícaro y una maga forman un grupo equilibrado para explorar una cripta.",
  },
  {
    id: "sesion-partida",
    termino: "Sesión de Juego",
    siglas: "Session",
    categoria: "mesa",
    esencial: false,
    resumen: "Cada encuentro o reunión concreta en la que la mesa se sienta a jugar un tramo de la historia.",
    descripcionDetallada:
      "Es la unidad de tiempo real en la que transcurre la partida, habitualmente de dos a cuatro horas de duración. Una historia breve puede resolverse en una sola sesión, mientras que una trama extensa abarca decenas de ellas.",
    ejemplo: "Este sábado jugaremos la sesión 5 de la campaña, continuando justo frente a las puertas del templo.",
  },
  {
    id: "campania",
    termino: "Campaña",
    siglas: "Campaign",
    categoria: "mesa",
    esencial: false,
    resumen: "Historia extensa y continua desarrollada a lo largo de múltiples sesiones con los mismos héroes.",
    descripcionDetallada:
      "Es una saga completa donde los personajes evolucionan, suben de nivel, forjan alianzas y sufren las consecuencias de sus actos pasados. Suele estar compuesta por varios arcos narrativos o módulos enlazados dentro de un mismo mundo.",
    ejemplo: "Llevamos ocho meses jugando nuestra campaña y nuestros personajes pasaron de nivel 1 a nivel 9.",
  },
  {
    id: "one-shot",
    termino: "Partida Autoconclusiva",
    siglas: "One-shot",
    categoria: "mesa",
    esencial: false,
    resumen: "Aventura independiente diseñada para comenzar y tener un desenlace cerrado en una única sesión.",
    descripcionDetallada:
      "Resulta ideal para probar reglas nuevas, introducir a jugadores principiantes o jugar cuando falta alguien de la campaña principal. Suele tener un ritmo ágil, un objetivo muy claro y personajes creados específicamente para esa noche.",
    ejemplo: "Como dos jugadores no pudieron venir hoy, el DM preparó un one-shot sobre un robo en un tren mágico.",
  },
  {
    id: "aventura-modulo",
    termino: "Aventura o Módulo",
    siglas: "Adventure / Module",
    categoria: "mesa",
    esencial: false,
    resumen: "Escenario estructurado con lugares, PNJ, encuentros y trama que puede durar varias sesiones.",
    descripcionDetallada:
      "Es un arco argumental autocontenido, ya sea publicado oficialmente o escrito por el DM, con mapas, ganchos iniciales, desafíos y un desenlace propio. Una campaña larga suele construirse encadenando varias aventuras.",
    ejemplo: "El módulo de la mina perdida dura alrededor de cinco sesiones y puede insertarse en casi cualquier mundo.",
  },
  {
    id: "sesion-cero",
    termino: "Sesión Cero",
    siglas: "Session Zero",
    categoria: "mesa",
    esencial: false,
    resumen: "Reunión previa al inicio de la campaña para alinear expectativas, tono, reglas y creación de grupo.",
    descripcionDetallada:
      "Se celebra antes de tirar el primer dado de la historia. Sirve para acordar la temática (épica, oscura, cómica), límites de contenido, reglas caseras, horarios, cómo se conocen los personajes entre sí y qué clases o roles necesita el grupo para funcionar bien.",
    ejemplo: "En la sesión cero acordamos que los personajes ya se conocen de la guardia urbana y que habrá poco PvP.",
  },
  {
    id: "lineas-y-velos",
    termino: "Líneas y Velos",
    siglas: "Lines and Veils",
    categoria: "mesa",
    esencial: false,
    resumen: "Herramienta de seguridad en mesa para delimitar qué temas quedan prohibidos o fuera de escena.",
    descripcionDetallada:
      "Permite cuidar la comodidad de todos los participantes. Una línea marca un tema o elemento que jamás aparecerá en la partida bajo ninguna circunstancia; un velo señala algo que puede existir en la trama de fondo, pero que no se describe ni se interpreta en detalle, pasando a una elipsis.",
    ejemplo: "Poner la tortura explícita como línea evita que aparezca en el juego; poner el romance como velo hace que ocurra fuera de cámara.",
  },
  {
    id: "regla-de-la-casa",
    termino: "Regla de la Casa",
    siglas: "House Rule",
    categoria: "mesa",
    esencial: false,
    resumen: "Norma modificada, añadida o ajustada por un grupo concreto sobre el reglamento oficial.",
    descripcionDetallada:
      "Casi todas las mesas adaptan pequeños detalles del manual para agilizar el ritmo o hacer más divertida la partida. Lo importante es que el DM las comunique con claridad desde el principio para que todos jueguen bajo las mismas condiciones.",
    ejemplo: "En nuestra mesa usamos la regla de la casa de que beber una poción de curación cuesta una acción adicional en lugar de una acción completa.",
  },
  {
    id: "raw-rai",
    termino: "Reglas Escritas vs. Intención de la Regla",
    siglas: "RAW / RAI",
    categoria: "mesa",
    esencial: false,
    resumen: "Distinción entre la lectura literal del manual (RAW) y el propósito con el que se diseñó (RAI).",
    descripcionDetallada:
      "RAW (Rules As Written) interpreta el texto exacto palabra por palabra, aunque genere interacciones extrañas. RAI (Rules As Intended) busca aplicar el sentido lógico que los diseñadores pretendían originalmente. Se debaten cuando surge una duda ambigua en una regla.",
    ejemplo: "Por RAW cierto combo de palabras permitiría ver en la oscuridad mágica sin quererlo, pero por RAI el DM decide que no funciona así.",
  },
  {
    id: "charla-de-mesa",
    termino: "Charla de Mesa",
    siglas: "Table Talk",
    categoria: "mesa",
    esencial: false,
    resumen: "Conversación táctica o cotidiana entre los jugadores como personas reales alrededor de la partida.",
    descripcionDetallada:
      "Incluye bromas, coordinación de estrategias, dudas de reglas o comentarios sobre qué hacer a continuación. Muchas mesas la disfrutan libremente, aunque algunos DM piden reducirla durante combates contrarreloj o conversaciones tensas con un PNJ.",
    ejemplo: "Mientras el pícaro negocia con el capitán, los demás jugadores hacen charla de mesa sugiriendo qué mentira conviene decir.",
  },
  {
    id: "en-personaje-fuera-personaje",
    termino: "En Personaje / Fuera de Personaje",
    siglas: "IC / OOC",
    categoria: "mesa",
    esencial: false,
    resumen: "Diferencia entre hablar e interpretar como tu héroe (IC) o dirigirte a la mesa como jugador (OOC).",
    descripcionDetallada:
      "Estar En Personaje (In Character) significa hablar en primera persona con la voz, conocimientos y emociones de tu PJ. Estar Fuera de Personaje (Out Of Character) implica aclarar mecánicas, preguntar al DM un detalle del mapa o hacer un comentario personal sin que cuente como diálogo dentro de la ficción.",
    ejemplo: "\"OOC, ¿cuánto alcance tiene mi conjuro?\" seguido de \"IC: ¡Atrás, criatura de las sombras!\".",
  },

  // ========================
  // 2. DADOS Y PRUEBAS
  // ========================
  {
    id: "dados-poliedricos",
    termino: "Dados Poliédricos",
    siglas: "d4, d6, d8, d10, d12, d20, d100",
    categoria: "dados",
    esencial: false,
    resumen: "El conjunto estándar de siete dados con distinto número de caras usado para resolver acciones y daño.",
    descripcionDetallada:
      "La letra 'd' significa dado y el número indica cuántas caras tiene: d4 (pirámide), d6 (cubo clásico), d8, d10, d12 y d20. El dado porcentual o d100 se resuelve lanzando dos dados de diez caras: uno marca las decenas (00 a 90) y el otro las unidades (0 a 9), donde 00 + 0 equivale a 100.",
    ejemplo: "Una daga inflige 1d4 de daño, una espada larga 1d8, y un hacha grande 1d12.",
  },
  {
    id: "dado-d20",
    termino: "d20 (Dado de Veinte Caras)",
    siglas: "d20",
    categoria: "dados",
    esencial: true,
    resumen: "El dado principal del sistema que determina el éxito o fracaso en pruebas, ataques y salvaciones.",
    descripcionDetallada:
      "Es el motor central de D&D 5e. Cada vez que tu personaje intenta algo con posibilidad de fallo —impactar con un arma, esquivar una trampa, saltar un abismo o persuadir a un noble— lanzas un d20, sumas tus modificadores correspondientes y comparas el total contra la dificultad u objetivo.",
    ejemplo: "Para saber si tu guerrero logra derribar la puerta reforzada, tiras 1d20 y sumas tu modificador de Atletismo.",
  },
  {
    id: "notacion-de-dados",
    termino: "Notación de Dados",
    siglas: "Ej. 2d6+3",
    categoria: "dados",
    esencial: false,
    resumen: "Fórmula compacta que indica cuántos dados lanzar, de qué tipo son y qué valor sumar o restar.",
    descripcionDetallada:
      "Se lee de izquierda a derecha: el primer número señala la cantidad de dados que tiras; la 'd' seguida de otro número indica las caras de esos dados; y el valor con '+' o '-' al final se añade una sola vez a la suma obtenida.",
    ejemplo: "Un espadón hace 2d6+3 de daño: lanzas dos dados de 6 caras, sumas ambos resultados y añades 3 al total.",
  },
  {
    id: "modificador",
    termino: "Modificador",
    siglas: "Mod",
    categoria: "dados",
    esencial: true,
    resumen: "Valor numérico que se suma o resta al resultado bruto del dado según las aptitudes del personaje.",
    descripcionDetallada:
      "Refleja qué tan competente o capaz es tu personaje en una tarea frente al azar puro del dado. Puede provenir de una característica base, de tu bonificador por competencia, de objetos mágicos o de penalizaciones temporales.",
    ejemplo: "Si sacas un 12 en el d20 y tienes un modificador total de +5, tu resultado final es 17.",
  },
  {
    id: "modificador-caracteristica",
    termino: "Modificador de Característica",
    siglas: "Ability Modifier",
    categoria: "dados",
    esencial: false,
    resumen: "Bonificador o penalizador derivado de cada puntuación base (FUE, DES, CON, INT, SAB, CAR).",
    descripcionDetallada:
      "Se calcula restando 10 a la puntuación de característica, dividiendo entre 2 y redondeando hacia abajo. Un valor de 10-11 equivale a +0, 12-13 a +1, 14-15 a +2, 16-17 a +3, y valores menores de 10 producen modificadores negativos (8-9 da -1).",
    ejemplo: "Con 18 en Destreza, el cálculo (18 - 10) / 2 otorga un modificador de +4 a tus pruebas de Destreza.",
  },
  {
    id: "bonificador-competencia",
    termino: "Bonificador por Competencia",
    siglas: "Proficiency Bonus / PB",
    categoria: "dados",
    esencial: false,
    resumen: "Bono adicional que refleja el entrenamiento profesional de tu personaje y escala con su nivel total.",
    descripcionDetallada:
      "Empieza en +2 del nivel 1 al 4 y aumenta gradualmente hasta +6 en niveles altos (+3 en nivel 5, +4 en nivel 9, +5 en nivel 13, +6 en nivel 17). Se suma una sola vez a las tiradas de ataque con armas que dominas, habilidades en las que eres competente, salvaciones entrenadas y la CD de tus conjuros.",
    ejemplo: "Un pícaro de nivel 1 con Destreza +3 y competencia en Sigilo suma +3 + 2 = +5 al esconderse.",
  },
  {
    id: "clase-de-dificultad",
    termino: "Clase de Dificultad",
    siglas: "CD / DC",
    categoria: "dados",
    esencial: true,
    resumen: "El número objetivo que debe alcanzar o superar el total de una tirada para tener éxito.",
    descripcionDetallada:
      "La establece el DM o una regla específica según lo complejo de la tarea: CD 5 es muy fácil, CD 10 fácil, CD 15 moderada, CD 20 difícil, CD 25 muy difícil y CD 30 casi imposible. Si tu tirada más modificadores empata exactamente la CD, se considera éxito.",
    ejemplo: "Si forzar una cerradura oxidada tiene CD 15 y tu suma da exactamente 15, logras abrirla.",
  },
  {
    id: "prueba-de-caracteristica",
    termino: "Prueba de Característica",
    siglas: "Ability Check",
    categoria: "dados",
    esencial: false,
    resumen: "Tirada de d20 más modificador para resolver si una acción con resultado incierto tiene éxito.",
    descripcionDetallada:
      "El DM la solicita cuando un personaje intenta superar un obstáculo fuera de un ataque directo: descifrar un manuscrito antiguo, escalar un muro resbaladizo, mentir a un guardia o recordar un dato histórico. Muchas pruebas utilizan una habilidad específica asociada a la característica.",
    ejemplo: "Para empujar una estatua pesada, el DM pide una prueba de Fuerza (Atletismo) contra CD 14.",
  },
  {
    id: "habilidad",
    termino: "Habilidad",
    siglas: "Skill",
    categoria: "dados",
    esencial: false,
    resumen: "Especialización concreta vinculada a una de las seis características principales del personaje.",
    descripcionDetallada:
      "Existen 18 habilidades en D&D 5e (como Sigilo en Destreza, Persuasión en Carisma o Arcanos en Inteligencia). Si tu personaje tiene competencia en una habilidad, añade su bonificador por competencia al modificador de la característica correspondiente cuando hace esa prueba.",
    ejemplo: "Cuando el DM dice \"tira Percepción\", lanzas 1d20 + tu modificador de Sabiduría + competencia (si la posees).",
  },
  {
    id: "tirada-de-salvacion",
    termino: "Tirada de Salvación",
    siglas: "Saving Throw / Save",
    categoria: "dados",
    esencial: true,
    resumen: "Tirada reactiva de d20 para resistir, esquivar o mitigar un peligro inmediato que te afecta.",
    descripcionDetallada:
      "A diferencia de una prueba voluntaria, la salvación ocurre en respuesta a una amenaza: apartarse de una bola de fuego (Destreza), aguantar un veneno (Constitución), resistir un control mental (Sabiduría) o evitar ser empujado (Fuerza). Cada clase otorga competencia en dos tipos de salvación.",
    ejemplo: "Al pisar una trampa de dardos venenosos, haces una tirada de salvación de Constitución contra CD 13 para evitar quedar envenenado.",
  },
  {
    id: "ventaja-desventaja",
    termino: "Ventaja y Desventaja",
    siglas: "Advantage / Disadvantage",
    categoria: "dados",
    esencial: true,
    resumen: "Lanzar dos d20 en una misma tirada y quedarse con el resultado mayor (ventaja) o menor (desventaja).",
    descripcionDetallada:
      "Sustituye los largos listados de bonificadores numéricos. Si tienes ventaja, tomas el dado más alto; si tienes desventaja, estás obligado a usar el más bajo. No se acumulan varias ventajas entre sí, y si concurren al menos una ventaja y una desventaja, se cancelan mutuamente dejando una tirada normal de un solo d20.",
    ejemplo: "Atacar a un enemigo derribado desde cuerpo a cuerpo te da ventaja; atacar mientras estás cegado te da desventaja.",
  },
  {
    id: "nat-20-nat-1",
    termino: "20 Natural y 1 Natural (Pifia)",
    siglas: "Nat 20 / Nat 1",
    categoria: "dados",
    esencial: true,
    resumen: "Obtener directamente un 20 o un 1 en la cara del d20 antes de sumar cualquier modificador.",
    descripcionDetallada:
      "En las reglas oficiales de ataque, un 20 natural impacta automáticamente sin importar la CA del enemigo y genera un impacto crítico, mientras que un 1 natural falla siempre. En pruebas de habilidad y salvaciones estándar no son automáticamente éxito o fallo por regla básica (salvo en salvaciones contra muerte), aunque muchas mesas los juegan como éxitos o pifias memorables por regla casera.",
    ejemplo: "Sacas un 20 limpio en el dado al atacar al dragón: aciertas sin importar su altísima armadura y doblas los dados de daño.",
  },
  {
    id: "impacto-critico",
    termino: "Impacto Crítico",
    siglas: "Critical Hit / Crit",
    categoria: "dados",
    esencial: false,
    resumen: "Golpe devastador provocado por un 20 natural (o rango ampliado) que duplica todos los dados de daño.",
    descripcionDetallada:
      "Cuando logras un crítico en un ataque, tiras el doble de cantidad de todos los dados de daño del ataque (incluyendo dados extra como Ataque Furtivo o Castigo Divino), sumas el resultado y añades tus modificadores fijos una sola vez sin duplicarlos.",
    ejemplo: "Con una espada corta (1d6+3) y 2d6 de Ataque Furtivo, un crítico te permite tirar 2d6 + 4d6 + 3 de daño.",
  },
  {
    id: "puntuacion-pasiva",
    termino: "Puntuación Pasiva",
    siglas: "Passive Score",
    categoria: "dados",
    esencial: false,
    resumen: "Valor automático calculado como 10 + modificadores para detectar o resolver tareas sin tirar dados.",
    descripcionDetallada:
      "Se calcula con la fórmula 10 + el modificador habitual de la habilidad (más 5 si habría ventaja, menos 5 si habría desventaja). Su uso más común es la Percepción pasiva, que el DM consulta en secreto para saber si notas una emboscada o puerta secreta sin alertarte pidiéndote una tirada.",
    ejemplo: "Con Percepción pasiva de 14, notas automáticamente a un trasgo escondido cuya prueba de Sigilo fue 12.",
  },
  {
    id: "prueba-enfrentada",
    termino: "Prueba Enfrentada",
    siglas: "Contested Check",
    categoria: "dados",
    esencial: false,
    resumen: "Resolución directa donde dos criaturas tiran sus dados entre sí y gana quien obtenga el total mayor.",
    descripcionDetallada:
      "En lugar de compararse contra una CD fija del entorno, ambos participantes hacen su respectiva prueba de característica y compiten sus resultados finales. Si hay un empate, la situación previa se mantiene sin cambios.",
    ejemplo: "Un guardia intenta sujetar al pícaro: Atletismo del guardia contra Atletismo o Acrobacias del pícaro.",
  },
  {
    id: "inspiracion",
    termino: "Inspiración",
    siglas: "Inspiration",
    categoria: "dados",
    esencial: false,
    resumen: "Recompensa especial otorgada por el DM que te permite ganar ventaja en una tirada importante.",
    descripcionDetallada:
      "El DM suele concederla cuando interpretas fielmente los ideales, vínculos o defectos de tu personaje, tomas una decisión ingeniosa o creas un momento memorable en la mesa. Solo puedes guardar una inspiración a la vez (o cederla a un compañero si la mesa lo permite) y debes declararla antes de lanzar el dado.",
    ejemplo: "Tu paladín rechaza un soborno que contradice su juramento; el DM te premia con Inspiración para usarla más adelante.",
  },
  {
    id: "accion-de-ayudar",
    termino: "Acción de Ayudar",
    siglas: "Help",
    categoria: "dados",
    esencial: false,
    resumen: "Colaborar con un aliado en una tarea o distraer a un enemigo para concederle ventaja en su siguiente tirada.",
    descripcionDetallada:
      "Fuera de combate permite asistir a un compañero en una prueba en la que tengas sentido narrativo o competencia (según el criterio del DM). En combate, al usar tu acción para distraer a una criatura a 1,5 metros de ti, el siguiente ataque de un aliado contra ella antes de tu próximo turno tendrá ventaja.",
    ejemplo: "Tu búho familiar distrae al capitán bandido usando Ayudar para que el pícaro ataque con ventaja.",
  },

  // ========================
  // 3. COMBATE
  // ========================
  {
    id: "iniciativa",
    termino: "Iniciativa",
    siglas: "Initiative",
    categoria: "combate",
    esencial: false,
    resumen: "Tirada de Destreza al comenzar un combate que fija el orden de turnos de todos los participantes.",
    descripcionDetallada:
      "En cuanto estallan las hostilidades, cada jugador y el DM por los enemigos lanzan 1d20 + modificador de Destreza. Se ordenan los resultados de mayor a menor para establecer quién actúa primero y quién después a lo largo de todo el encuentro.",
    ejemplo: "El pícaro saca 19 en iniciativa y actúa antes que los orcos (12) y el clérigo (7).",
  },
  {
    id: "asalto-ronda",
    termino: "Asalto o Ronda",
    siglas: "Round",
    categoria: "combate",
    esencial: false,
    resumen: "Ciclo completo de combate en el que todos los contendientes ejecutan su turno; dura unos 6 segundos.",
    descripcionDetallada:
      "Representa un lapso breve y frenético de seis segundos dentro del mundo de juego donde todos actúan casi a la vez, aunque en la mesa se resuelva por turnos ordenados. Cuando el último en la lista de iniciativa termina, empieza un nuevo asalto.",
    ejemplo: "Un conjuro con duración de 1 minuto permanece activo durante 10 asaltos completos de combate.",
  },
  {
    id: "turno",
    termino: "Turno",
    siglas: "Turn",
    categoria: "combate",
    esencial: false,
    resumen: "Tu momento individual dentro de cada asalto para moverte y ejecutar tus acciones.",
    descripcionDetallada:
      "Durante tu turno dispones de movimiento (hasta tu velocidad), una acción principal y, si alguna habilidad o conjuro te lo otorga, hasta una acción adicional. También puedes realizar una interacción gratuita con un objeto del entorno (como desenfundar un arma) y repartir tu movimiento antes y después de atacar.",
    ejemplo: "En tu turno avanzas 4,5 metros, atacas con tu espada, lanzas Palabra de Curación como acción adicional y retrocedes otros 4,5 metros.",
  },
  {
    id: "accion",
    termino: "Acción",
    siglas: "Action",
    categoria: "combate",
    esencial: false,
    resumen: "La actividad principal que desempeñas en tu turno de combate.",
    descripcionDetallada:
      "Cada criatura tiene una sola acción por turno (salvo rasgos excepcionales como Acción Súbita del guerrero). Las opciones básicas incluyen Atacar, Lanzar un conjuro, Correr (duplicar movimiento), Destrabarse (moverse sin provocar ataques de oportunidad), Esquivar (dar desventaja a ataques recibidos), Ayudar, Esconderse, Preparar o Usar un objeto.",
    ejemplo: "Si necesitas cruzar un puente bajo fuego enemigo sin atacar, usas tu acción para Correr y llegar a cubierto.",
  },
  {
    id: "accion-adicional",
    termino: "Acción Adicional",
    siglas: "Bonus Action",
    categoria: "combate",
    esencial: false,
    resumen: "Acción rápida secundaria que solo puedes realizar cuando un rasgo, dote o conjuro la habilita.",
    descripcionDetallada:
      "No es un recurso libre para inventar acciones: únicamente puedes usarla si posees una capacidad específica que diga explícitamente \"como acción adicional\" (como atacar con un arma ligera secundaria, la Furia del bárbaro o la Acción Astuta del pícaro). Como máximo puedes gastar una por turno.",
    ejemplo: "El clérigo usa su acción principal para golpear con la maza y su acción adicional para lanzar Escudo de Fe.",
  },
  {
    id: "reaccion",
    termino: "Reacción",
    siglas: "Reaction",
    categoria: "combate",
    esencial: false,
    resumen: "Respuesta instantánea fuera de tu turno ante un evento concreto, limitada a una por asalto.",
    descripcionDetallada:
      "Funciona como un reflejo inmediato ante un detonante específico, ya sea en el turno de un enemigo o de un aliado. Una vez gastada, no recuperas tu reacción hasta que vuelva a comenzar tu siguiente turno. Los ejemplos clásicos son el ataque de oportunidad y conjuros como Contrahechizo o Escudo.",
    ejemplo: "Cuando el mago enemigo lanza Bola de Fuego, usas tu reacción para intentar anularla con Contrahechizo.",
  },
  {
    id: "ataque-de-oportunidad",
    termino: "Ataque de Oportunidad",
    siglas: "Opportunity Attack",
    categoria: "combate",
    esencial: false,
    resumen: "Golpe cuerpo a cuerpo gratuito usando tu reacción cuando un enemigo abandona tu alcance sin precaución.",
    descripcionDetallada:
      "Ocurre cuando una criatura hostil que puedes ver sale voluntariamente de tu zona de alcance cuerpo a cuerpo sin haber usado la acción de Destrabarse. Te permite gastar tu reacción para hacer un único ataque con arma contra ella justo antes de que se aleje.",
    ejemplo: "Si un trasgo intenta huir corriendo lejos de tu guerrero sin destrabarse, tu guerrero puede darle un espadazo como reacción.",
  },
  {
    id: "velocidad-movimiento",
    termino: "Velocidad y Movimiento",
    siglas: "Speed",
    categoria: "combate",
    esencial: false,
    resumen: "Distancia máxima que un personaje puede desplazarse durante su turno, habitualmente 9 metros (30 pies).",
    descripcionDetallada:
      "En cuadrículas tácticas estándar, cada casilla equivale a 1,5 metros (5 pies), de modo que 9 metros corresponden a 6 casillas. Cruzar terreno difícil (barro, escombros, nieve profunda) cuesta el doble de movimiento, y levantarse tras estar derribado consume la mitad de tu velocidad.",
    ejemplo: "Un enano con velocidad de 7,5 metros puede moverse hasta 5 casillas en terreno despejado.",
  },
  {
    id: "tirada-de-ataque",
    termino: "Tirada de Ataque",
    siglas: "Attack Roll",
    categoria: "combate",
    esencial: false,
    resumen: "Tirada de d20 más bonificadores para comprobar si un golpe o proyectil supera la defensa del objetivo.",
    descripcionDetallada:
      "Suma 1d20 + el modificador de característica correspondiente (normalmente Fuerza para armas cuerpo a cuerpo, Destreza para armas a distancia o sutiles) + bonificador por competencia si dominas el arma. Si el total iguala o supera la Clase de Armadura del rival, el ataque impacta y pasas a tirar el daño.",
    ejemplo: "Con +6 al ataque, sacas un 11 en el dado para un total de 17: impactas a un enemigo de CA 16.",
  },
  {
    id: "clase-de-armadura",
    termino: "Clase de Armadura",
    siglas: "CA / AC",
    categoria: "combate",
    esencial: true,
    resumen: "Índice defensivo que indica qué tan difícil es conectar un ataque dañino contra una criatura.",
    descripcionDetallada:
      "Representa tanto la capacidad de esquivar como la protección física de armaduras, escudos o escamas naturales. Sin armadura, la CA base es 10 + modificador de Destreza; equipar armaduras ligeras, medias o pesadas eleva esa base y un escudo suma +2 adicional. Los atacantes deben igualar o superar este número para herirte.",
    ejemplo: "Un clérigo con cota de malla (CA 16) y escudo (+2) alcanza una Clase de Armadura total de 18.",
  },
  {
    id: "puntos-de-golpe",
    termino: "Puntos de Golpe",
    siglas: "PG / HP",
    categoria: "combate",
    esencial: true,
    resumen: "Reserva de vitalidad, resistencia y aguante que determina cuánto daño soporta un personaje antes de caer.",
    descripcionDetallada:
      "Cada vez que recibes daño, se resta de tus PG actuales. Cuando un personaje jugador llega a 0 PG cae inconsciente y comienza a hacer tiradas de salvación contra muerte, mientras que la mayoría de monstruos mueren directamente al llegar a 0 (salvo que el atacante declare un golpe no letal).",
    ejemplo: "Tu bárbaro tiene 32 PG máximos; tras recibir 14 puntos de daño cortante, le quedan 18 PG.",
  },
  {
    id: "pg-temporales",
    termino: "Puntos de Golpe Temporales",
    siglas: "Temp HP",
    categoria: "combate",
    esencial: false,
    resumen: "Barrera protectora adicional que absorbe daño antes de afectar tus PG reales y no se cura con sanación.",
    descripcionDetallada:
      "Provienen de conjuros o rasgos especiales (como Vitalidad Falsa o Inspiración de ciertos aliados). Si recibes daño, primero se consume este colchón temporal. No pueden acumularse dos fuentes distintas de PG temporales: si recibes una nueva cantidad, eliges si conservar la actual o sustituirla.",
    ejemplo: "Tienes 20 PG normales y 7 PG temporales; un golpe de 10 puntos elimina los 7 temporales y solo te deja en 17 PG reales.",
  },
  {
    id: "danio-tipos-danio",
    termino: "Daño y Tipos de Daño",
    siglas: "Damage",
    categoria: "combate",
    esencial: false,
    resumen: "Cantidad de PG perdidos tras un impacto y categoría elemental o física asociada al ataque.",
    descripcionDetallada:
      "D&D clasifica el daño en tipos concretos: físicos (cortante, contundente, perforante) y elementales o sobrenaturales (fuego, frío, relámpago, ácido, veneno, necrótico, radiante, psíquico, fuerza y trueno). El tipo importa porque ciertas criaturas sufren o ignoran tipos concretos.",
    ejemplo: "Una antorcha hace daño de fuego, útil contra troles que regeneran heridas físicas.",
  },
  {
    id: "resistencia-vulnerabilidad-inmunidad",
    termino: "Resistencia, Vulnerabilidad e Inmunidad",
    siglas: "Resistance / Vulnerability / Immunity",
    categoria: "combate",
    esencial: false,
    resumen: "Modificadores de daño que reducen a la mitad, duplican o anulan por completo un tipo de daño o estado.",
    descripcionDetallada:
      "Tener resistencia a un tipo de daño divide a la mitad (redondeando hacia abajo) el daño recibido de ese tipo. Tener vulnerabilidad lo multiplica por dos. Tener inmunidad significa recibir 0 daño de ese tipo o no poder verse afectado en absoluto por cierto estado alterado.",
    ejemplo: "Un demonio con resistencia al frío recibe solo 5 de daño ante un rayo helado de 10; un esqueleto vulnerable a contundente recibe 16 ante un martillazo de 8.",
  },
  {
    id: "estados-alterados",
    termino: "Estados Alterados",
    siglas: "Conditions",
    categoria: "combate",
    esencial: false,
    resumen: "Efectos temporales con reglas específicas que restringen o penalizan las capacidades de una criatura.",
    descripcionDetallada:
      "Incluyen condiciones como Agarrado, Asustado, Aturdido, Cegado, Derribado, Envenenado, Hechizado, Incapacitado, Invisible, Paralizado, Petrificado o Restringido. Cada uno define consecuencias exactas sobre el movimiento, las tiradas de ataque o las salvaciones hasta que se disipan.",
    ejemplo: "Mientras estás Paralizado quedas incapacitado, fallas automáticamente salvaciones de Fuerza y Destreza, y los golpes cuerpo a cuerpo son críticos automáticos.",
  },
  {
    id: "salvaciones-muerte",
    termino: "Tiradas de Salvación contra Muerte",
    siglas: "Death Saving Throws / Death Saves",
    categoria: "combate",
    esencial: false,
    resumen: "Tiradas al inicio de cada turno cuando estás a 0 PG para determinar si te estabilizas o mueres.",
    descripcionDetallada:
      "Al empezar tu turno con 0 puntos de golpe lanzas 1d20 sin modificadores: un 10 o más es un éxito, y 9 o menos es un fallo. Con tres éxitos quedas estable e inconsciente; con tres fallos tu personaje muere. Un 20 natural te despierta inmediatamente con 1 PG, mientras que un 1 natural cuenta como dos fallos, y recibir daño estando caído añade fallos adicionales.",
    ejemplo: "Si acumulas dos éxitos y un fallo y en tu tercer turno sacas un 14, alcanzas el tercer éxito y dejas de desangrarte.",
  },
  {
    id: "cobertura",
    termino: "Cobertura",
    siglas: "Cover",
    categoria: "combate",
    esencial: false,
    resumen: "Protección física brindada por muros, muebles o aliados que dificulta acertar al objetivo.",
    descripcionDetallada:
      "Existen tres grados: cobertura media (+2 a la CA y a salvaciones de Destreza si al menos la mitad del cuerpo queda cubierta), cobertura tres cuartos (+5 a la CA y a salvaciones de Destreza) y cobertura total (no puedes ser blanco directo de ataques ni de la mayoría de conjuros).",
    ejemplo: "Asomarte detrás de un pilar grueso te otorga cobertura tres cuartos (+5 CA) frente a los ballesteros enemigos.",
  },
  {
    id: "cuadricula-teatro-mente",
    termino: "Cuadrícula vs. Teatro de la Mente",
    siglas: "Grid / Theatre of the Mind",
    categoria: "combate",
    esencial: false,
    resumen: "Dos formas de visualizar los combates: mapa táctico con casillas o narración puramente imaginada.",
    descripcionDetallada:
      "En el modo con cuadrícula, los tokens se mueven por casillas medidas (1,5 m cada una), priorizando la precisión táctica de alcances, coberturas y áreas. En el teatro de la mente, el DM describe las distancias de forma narrativa (\"a un paso\", \"al otro lado de la sala\"), dando prioridad a la fluidez y la agilidad.",
    ejemplo: "Una emboscada rápida en un callejón puede jugarse en teatro de la mente, mientras que una batalla contra un dragón luce mejor sobre cuadrícula.",
  },

  // ========================
  // 4. MAGIA
  // ========================
  {
    id: "espacio-de-conjuro",
    termino: "Espacio de Conjuro",
    siglas: "Spell Slot",
    categoria: "magia",
    esencial: false,
    resumen: "Carga o batería de energía mágica de un nivel determinado que se consume al lanzar conjuros.",
    descripcionDetallada:
      "Funcionan como ranuras recargables de poder mágico clasificadas de nivel 1 a nivel 9. Para lanzar un conjuro de nivel 1 o superior debes gastar un espacio de al menos ese nivel (puedes usar un espacio superior para potenciar muchos hechizos). La mayoría de clases recuperan sus espacios tras un descanso largo; el brujo los recupera en descansos cortos.",
    ejemplo: "Si tienes dos espacios de nivel 1 disponibles, puedes lanzar Proyectil Mágico dos veces antes de tener que descansar.",
  },
  {
    id: "truco",
    termino: "Truco",
    siglas: "Cantrip",
    categoria: "magia",
    esencial: false,
    resumen: "Conjuro menor de nivel 0 que un lanzador domina tan bien que puede usarlo a voluntad sin gastar espacios.",
    descripcionDetallada:
      "Son hechizos cotidianos o ataques mágicos básicos que no agotan tu reserva diaria de magia, aunque siguen requiriendo su tiempo de lanzamiento y componentes. Los trucos ofensivos aumentan su daño automáticamente cuando el personaje alcanza los niveles 5, 11 y 17.",
    ejemplo: "Un mago que se quedó sin espacios de conjuro puede seguir atacando cada turno con Descarga de Fuego.",
  },
  {
    id: "nivel-de-conjuro",
    termino: "Nivel de Conjuro",
    siglas: "Spell Level",
    categoria: "magia",
    esencial: false,
    resumen: "Escala de complejidad y poder de un hechizo (del 0 al 9), distinta al nivel del personaje.",
    descripcionDetallada:
      "Mide la potencia mágica del conjuro y qué nivel de espacio exige para lanzarse. No equivale al nivel de clase del héroe: un mago de nivel 5, por ejemplo, recién desbloquea acceso a conjuros de nivel 3 como Bola de Fuego.",
    ejemplo: "Deseo es un conjuro de nivel 9, accesible recién cuando un lanzador completo alcanza el nivel 17.",
  },
  {
    id: "concentracion",
    termino: "Concentración",
    siglas: "Concentration",
    categoria: "magia",
    esencial: false,
    resumen: "Requisito continuo para mantener activos ciertos conjuros persistentes sin romper el foco mental.",
    descripcionDetallada:
      "Solo puedes mantener un conjuro de concentración a la vez: lanzar otro que requiera concentración finaliza de inmediato el anterior. Además, cada vez que sufres daño mientras te concentras debes superar una tirada de salvación de Constitución (CD 10 o la mitad del daño recibido, lo que sea mayor) para no perder el hechizo.",
    ejemplo: "Si mantienes Bendición y recibes 24 puntos de daño, debes superar una salvación de Constitución CD 12 para que el conjuro no se disipe.",
  },
  {
    id: "aptitud-magica",
    termino: "Aptitud Mágica",
    siglas: "Spellcasting Ability",
    categoria: "magia",
    esencial: false,
    resumen: "Característica principal con la que cada clase canaliza sus conjuros (INT, SAB o CAR).",
    descripcionDetallada:
      "Define la precisión y dificultad de tu magia según el origen de tu poder: Inteligencia para magos y artífices (estudio), Sabiduría para clérigos, druidas y exploradores (fe o sintonía natural), y Carisma para bardos, brujos, hechiceros y paladines (voluntad y presencia).",
    ejemplo: "Un bardo usa su modificador de Carisma para calcular sus ataques mágicos y la CD de sus encantamientos.",
  },
  {
    id: "cd-salvacion-conjuros",
    termino: "CD de Salvación de Conjuros",
    siglas: "Spell Save DC",
    categoria: "magia",
    esencial: false,
    resumen: "Dificultad que deben superar los objetivos cuando un hechizo les permite tirar para resistirse.",
    descripcionDetallada:
      "Se calcula siempre con la fórmula: 8 + bonificador por competencia + modificador de aptitud mágica. Cuanto más alta sea, más difícil resultará para tus enemigos esquivar tus explosiones o resistir tus maldiciones.",
    ejemplo: "Un hechicero de nivel 1 (competencia +2) con Carisma +3 tiene una CD de salvación de conjuros de 8 + 2 + 3 = 13.",
  },
  {
    id: "ataque-de-conjuro",
    termino: "Ataque de Conjuro",
    siglas: "Spell Attack",
    categoria: "magia",
    esencial: false,
    resumen: "Tirada ofensiva realizada por el lanzador con un hechizo que debe impactar contra la CA del enemigo.",
    descripcionDetallada:
      "Algunos conjuros no piden salvación al rival sino puntería al lanzador, ya sea cuerpo a cuerpo o a distancia. Se tira 1d20 + bonificador por competencia + modificador de aptitud mágica, igualando o superando la CA del objetivo, e incluso puede lograr un impacto crítico con un 20 natural.",
    ejemplo: "Rayo Abrasador hace tres ataques de conjuro a distancia contra la CA del objetivo.",
  },
  {
    id: "componentes-magia",
    termino: "Componentes de Conjuro",
    siglas: "V, S, M",
    categoria: "magia",
    esencial: false,
    resumen: "Requisitos físicos necesarios para ejecutar un hechizo: palabras (V), gestos (S) o ingredientes (M).",
    descripcionDetallada:
      "Verbal (V) exige poder hablar con claridad, por lo que no funciona dentro de silencio mágico o amordazado. Somático (S) requiere al menos una mano libre para trazar señas. Material (M) pide ingredientes específicos que pueden sustituirse por una bolsa de componentes o un canalizador arcano/divino, salvo que el material indique un costo en oro o se consuma al lanzarlo.",
    ejemplo: "Revivir exige un diamante de 300 po como componente material consumible, así que el canalizador no puede reemplazarlo.",
  },
  {
    id: "ritual",
    termino: "Conjuro Ritual",
    siglas: "Ritual",
    categoria: "magia",
    esencial: false,
    resumen: "Modalidad de lanzamiento pausado que añade 10 minutos al conjuro a cambio de no gastar ningún espacio.",
    descripcionDetallada:
      "Solo los conjuros con la etiqueta 'ritual' pueden lanzarse de este modo, y únicamente si tu clase posee el rasgo de lanzamiento ritual. Es muy útil en exploración para ahorrar recursos mágicos cuando no hay prisa ni combate encima.",
    ejemplo: "En lugar de gastar un espacio de nivel 1, el mago tarda 10 minutos lanzando Detectar Magia como ritual.",
  },
  {
    id: "area-de-efecto",
    termino: "Área de Efecto",
    siglas: "AoE",
    categoria: "magia",
    esencial: false,
    resumen: "Zona geométrica (esfera, cono, cilindro, cubo o línea) dentro de la cual un poder afecta a múltiples objetivos.",
    descripcionDetallada:
      "Describe la forma tridimensional y dimensiones que abarca un conjuro o habilidad al activarse desde un punto de origen. Cualquier criatura situada dentro de esa área, incluidos aliados si no se especifica lo contrario, sufre sus efectos.",
    ejemplo: "Manos Ardientes proyecta un cono de 4,5 metros desde tus manos; Bola de Fuego estalla en una esfera de 6 metros de radio.",
  },
  {
    id: "conjuros-preparados-conocidos",
    termino: "Conjuros Preparados vs. Conocidos",
    siglas: "Prepared / Known",
    categoria: "magia",
    esencial: false,
    resumen: "Dos sistemas distintos para gestionar qué hechizos tiene disponibles tu personaje cada día.",
    descripcionDetallada:
      "Quienes preparan conjuros (clérigos, druidas, paladines, magos) escogen tras cada descanso largo una lista temporal del repertorio disponible para ese día, pudiendo adaptarse a lo que viene. Quienes tienen conjuros conocidos (bardos, hechiceros, brujos, exploradores) mantienen un catálogo fijo que solo cambian al subir de nivel.",
    ejemplo: "Si el grupo va a viajar bajo el agua, el clérigo puede preparar Respirar bajo el Agua a la mañana siguiente.",
  },

  // ========================
  // 5. TU PERSONAJE
  // ========================
  {
    id: "hoja-de-personaje",
    termino: "Hoja de Personaje",
    siglas: "Character Sheet",
    categoria: "personaje",
    esencial: false,
    resumen: "Documento completo con las estadísticas, competencias, equipo, conjuros y notas de tu héroe.",
    descripcionDetallada:
      "Es el resumen técnico y narrativo que te permite consultar de un vistazo todo lo que tu personaje sabe hacer, cuánto daño resiste, qué lleva en su mochila, qué armas equipa y su historia. Se actualiza conforme subes de nivel, gastas recursos o consigues tesoros.",
    ejemplo: "En el Salón del Gremio puedes abrir la ficha completa de tu personaje en cualquier momento para revisar tus habilidades y conjuros.",
  },
  {
    id: "puntuaciones-caracteristica",
    termino: "Puntuaciones de Característica",
    siglas: "FUE, DES, CON, INT, SAB, CAR",
    categoria: "personaje",
    esencial: false,
    resumen: "Los seis atributos fundamentales que miden las capacidades físicas y mentales de toda criatura.",
    descripcionDetallada:
      "Fuerza (potencia muscular), Destreza (agilidad y reflejos), Constitución (salud y aguante), Inteligencia (memoria y razonamiento), Sabiduría (percepción e intuición) y Carisma (presencia e influencia). En héroes iniciales suelen oscilar entre 8 y 17 antes de mejoras, con un tope natural estándar de 20.",
    ejemplo: "Un guerrero prioriza Fuerza y Constitución; un pícaro prioriza Destreza; un mago prioriza Inteligencia.",
  },
  {
    id: "clase",
    termino: "Clase",
    siglas: "Class",
    categoria: "personaje",
    esencial: false,
    resumen: "La vocación principal de tu aventurero, que define sus mecánicas, armas, armaduras, PG y poderes.",
    descripcionDetallada:
      "Es la elección estructural más influyente al crear un personaje (Bárbaro, Bardo, Brujo, Clérigo, Druida, Explorador, Guerrero, Hechicero, Mago, Monje, Paladín, Pícaro o Artífice). Determina tus dados de golpe, competencias iniciales, estilo de combate o magia y qué rasgos desbloqueas en cada nivel.",
    ejemplo: "Elegir Paladín te da acceso a armadura pesada, curación por imposición de manos y castigos divinos.",
  },
  {
    id: "subclase",
    termino: "Subclase",
    siglas: "Subclass",
    categoria: "personaje",
    esencial: false,
    resumen: "Especialización temática dentro de tu clase que personaliza tus habilidades y estilo de juego.",
    descripcionDetallada:
      "Representa la senda, escuela, juramento o arquetipo específico que sigue tu clase (habitualmente elegida entre nivel 1 y nivel 3). Dos personajes de la misma clase pueden comportarse de formas completamente opuestas según su subclase.",
    ejemplo: "Un guerrero Maestro de Batalla domina maniobras tácticas, mientras un Caballero Arcano combina espada y conjuros de mago.",
  },
  {
    id: "raza-especie",
    termino: "Raza o Especie",
    siglas: "Race / Species",
    categoria: "personaje",
    esencial: false,
    resumen: "Linaje fantástico de tu personaje (humano, elfo, enano, tiefling, dracónido, etc.) y sus rasgos innatos.",
    descripcionDetallada:
      "Otorga atributos biológicos o ancestrales como tamaño, velocidad base, visión en la oscuridad, resistencias o idiomas iniciales. En las reglas de 2014 suele llamarse 'raza' y en la revisión de 2024 se denomina 'especie'.",
    ejemplo: "Ser enano te concede visión en la oscuridad, resistencia al veneno y ventaja en salvaciones contra veneno.",
  },
  {
    id: "trasfondo",
    termino: "Trasfondo",
    siglas: "Background",
    categoria: "personaje",
    esencial: false,
    resumen: "Ocupación o pasado del personaje antes de lanzarse a la aventura, con competencias y ganchos sociales.",
    descripcionDetallada:
      "Explica a qué se dedicaba tu héroe antes de unirse al grupo (Acólito, Criminal, Erudito, Soldado, Noble, Artesano, etc.). Concede competencias en habilidades concretas, herramientas o idiomas, equipo inicial y un rasgo narrativo que facilita contactos en el mundo.",
    ejemplo: "Con el trasfondo de Criminal conoces un contacto secreto en los bajos fondos de cada ciudad importante.",
  },
  {
    id: "nivel-personaje",
    termino: "Nivel de Personaje",
    siglas: "Level",
    categoria: "personaje",
    esencial: false,
    resumen: "Escala de experiencia y poder global del héroe, comprendida entre el nivel 1 y el nivel 20.",
    descripcionDetallada:
      "Los niveles 1 a 4 corresponden a héroes locales que dan sus primeros pasos; del 5 al 10 defienden reinos; del 11 al 16 son leyendas continentales; y del 17 al 20 alteran el destino de los planos. Cada subida de nivel aumenta tus PG máximos y añade nuevas capacidades.",
    ejemplo: "Al subir de nivel 4 a nivel 5, muchas clases marciales ganan Ataque Extra y los lanzadores acceden a conjuros de nivel 3.",
  },
  {
    id: "puntos-experiencia",
    termino: "Puntos de Experiencia",
    siglas: "PX / XP",
    categoria: "personaje",
    esencial: false,
    resumen: "Puntuación acumulativa obtenida al vencer amenazas o resolver retos que marca cuándo subes de nivel.",
    descripcionDetallada:
      "En el sistema tradicional, cada monstruo derrotado o desafío superado entrega una cantidad fija de PX que se reparte entre los miembros del grupo. Al alcanzar ciertos umbrales acumulados (por ejemplo 300 PX para nivel 2 y 900 PX para nivel 3), el personaje avanza de nivel.",
    ejemplo: "Tras superar una emboscada de bandidos y rescatar una caravana, el DM reparte 450 PX para cada jugador.",
  },
  {
    id: "subida-por-hitos",
    termino: "Subida por Hitos",
    siglas: "Milestone Levelling",
    categoria: "personaje",
    esencial: false,
    resumen: "Sistema alternativo donde el grupo sube de nivel al completar objetivos clave de la historia sin contar PX.",
    descripcionDetallada:
      "Es muy popular porque evita que los jugadores busquen combates innecesarios solo para acumular experiencia y premia el avance narrativo, la diplomacia o el ingenio. El DM anuncia la subida de nivel al concluir capítulos o metas relevantes.",
    ejemplo: "Al liberar la ciudad sitiada y cerrar el portal abisal, todo el grupo sube automáticamente a nivel 6.",
  },
  {
    id: "dados-de-golpe",
    termino: "Dados de Golpe",
    siglas: "Hit Dice",
    categoria: "personaje",
    esencial: false,
    resumen: "Reserva de dados asociada a tu clase (de d6 a d12) usada para calcular PG máximos y curarse en descansos cortos.",
    descripcionDetallada:
      "Tienes tantos Dados de Golpe como tu nivel de personaje. Al subir de nivel determinan cuánta vida ganas, y durante un descanso corto puedes gastar uno o más de estos dados, tirarlos y sumar tu modificador de Constitución para recuperar PG sin usar magia. Recuperas hasta la mitad de tu reserva total tras un descanso largo.",
    ejemplo: "Un guerrero de nivel 4 tiene cuatro d10 de golpe; tras una pelea gasta dos en un descanso corto y suma su Constitución a cada uno.",
  },
  {
    id: "dote",
    termino: "Dote",
    siglas: "Feat",
    categoria: "personaje",
    esencial: false,
    resumen: "Talento especial opcional que otorga capacidades tácticas, mágicas o pasivas únicas fuera de la clase.",
    descripcionDetallada:
      "Permite especializar todavía más a tu personaje —como mejorar la puntería ignorando coberturas (Francotirador), proteger aliados con la lanza (Centinela) o aprender conjuros extra (Iniciado en la Magia)—. Generalmente se eligen en lugar de una Mejora de Característica o mediante ciertos orígenes.",
    ejemplo: "Tomar la dote Alerta otorga +5 a la iniciativa y evita que puedan sorprenderte mientras estás consciente.",
  },
  {
    id: "mejora-de-caracteristica",
    termino: "Mejora de Característica",
    siglas: "ASI (Ability Score Improvement)",
    categoria: "personaje",
    esencial: false,
    resumen: "Aumento periódico (+2 a una puntuación o +1 a dos) obtenido al alcanzar ciertos niveles de clase.",
    descripcionDetallada:
      "Casi todas las clases reciben esta mejora en los niveles 4, 8, 12, 16 y 19 (guerreros y pícaros tienen algunas adicionales). Sirve para acercar tus atributos principales al límite estándar de 20, o bien puede intercambiarse por una dote si las reglas de la mesa lo habilitan.",
    ejemplo: "Al llegar a nivel 4, tu maga sube su Inteligencia de 16 a 18, mejorando su modificador a +4.",
  },
  {
    id: "multiclase",
    termino: "Multiclase",
    siglas: "Multiclassing",
    categoria: "personaje",
    esencial: false,
    resumen: "Regla opcional que permite combinar niveles de dos o más clases distintas en un mismo personaje.",
    descripcionDetallada:
      "Exige cumplir ciertos requisitos mínimos de características y retrasa el acceso a habilidades de nivel alto de tu clase inicial, pero abre combinaciones muy versátiles de combate y magia. Tu nivel total de personaje sigue siendo la suma de todas tus clases.",
    ejemplo: "Un personaje con 3 niveles de Pícaro y 2 niveles de Guerrero es un personaje de nivel total 5.",
  },
  {
    id: "alineamiento",
    termino: "Alineamiento",
    siglas: "Alignment",
    categoria: "personaje",
    esencial: false,
    resumen: "Brújula moral y ética de dos ejes (Legal/Neutral/Caótico y Bueno/Neutral/Maligno) que orienta al personaje.",
    descripcionDetallada:
      "Combina la postura frente a la ley y el orden (Legal, Neutral, Caótico) con la actitud hacia los demás (Bueno, Neutral, Maligno), dando nueve arquetipos clásicos como Legal Bueno o Caótico Neutral. Funciona como guía descriptiva de personalidad, nunca como una camisa de fuerza que impida evolucionar.",
    ejemplo: "Un ladrón noble que roba a tiranos para ayudar a huérfanos suele encajar como Caótico Bueno.",
  },
  {
    id: "historia-personal",
    termino: "Historia Personal o Trasfondo Narrativo",
    siglas: "Backstory",
    categoria: "personaje",
    esencial: false,
    resumen: "Relato previo del personaje que explica de dónde viene, qué perdió y por qué sale a aventurarse.",
    descripcionDetallada:
      "No necesita ser una novela extensa: bastan un par de párrafos con un origen claro, dos o tres personas importantes en su vida, una motivación para viajar con el grupo y un asunto pendiente que el DM pueda conectar con la trama principal.",
    ejemplo: "Buscas la reliquia robada de tu aldea y sabes que la banda que la tomó opera en la capital.",
  },
  {
    id: "build",
    termino: "Build (Configuración de Personaje)",
    siglas: "Build",
    categoria: "personaje",
    esencial: false,
    resumen: "Planificación de clase, subclase, características, dotes y conjuros diseñada para lograr una sinergia concreta.",
    descripcionDetallada:
      "Se refiere al diseño mecánico pensado para cumplir un rol específico con eficiencia —por ejemplo un tanque controlador, un sanador de apoyo o un atacante sigiloso a distancia—. Puede ajustarse de forma casual por temática o de manera muy optimizada.",
    ejemplo: "Estoy armando una build de paladín con brujo centrada en atacar y lanzar conjuros usando únicamente Carisma.",
  },

  // ========================
  // 6. AVENTURA Y MUNDO
  // ========================
  {
    id: "ambientacion-setting",
    termino: "Ambientación o Mundo de Campaña",
    siglas: "Setting",
    categoria: "mundo",
    esencial: false,
    resumen: "El universo, geografía, historia, dioses y reglas culturales donde transcurre la partida.",
    descripcionDetallada:
      "Define el tono y las leyes del mundo: desde alta fantasía clásica como los Reinos Olvidados hasta entornos góticos (Ravenloft), magia industrial (Eberron) o mundos originales inventados por el DM con sus propios mapas y facciones.",
    ejemplo: "En nuestra ambientación la magia arcana está prohibida por el imperio y solo sobrevive en cofradías ocultas.",
  },
  {
    id: "mazmorra",
    termino: "Mazmorra",
    siglas: "Dungeon",
    categoria: "mundo",
    esencial: false,
    resumen: "Cualquier entorno delimitado y peligroso repleto de obstáculos, trampas, enigmas y enemigos por explorar.",
    descripcionDetallada:
      "Aunque su nombre remite a calabozos subterráneos, en D&D engloba ruinas antiguas, alcantarillas, torres de mago, barcos fantasma o templos sumergidos. Suele exigir gestión cuidadosa de recursos, antorchas, exploración y combate.",
    ejemplo: "El grupo pasa dos sesiones explorando los tres niveles de una fortaleza enana abandonada llena de autómatas.",
  },
  {
    id: "encuentro",
    termino: "Encuentro",
    siglas: "Encounter",
    categoria: "mundo",
    esencial: false,
    resumen: "Escena concreta que plantea un desafío o punto de interacción relevante para los personajes.",
    descripcionDetallada:
      "No se limita a pelear contra monstruos: existen encuentros de combate, encuentros sociales (convencer a un consejo, interrogar a un testigo) y encuentros de exploración (cruzar un puente colapsado o desactivar una trampa arcana).",
    ejemplo: "Negociar el paso por territorio élfico bajo amenaza de arqueros es un encuentro social de alta tensión.",
  },
  {
    id: "encuentro-aleatorio",
    termino: "Encuentro Aleatorio",
    siglas: "Random Encounter",
    categoria: "mundo",
    esencial: false,
    resumen: "Situación imprevista generada mediante una tirada en tablas de viaje o peligro en vez de un guion fijo.",
    descripcionDetallada:
      "El DM tira un dado mientras el grupo viaja por caminos peligrosos o descansa en una zona hostil para determinar si aparece una patrulla, una tormenta, un mercader errante o un monstruo errante, aportando sensación de un mundo vivo e impredecible.",
    ejemplo: "Durante la guardia nocturna en el bosque, una tirada en la tabla de encuentros hace aparecer una manada de huargos.",
  },
  {
    id: "gancho-narrativo",
    termino: "Gancho Narrativo",
    siglas: "Hook",
    categoria: "mundo",
    esencial: false,
    resumen: "Detonante inicial que capta el interés de los héroes y los involucra en una nueva trama o misión.",
    descripcionDetallada:
      "Puede ser un cartel en el tablón del gremio, la súplica de un familiar, un mapa encontrado en un cadáver o una catástrofe repentina en la ciudad. Un buen gancho conecta con las motivaciones del grupo.",
    ejemplo: "Un mensajero herido irrumpe en la taberna entregando un medallón con el sello de la orden del clérigo.",
  },
  {
    id: "mision-quest",
    termino: "Misión",
    siglas: "Quest",
    categoria: "mundo",
    esencial: false,
    resumen: "Encargo u objetivo claro que el grupo decide perseguir a cambio de recompensas, aliados o avance de la trama.",
    descripcionDetallada:
      "Las misiones pueden ser principales (esenciales para detener la amenaza central de la campaña) o secundarias (favores, contratos de caza, rescate de objetos o tramas personales de cada personaje).",
    ejemplo: "El concejo ofrece 500 monedas de oro por recuperar el cargamento robado antes de la luna llena.",
  },
  {
    id: "botin-tesoro",
    termino: "Botín o Tesoro",
    siglas: "Loot / Treasure",
    categoria: "mundo",
    esencial: false,
    resumen: "Recompensas materiales halladas en aventuras: monedas, gemas, equipo valioso y reliquias.",
    descripcionDetallada:
      "Incluye oro, plata, platino, objetos de arte, pergaminos, pociones y armas especiales recuperadas de cofres, enemigos derrotados o pagos por contratos cumplidos. Sirve para mejorar el equipo del grupo y financiar sus proyectos.",
    ejemplo: "Dentro del cofre del capitán pirata encuentran 240 piezas de oro, dos pociones de curación y un catalejo encantado.",
  },
  {
    id: "objeto-magico",
    termino: "Objeto Mágico",
    siglas: "Magic Item",
    categoria: "mundo",
    esencial: false,
    resumen: "Pieza de equipo imbuida de poder sobrenatural, clasificada según su rareza y poder.",
    descripcionDetallada:
      "Abarca desde pociones consumibles hasta espadas inteligentes o artefactos capaces de alterar reinos. Se agrupan en niveles de rareza: común, poco común, raro, muy raro, legendario y artefacto.",
    ejemplo: "Una Bolsa de Contención (poco común) permite cargar cientos de kilos de equipo pesando siempre lo mismo.",
  },
  {
    id: "sintonizacion",
    termino: "Sintonización",
    siglas: "Attunement",
    categoria: "mundo",
    esencial: false,
    resumen: "Vínculo mágico que un personaje debe establecer durante un descanso corto para activar ciertos objetos.",
    descripcionDetallada:
      "Los objetos mágicos más poderosos exigen sintonizarse con su portador antes de conceder sus beneficios. Por regla estándar, un personaje solo puede mantener sintonizados hasta tres objetos distintos al mismo tiempo, obligando a elegir qué equipo priorizar.",
    ejemplo: "Para aprovechar un Anillo de Protección y un Bastón de Fuego necesitas ocupar dos de tus tres huecos de sintonización.",
  },
  {
    id: "descanso-corto-largo",
    termino: "Descanso Corto y Descanso Largo",
    siglas: "Short Rest / Long Rest",
    categoria: "mundo",
    esencial: false,
    resumen: "Pausas de recuperación: alrededor de 1 hora para curar heridas menores o 8 horas para restaurar casi todo.",
    descripcionDetallada:
      "En un descanso corto (mínimo 1 hora de calma) puedes gastar Dados de Golpe para sanar y algunas clases recuperan habilidades clave (como el Ki del monje o los espacios del brujo). En un descanso largo (al menos 8 horas, máximo una vez cada 24 horas) recuperas todos tus PG, todos tus espacios de conjuro y hasta la mitad de tus Dados de Golpe.",
    ejemplo: "Tras limpiar la entrada de la cripta, el grupo hace un descanso corto de una hora para vendar heridas antes de bajar al sótano.",
  },
  {
    id: "tiempo-entre-aventuras",
    termino: "Tiempo entre Aventuras",
    siglas: "Downtime",
    categoria: "mundo",
    esencial: false,
    resumen: "Períodos de calma narrativa entre misiones dedicados a fabricar objetos, investigar, entrenar o trabajar.",
    descripcionDetallada:
      "Permite que pasen días, semanas o meses dentro del mundo sin jugar escena por escena. Los personajes pueden estudiar idiomas, redactar pergaminos, forjar armaduras, gestionar negocios o estrechar lazos con la comunidad.",
    ejemplo: "Durante dos semanas de tiempo entre aventuras, el mago copia tres conjuros nuevos a su libro y la barda trabaja en la taberna.",
  },
  {
    id: "jefe-final",
    termino: "Jefe Final",
    siglas: "Boss",
    categoria: "mundo",
    esencial: false,
    resumen: "El antagonista o monstruo más poderoso que corona una mazmorra, arco o aventura.",
    descripcionDetallada:
      "Suele contar con más puntos de golpe, habilidades únicas, acciones legendarias o ventajas del entorno de su guarida para ofrecer un combate memorable contra todo el grupo.",
    ejemplo: "Al cruzar la última cámara del templo, el grupo enfrenta al Caballero de la Muerte que custodia el altar.",
  },

  // ========================
  // 7. JERGA DE MESA
  // ========================
  {
    id: "tpk",
    termino: "Aniquilación Total del Grupo",
    siglas: "TPK (Total Party Kill)",
    categoria: "jerga",
    esencial: false,
    resumen: "Situación extrema en la que todos los Personajes Jugadores mueren o caen derrotados en un mismo encuentro.",
    descripcionDetallada:
      "Puede suceder por mala suerte encadenada en los dados, errores tácticos graves o subestimar una amenaza cuando convenía retirarse. Dependiendo del grupo, un TPK cierra la campaña, da pie a crear nuevos héroes en el mismo mundo o deriva en una fuga desde el inframundo.",
    ejemplo: "Ignorar las advertencias y despertar al dragón anciano a nivel 4 terminó en un TPK en tres asaltos.",
  },
  {
    id: "bbeg",
    termino: "El Gran Villano Principal",
    siglas: "BBEG (Big Bad Evil Guy)",
    categoria: "jerga",
    esencial: false,
    resumen: "El antagonista maestro que mueve los hilos detrás de toda la campaña.",
    descripcionDetallada:
      "Suele ser la amenaza principal a largo plazo, cuyos planes, lugartenientes y consecuencias los héroes van descubriendo poco a poco hasta el enfrentamiento culminante.",
    ejemplo: "Todos los cultos que enfrentaron durante meses servían en realidad al mismo liche, el BBEG de la historia.",
  },
  {
    id: "metajuego",
    termino: "Metajuego",
    siglas: "Metagaming",
    categoria: "jerga",
    esencial: false,
    resumen: "Usar información que sabes como jugador pero que tu personaje no tiene manera de conocer dentro de la ficción.",
    descripcionDetallada:
      "Ocurre, por ejemplo, al leer las debilidades de un monstruo en el manual durante la partida y actuar como si tu héroe campesino ya las supiera, o al correr a rescatar a un compañero separado del grupo solo porque oíste al DM narrar su escena en la otra habitación.",
    ejemplo: "Tu guerrero nunca ha visto un trol, pero de pronto compra ácido y fuego solo porque tú lo leíste en el bestiario.",
  },
  {
    id: "murderhobo",
    termino: "Murderhobo",
    siglas: "Murderhobo",
    categoria: "jerga",
    esencial: false,
    resumen: "Estilo de personaje errante que intenta resolver cualquier problema o conversación mediante violencia y saqueo.",
    descripcionDetallada:
      "Término coloquial para describir a héroes sin lazos con el mundo que atacan a mercaderes, guardias o dadores de misiones simplemente para conseguir botín o experiencia, rompiendo la coherencia narrativa de la mesa.",
    ejemplo: "En lugar de regatear el precio de una poción con el alquimista, decide atacarlo para robarle la tienda.",
  },
  {
    id: "railroading",
    termino: "Railroading (Llevar por Raíles)",
    siglas: "Railroading",
    categoria: "jerga",
    esencial: false,
    resumen: "Práctica en la que el DM fuerza una única ruta predefinida e invalida cualquier decisión distinta del grupo.",
    descripcionDetallada:
      "No debe confundirse con tener una trama preparada: el railroading ocurre cuando las ideas creativas de los jugadores son bloqueadas artificialmente para que suceda exactamente lo que el DM escribió en su guion.",
    ejemplo: "Si el grupo evita la emboscada tomando otro camino por el río, pero el DM teleporta exactamente los mismos bandidos allí para forzar la escena.",
  },
  {
    id: "sandbox",
    termino: "Sandbox (Mundo Abierto)",
    siglas: "Sandbox",
    categoria: "jerga",
    esencial: false,
    resumen: "Formato de campaña abierta donde los jugadores deciden libremente qué rumbo tomar, qué misiones aceptar o ignorar.",
    descripcionDetallada:
      "El DM prepara un entorno lleno de facciones, rumores, ruinas y problemas en movimiento, y la historia emerge a partir de adónde decida viajar el grupo y qué objetivos elija priorizar.",
    ejemplo: "Al llegar a la ciudad portuaria, el grupo elige ignorar la intriga real y comprar un barco para explorar islas desconocidas.",
  },
  {
    id: "homebrew",
    termino: "Homebrew (Material Casero)",
    siglas: "Homebrew",
    categoria: "jerga",
    esencial: false,
    resumen: "Cualquier regla, clase, especie, monstruo, objeto o mundo creado de forma original por el DM o los jugadores.",
    descripcionDetallada:
      "Es el corazón de la personalización en D&D: desde ajustar pequeños sistemas de alquimia hasta diseñar continentes enteros o subclases únicas que no aparecen en los libros oficiales.",
    ejemplo: "El DM diseñó un sistema homebrew de clima extremo y cinco objetos mágicos únicos inspirados en la cultura del norte.",
  },
  {
    id: "min-maxing",
    termino: "Min-Maxing",
    siglas: "Min-Maxing",
    categoria: "jerga",
    esencial: false,
    resumen: "Optimización matemática que maximiza las áreas fuertes del personaje minimizando todo lo que no aporte a su función.",
    descripcionDetallada:
      "Busca exprimir estadísticas, dotes y combinaciones para lograr la máxima eficiencia en un aspecto concreto (como daño por turno o CA), sacrificando atributos considerados menos útiles para ese rol.",
    ejemplo: "Dejar Inteligencia y Carisma al mínimo posible para empezar con la mayor Destreza y Constitución permitidas.",
  },
  {
    id: "powergamer",
    termino: "Powergamer",
    siglas: "Powergamer",
    categoria: "jerga",
    esencial: false,
    resumen: "Jugador cuyo enfoque principal es construir personajes extremadamente poderosos dentro del marco de las reglas.",
    descripcionDetallada:
      "Disfruta descubriendo combos letales y optimizando al máximo su hoja de personaje. No es un problema si toda la mesa comparte ese tono táctico, aunque puede desbalancear partidas enfocadas solo en el relato si hay mucha diferencia de poder entre héroes.",
    ejemplo: "Combina tres clases y cuatro dotes para infligir más de cien puntos de daño en el primer turno de combate.",
  },
  {
    id: "abogado-de-reglas",
    termino: "Abogado de Reglas",
    siglas: "Rules Lawyer",
    categoria: "jerga",
    esencial: false,
    resumen: "Participante que memoriza cada párrafo del manual y suele frenar la partida para debatir tecnicismos.",
    descripcionDetallada:
      "Conocer las reglas ayuda mucho al grupo cuando se aclaran dudas de buena fe; sin embargo, el término suele usarse cuando alguien discute en exceso interpretaciones literales en medio de una escena, rompiendo el ritmo o cuestionando constantemente al DM.",
    ejemplo: "Interrumpe el clímax de un combate durante diez minutos para discutir la definición exacta de un salto diagonal.",
  },
  {
    id: "regla-de-lo-molon",
    termino: "La Regla de lo Molón",
    siglas: "Rule of Cool",
    categoria: "jerga",
    esencial: false,
    resumen: "Criterio del DM para permitir una maniobra espectacular y memorable aunque el manual no la contemple al detalle.",
    descripcionDetallada:
      "Prioriza la diversión, la épica y la creatividad cinematográfica por encima de la rigidez estricta de las reglas en momentos puntuales, normalmente pidiendo una tirada difícil apropiada para recompensar el ingenio.",
    ejemplo: "Permitir que el bárbaro salte desde una lámpara colgante usando su escudo como trineo para embestir al jefe final.",
  },
  {
    id: "si-y",
    termino: "\"Sí, y...\"",
    siglas: "Yes, and...",
    categoria: "jerga",
    esencial: false,
    resumen: "Principio de improvisación colaborativa que acepta la propuesta de otro participante y añade algo sobre ella.",
    descripcionDetallada:
      "Importado del teatro de improvisación, fomenta que DM y jugadores construyan escenas juntos sin bloquearse de plano. En rol suele usarse también \"Sí, pero...\" para conceder una idea arriesgada a cambio de una complicación interesante.",
    ejemplo: "Un jugador pregunta si hay un candelabro sobre el villano; el DM responde: \"Sí, y además está atado a una cuerda junto a la puerta\".",
  },
  {
    id: "fudging",
    termino: "Trucar Tiradas tras la Pantalla",
    siglas: "Fudging",
    categoria: "jerga",
    esencial: false,
    resumen: "Práctica controvertida donde el DM altera en secreto un resultado de sus dados ocultos para guiar el drama.",
    descripcionDetallada:
      "Algunos másteres lo usan rara vez para evitar una muerte injusta por error de diseño de encuentro o mantener la tensión narrativa; otros prefieren tirar siempre a la vista y aceptar cualquier resultado del azar sin excepciones.",
    ejemplo: "Un monstruo saca tres críticos seguidos en el primer nivel y el DM reduce el resultado oculto para no matar al personaje en su turno inicial.",
  },
  {
    id: "no-separeis-al-grupo",
    termino: "\"No Separéis al Grupo\"",
    siglas: "Don't split the party",
    categoria: "jerga",
    esencial: false,
    resumen: "Consejo tradicional que advierte sobre los peligros tácticos y de ritmo de dividir a los héroes en lugares distintos.",
    descripcionDetallada:
      "Separarse en una mazmorra deja a cada mitad con menos capacidad de defensa frente a combates pensados para todo el grupo, y obliga a que unos jugadores esperen mientras los demás juegan su escena aparte.",
    ejemplo: "Mientras dos personajes investigan el piso superior y otros dos bajan al sótano, cada pareja queda en clara desventaja si aparece un monstruo.",
  },
  {
    id: "caracteristica-descartada",
    termino: "Característica Descartada",
    siglas: "Dump Stat",
    categoria: "jerga",
    esencial: false,
    resumen: "Atributo en el que decides colocar la puntuación más baja al crear tu personaje porque no es esencial para tu clase.",
    descripcionDetallada:
      "Dado que las puntuaciones iniciales son limitadas, los jugadores suelen asignar el valor más bajo (como un 8) a una característica secundaria, convirtiéndola a menudo en un rasgo divertido de interpretar.",
    ejemplo: "Un bárbaro que pone 8 en Inteligencia como característica descartada y resuelve acertijos a cabezazos.",
  },
  {
    id: "cara-del-grupo",
    termino: "La Cara del Grupo",
    siglas: "Party Face",
    categoria: "jerga",
    esencial: false,
    resumen: "El personaje que suele llevar la voz cantante en negociaciones, interrogatorios y escenas diplomáticas.",
    descripcionDetallada:
      "Habitualmente es un bardo, hechicero, paladín o pícaro con alto Carisma y competencia en Persuasión, Engaño o Intimidación, encargado de conseguir información, tratos favorables y aliados para toda la compañía.",
    ejemplo: "Cuando toca convencer al duque de financiar la expedición, todo el grupo deja hablar primero a la barda.",
  },
  {
    id: "tanque",
    termino: "Tanque",
    siglas: "Tank",
    categoria: "jerga",
    esencial: false,
    resumen: "Personaje resistente diseñado para ocupar la primera línea, absorber golpes y proteger a los aliados frágiles.",
    descripcionDetallada:
      "Combina alta Clase de Armadura, muchos puntos de golpe o resistencias (como bárbaros, paladines y guerreros) junto con habilidades para controlar enemigos y evitar que alcancen a magos o arqueros.",
    ejemplo: "El paladín bloquea la entrada estrecha del pasillo con su escudo para que nadie pase hacia la hechicera.",
  },
  {
    id: "canion-de-cristal",
    termino: "Cañón de Cristal",
    siglas: "Glass Cannon",
    categoria: "jerga",
    esencial: false,
    resumen: "Personaje capaz de causar un daño descomunal, pero con muy poca resistencia o puntos de golpe si lo alcanzan.",
    descripcionDetallada:
      "Depende por completo de su posicionamiento, sigilo o de la protección del resto del grupo: si logra actuar libremente destruye enemigos con rapidez, pero pocos impactos enemigos bastan para derribarlo.",
    ejemplo: "Un hechicero con 14 PG que puede borrar una sala entera con explosiones mágicas, pero cae inconsciente de un solo flechazo crítico.",
  },

  // ========================
  // 8. ABREVIATURAS RAPIDAS
  // ========================
  {
    id: "abr-dm-dj-gm",
    termino: "DM / DJ / GM",
    siglas: "Dungeon Master / Director de Juego / Game Master",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Siglas para referirse al árbitro y narrador principal de la mesa de rol.",
    descripcionDetallada:
      "DM (Dungeon Master) es la sigla tradicional registrada por Dungeons & Dragons; DJ (Director de Juego) es su equivalente en español; y GM (Game Master) es el término neutro internacional usado en cualquier juego de rol.",
    ejemplo: "\"Pregúntale al DM si esa tienda abre de noche\".",
  },
  {
    id: "abr-pj-pnj",
    termino: "PJ / PNJ (PC / NPC)",
    siglas: "Personaje Jugador / Personaje No Jugador",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Distinción rápida entre los héroes controlados por jugadores y los personajes llevados por el Máster.",
    descripcionDetallada:
      "PJ (PC en inglés) identifica a cualquiera de los protagonistas de la mesa; PNJ (NPC en inglés) engloba al resto de habitantes del mundo interpretados por el DM.",
    ejemplo: "\"Hay cuatro PJ en la posada hablando con dos PNJ sospechosos\".",
  },
  {
    id: "abr-cd-dc",
    termino: "CD / DC",
    siglas: "Clase de Dificultad / Difficulty Class",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Valor mínimo que debe alcanzar tu total en una prueba o tirada de salvación.",
    descripcionDetallada:
      "Aparece constantemente tanto en pruebas de habilidad como en la descripción de conjuros y trampas. Empatar la CD siempre cuenta como éxito.",
    ejemplo: "\"Supera una salvación de Sabiduría CD 14 o quedarás hechizado\".",
  },
  {
    id: "abr-ca-ac",
    termino: "CA / AC",
    siglas: "Clase de Armadura / Armor Class",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Número objetivo que una tirada de ataque debe igualar o superar para impactar.",
    descripcionDetallada:
      "Resume la protección física y agilidad defensiva de un personaje o monstruo frente a golpes y ataques de conjuro.",
    ejemplo: "\"¿Qué CA tienes? Un 17 me impacta justo\".",
  },
  {
    id: "abr-pg-hp",
    termino: "PG / HP",
    siglas: "Puntos de Golpe / Hit Points",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Medida de la salud y resistencia restante de una criatura antes de quedar inconsciente o caer.",
    descripcionDetallada:
      "Se reducen con el daño y se restauran mediante curación mágica, pociones o descansos.",
    ejemplo: "\"Me quedan solo 6 PG, necesito curación urgente\".",
  },
  {
    id: "abr-px-xp",
    termino: "PX / XP",
    siglas: "Puntos de Experiencia / Experience Points",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Puntos ganados al superar combates y desafíos para avanzar de nivel cuando no se juega por hitos.",
    descripcionDetallada:
      "Cada monstruo posee un valor de PX determinado según su Valor de Desafío, que se divide entre los aventureros participantes.",
    ejemplo: "\"Con estos 600 PX ya alcanzo los 2700 necesarios para subir a nivel 4\".",
  },
  {
    id: "abr-caracteristicas",
    termino: "FUE, DES, CON, INT, SAB, CAR",
    siglas: "STR, DEX, CON, INT, WIS, CHA",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Abreviaturas de las seis características básicas en español y sus equivalentes en inglés.",
    descripcionDetallada:
      "FUE/STR (Fuerza), DES/DEX (Destreza), CON (Constitución), INT (Inteligencia), SAB/WIS (Sabiduría) y CAR/CHA (Carisma). Aparecen abreviadas en todas las fichas, conjuros y bloques de monstruos.",
    ejemplo: "\"Haz una tirada de salvación de DES\" equivale a \"Make a DEX saving throw\".",
  },
  {
    id: "abr-asi",
    termino: "ASI",
    siglas: "Ability Score Improvement",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Abreviatura en inglés de Mejora de Característica al subir ciertos niveles.",
    descripcionDetallada:
      "Permite sumar 2 puntos entre tus atributos principales o cambiar esa mejora por una Dote si la campaña las utiliza.",
    ejemplo: "\"A nivel 8 usaré mi ASI para subir Carisma a 20\".",
  },
  {
    id: "abr-aoe",
    termino: "AoE",
    siglas: "Area of Effect (Área de Efecto)",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Forma rápida de referirse a habilidades o conjuros que afectan una zona completa en vez de un solo objetivo.",
    descripcionDetallada:
      "Incluye conos, esferas, cubos, cilindros y líneas capaces de dañar o ayudar a varias criaturas a la vez.",
    ejemplo: "\"Cuidado con juntarse demasiado porque el dragón tiene un aliento AoE\".",
  },
  {
    id: "abr-ic-ooc",
    termino: "IC / OOC",
    siglas: "In Character / Out Of Character",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Etiquetas usadas sobre todo en chat o rol escrito para señalar si hablas como tu personaje o como jugador.",
    descripcionDetallada:
      "IC marca diálogos y acciones dentro de la historia; OOC sirve para aclarar dudas, coordinar horarios o hacer comentarios fuera de rol.",
    ejemplo: "\"[OOC] Perdón, ¿cuánto cuesta la entrada? / [IC] Dejo cinco monedas sobre la barra\".",
  },
  {
    id: "abr-raw-rai",
    termino: "RAW / RAI",
    siglas: "Rules As Written / Rules As Intended",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Siglas que distinguen el texto literal del manual frente a la intención original de diseño.",
    descripcionDetallada:
      "Se mencionan en debates de reglas para decidir si aplicar la redacción exacta o el sentido lógico previsto para la mecánica.",
    ejemplo: "\"Por RAW podrías leerlo así, pero por RAI está claro que no aplica en armas arrojadizas\".",
  },
  {
    id: "abr-tpk",
    termino: "TPK",
    siglas: "Total Party Kill",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Sigla empleada cuando todo el grupo de aventureros muere en un mismo combate o trampa.",
    descripcionDetallada:
      "Marca el final trágico de la expedición actual o un punto de inflexión drástico en la campaña.",
    ejemplo: "\"Nos quedamos sin conjuros y casi sufrimos un TPK en la guarida\".",
  },
  {
    id: "abr-pvp",
    termino: "PvP",
    siglas: "Player versus Player (Jugador contra Jugador)",
    categoria: "abreviaturas",
    esencial: false,
    resumen: "Enfrentamiento directo o conflicto mecánico entre personajes controlados por distintos jugadores de la misma mesa.",
    descripcionDetallada:
      "Abarca desde duelos amistosos de entrenamiento hasta robos, engaños o combates mortales dentro del grupo. Muchas mesas prohíben o restringen el PvP en la sesión cero salvo consentimiento mutuo de los jugadores implicados.",
    ejemplo: "\"Acordamos en la sesión cero que solo habrá PvP si ambos jugadores aceptan resolver el duelo\".",
  },
];
