pub mod correo;
pub mod esquema_mysql;

use argon2::password_hash::rand_core::OsRng;
use argon2::password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString};
use argon2::Argon2;
use mysql::prelude::Queryable;
use mysql::{params, Pool};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::modulos::autenticacion::correo::{enviar_correo_restablecimiento, ConfigCorreoSmtp};
use crate::modulos::autenticacion::esquema_mysql::ESQUEMA_AUTENTICACION_MYSQL;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SesionAutenticada {
    pub id: i64,
    pub nombre_usuario: String,
    pub email: String,
    pub rol: String,
}

/// Servicio de autenticacion conectado a MySQL: SignIn, Login y recuperacion por token unico.
pub struct ServicioAutenticacionMysql {
    pool: Pool,
}

impl ServicioAutenticacionMysql {
    /// Conecta al servidor MySQL e inicializa las tablas de usuarios y tokens.
    pub fn conectar(url_mysql: &str) -> Result<Self, String> {
        let pool = Pool::new(url_mysql).map_err(|e| format!("Error de conexion MySQL: {e}"))?;
        let servicio = Self { pool };
        servicio.inicializar_tablas()?;
        Ok(servicio)
    }

    pub fn inicializar_tablas(&self) -> Result<(), String> {
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("No se pudo obtener conexion MySQL: {e}"))?;
        for sentencia in ESQUEMA_AUTENTICACION_MYSQL.split(';') {
            let limpia = sentencia.trim();
            if !limpia.is_empty() {
                conn.query_drop(limpia)
                    .map_err(|e| format!("Error inicializando tabla MySQL: {e}"))?;
            }
        }
        Ok(())
    }

    /// Registra un nuevo usuario (SignIn) cifrando su contrasena con Argon2.
    pub fn sign_in(
        &self,
        nombre_usuario: &str,
        email: &str,
        contrasena: &str,
        rol: &str,
    ) -> Result<SesionAutenticada, String> {
        let usuario_limpio = nombre_usuario.trim();
        let email_limpio = email.trim().to_lowercase();

        if usuario_limpio.chars().count() < 2 || usuario_limpio.chars().count() > 24 {
            return Err("El nombre de usuario debe tener entre 2 y 24 caracteres.".to_string());
        }
        if !email_limpio.contains('@') || !email_limpio.contains('.') {
            return Err("Ingresa un correo electronico valido.".to_string());
        }
        if contrasena.len() < 8 {
            return Err("La contrasena debe tener al menos 8 caracteres.".to_string());
        }
        if rol != "director_juego" && rol != "jugador" {
            return Err("Rol invalido.".to_string());
        }

        let hash = generar_hash_contrasena(contrasena)?;
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        conn.exec_drop(
            "INSERT INTO usuarios (nombre_usuario, email, contrasena_hash, rol)
             VALUES (:nombre_usuario, :email, :contrasena_hash, :rol)",
            params! {
                "nombre_usuario" => usuario_limpio,
                "email" => &email_limpio,
                "contrasena_hash" => &hash,
                "rol" => rol,
            },
        )
        .map_err(|e| format!("No se pudo registrar la cuenta (usuario o email ya existente): {e}"))?;

        let id = conn.last_insert_id() as i64;
        Ok(SesionAutenticada {
            id,
            nombre_usuario: usuario_limpio.to_string(),
            email: email_limpio,
            rol: rol.to_string(),
        })
    }

    /// Inicia sesion (Login) aceptando nombre de usuario o correo electronico + contrasena.
    pub fn login(
        &self,
        identificador: &str,
        contrasena: &str,
    ) -> Result<SesionAutenticada, String> {
        let id_limpio = identificador.trim();
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        let fila: Option<(i64, String, String, String, String)> = conn
            .exec_first(
                "SELECT id, nombre_usuario, email, contrasena_hash, rol
                 FROM usuarios
                 WHERE (nombre_usuario = :id OR email = :id_lower) AND activo = 1
                 LIMIT 1",
                params! {
                    "id" => id_limpio,
                    "id_lower" => id_limpio.to_lowercase(),
                },
            )
            .map_err(|e| format!("Error consultando usuario: {e}"))?;

        let (id, nombre_usuario, email, hash_guardado, rol) =
            fila.ok_or_else(|| "Credenciales invalidas.".to_string())?;

        if !verificar_contrasena(contrasena, &hash_guardado) {
            return Err("Credenciales invalidas.".to_string());
        }

        Ok(SesionAutenticada {
            id,
            nombre_usuario,
            email,
            rol,
        })
    }

    /// Genera un token unico de restablecimiento (30 min) y lo envia por correo SMTP.
    pub fn solicitar_recuperacion(&self, email: &str) -> Result<String, String> {
        let email_limpio = email.trim().to_lowercase();
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        let fila: Option<(i64, String)> = conn
            .exec_first(
                "SELECT id, nombre_usuario FROM usuarios WHERE email = :email AND activo = 1 LIMIT 1",
                params! { "email" => &email_limpio },
            )
            .map_err(|e| format!("Error consultando email: {e}"))?;

        let (usuario_id, nombre_usuario) =
            fila.ok_or_else(|| "No existe una cuenta activa con ese correo.".to_string())?;

        let token_unico = Uuid::new_v4().to_string();

        conn.exec_drop(
            "INSERT INTO tokens_restablecimiento (usuario_id, token_unico, expira_en)
             VALUES (:usuario_id, :token_unico, DATE_ADD(NOW(), INTERVAL 30 MINUTE))",
            params! {
                "usuario_id" => usuario_id,
                "token_unico" => &token_unico,
            },
        )
        .map_err(|e| format!("No se pudo guardar el token de recuperacion: {e}"))?;

        if let Ok(config_smtp) = ConfigCorreoSmtp::desde_entorno() {
            enviar_correo_restablecimiento(&config_smtp, &email_limpio, &nombre_usuario, &token_unico)?;
        }

        Ok(token_unico)
    }

    /// Confirma el restablecimiento validando el token unico y actualizando la contrasena.
    pub fn confirmar_restablecimiento(
        &self,
        token_unico: &str,
        nueva_contrasena: &str,
    ) -> Result<(), String> {
        if nueva_contrasena.len() < 8 {
            return Err("La nueva contrasena debe tener al menos 8 caracteres.".to_string());
        }

        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        let fila: Option<(i64, i64)> = conn
            .exec_first(
                "SELECT id, usuario_id
                 FROM tokens_restablecimiento
                 WHERE token_unico = :token AND usado = 0 AND expira_en > NOW()
                 LIMIT 1",
                params! { "token" => token_unico.trim() },
            )
            .map_err(|e| format!("Error validando token: {e}"))?;

        let (token_id, usuario_id) =
            fila.ok_or_else(|| "Token invalido, usado o expirado.".to_string())?;

        let nuevo_hash = generar_hash_contrasena(nueva_contrasena)?;

        conn.exec_drop(
            "UPDATE usuarios SET contrasena_hash = :hash WHERE id = :usuario_id",
            params! { "hash" => &nuevo_hash, "usuario_id" => usuario_id },
        )
        .map_err(|e| format!("No se pudo actualizar la contrasena: {e}"))?;

        conn.exec_drop(
            "UPDATE tokens_restablecimiento SET usado = 1 WHERE id = :token_id",
            params! { "token_id" => token_id },
        )
        .map_err(|e| format!("No se pudo marcar el token como usado: {e}"))?;

        Ok(())
    }

    /// Promueve a un jugador existente a DM (un DM tambien conserva sus permisos de jugador
    /// para unirse a partidas de otros DMs, y controla unicamente sus propias campanas).
    pub fn solicitar_rol_dm(&self, usuario_id: i64) -> Result<(), String> {
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        conn.exec_drop(
            "UPDATE usuarios SET rol = 'director_juego' WHERE id = :usuario_id AND activo = 1",
            params! { "usuario_id" => usuario_id },
        )
        .map_err(|e| format!("No se pudo actualizar el rol a DM: {e}"))?;

        Ok(())
    }

    /// Guarda o actualiza una entidad del lobby primero en MySQL (ProyectoGUILD).
    pub fn guardar_entidad(
        &self,
        id: &str,
        coleccion: &str,
        usuario_id: i64,
        datos_json: &str,
    ) -> Result<(), String> {
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        conn.exec_drop(
            "INSERT INTO ProyectoGUILD.entidades_guild (id, coleccion, usuario_id, datos_json)
             VALUES (:id, :coleccion, :usuario_id, :datos_json)
             ON DUPLICATE KEY UPDATE datos_json = VALUES(datos_json)",
            params! {
                "id" => id,
                "coleccion" => coleccion,
                "usuario_id" => usuario_id,
                "datos_json" => datos_json,
            },
        )
        .map_err(|e| format!("No se pudo guardar en MySQL: {e}"))?;

        Ok(())
    }

    /// Lista las entidades de una coleccion desde MySQL (ProyectoGUILD).
    pub fn listar_entidades(
        &self,
        coleccion: &str,
        usuario_id: Option<i64>,
    ) -> Result<Vec<String>, String> {
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        let filas: Vec<String> = if let Some(uid) = usuario_id {
            conn.exec(
                "SELECT datos_json FROM ProyectoGUILD.entidades_guild
                 WHERE coleccion = :coleccion AND usuario_id = :usuario_id
                 ORDER BY actualizado_en DESC",
                params! { "coleccion" => coleccion, "usuario_id" => uid },
            )
            .map_err(|e| format!("Error listando entidades MySQL: {e}"))?
        } else {
            conn.exec(
                "SELECT datos_json FROM ProyectoGUILD.entidades_guild
                 WHERE coleccion = :coleccion
                 ORDER BY actualizado_en DESC",
                params! { "coleccion" => coleccion },
            )
            .map_err(|e| format!("Error listando entidades MySQL: {e}"))?
        };

        Ok(filas)
    }

    /// Elimina una entidad de MySQL (ProyectoGUILD).
    pub fn eliminar_entidad(&self, id: &str) -> Result<(), String> {
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        conn.exec_drop(
            "DELETE FROM ProyectoGUILD.entidades_guild WHERE id = :id",
            params! { "id" => id },
        )
        .map_err(|e| format!("No se pudo eliminar en MySQL: {e}"))?;

        Ok(())
    }
}

pub fn generar_hash_contrasena(contrasena: &str) -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(contrasena.as_bytes(), &salt)
        .map(|hash| hash.to_string())
        .map_err(|e| format!("Error generando hash de contrasena: {e}"))
}

pub fn verificar_contrasena(contrasena: &str, hash_guardado: &str) -> bool {
    let Ok(parsed) = PasswordHash::new(hash_guardado) else {
        return false;
    };
    Argon2::default()
        .verify_password(contrasena.as_bytes(), &parsed)
        .is_ok()
}
