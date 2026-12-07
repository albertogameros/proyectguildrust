pub mod correo;
pub mod esquema_mysql;

use argon2::password_hash::rand_core::OsRng;
use argon2::password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString};
use argon2::Argon2;
use mysql::prelude::Queryable;
use mysql::{params, Params, Pool, PooledConn, Row, TxOpts, Value as ValorMysql};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::OnceLock;
use uuid::Uuid;

use crate::modulos::autenticacion::correo::{enviar_correo_restablecimiento, ConfigCorreoSmtp};
use crate::modulos::autenticacion::esquema_mysql::ESQUEMA_AUTENTICACION_MYSQL;
use crate::modulos::imagenes::{contiene_imagen_data_uri, extraer_imagenes_de_json};

/// Nombres de tabla fijos: los identificadores SQL nunca se toman del cliente.
const TABLAS_COLECCIONES: [&str; 6] = [
    "campanias",
    "personajes",
    "mapas",
    "npcs",
    "objetos",
    "efectos_sonidos",
];
static MIGRACION_IMAGENES: OnceLock<Result<(), String>> = OnceLock::new();

fn tabla_coleccion(coleccion: &str) -> Option<&'static str> {
    match coleccion {
        "campanias" => Some("campanias"),
        "personajes" => Some("personajes"),
        "mapas" => Some("mapas"),
        "npcs" => Some("npcs"),
        "objetos" => Some("objetos"),
        "efectosSonidos" => Some("efectos_sonidos"),
        _ => None,
    }
}

#[derive(Clone)]
struct CampoModelo {
    clave_json: String,
    columna_sql: String,
    tipo_dato: String,
}

fn tipo_dato_campo(valor: &serde_json::Value) -> &'static str {
    match valor {
        serde_json::Value::Null => "pendiente",
        serde_json::Value::Bool(_) => "booleano",
        serde_json::Value::Number(_) => "numero",
        serde_json::Value::String(_) => "texto",
        serde_json::Value::Array(_) | serde_json::Value::Object(_) => "json",
    }
}

fn tipo_sql_campo(tipo: &str) -> &'static str {
    match tipo {
        "booleano" => "TINYINT(1)",
        "numero" => "DECIMAL(30,10)",
        "json" => "LONGTEXT",
        _ => "LONGTEXT",
    }
}

fn nombre_columna_seguro(clave: &str) -> String {
    let caracteres: Vec<char> = clave.chars().collect();
    let mut salida = String::new();
    for (indice, caracter) in caracteres.iter().copied().enumerate() {
        if caracter.is_ascii_uppercase()
            && indice > 0
            && (caracteres[indice - 1].is_ascii_lowercase()
                || caracteres[indice - 1].is_ascii_digit())
        {
            salida.push('_');
        }
        if caracter.is_ascii_alphanumeric() {
            salida.push(caracter.to_ascii_lowercase());
        } else if !salida.ends_with('_') {
            salida.push('_');
        }
    }
    let limpia = salida.trim_matches('_');
    let base = if limpia.is_empty() { "campo" } else { limpia };
    let prefijo = if base.chars().next().is_some_and(|c| c.is_ascii_digit()) {
        "campo_"
    } else if matches!(base, "id" | "usuario_id" | "actualizado_en") {
        "dato_"
    } else {
        ""
    };
    format!("{prefijo}{}", base.chars().take(55).collect::<String>())
}

fn valor_mysql_campo(valor: &serde_json::Value, tipo: &str) -> Result<ValorMysql, String> {
    if valor.is_null() {
        return Ok(ValorMysql::NULL);
    }
    match tipo {
        "pendiente" | "nulo" => Ok(ValorMysql::NULL),
        "booleano" => Ok(ValorMysql::Int(i64::from(valor.as_bool().unwrap_or(false)))),
        "numero" => {
            if let Some(entero) = valor.as_i64() {
                Ok(ValorMysql::Int(entero))
            } else if let Some(decimal) = valor.as_f64() {
                Ok(ValorMysql::Double(decimal))
            } else {
                Err("El campo numerico recibio un valor incompatible.".to_string())
            }
        }
        "json" => serde_json::to_string(valor)
            .map(|texto| ValorMysql::Bytes(texto.into_bytes()))
            .map_err(|e| format!("No se pudo serializar un campo JSON: {e}")),
        _ => {
            let texto = valor
                .as_str()
                .map(str::to_owned)
                .unwrap_or_else(|| valor.to_string());
            Ok(ValorMysql::Bytes(texto.into_bytes()))
        }
    }
}

fn valor_json_desde_mysql(
    texto: Option<String>,
    tipo: &str,
) -> Result<serde_json::Value, String> {
    let Some(texto) = texto else {
        return Ok(serde_json::Value::Null);
    };
    match tipo {
        "booleano" => Ok(serde_json::Value::Bool(texto == "1" || texto.eq_ignore_ascii_case("true"))),
        "numero" | "json" => serde_json::from_str(&texto)
            .map_err(|e| format!("No se pudo reconstruir un campo {tipo}: {e}")),
        "pendiente" | "nulo" if texto.is_empty() => Ok(serde_json::Value::Null),
        _ => Ok(serde_json::Value::String(texto)),
    }
}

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
        drop(conn);
        self.migrar_entidades_guild()?;
        MIGRACION_IMAGENES
            .get_or_init(|| self.migrar_imagenes_modelos())
            .clone()?;
        Ok(())
    }

    fn migrar_imagenes_modelos(&self) -> Result<(), String> {
        let mut conn = self.pool.get_conn()
            .map_err(|e| format!("No se pudo iniciar la migracion de imagenes: {e}"))?;
        for coleccion_tabla in TABLAS_COLECCIONES {
            let coleccion = if coleccion_tabla == "efectos_sonidos" {
                "efectosSonidos"
            } else {
                coleccion_tabla
            };
            let tabla = tabla_coleccion(coleccion)
                .ok_or_else(|| format!("Coleccion de imagenes no reconocida: {coleccion}"))?;
            let registros = Self::listar_en_conexion(&mut conn, coleccion, None)?;
            for registro_json in registros {
                let mut registro: serde_json::Value = serde_json::from_str(&registro_json)
                    .map_err(|e| format!("No se pudo leer {coleccion} durante migracion: {e}"))?;
                if !contiene_imagen_data_uri(&registro) {
                    continue;
                }
                let id = registro.get("id").and_then(serde_json::Value::as_str)
                    .map(str::to_string)
                    .ok_or_else(|| format!("Un registro de {coleccion} no tiene ID."))?;
                let usuario_id: Option<i64> = conn.exec_first(
                    format!("SELECT usuario_id FROM ProyectoGUILD.{tabla} WHERE id = :id"),
                    params! { "id" => &id },
                ).map_err(|e| format!("No se pudo consultar propietario de {coleccion}: {e}"))?;
                extraer_imagenes_de_json(&mut registro)?;
                let datos_json = serde_json::to_string(&registro)
                    .map_err(|e| format!("No se pudo serializar {coleccion}: {e}"))?;
                Self::guardar_en_conexion(
                    &mut conn,
                    &id,
                    coleccion,
                    usuario_id.unwrap_or(0),
                    &datos_json,
                )?;
            }
        }
        Ok(())
    }

    fn columnas_modelo_en(conn: &mut PooledConn, coleccion: &str) -> Result<Vec<CampoModelo>, String> {
        let filas: Vec<(String, String, String)> = conn.exec(
            "SELECT clave_json, columna_sql, tipo_dato FROM ProyectoGUILD.campos_entidad_guild
             WHERE coleccion = :coleccion ORDER BY clave_json",
            params! { "coleccion" => coleccion },
        ).map_err(|e| format!("No se pudieron consultar las columnas de {coleccion}: {e}"))?;
        Ok(filas.into_iter().map(|(clave_json, columna_sql, tipo_dato)| CampoModelo {
            clave_json,
            columna_sql,
            tipo_dato,
        }).collect())
    }

    fn asegurar_columna_modelo(
        conn: &mut PooledConn,
        coleccion: &str,
        tabla: &str,
        clave_json: &str,
        valor: &serde_json::Value,
    ) -> Result<CampoModelo, String> {
        let existente: Option<(String, String)> = conn.exec_first(
            "SELECT columna_sql, tipo_dato FROM ProyectoGUILD.campos_entidad_guild
             WHERE coleccion = :coleccion AND clave_json = :clave",
            params! { "coleccion" => coleccion, "clave" => clave_json },
        ).map_err(|e| format!("No se pudo consultar el campo {clave_json}: {e}"))?;

        let tipo_nuevo = tipo_dato_campo(valor);
        let Some((columna_sql, tipo_existente)) = existente else {
            let base = nombre_columna_seguro(clave_json);
            let mut columna_sql = base.clone();
            let mut sufijo = 2;
            loop {
                let colision: Option<String> = conn.exec_first(
                    "SELECT clave_json FROM ProyectoGUILD.campos_entidad_guild
                     WHERE coleccion = :coleccion AND columna_sql = :columna",
                    params! { "coleccion" => coleccion, "columna" => &columna_sql },
                ).map_err(|e| format!("No se pudo validar la columna {columna_sql}: {e}"))?;
                if colision.is_none() { break; }
                columna_sql = format!("{}_{}", base, sufijo);
                sufijo += 1;
            }

            let tipo_dato = tipo_nuevo.to_string();
            let existe_columna: Option<String> = conn.exec_first(
                "SELECT COLUMN_NAME FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = 'ProyectoGUILD' AND TABLE_NAME = :tabla AND COLUMN_NAME = :columna",
                params! { "tabla" => tabla, "columna" => &columna_sql },
            ).map_err(|e| format!("No se pudo validar la columna SQL: {e}"))?;
            if existe_columna.is_none() {
                conn.query_drop(format!(
                    "ALTER TABLE ProyectoGUILD.{tabla} ADD COLUMN `{columna_sql}` {} NULL",
                    tipo_sql_campo(&tipo_dato),
                )).map_err(|e| format!("No se pudo crear la columna {columna_sql}: {e}"))?;
            }
            conn.exec_drop(
                "INSERT INTO ProyectoGUILD.campos_entidad_guild (coleccion, clave_json, columna_sql, tipo_dato)
                 VALUES (:coleccion, :clave, :columna, :tipo)",
                params! {
                    "coleccion" => coleccion,
                    "clave" => clave_json,
                    "columna" => &columna_sql,
                    "tipo" => &tipo_dato,
                },
            ).map_err(|e| format!("No se pudo registrar el campo {clave_json}: {e}"))?;
            return Ok(CampoModelo {
                clave_json: clave_json.to_string(),
                columna_sql,
                tipo_dato,
            });
        };

        let mut tipo_final = tipo_existente.clone();
        if tipo_existente == "pendiente" && !valor.is_null() {
            tipo_final = tipo_nuevo.to_string();
            conn.query_drop(format!(
                "ALTER TABLE ProyectoGUILD.{tabla} MODIFY COLUMN `{columna_sql}` {} NULL",
                tipo_sql_campo(&tipo_final),
            )).map_err(|e| format!("No se pudo tipar la columna {columna_sql}: {e}"))?;
            conn.exec_drop(
                "UPDATE ProyectoGUILD.campos_entidad_guild SET tipo_dato = :tipo
                 WHERE coleccion = :coleccion AND clave_json = :clave",
                params! { "tipo" => &tipo_final, "coleccion" => coleccion, "clave" => clave_json },
            ).map_err(|e| format!("No se pudo actualizar el tipo de {clave_json}: {e}"))?;
        } else if !valor.is_null()
            && tipo_existente != tipo_nuevo
            && tipo_existente != "json"
        {
            // Si un mismo campo raiz recibio tipos distintos en versiones anteriores,
            // se promueve su columna a JSON preservando el tipo de cada valor guardado.
            let filas: Vec<(String, Option<String>)> = conn.exec(
                format!(
                    "SELECT id, CAST(`{columna_sql}` AS CHAR) FROM ProyectoGUILD.{tabla}"
                ),
                (),
            ).map_err(|e| format!("No se pudieron preparar valores mixtos en {clave_json}: {e}"))?;
            for (id, almacenado) in filas {
                let valor_anterior = valor_json_desde_mysql(almacenado, &tipo_existente)?;
                let json_anterior = serde_json::to_string(&valor_anterior)
                    .map_err(|e| format!("No se pudo convertir {clave_json} a JSON: {e}"))?;
                conn.exec_drop(
                    format!("UPDATE ProyectoGUILD.{tabla} SET `{columna_sql}` = :valor WHERE id = :id"),
                    params! { "valor" => json_anterior, "id" => id },
                ).map_err(|e| format!("No se pudo convertir un valor de {clave_json}: {e}"))?;
            }
            conn.query_drop(format!(
                "ALTER TABLE ProyectoGUILD.{tabla} MODIFY COLUMN `{columna_sql}` LONGTEXT NULL"
            )).map_err(|e| format!("No se pudo promover {clave_json} a JSON: {e}"))?;
            conn.exec_drop(
                "UPDATE ProyectoGUILD.campos_entidad_guild SET tipo_dato = 'json'
                 WHERE coleccion = :coleccion AND clave_json = :clave",
                params! { "coleccion" => coleccion, "clave" => clave_json },
            ).map_err(|e| format!("No se pudo registrar el tipo JSON de {clave_json}: {e}"))?;
            tipo_final = "json".to_string();
        }

        Ok(CampoModelo {
            clave_json: clave_json.to_string(),
            columna_sql,
            tipo_dato: tipo_final,
        })
    }

    fn guardar_en_conexion(
        conn: &mut PooledConn,
        id: &str,
        coleccion: &str,
        usuario_id: i64,
        datos_json: &str,
    ) -> Result<(), String> {
        let tabla = tabla_coleccion(coleccion)
            .ok_or_else(|| format!("Coleccion no admitida: {coleccion}"))?;
        let mut datos: serde_json::Value = serde_json::from_str(datos_json)
            .map_err(|e| format!("Los datos de {coleccion} no son JSON valido: {e}"))?;
        extraer_imagenes_de_json(&mut datos)?;
        let Some(campos_json) = datos.as_object_mut() else {
            return Err(format!("El registro de {coleccion} debe ser un objeto JSON."));
        };
        campos_json.insert("id".to_string(), serde_json::json!(id));

        let mut usuario_id_final = usuario_id;
        let propietario = match coleccion {
            "campanias" => Some(("dm", "dmId")),
            "personajes" => Some(("propietario", "propietarioId")),
            _ => None,
        };
        if let Some((campo_nombre, campo_id)) = propietario {
            let nombre = campos_json.get(campo_nombre).and_then(|v| v.as_str());
            let id_resuelto = if usuario_id > 0 {
                Some(usuario_id)
            } else if let Some(nombre) = nombre {
                conn.exec_first(
                    "SELECT id FROM ProyectoGUILD.usuarios WHERE nombre_usuario = :nombre LIMIT 1",
                    params! { "nombre" => nombre },
                ).map_err(|e| format!("No se pudo resolver al creador de {coleccion}: {e}"))?
            } else {
                None
            };
            if let Some(id_resuelto) = id_resuelto {
                usuario_id_final = id_resuelto;
                campos_json.insert(campo_id.to_string(), serde_json::json!(id_resuelto));
            }
        }

        let valores_campo: Vec<(String, serde_json::Value)> = campos_json.iter()
            .filter(|(clave, _)| clave.as_str() != "id")
            .map(|(clave, valor)| (clave.clone(), valor.clone()))
            .collect();
        let mut columnas = vec!["id".to_string(), "usuario_id".to_string()];
        let mut valores = vec![
            ValorMysql::Bytes(id.as_bytes().to_vec()),
            ValorMysql::Int(usuario_id_final),
        ];
        let mut actualizaciones = vec!["usuario_id = VALUES(usuario_id)".to_string()];
        for (clave, valor) in valores_campo {
            let campo = Self::asegurar_columna_modelo(conn, coleccion, tabla, &clave, &valor)?;
            columnas.push(format!("`{}`", campo.columna_sql));
            valores.push(valor_mysql_campo(&valor, &campo.tipo_dato)?);
            actualizaciones.push(format!("`{}` = VALUES(`{}`)", campo.columna_sql, campo.columna_sql));
        }
        let marcadores = vec!["?"; valores.len()].join(", ");
        let sql = format!(
            "INSERT INTO ProyectoGUILD.{tabla} ({}) VALUES ({marcadores})
             ON DUPLICATE KEY UPDATE {}",
            columnas.join(", "),
            actualizaciones.join(", "),
        );
        conn.exec_drop(sql, Params::Positional(valores))
            .map_err(|e| format!("No se pudo guardar el modelo {coleccion}: {e}"))?;
        Ok(())
    }

    fn guardar_entidad_pool(
        pool: &Pool,
        id: &str,
        coleccion: &str,
        usuario_id: i64,
        datos_json: &str,
    ) -> Result<(), String> {
        let mut conn = pool.get_conn()
            .map_err(|e| format!("No se pudo obtener conexion MySQL: {e}"))?;
        Self::guardar_en_conexion(&mut conn, id, coleccion, usuario_id, datos_json)
    }

    fn listar_en_conexion(
        conn: &mut PooledConn,
        coleccion: &str,
        usuario_id: Option<i64>,
    ) -> Result<Vec<String>, String> {
        let tabla = tabla_coleccion(coleccion)
            .ok_or_else(|| format!("Coleccion no admitida: {coleccion}"))?;
        let campos = Self::columnas_modelo_en(conn, coleccion)?;
        let mut seleccion = vec!["id".to_string()];
        for (indice, campo) in campos.iter().enumerate() {
            seleccion.push(format!("CAST(`{}` AS CHAR) AS `valor_{indice}`", campo.columna_sql));
        }
        let filtro = if usuario_id.is_some() { " WHERE usuario_id = :usuario_id" } else { "" };
        let sql = format!(
            "SELECT {} FROM ProyectoGUILD.{tabla}{filtro} ORDER BY actualizado_en DESC",
            seleccion.join(", "),
        );
        let filas: Vec<Row> = if let Some(uid) = usuario_id {
            conn.exec(sql, params! { "usuario_id" => uid })
        } else {
            conn.exec(sql, ())
        }.map_err(|e| format!("Error consultando la tabla {tabla}: {e}"))?;

        filas.into_iter().map(|fila| {
            let id: String = fila.get("id")
                .ok_or_else(|| format!("La tabla {tabla} devolvio un registro sin ID."))?;
            let mut registro = serde_json::Map::new();
            registro.insert("id".to_string(), serde_json::json!(id));
            for (indice, campo) in campos.iter().enumerate() {
                let alias = format!("valor_{indice}");
                let valor: Option<String> = fila.get(alias.as_str())
                    .ok_or_else(|| format!("No se pudo leer la columna {}.", campo.columna_sql))?;
                registro.insert(
                    campo.clave_json.clone(),
                    valor_json_desde_mysql(valor, &campo.tipo_dato)?,
                );
            }
            serde_json::to_string(&serde_json::Value::Object(registro))
                .map_err(|e| format!("No se pudo formar el registro de {tabla}: {e}"))
        }).collect()
    }

    /// Migra los JSON anteriores a columnas y elimina el campo JSON monolitico.
    fn migrar_entidades_guild(&self) -> Result<(), String> {
        for coleccion in TABLAS_COLECCIONES {
            let tabla = tabla_coleccion(if coleccion == "efectos_sonidos" { "efectosSonidos" } else { coleccion })
                .ok_or_else(|| format!("Tabla de coleccion no reconocida: {coleccion}"))?;
            let mut conn = self.pool.get_conn()
                .map_err(|e| format!("No se pudo obtener conexion MySQL: {e}"))?;
            let existe_json: Option<String> = conn.exec_first(
                "SELECT COLUMN_NAME FROM information_schema.COLUMNS
                 WHERE TABLE_SCHEMA = 'ProyectoGUILD' AND TABLE_NAME = :tabla AND COLUMN_NAME = 'datos_json'",
                params! { "tabla" => tabla },
            ).map_err(|e| format!("No se pudo revisar la tabla {tabla}: {e}"))?;
            if existe_json.is_some() {
                conn.query_drop(format!("ALTER TABLE ProyectoGUILD.{tabla} MODIFY COLUMN datos_json LONGTEXT NULL"))
                    .map_err(|e| format!("No se pudo preparar la migracion de {tabla}: {e}"))?;
                let filas: Vec<(String, i64, String)> = conn.query(
                    format!("SELECT id, usuario_id, datos_json FROM ProyectoGUILD.{tabla} WHERE datos_json IS NOT NULL")
                ).map_err(|e| format!("No se pudieron leer los registros JSON de {tabla}: {e}"))?;
                drop(conn);
                for (id, usuario_id, datos_json) in filas {
                    Self::guardar_entidad_pool(&self.pool, &id, &coleccion, usuario_id, &datos_json)?;
                }
                let mut conn = self.pool.get_conn()
                    .map_err(|e| format!("No se pudo obtener conexion MySQL: {e}"))?;
                conn.query_drop(format!("ALTER TABLE ProyectoGUILD.{tabla} DROP COLUMN datos_json"))
                    .map_err(|e| format!("No se pudo retirar datos_json de {tabla}: {e}"))?;
            }
        }

        let mut conn = self.pool.get_conn()
            .map_err(|e| format!("No se pudo obtener conexion MySQL: {e}"))?;
        let anteriores: Vec<(String, String, i64, String)> = conn.query(
            "SELECT id, coleccion, usuario_id, datos_json FROM ProyectoGUILD.entidades_guild",
        ).map_err(|e| format!("No se pudieron leer los registros antiguos: {e}"))?;
        drop(conn);
        for (id, coleccion, usuario_id, datos_json) in anteriores {
            if tabla_coleccion(&coleccion).is_none() { continue; }
            Self::guardar_entidad_pool(&self.pool, &id, &coleccion, usuario_id, &datos_json)?;
            let mut conn = self.pool.get_conn()
                .map_err(|e| format!("No se pudo obtener conexion MySQL: {e}"))?;
            conn.exec_drop(
                "DELETE FROM ProyectoGUILD.entidades_guild WHERE id = :id AND coleccion = :coleccion",
                params! { "id" => id, "coleccion" => coleccion },
            ).map_err(|e| format!("No se pudo retirar un registro migrado: {e}"))?;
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
        Self::guardar_entidad_pool(&self.pool, id, coleccion, usuario_id, datos_json)
    }

    /// Lista las entidades de una coleccion desde MySQL (ProyectoGUILD).
    pub fn listar_entidades(
        &self,
        coleccion: &str,
        usuario_id: Option<i64>,
        nombre_usuario: Option<&str>,
    ) -> Result<Vec<String>, String> {
        tabla_coleccion(coleccion)
            .ok_or_else(|| format!("Coleccion no admitida: {coleccion}"))?;
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        let usuario_id = if usuario_id.is_some() || nombre_usuario.is_none() {
            usuario_id
        } else {
            conn.exec_first(
                "SELECT id FROM ProyectoGUILD.usuarios WHERE nombre_usuario = :nombre LIMIT 1",
                params! { "nombre" => nombre_usuario.unwrap() },
            )
            .map_err(|e| format!("No se pudo resolver el usuario para consultar sus datos: {e}"))?
        };

        let registros = Self::listar_en_conexion(&mut conn, coleccion, usuario_id)?;
        let tabla = tabla_coleccion(coleccion).expect("coleccion validada antes");
        let mut normalizados = Vec::with_capacity(registros.len());
        for registro_json in registros {
            let mut registro: serde_json::Value = serde_json::from_str(&registro_json)
                .map_err(|e| format!("No se pudo interpretar un registro de {coleccion}: {e}"))?;
            if contiene_imagen_data_uri(&registro) {
                let id = registro.get("id").and_then(serde_json::Value::as_str)
                    .map(str::to_string)
                    .ok_or_else(|| format!("Un registro de {coleccion} no tiene ID."))?;
                let uid: Option<i64> = conn.exec_first(
                    format!("SELECT usuario_id FROM ProyectoGUILD.{tabla} WHERE id = :id"),
                    params! { "id" => &id },
                ).map_err(|e| format!("No se pudo consultar propietario de {coleccion}: {e}"))?;
                extraer_imagenes_de_json(&mut registro)?;
                let json_normalizado = serde_json::to_string(&registro)
                    .map_err(|e| format!("No se pudo serializar {coleccion}: {e}"))?;
                Self::guardar_en_conexion(&mut conn, &id, coleccion, uid.unwrap_or(0), &json_normalizado)?;
                normalizados.push(json_normalizado);
            } else {
                normalizados.push(registro_json);
            }
        }
        Ok(normalizados)
    }

    /// Elimina una entidad de MySQL (ProyectoGUILD).
    pub fn eliminar_entidad(&self, id: &str) -> Result<(), String> {
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;

        for tabla in TABLAS_COLECCIONES {
            conn.exec_drop(
                format!("DELETE FROM ProyectoGUILD.{tabla} WHERE id = :id"),
                params! { "id" => id },
            )
            .map_err(|e| format!("No se pudo eliminar en MySQL: {e}"))?;
        }

        Ok(())
    }

    /// Elimina la campaña y todas las entidades cuyo campo campania o campaniaId la referencia.
    /// La operación se ejecuta en una transacción para no dejar dependencias huérfanas.
    pub fn eliminar_campania_y_dependencias(&self, id: &str) -> Result<(), String> {
        let mut conn = self
            .pool
            .get_conn()
            .map_err(|e| format!("Error de conexion MySQL: {e}"))?;
        let usuario_id_campania: Option<i64> = conn.exec_first(
            "SELECT usuario_id FROM ProyectoGUILD.campanias WHERE id = :id",
            params! { "id" => id },
        ).map_err(|e| format!("No se pudo consultar la campaña: {e}"))?;
        let Some(usuario_id_campania) = usuario_id_campania else { return Ok(()); };
        drop(conn);

        let campanias = self.listar_entidades("campanias", None, None)?;
        let campania_json = campanias.iter()
            .find_map(|json| serde_json::from_str::<serde_json::Value>(json).ok()
                .filter(|campania| campania.get("id").and_then(serde_json::Value::as_str) == Some(id)))
            .ok_or_else(|| "No se encontraron los datos de la campaña.".to_string())?;
        let nombre = campania_json.get("nombre").and_then(serde_json::Value::as_str);
        let mut borrados_dependientes = Vec::new();

        for tabla in TABLAS_COLECCIONES.iter().copied().filter(|tabla| *tabla != "campanias") {
            let clave_coleccion = if tabla == "efectos_sonidos" { "efectosSonidos" } else { tabla };
            let datos_registros = self.listar_entidades(clave_coleccion, None, None)?;
            let mut conn = self.pool.get_conn()
                .map_err(|e| format!("No se pudo obtener conexion MySQL: {e}"))?;
            let filas_duenos: Vec<(String, i64)> = conn.query(
                format!("SELECT id, usuario_id FROM ProyectoGUILD.{tabla}"),
            ).map_err(|e| format!("No se pudieron consultar propietarios en {tabla}: {e}"))?;
            let duenos: HashMap<String, i64> = filas_duenos.into_iter().collect();

            for json in datos_registros {
                let Ok(datos) = serde_json::from_str::<serde_json::Value>(&json) else {
                    continue;
                };
                let Some(dependencia_id) = datos.get("id").and_then(serde_json::Value::as_str) else {
                    continue;
                };
                let usuario_id_dependencia = duenos.get(dependencia_id).copied().unwrap_or_default();
                let referencia_nombre = datos.get("campania").and_then(|valor| {
                    valor.as_str().or_else(|| valor.get("nombre").and_then(serde_json::Value::as_str))
                });
                let referencia_id = datos.get("campaniaId").and_then(|valor| {
                    valor.as_str().map(str::to_owned).or_else(|| valor.as_i64().map(|n| n.to_string()))
                });
                let coincide = referencia_id.as_deref() == Some(id)
                    || (usuario_id_dependencia == usuario_id_campania && referencia_nombre == nombre);
                if coincide {
                    borrados_dependientes.push((tabla, dependencia_id.to_string()));
                }
            }
        }

        let mut conn = self.pool.get_conn()
            .map_err(|e| format!("No se pudo obtener conexion MySQL: {e}"))?;
        let mut tx = conn.start_transaction(TxOpts::default())
            .map_err(|e| format!("No se pudo iniciar el borrado de campaña: {e}"))?;
        for (tabla, dependencia_id) in borrados_dependientes {
            tx.exec_drop(
                format!("DELETE FROM ProyectoGUILD.{tabla} WHERE id = :id"),
                params! { "id" => dependencia_id },
            ).map_err(|e| format!("No se pudo eliminar un registro dependiente: {e}"))?;
        }
        tx.exec_drop("DELETE FROM ProyectoGUILD.campanias WHERE id = :id", params! { "id" => id })
            .map_err(|e| format!("No se pudo eliminar la campaña: {e}"))?;
        tx.commit()
            .map_err(|e| format!("No se pudo confirmar el borrado de campaña: {e}"))?;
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
