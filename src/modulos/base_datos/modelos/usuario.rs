use serde::{Deserialize, Serialize};

/// Cuenta local del usuario dentro del servidor del host.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Usuario {
    pub id: i64,
    pub nombre_usuario: String,
    pub clave_acceso_local: Option<String>,
    pub activo: bool,
    pub creado_en: String,
}
