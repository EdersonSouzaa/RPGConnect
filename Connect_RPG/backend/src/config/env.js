import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Carrega as variáveis do backend independentemente da pasta de onde o servidor é iniciado.
// backend/.env.local (ignorado pelo Git) guarda segredos como JWT_SECRET e tem prioridade.
// Variáveis já definidas no ambiente do processo têm prioridade sobre os dois arquivos.
const arquivo = (nome) => fileURLToPath(new URL(`../../${nome}`, import.meta.url));

dotenv.config({ path: [arquivo(".env.local"), arquivo(".env")], quiet: true });

export const config = {
  port: Number(process.env.PORT) || 8080,
  // Origens do frontend autorizadas (separadas por vírgula)
  corsOrigins: (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  producao: process.env.NODE_ENV === "production",
};
