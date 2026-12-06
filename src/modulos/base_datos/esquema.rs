/// Esquema inicial de SQLite3 para el control de cuentas y datos de campana en el host.
pub const ESQUEMA_INICIAL_SQL: &str = r#"
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre_usuario TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    contrasena_hash TEXT NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('director_juego', 'jugador')) DEFAULT 'jugador',
    activo INTEGER NOT NULL DEFAULT 1,
    creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS perfiles_usuario (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('director_juego', 'jugador')),
    alias_visible TEXT NOT NULL,
    avatar_url TEXT,
    tema_interfaz TEXT NOT NULL DEFAULT 'taberna_gremio',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS expanciones_ddd (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    codigo_edicion TEXT NOT NULL UNIQUE,
    descripcion TEXT NOT NULL DEFAULT '',
    pautas_reglas_json TEXT NOT NULL DEFAULT '{}',
    modificadores_raza_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS razas_personaje (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expancion_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL DEFAULT '',
    bonificadores_atributos_json TEXT NOT NULL DEFAULT '{}',
    velocidad_base INTEGER NOT NULL DEFAULT 30,
    FOREIGN KEY (expancion_id) REFERENCES expanciones_ddd(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS clases_personaje (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expancion_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL DEFAULT '',
    dado_golpe TEXT NOT NULL DEFAULT 'd8',
    restricciones_uso TEXT,
    FOREIGN KEY (expancion_id) REFERENCES expanciones_ddd(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS tipos_criatura (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    descripcion TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS habilidades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expancion_id INTEGER,
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('habilidad', 'hechizo', 'rasgo')),
    nivel_requerido INTEGER NOT NULL DEFAULT 1,
    descripcion TEXT NOT NULL DEFAULT '',
    efecto_json TEXT NOT NULL DEFAULT '{}',
    FOREIGN KEY (expancion_id) REFERENCES expanciones_ddd(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS campanias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dm_perfil_id INTEGER NOT NULL,
    expancion_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL DEFAULT '',
    reglas_unicas_json TEXT NOT NULL DEFAULT '{}',
    estado TEXT NOT NULL DEFAULT 'preparacion',
    creada_en TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (dm_perfil_id) REFERENCES perfiles_usuario(id) ON DELETE RESTRICT,
    FOREIGN KEY (expancion_id) REFERENCES expanciones_ddd(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS mapas_campania (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campania_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    imagen_url TEXT NOT NULL,
    descripcion TEXT NOT NULL DEFAULT '',
    orden INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (campania_id) REFERENCES campanias(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS objetos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campania_id INTEGER,
    creador_usuario_id INTEGER,
    nombre TEXT NOT NULL,
    tipo_objeto TEXT NOT NULL CHECK (
        tipo_objeto IN ('armadura', 'arma', 'cristal', 'libro', 'consumible', 'miscelaneo')
    ),
    rareza TEXT NOT NULL DEFAULT 'comun',
    descripcion TEXT NOT NULL DEFAULT '',
    atributos_json TEXT NOT NULL DEFAULT '{}',
    peso_gramos INTEGER NOT NULL DEFAULT 0,
    valor_cobre INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (campania_id) REFERENCES campanias(id) ON DELETE SET NULL,
    FOREIGN KEY (creador_usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS personajes_jugador (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    campania_id INTEGER,
    nombre TEXT NOT NULL,
    raza_id INTEGER NOT NULL,
    clase_id INTEGER NOT NULL,
    tipo_criatura_id INTEGER NOT NULL,
    nivel INTEGER NOT NULL DEFAULT 1,
    experiencia INTEGER NOT NULL DEFAULT 0,
    trasfondo TEXT NOT NULL DEFAULT '',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (campania_id) REFERENCES campanias(id) ON DELETE SET NULL,
    FOREIGN KEY (raza_id) REFERENCES razas_personaje(id) ON DELETE RESTRICT,
    FOREIGN KEY (clase_id) REFERENCES clases_personaje(id) ON DELETE RESTRICT,
    FOREIGN KEY (tipo_criatura_id) REFERENCES tipos_criatura(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS hojas_de_jugador (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personaje_id INTEGER NOT NULL UNIQUE,
    fuerza INTEGER NOT NULL DEFAULT 10,
    destreza INTEGER NOT NULL DEFAULT 10,
    constitucion INTEGER NOT NULL DEFAULT 10,
    inteligencia INTEGER NOT NULL DEFAULT 10,
    sabiduria INTEGER NOT NULL DEFAULT 10,
    carisma INTEGER NOT NULL DEFAULT 10,
    puntos_vida_max INTEGER NOT NULL DEFAULT 10,
    puntos_vida_actual INTEGER NOT NULL DEFAULT 10,
    clase_armadura INTEGER NOT NULL DEFAULT 10,
    iniciativa INTEGER NOT NULL DEFAULT 0,
    velocidad INTEGER NOT NULL DEFAULT 30,
    bonificador_competencia INTEGER NOT NULL DEFAULT 2,
    notas_json TEXT NOT NULL DEFAULT '{}',
    FOREIGN KEY (personaje_id) REFERENCES personajes_jugador(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS personajes_no_jugador (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campania_id INTEGER NOT NULL,
    dm_perfil_id INTEGER NOT NULL,
    nombre TEXT NOT NULL,
    raza_id INTEGER,
    clase_id INTEGER,
    tipo_criatura_id INTEGER NOT NULL,
    es_enemigo INTEGER NOT NULL DEFAULT 0,
    puntos_vida_max INTEGER NOT NULL DEFAULT 10,
    clase_armadura INTEGER NOT NULL DEFAULT 10,
    descripcion TEXT NOT NULL DEFAULT '',
    atributos_json TEXT NOT NULL DEFAULT '{}',
    FOREIGN KEY (campania_id) REFERENCES campanias(id) ON DELETE CASCADE,
    FOREIGN KEY (dm_perfil_id) REFERENCES perfiles_usuario(id) ON DELETE RESTRICT,
    FOREIGN KEY (raza_id) REFERENCES razas_personaje(id) ON DELETE SET NULL,
    FOREIGN KEY (clase_id) REFERENCES clases_personaje(id) ON DELETE SET NULL,
    FOREIGN KEY (tipo_criatura_id) REFERENCES tipos_criatura(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS inventario_jugador (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    personaje_id INTEGER NOT NULL,
    objeto_id INTEGER,
    cantidad INTEGER NOT NULL DEFAULT 1,
    equipado INTEGER NOT NULL DEFAULT 0,
    monedas_cobre INTEGER NOT NULL DEFAULT 0,
    monedas_plata INTEGER NOT NULL DEFAULT 0,
    monedas_oro INTEGER NOT NULL DEFAULT 0,
    monedas_platino INTEGER NOT NULL DEFAULT 0,
    notas TEXT,
    FOREIGN KEY (personaje_id) REFERENCES personajes_jugador(id) ON DELETE CASCADE,
    FOREIGN KEY (objeto_id) REFERENCES objetos(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS registros_interaccion_sesion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campania_id INTEGER NOT NULL,
    usuario_id INTEGER NOT NULL,
    accion_realizada TEXT NOT NULL,
    npc_afectado_id INTEGER,
    objeto_afectado_id INTEGER,
    fecha_hora TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (campania_id) REFERENCES campanias(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (npc_afectado_id) REFERENCES personajes_no_jugador(id) ON DELETE SET NULL,
    FOREIGN KEY (objeto_afectado_id) REFERENCES objetos(id) ON DELETE SET NULL
);
"#;
