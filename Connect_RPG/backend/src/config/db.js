import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";

// Garante que o .env seja lido corretamente independente de onde o processo comece
dotenv.config({ path: path.resolve(process.cwd(), 'backend', '.env') });

export const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "Eder12345678!@",
  database: "rpg",
  waitForConnections: true,
  connectionLimit: 10
});

db.getConnection()
  .then(() => console.log("✅ Backend e MySQL online!"))
  .catch(err => console.error("❌ Falha crítica no banco:", err.message));