use serde::{Deserialize, Serialize};

/// Registro de ediciones o expansiones de D&D con sus pautas y modificadores.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ExpancionesDdD {
    pub id: i64,
    pub nombre: String,
    pub codigo_edicion: String,
    pub descripcion: String,
    pub pautas_reglas_json: String,
    pub modificadores_raza_json: String,
}
