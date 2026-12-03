use serde::{Deserialize, Serialize};

/// Registro de cada interaccion ocurrida durante una sesion de campana.
/// Los campos npc_afectado_id y objeto_afectado_id son opcionales y solo se guardan
/// cuando la accion involucra un NPC o un objeto.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegistrosInteraccionSesion {
    pub id: i64,
    pub campania_id: i64,
    pub usuario_id: i64,
    pub accion_realizada: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub npc_afectado_id: Option<i64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub objeto_afectado_id: Option<i64>,
    pub fecha_hora: String,
}
