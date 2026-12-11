use serde::{Deserialize, Serialize};

/// Notificacion enviada entre usuarios (por ejemplo, correcciones de hoja de personaje del DM).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct NotificacionUsuario {
    pub id: String,
    pub usuario_envia: String,
    pub usuario_recibe: String,
    pub mensaje: String,
    pub tipo: String,
    pub fecha: String,
    pub visto: bool,
}
