import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";

// Garante que o .env seja lido corretamente independente de onde o processo comece
dotenv.config({ path: path.resolve(process.cwd(), 'backend', '.env') });

export const db = mysql.createPool({
  host: process.env.DB_HOST || "xxx",
  user: process.env.DB_USER || "xxx",
  password: process.env.DB_PASSWORD || "xxx",
  database: "xxx",
  waitForConnections: true,
  connectionLimit: 10
});

db.getConnection()
  .then(() => console.log("✅ Backend e MySQL online!"))
  .catch(err => console.error("❌ Falha crítica no banco:", err.message));