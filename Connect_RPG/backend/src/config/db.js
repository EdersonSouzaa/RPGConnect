import pkg from "pg";
const { Pool } = pkg;

export const db = new Pool({
  user: "postgres",
  host: "localhost",
  database: "RPG",
  password: "Eder12345678!@",
  port: 5432,
});

console.log("🔄 Tentando conectar ao PostgreSQL...");
