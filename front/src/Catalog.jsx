export default function Catalog({ productos, categorias, categoria, onCategoria, onAgregar }) {
  return (
    <div>
      <h2>Catálogo</h2>
      <label>Categoría
        <select value={categoria} onChange={(e) => onCategoria(e.target.value)}>
          <option value="">Todas</option>
          {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </label>
      <div className="grid">
        {productos.map((p) => (
          <div key={p.id} className="card">
            <h3>{p.nombre}</h3>
            <p>{p.categoria} · ${Number(p.precio).toFixed(2)}</p>
            <p>Stock: {p.stock}</p>
            <button disabled={p.stock === 0} onClick={() => onAgregar?.(p)}>Agregar al carrito</button>
          </div>
        ))}
        {productos.length === 0 && <p>No hay productos en esta categoría.</p>}
      </div>
    </div>
  );
}
