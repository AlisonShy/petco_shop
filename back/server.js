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