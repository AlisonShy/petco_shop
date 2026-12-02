const BASE = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export async function api(ruta, opciones = {}) {
  const r = await fetch(BASE + ruta, { headers: { "Content-Type": "application/json" }, ...opciones });
  const datos = await r.json();
  if (!r.ok) throw datos;
  return datos;
}
