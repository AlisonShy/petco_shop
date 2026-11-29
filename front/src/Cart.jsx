export default function Cart({ items, onQuitar }) {
  const total = items.reduce((suma, it) => suma + Number(it.precio) * it.cantidad, 0);
  return (
    <div>
      <h2>Carrito</h2>
      {items.length === 0 && <p>El carrito está vacío.</p>}
      <ul>
        {items.map((it) => (
          <li key={it.id}>
            {it.nombre} × {it.cantidad} — ${(Number(it.precio) * it.cantidad).toFixed(2)}{" "}
            <button onClick={() => onQuitar(it.id)}>Quitar</button>
          </li>
        ))}
      </ul>
      <p><strong>Total: ${total.toFixed(2)}</strong></p>
    </div>
  );
}
