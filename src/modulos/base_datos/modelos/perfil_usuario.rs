use serde::{Deserialize, Serialize};

/// Perfil asociado a un usuario (jugador o director de juego).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PerfilUsuario {
    pub id: i64,
    pub usuario_id: i64,
    pub rol: String,
    pub alias_visible: String,
    pub avatar_url: Option<String>,
    pub tema_interfaz: String,
}
