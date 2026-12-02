import express from "express";
import cors from "cors";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const app = express();
app.use(cors());
app.use(express.json());

function validarProducto({ nombre, precio, stock, categoria_id }) {
  const errores = [];
  if (!nombre || nombre.trim().length < 2) errores.push("El nombre es obligatorio (mínimo 2 caracteres).");
  if (!(Number(precio) > 0)) errores.push("El precio debe ser mayor que 0.");
  if (stock === "" || !Number.isInteger(Number(stock)) || Number(stock) < 0) errores.push("El stock debe ser un entero mayor o igual a 0.");
  if (!categoria_id) errores.push("Selecciona una categoría.");
  return errores;
}

app.get("/api/categorias", async (_req, res) => {
  const { rows } = await pool.query("SELECT id, nombre FROM categorias ORDER BY nombre");
  res.json(rows);
});

app.get("/api/productos", async (req, res) => {
  const { categoria } = req.query;
  const params = [];
  let filtro = "";
  if (categoria) { params.push(categoria); filtro = "WHERE c.id = $1"; }
  const { rows } = await pool.query(
    `SELECT p.id, p.nombre, p.precio, p.stock, c.nombre AS categoria FROM productos p JOIN categorias c ON c.id = p.categoria_id ${filtro} ORDER BY p.id`,
    params
  );
  res.json(rows);
});

app.post("/api/productos", async (req, res) => {
  const errores = validarProducto(req.body);
  if (errores.length) return res.status(400).json({ errores });
  const { nombre, precio, stock, categoria_id } = req.body;
  const { rows } = await pool.query(
    "INSERT INTO productos (nombre, precio, stock, categoria_id) VALUES ($1, $2, $3, $4) RETURNING *",
    [nombre.trim(), precio, stock, categoria_id]
  );
  res.status(201).json(rows[0]);
});

// Pago en modo de pruebas: no se conecta a una pasarela real y la tarjeta no se guarda.
function luhn(numero) {
  let suma = 0, alterno = false;
  for (let i = numero.length - 1; i >= 0; i--) {
    let d = Number(numero[i]);
    if (alterno) { d *= 2; if (d > 9) d -= 9; }
    suma += d;
    alterno = !alterno;
  }
  return suma % 10 === 0;
}

app.post("/api/pedidos", async (req, res) => {
  const { items, tarjeta } = req.body;
  const errores = [];
  if (!Array.isArray(items) || items.length === 0) errores.push("El carrito está vacío.");
  const numero = (tarjeta?.numero || "").replace(/\s/g, "");
  if (!/^\d{13,19}$/.test(numero) || !luhn(numero)) errores.push("El número de tarjeta no es válido.");
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(tarjeta?.vence || "")) errores.push("La fecha debe tener formato MM/AA.");
  if (!/^\d{3,4}$/.test(tarjeta?.cvv || "")) errores.push("El CVV no es válido.");
  if (errores.length) return res.status(400).json({ errores });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let total = 0;
    for (const it of items) {
      const { rows } = await client.query("SELECT precio, stock FROM productos WHERE id = $1 FOR UPDATE", [it.id]);
      if (!rows[0] || rows[0].stock < it.cantidad) throw new Error(`No hay stock suficiente del producto ${it.id}.`);
      total += Number(rows[0].precio) * it.cantidad;
      await client.query("UPDATE productos SET stock = stock - $1 WHERE id = $2", [it.cantidad, it.id]);
    }
    const { rows } = await client.query("INSERT INTO pedidos (total, estado) VALUES ($1, 'pagado') RETURNING *", [total]);
    await client.query("COMMIT");
    res.status(201).json(rows[0]);
  } catch (e) {
    await client.query("ROLLBACK");
    res.status(409).json({ errores: [e.message] });
  } finally {
    client.release();
  }
});

app.listen(process.env.PORT || 3001, () => console.log("API de Petco Shop lista"));
