/// Esquema MySQL para la base de datos ProyectoGUILD:
/// cuentas de usuario, tokens unicos de restablecimiento y entidades del lobby.
pub const ESQUEMA_AUTENTICACION_MYSQL: &str = r#"
CREATE DATABASE IF NOT EXISTS ProyectoGUILD
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ProyectoGUILD;

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre_usuario VARCHAR(32) NOT NULL UNIQUE,
    email VARCHAR(160) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL,
    rol ENUM('director_juego', 'jugador') NOT NULL DEFAULT 'jugador',
    activo TINYINT(1) NOT NULL DEFAULT 1,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS tokens_restablecimiento (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    token_unico VARCHAR(64) NOT NULL UNIQUE,
    expira_en TIMESTAMP NOT NULL,
    usado TINYINT(1) NOT NULL DEFAULT 0,
    creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_token_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS entidades_guild (
    id VARCHAR(64) PRIMARY KEY,
    coleccion VARCHAR(32) NOT NULL,
    usuario_id BIGINT NOT NULL,
    datos_json LONGTEXT NOT NULL,
    actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_coleccion_usuario (coleccion, usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
"#;
