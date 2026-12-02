import { useState } from "react";
import { api } from "./api.js";

export default function Checkout({ items, onPagado }) {
  const [t, setT] = useState({ numero: "", vence: "", cvv: "" });
  const [errores, setErrores] = useState([]);
  const [pedido, setPedido] = useState(null);

  const cambiar = (e) => setT({ ...t, [e.target.name]: e.target.value });

  async function pagar(e) {
    e.preventDefault();
    setErrores([]);
    try {
      const p = await api("/pedidos", {
        method: "POST",
        body: JSON.stringify({ items: items.map(({ id, cantidad }) => ({ id, cantidad })), tarjeta: t }),
      });
      setPedido(p);
      setT({ numero: "", vence: "", cvv: "" });
      onPagado?.(p);
    } catch (err) {
      setErrores(err.errores || ["No se pudo procesar el pago."]);
    }
  }

  return (
    <form onSubmit={pagar}>
      <h2>Pagar con tarjeta (modo de pruebas)</h2>
      <p>Tarjeta de prueba: 4242 4242 4242 4242, vencimiento 12/30 y CVV 123.</p>
      <label>Número<input name="numero" value={t.numero} onChange={cambiar} /></label>
      <label>Vence (MM/AA)<input name="vence" value={t.vence} onChange={cambiar} /></label>
      <label>CVV<input name="cvv" value={t.cvv} onChange={cambiar} /></label>
      <button type="submit" disabled={items.length === 0}>Pagar</button>
      {errores.map((m) => <p key={m} className="error">{m}</p>)}
      {pedido && <p className="ok">Pago confirmado. Pedido #{pedido.id} por ${Number(pedido.total).toFixed(2)}.</p>}
    </form>
  );
}
