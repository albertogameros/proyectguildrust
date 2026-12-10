use serde::{Deserialize, Serialize};

fn default_activo() -> bool {
    true
}

/// Campana central gestionada por un DM con reglas, privacidad, monedas y advertencias.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Campania {
    pub id: i64,
    pub dm_perfil_id: i64,
    pub expancion_id: i64,
    pub nombre: String,
    pub descripcion: String,
    /// Indica si la campana esta activa (se deshabilita si el DM deja de ser DM).
    #[serde(default = "default_activo")]
    pub activo: bool,
    /// Estatus automatico: "EN ESPERA" hasta que el DM inicia la partida ("INICIADA").
    pub estado: String,
    /// Numero de sesion actual de la campana (se incrementa +1 al cerrar sesion).
    pub sesion: i32,
    /// Dificultad de 0 (Principiantes) a 5 (Experto).
    pub dificultad: u8,
    pub reglamento: String,
    pub edicion: String,
    pub moneda_electro: bool,
    pub moneda_platino: bool,
    pub temas_sensibles: Vec<String>,
    pub tipo_campania: String,
    pub privacidad: String,
    pub usuarios_invitados: Vec<String>,
    pub horario: String,
    pub fecha_inicio_campania: Option<String>,
    pub fecha_inicio_inscripcion: Option<String>,
    pub fecha_fin_inscripcion: Option<String>,
    pub cupo_maximo: i32,
    pub nivel_minimo: i32,
    pub sistema_subida_nivel: String,
    pub material_permitido: Vec<String>,
    pub reglas_muerte_descanso: String,
    pub creada_en: String,
}
