use serde::{Deserialize, Serialize};

/// Personajes no jugadores (NPCs) creados por el DM para la campana.
/// Soporta modo "civil" (plantilla base Plebeyo + rasgos narrativos)
/// y modo "combate" (stat block completo con VD/CR, acciones y botin).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PersonajesNoJugador {
    pub id: i64,
    pub campania_id: i64,
    pub dm_perfil_id: i64,
    pub nombre: String,
    pub imagen_url: Option<String>,
    /// "civil" o "combate"
    pub categoria_npc: String,
    pub es_enemigo: bool,
    pub tipo_criatura: String,
    pub subtipo: String,
    pub alineamiento: String,
    pub tamano: String,
    pub raza_nombre: String,
    pub clase_armadura: i32,
    pub puntos_vida_max: i32,
    pub puntos_vida_actual: i32,
    pub velocidad: String,
    pub fuerza: i32,
    pub destreza: i32,
    pub constitucion: i32,
    pub inteligencia: i32,
    pub sabiduria: i32,
    pub carisma: i32,
    pub tiradas_salvacion: String,
    pub habilidades_competencias: String,
    pub vulnerabilidades: String,
    pub resistencias: String,
    pub inmunidades: String,
    pub sentidos: String,
    pub idiomas: String,
    pub valor_desafio: String,
    pub puntos_experiencia: i32,
    pub rasgos_especiales: String,
    pub acciones: String,
    pub acciones_adicionales: String,
    pub relaciones_npcs: String,
    // Rasgos narrativos prioritarios
    pub ocupacion: String,
    pub personalidad: String,
    pub ideal: String,
    pub vinculo: String,
    pub defecto: String,
    pub voz: String,
    pub que_sabe: String,
    pub equipo_tacticas_botin: String,
}
