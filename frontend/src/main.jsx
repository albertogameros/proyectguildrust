import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./estilos.scss";
import { inicializarSonidosModalesGlobales } from "./utilidades/jerarquiaModales";

inicializarSonidosModalesGlobales();

// Limpieza unica de datos previos de prueba en localStorage
const CLAVE_LIMPIEZA = "guild_limpieza_total_v2";
try {
  if (!window.localStorage.getItem(CLAVE_LIMPIEZA)) {
    window.localStorage.clear();
    window.localStorage.setItem(CLAVE_LIMPIEZA, "1");
  }
} catch {
  // Ignorar si localStorage no esta disponible
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
