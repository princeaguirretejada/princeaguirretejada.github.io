// Datos que GitHub completa automáticamente al publicar. No hace falta editarlos.
export default {
  url: (process.env.SITE_URL || "http://localhost:8080").replace(/\/$/, ""),
  produccion: process.env.ELEVENTY_RUN_MODE === "build" && !!process.env.SITE_URL,
  hoy: new Date().toISOString().slice(0, 10),
  anio: new Date().getFullYear(),
  version: Date.now().toString(36),
};
