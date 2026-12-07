use std::env;

use guild::modulos::autenticacion::{ServicioAutenticacionMysql, SesionAutenticada};
use guild::modulos::imagenes::{guardar_imagen_data_uri, imagen_proyecto_data_uri};
use guild::modulos::perfil::{Perfil, RolPerfil};

fn obtener_servicio_mysql() -> Result<ServicioAutenticacionMysql, String> {
    let url = env::var("MYSQL_URL").map_err(|_| "Falta MYSQL_URL. Configura MYSQL_URL en el entorno antes de iniciar Guild.".to_string())?;
    ServicioAutenticacionMysql::conectar(&url)
}

#[tauri::command]
fn crear_perfil(rol: String, nombre_usuario: String) -> Result<Perfil, String> {
    let rol_perfil = match rol.as_str() {
        "director_juego" => RolPerfil::DirectorJuego,
        "jugador" => RolPerfil::Jugador,
        _ => return Err("Selecciona un rol valido.".to_string()),
    };

    Perfil::nuevo(rol_perfil, &nombre_usuario)
}

#[tauri::command]
fn sign_in_usuario(
    nombre_usuario: String,
    email: String,
    contrasena: String,
    rol: String,
) -> Result<SesionAutenticada, String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.sign_in(&nombre_usuario, &email, &contrasena, &rol)
}

#[tauri::command]
fn login_usuario(identificador: String, contrasena: String) -> Result<SesionAutenticada, String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.login(&identificador, &contrasena)
}

#[tauri::command]
fn solicitar_recuperacion(email: String) -> Result<String, String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.solicitar_recuperacion(&email)
}

#[tauri::command]
fn confirmar_restablecimiento(
    token_unico: String,
    nueva_contrasena: String,
) -> Result<(), String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.confirmar_restablecimiento(&token_unico, &nueva_contrasena)
}

#[tauri::command]
fn solicitar_rol_dm(usuario_id: i64) -> Result<(), String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.solicitar_rol_dm(usuario_id)
}

#[tauri::command]
fn guardar_entidad_mysql(
    id: String,
    coleccion: String,
    usuario_id: i64,
    datos_json: String,
) -> Result<(), String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.guardar_entidad(&id, &coleccion, usuario_id, &datos_json)
}

#[tauri::command]
fn listar_entidades_mysql(
    coleccion: String,
    usuario_id: Option<i64>,
    nombre_usuario: Option<String>,
) -> Result<Vec<String>, String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.listar_entidades(&coleccion, usuario_id, nombre_usuario.as_deref())
}

#[tauri::command]
fn eliminar_entidad_mysql(id: String) -> Result<(), String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.eliminar_entidad(&id)
}

#[tauri::command]
fn eliminar_campania_mysql(id: String) -> Result<(), String> {
    let servicio = obtener_servicio_mysql()?;
    servicio.eliminar_campania_y_dependencias(&id)
}

#[tauri::command]
fn leer_imagen_mysql(ruta: String) -> Result<String, String> {
    imagen_proyecto_data_uri(&ruta)
}

#[tauri::command]
fn guardar_imagen_mysql(data_uri: String) -> Result<String, String> {
    guardar_imagen_data_uri(&data_uri)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            crear_perfil,
            sign_in_usuario,
            login_usuario,
            solicitar_recuperacion,
            confirmar_restablecimiento,
            solicitar_rol_dm,
            guardar_entidad_mysql,
            listar_entidades_mysql,
            eliminar_entidad_mysql,
            eliminar_campania_mysql,
            leer_imagen_mysql,
            guardar_imagen_mysql
        ])
        .run(tauri::generate_context!())
        .expect("No se pudo iniciar Guild");
}
