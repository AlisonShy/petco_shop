import { useEffect, useState } from "react";
import { api } from "./api.js";
import ProductForm from "./ProductForm.jsx";
import Catalog from "./Catalog.jsx";
import Cart from "./Cart.jsx";
import Checkout from "./Checkout.jsx";

export default function App() {
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categoria, setCategoria] = useState("");

  const [carrito, setCarrito] = useState([]);

  function agregar(p) {
    setCarrito((c) => {
      const existe = c.find((it) => it.id === p.id);
      if (existe) return c.map((it) => (it.id === p.id ? { ...it, cantidad: Math.min(it.cantidad + 1, p.stock) } : it));
      return [...c, { id: p.id, nombre: p.nombre, precio: p.precio, cantidad: 1 }];
    });
  }
  const quitar = (id) => setCarrito((c) => c.filter((it) => it.id !== id));

  const cargar = () => api("/productos" + (categoria ? `?categoria=${categoria}` : "")).then(setProductos);

  useEffect(() => { api("/categorias").then(setCategorias); }, []);
  useEffect(() => { cargar(); }, [categoria]);

  return (
    <main>
      <h1>Petco Shop</h1>
      <section><ProductForm categorias={categorias} onCreado={cargar} /></section>
      <section>
        <Catalog productos={productos} categorias={categorias} categoria={categoria} onCategoria={setCategoria} onAgregar={agregar} />
      </section>
      <section><Cart items={carrito} onQuitar={quitar} /></section>
      <section><Checkout items={carrito} onPagado={() => { setCarrito([]); cargar(); }} /></section>
    </main>
  );
}
