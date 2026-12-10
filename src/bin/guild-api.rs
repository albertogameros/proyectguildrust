use axum::{
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        DefaultBodyLimit, Path, Query, State,
    },
    http::{header, StatusCode},
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use guild::modulos::autenticacion::ServicioAutenticacionMysql;
use guild::modulos::imagenes::{guardar_imagen_data_uri, leer_imagen_proyecto};
use serde::Deserialize;
use std::{
    collections::HashMap,
    env,
    net::SocketAddr,
    sync::{Arc, Mutex},
};
use tokio::sync::broadcast;

type SalasWs = Arc<Mutex<HashMap<String, broadcast::Sender<String>>>>;

fn servicio() -> Result<ServicioAutenticacionMysql, String> {
    let url = env::var("MYSQL_URL").map_err(|_| "Falta MYSQL_URL. En desarrollo, copia .env.example a .env y configura la conexion MySQL.".to_string())?;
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
struct Filtro {
    #[serde(rename="usuarioId")]
    usuario_id: Option<i64>,
    #[serde(rename="nombreUsuario")]
    nombre_usuario: Option<String>,
}
async fn listar(Path(coleccion): Path<String>, Query(filtro): Query<Filtro>) -> Result<Json<Vec<String>>, (StatusCode, Json<serde_json::Value>)> {
    servicio()
        .and_then(|s| s.listar_entidades(&coleccion, filtro.usuario_id, filtro.nombre_usuario.as_deref()))
        .map(Json)
        .map_err(error)
}
async fn guardar(Json(input): Json<DatosEntidad>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.guardar_entidad(&input.id, &input.coleccion, input.usuario_id, &input.datos_json))
        .map(|_| StatusCode::NO_CONTENT).map_err(error)
}
async fn eliminar(Path(id): Path<String>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.eliminar_entidad(&id)).map(|_| StatusCode::NO_CONTENT).map_err(error)
}
async fn eliminar_campania(Path(id): Path<String>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.eliminar_campania_y_dependencias(&id)).map(|_| StatusCode::NO_CONTENT).map_err(error)
}
async fn imagen(Path(nombre): Path<String>) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    let ruta = format!("assets/imagenes/{nombre}");
    let (mime, bytes) = leer_imagen_proyecto(&ruta).map_err(error)?;
    Ok(([(header::CONTENT_TYPE, mime)], bytes))
}
#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct SubirImagen { data_uri: String }
async fn subir_imagen(Json(input): Json<SubirImagen>) -> Result<Json<serde_json::Value>, (StatusCode, Json<serde_json::Value>)> {
    guardar_imagen_data_uri(&input.data_uri)
        .map(|ruta| Json(serde_json::json!({ "ruta": ruta })))
        .map_err(error)
}
#[derive(Deserialize)]
struct UsuarioId { #[serde(rename="usuarioId")] usuario_id: i64 }
async fn promover(Json(input): Json<UsuarioId>) -> Result<StatusCode, (StatusCode, Json<serde_json::Value>)> {
    servicio().and_then(|s| s.solicitar_rol_dm(input.usuario_id)).map(|_| StatusCode::NO_CONTENT).map_err(error)
}

async fn ws_sala(
    Path(sala_id): Path<String>,
    State(salas): State<SalasWs>,
    ws: WebSocketUpgrade,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| manejar_conexion_ws(socket, sala_id, salas))
}

async fn manejar_conexion_ws(mut socket: WebSocket, sala_id: String, salas: SalasWs) {
    let tx = {
        let mut mapa = salas.lock().unwrap();
        mapa.entry(sala_id.clone())
            .or_insert_with(|| broadcast::channel(128).0)
            .clone()
    };
    let mut rx = tx.subscribe();

    loop {
        tokio::select! {
            recibido = socket.recv() => {
                match recibido {
                    Some(Ok(Message::Text(texto))) => {
                        let _ = tx.send(texto);
                    }
                    Some(Ok(Message::Ping(datos))) => {
                        let _ = socket.send(Message::Pong(datos)).await;
                    }
                    Some(Ok(Message::Close(_))) | None | Some(Err(_)) => break,
                    _ => {}
                }
            }
            difusion = rx.recv() => {
                match difusion {
                    Ok(texto) => {
                        if socket.send(Message::Text(texto)).await.is_err() {
                            break;
                        }
                    }
                    Err(broadcast::error::RecvError::Lagged(_)) => continue,
                    Err(broadcast::error::RecvError::Closed) => break,
                }
            }
        }
    }

    // Limpia la sala si ya no quedan suscriptores activos.
    let mut mapa = salas.lock().unwrap();
    if let Some(canal) = mapa.get(&sala_id) {
        if canal.receiver_count() == 0 {
            mapa.remove(&sala_id);
        }
    }
}

#[tokio::main]
async fn main() {
    let salas: SalasWs = Arc::new(Mutex::new(HashMap::new()));
    let app = Router::new()
        .route("/api/health", get(|| async { StatusCode::NO_CONTENT }))
        .route("/api/ws/:sala_id", get(ws_sala))
        .route("/api/auth/login", post(login))
        .route("/api/auth/register", post(registro))
        .route("/api/auth/recovery", post(recuperar))
        .route("/api/auth/reset", post(restablecer))
        .route("/api/auth/promote", post(promover))
        .route("/api/entities", post(guardar))
        .route("/api/entities/:coleccion", get(listar).delete(eliminar))
        .route("/api/imagenes", post(subir_imagen))
        .route("/api/imagenes/:nombre", get(imagen))
        .route("/api/campaigns/:id", axum::routing::delete(eliminar_campania))
        .with_state(salas)
        .layer(DefaultBodyLimit::max(50 * 1024 * 1024));
    let addr: SocketAddr = "127.0.0.1:1421".parse().unwrap();
    let listener = tokio::net::TcpListener::bind(addr).await.expect("No se pudo iniciar API HTTP");
    println!("API Guild disponible en http://{addr}");
    axum::serve(listener, app).await.expect("Error en API HTTP");
}
