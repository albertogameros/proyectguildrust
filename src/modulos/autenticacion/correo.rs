use std::env;

use lettre::transport::smtp::authentication::Credentials;
use lettre::{Message, SmtpTransport, Transport};

/// Configuracion SMTP cargada desde variables de entorno.
#[derive(Debug, Clone)]
pub struct ConfigCorreoSmtp {
    pub host: String,
    pub usuario: String,
    pub contrasena: String,
    pub remitente: String,
}

impl ConfigCorreoSmtp {
    pub fn desde_entorno() -> Result<Self, String> {
        let host = env::var("SMTP_HOST").map_err(|_| "Falta variable SMTP_HOST".to_string())?;
        let usuario = env::var("SMTP_USER").map_err(|_| "Falta variable SMTP_USER".to_string())?;
        let contrasena =
            env::var("SMTP_PASS").map_err(|_| "Falta variable SMTP_PASS".to_string())?;
        let remitente = env::var("SMTP_FROM").unwrap_or_else(|_| usuario.clone());

        Ok(Self {
            host,
            usuario,
            contrasena,
            remitente,
        })
    }
}

/// Envia un correo con el token unico para confirmar el restablecimiento de contrasena.
pub fn enviar_correo_restablecimiento(
    config: &ConfigCorreoSmtp,
    destinatario: &str,
    nombre_usuario: &str,
    token_unico: &str,
) -> Result<(), String> {
    let cuerpo = format!(
        "Hola {nombre_usuario},\n\n\
         Recibimos una solicitud para restablecer tu contrasena en Guild.\n\
         Usa el siguiente token unico (valido por 30 minutos):\n\n\
         {token_unico}\n\n\
         Si no solicitaste este cambio, ignora este mensaje."
    );

    let correo = Message::builder()
        .from(
            config
                .remitente
                .parse()
                .map_err(|e| format!("Remitente SMTP invalido: {e}"))?,
        )
        .to(destinatario
            .parse()
            .map_err(|e| format!("Correo destino invalido: {e}"))?)
        .subject("Guild - Restablecimiento de contrasena")
        .body(cuerpo)
        .map_err(|e| format!("No se pudo construir el correo: {e}"))?;

    let credenciales = Credentials::new(config.usuario.clone(), config.contrasena.clone());
    let transporte = SmtpTransport::relay(&config.host)
        .map_err(|e| format!("Error al conectar con servidor SMTP: {e}"))?
        .credentials(credenciales)
        .build();

    transporte
        .send(&correo)
        .map_err(|e| format!("Error al enviar el correo: {e}"))?;

    Ok(())
}
