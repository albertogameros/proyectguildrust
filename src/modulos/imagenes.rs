use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;

/// Convierte las imagenes data URI dentro del modelo en archivos del proyecto.
/// El JSON que llega al almacenamiento solo conserva rutas relativas.
pub fn extraer_imagenes_de_json(datos: &mut Value) -> Result<(), String> {
    match datos {
        Value::String(texto) if texto.starts_with("data:image/") => {
            *texto = guardar_imagen_data_uri(texto)?;
        }
        Value::Array(elementos) => {
            for elemento in elementos {
                extraer_imagenes_de_json(elemento)?;
            }
        }
        Value::Object(campos) => {
            for valor in campos.values_mut() {
                extraer_imagenes_de_json(valor)?;
            }
        }
        _ => {}
    }
    Ok(())
}

pub fn contiene_imagen_data_uri(datos: &Value) -> bool {
    match datos {
        Value::String(texto) => texto.starts_with("data:image/"),
        Value::Array(elementos) => elementos.iter().any(contiene_imagen_data_uri),
        Value::Object(campos) => campos.values().any(contiene_imagen_data_uri),
        _ => false,
    }
}

pub fn guardar_imagen_data_uri(data_uri: &str) -> Result<String, String> {
    let (encabezado, contenido) = data_uri
        .split_once(',')
        .ok_or_else(|| "La imagen recibida tiene un formato data URI invalido.".to_string())?;
    let mime = encabezado
        .strip_prefix("data:")
        .and_then(|valor| valor.split(';').next())
        .ok_or_else(|| "No se pudo identificar el formato de la imagen.".to_string())?;
    let extension = match mime {
        "image/jpeg" => "jpg",
        "image/png" => "png",
        "image/webp" => "webp",
        "image/gif" => "gif",
        "image/avif" => "avif",
        "image/bmp" => "bmp",
        "image/tiff" => "tif",
        "image/heic" => "heic",
        "image/heif" => "heif",
        "image/x-icon" | "image/vnd.microsoft.icon" => "ico",
        "image/svg+xml" => "svg",
        _ => return Err(format!("Formato de imagen no admitido: {mime}")),
    };
    let bytes = if encabezado.split(';').any(|parte| parte == "base64") {
        STANDARD
            .decode(contenido)
            .map_err(|_| "No se pudo decodificar la imagen recibida.".to_string())?
    } else {
        decodificar_porcentaje(contenido)?
    };

    let carpeta = PathBuf::from("assets").join("imagenes");
    fs::create_dir_all(&carpeta).map_err(|e| format!("No se pudo crear assets/imagenes: {e}"))?;
    let huella = Sha256::digest(&bytes);
    let nombre = format!(
        "{}.{}",
        huella
            .iter()
            .map(|byte| format!("{byte:02x}"))
            .collect::<String>(),
        extension
    );
    let destino = carpeta.join(&nombre);
    if !destino.exists() {
        fs::write(destino, bytes)
            .map_err(|e| format!("No se pudo guardar el archivo de imagen: {e}"))?;
    }

    Ok(format!("assets/imagenes/{nombre}"))
}

fn decodificar_porcentaje(texto: &str) -> Result<Vec<u8>, String> {
    let bytes = texto.as_bytes();
    let mut salida = Vec::with_capacity(bytes.len());
    let mut indice = 0;
    while indice < bytes.len() {
        if bytes[indice] == b'%' {
            if indice + 2 >= bytes.len() {
                return Err("La imagen contiene una codificacion URL invalida.".to_string());
            }
            let hex = std::str::from_utf8(&bytes[indice + 1..indice + 3])
                .map_err(|_| "La imagen contiene una codificacion URL invalida.".to_string())?;
            let byte = u8::from_str_radix(hex, 16)
                .map_err(|_| "La imagen contiene una codificacion URL invalida.".to_string())?;
            salida.push(byte);
            indice += 3;
        } else {
            salida.push(bytes[indice]);
            indice += 1;
        }
    }
    Ok(salida)
}

/// Devuelve los bytes de una imagen del directorio del proyecto.
pub fn leer_imagen_proyecto(ruta: &str) -> Result<(String, Vec<u8>), String> {
    let nombre = ruta
        .strip_prefix("assets/imagenes/")
        .filter(|nombre| !nombre.is_empty() && !nombre.contains('/') && !nombre.contains("\\"))
        .ok_or_else(|| "La ruta de imagen no pertenece a assets/imagenes.".to_string())?;
    let extension = nombre.rsplit_once('.').map(|(_, ext)| ext).unwrap_or("");
    let mime = match extension {
        "jpg" | "jpeg" => "image/jpeg",
        "png" => "image/png",
        "webp" => "image/webp",
        "gif" => "image/gif",
        "avif" => "image/avif",
        "bmp" => "image/bmp",
        "tif" | "tiff" => "image/tiff",
        "heic" => "image/heic",
        "heif" => "image/heif",
        "ico" => "image/x-icon",
        "svg" => "image/svg+xml",
        _ => return Err("La extension del archivo de imagen no esta admitida.".to_string()),
    };
    let bytes = fs::read(PathBuf::from("assets").join("imagenes").join(nombre))
        .map_err(|e| format!("No se pudo leer la imagen del proyecto: {e}"))?;
    Ok((mime.to_string(), bytes))
}

/// Resuelve una ruta de proyecto como data URI para mostrarla dentro de Tauri.
pub fn imagen_proyecto_data_uri(ruta: &str) -> Result<String, String> {
    let (mime, bytes) = leer_imagen_proyecto(ruta)?;
    Ok(format!("data:{mime};base64,{}", STANDARD.encode(bytes)))
}
