use serde::{Deserialize, Serialize};

/// Cuenta de usuario almacenada en MySQL con email, contrasena cifrada y rol.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Usuario {
    pub id: i64,
    pub nombre_usuario: String,
    pub email: String,
    pub contrasena_hash: String,
    pub rol: String,
    pub activo: bool,
    pub creado_en: String,
}
