use guild::modulos::perfil::{Perfil, RolPerfil};

#[tauri::command]
fn crear_perfil(rol: String, nombre_usuario: String) -> Result<Perfil, String> {
    let rol_perfil = match rol.as_str() {
        "director_juego" => RolPerfil::DirectorJuego,
        "jugador" => RolPerfil::Jugador,
        _ => return Err("Selecciona un rol valido.".to_string()),
    };

    Perfil::nuevo(rol_perfil, &nombre_usuario)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![crear_perfil])
        .run(tauri::generate_context!())
        .expect("No se pudo iniciar Guild");
}
