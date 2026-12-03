use serde::{Deserialize, Serialize};

/// Objetos utilizables por jugadores, NPCs y zonas de loot.
/// Soporta atributos dinamicos por tipo, rarezas 5e, activacion/cargas,
/// espacios de equipamiento y maldiciones ocultas hasta inspeccionar.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Objetos {
    pub id: i64,
    /// None indica que es un objeto general disponible para todas las campanas del DM.
    pub campania_id: Option<i64>,
    pub creador_usuario_id: Option<i64>,
    pub nombre: String,
    pub imagen_url: Option<String>,
    pub tipo_objeto: String,
    pub atributos_tipo_json: String,
    pub rareza: String,
    pub peso_lb: f32,
    pub valor_oro: f32,
    pub divisa_base: String,
    pub acumulable: bool,
    pub bonificadores: Vec<String>,
    /// "Desconocido" o "Identificado"
    pub estatus: String,
    /// "Pasivo", "Activo", "Cargas" o "Consumible"
    pub modo_activacion: String,
    pub cargas_maximas: Option<i32>,
    pub cargas_actuales: Option<i32>,
    pub recuperacion_cargas: Option<String>,
    pub espacio_equipamiento: String,
    /// Se marca automaticamente como true si la lista de maldiciones no esta vacia.
    pub esta_maldito: bool,
    pub maldiciones: Vec<String>,
    pub descripcion: String,
}
