import pkg from "pg";
const { Pool } = pkg;

export const db = new Pool({
  user: "root",
  host: "localhost",
  database: "RPG",
  password: "teste",
  port: 5432,
});

console.log("🔄 Tentando conectar ao PostgreSQL...");
