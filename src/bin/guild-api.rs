use axum::{
    extract::{Path, Query},
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use guild::modulos::autenticacion::ServicioAutenticacionMysql;
use serde::Deserialize;
use std::{env, net::SocketAddr};

fn servicio() -> Result<ServicioAutenticacionMysql, String> {
    let url = env::var("MYSQL_URL")
        .unwrap_or_else(|_| "mysql://root:@127.0.0.1:3306/ProyectoGUILD".to_string());
    ServicioAutenticacionMysql::conectar(&url)
}

fn error(err: String) -> (StatusCode, Json<serde_json::Value>) {
    (StatusCode::BAD_REQUEST, Json(serde_json::json!({"error": err})))
}

#[derive(Deserialize)]
struct Credenciales { identificador: String, contrasena: String }
async fn login(Json(input): Json<Credenciales>) -> Result<Json<serde_json::Value>, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.login(&input.identificador, &input.contrasena).map_err(|e| e))
        .map(|s| Json(serde_json::to_value(s).unwrap())).map_err(error)
}

#[derive(Deserialize)]
struct Registro { #[serde(rename="nombreUsuario")] nombre_usuario: String, email: String, contrasena: String, rol: String }
async fn registro(Json(input): Json<Registro>) -> Result<Json<serde_json::Value>, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.sign_in(&input.nombre_usuario, &input.email, &input.contrasena, &input.rol))
        .map(|s| Json(serde_json::to_value(s).unwrap())).map_err(error)
}

#[derive(Deserialize)]
struct Recuperar { email: String }
async fn recuperar(Json(input): Json<Recuperar>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.solicitar_recuperacion(&input.email))
        .map(|_| StatusCode::NO_CONTENT).map_err(error)
}
#[derive(Deserialize)]
struct Restablecer { #[serde(rename="tokenUnico")] token: String, #[serde(rename="nuevaContrasena")] contrasena: String }
async fn restablecer(Json(input): Json<Restablecer>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.confirmar_restablecimiento(&input.token, &input.contrasena))
        .map(|_| StatusCode::NO_CONTENT).map_err(error)
}

#[derive(Deserialize)]
struct DatosEntidad { id: String, coleccion: String, #[serde(rename="usuarioId")] usuario_id: i64, #[serde(rename="datosJson")] datos_json: String }
#[derive(Deserialize)]
struct Filtro { #[serde(rename="usuarioId")] usuario_id: Option<i64> }
async fn listar(Path(coleccion): Path<String>, Query(filtro): Query<Filtro>) -> Result<Json<Vec<String>>, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.listar_entidades(&coleccion, filtro.usuario_id)).map(Json).map_err(error)
}
async fn guardar(Json(input): Json<DatosEntidad>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.guardar_entidad(&input.id, &input.coleccion, input.usuario_id, &input.datos_json))
        .map(|_| StatusCode::NO_CONTENT).map_err(error)
}
async fn eliminar(Path(id): Path<String>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.eliminar_entidad(&id)).map(|_| StatusCode::NO_CONTENT).map_err(error)
}
#[derive(Deserialize)]
struct UsuarioId { #[serde(rename="usuarioId")] usuario_id: i64 }
async fn promover(Json(input): Json<UsuarioId>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.solicitar_rol_dm(input.usuario_id)).map(|_| StatusCode::NO_CONTENT).map_err(error)
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/api/health", get(|| async { StatusCode::NO_CONTENT }))
        .route("/api/auth/login", post(login))
        .route("/api/auth/register", post(registro))
        .route("/api/auth/recovery", post(recuperar))
        .route("/api/auth/reset", post(restablecer))
        .route("/api/auth/promote", post(promover))
        .route("/api/entities", post(guardar))
        .route("/api/entities/:coleccion", get(listar).delete(eliminar));
    let addr: SocketAddr = "127.0.0.1:1421".parse().unwrap();
    let listener = tokio::net::TcpListener::bind(addr).await.expect("No se pudo iniciar API HTTP");
    println!("API Guild disponible en http://{addr}");
    axum::serve(listener, app).await.expect("Error en API HTTP");
}
