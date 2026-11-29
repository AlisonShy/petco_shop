import { useState } from "react";
import { api } from "./api.js";

const VACIO = { nombre: "", precio: "", stock: "", categoria_id: "" };

export default function ProductForm({ categorias, onCreado }) {
  const [f, setF] = useState(VACIO);
  const [errores, setErrores] = useState([]);
  const [ok, setOk] = useState("");

  const cambiar = (e) => setF({ ...f, [e.target.name]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setOk("");
    const errs = [];
    if (f.nombre.trim().length < 2) errs.push("El nombre es obligatorio.");
    if (!(Number(f.precio) > 0)) errs.push("El precio debe ser mayor que 0.");
    if (f.stock === "" || !Number.isInteger(Number(f.stock)) || Number(f.stock) < 0) errs.push("El stock debe ser un entero mayor o igual a 0.");
    if (!f.categoria_id) errs.push("Selecciona una categoría.");
    setErrores(errs);
    if (errs.length) return;
    try {
      const p = await api("/productos", { method: "POST", body: JSON.stringify(f) });
      setOk(`Producto "${p.nombre}" agregado al catálogo.`);
      setF(VACIO);
      onCreado?.(p);
    } catch (err) {
      setErrores(err.errores || ["No se pudo guardar el producto."]);
    }
  }

  return (
    <form onSubmit={enviar}>
      <h2>Agregar producto (dueño)</h2>
      <label>Nombre<input name="nombre" value={f.nombre} onChange={cambiar} /></label>
      <label>Precio<input name="precio" type="number" step="0.01" value={f.precio} onChange={cambiar} /></label>
      <label>Stock<input name="stock" type="number" value={f.stock} onChange={cambiar} /></label>
      <label>Categoría
        <select name="categoria_id" value={f.categoria_id} onChange={cambiar}>
          <option value="">Selecciona…</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </label>
      <button type="submit">Guardar producto</button>
      {errores.map((m) => <p key={m} className="error">{m}</p>)}
      {ok && <p className="ok">{ok}</p>}
    </form>
  );
}
