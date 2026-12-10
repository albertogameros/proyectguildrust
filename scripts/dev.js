import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

// Carga las variables locales sin mostrar sus valores ni instalar otro paquete.
const entorno = { ...process.env };
try {
  for (const linea of readFileSync(new URL("../.env", import.meta.url), "utf8").split(/\r?\n/)) {
    const coincidencia = linea.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (coincidencia && entorno[coincidencia[1]] === undefined) {
      entorno[coincidencia[1]] = coincidencia[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (!entorno.MYSQL_URL) {
  console.error("Falta MYSQL_URL. Copia .env.example a .env y configura la conexion MySQL antes de iniciar.");
  process.exit(1);
}

function buscarVcvars64() {
  if (process.platform !== "win32" || entorno.VCINSTALLDIR) return null;
  const bases = [
    process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)",
    process.env.ProgramFiles || "C:\\Program Files",
  ];
  const anios = ["2022", "2019", "2017"];
  const ediciones = ["BuildTools", "Community", "Professional", "Enterprise"];
  for (const base of bases) {
    for (const anio of anios) {
      for (const edicion of ediciones) {
        const ruta = `${base}\\Microsoft Visual Studio\\${anio}\\${edicion}\\VC\\Auxiliary\\Build\\vcvars64.bat`;
        if (existsSync(ruta)) return ruta;
      }
    }
  }
  return null;
}

// Espera a que Rust termine su compilacion inicial y acepte conexiones antes de arrancar Vite.
const vcvars64 = buscarVcvars64();
const api = vcvars64
  ? spawn("cmd.exe", ["/c", `"${vcvars64}" && cargo run --bin guild-api`], {
      stdio: "inherit",
      env: entorno,
      windowsVerbatimArguments: true,
    })
  : spawn("cargo", ["run", "--bin", "guild-api"], { stdio: "inherit", env: entorno });
let vite;
let detenido = false;

function cerrar(codigo = 0) {
  if (detenido) return;
  detenido = true;
  vite?.kill("SIGTERM");
  api.kill("SIGTERM");
  process.exitCode = codigo;
}

process.on("SIGINT", () => cerrar(0));
process.on("SIGTERM", () => cerrar(0));
api.on("error", (error) => {
  console.error(`No se pudo iniciar el API Rust: ${error.message}`);
  cerrar(1);
});
api.on("exit", (codigo) => {
  if (!detenido && vite) cerrar(codigo || 1);
});

const limite = Date.now() + 120_000;
while (!detenido && Date.now() < limite) {
  if (api.exitCode !== null) break;
  try {
    const respuesta = await fetch("http://127.0.0.1:1421/api/health");
    if (respuesta.ok) break;
  } catch {
    // El API aun compila o inicia; seguir esperando.
  }
  await new Promise((resolve) => setTimeout(resolve, 300));
}

if (detenido) process.exit(1);
if (api.exitCode !== null || Date.now() >= limite) {
  console.error("El API no estuvo disponible en 127.0.0.1:1421 despues de esperar 120 segundos.");
  cerrar(1);
} else {
  vite = spawn(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "dev:vite"], {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  vite.on("exit", (codigo) => cerrar(codigo || 0));
}
