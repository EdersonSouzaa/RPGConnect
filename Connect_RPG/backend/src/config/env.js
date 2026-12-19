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
    .filter(Boolean)
    // Em desenvolvimento: localhost em qualquer porta (o Vite pode subir na 5174, 5175...) e endereços da
    // rede local (10.x, 172.16-31.x, 192.168.x), para testar o chat em outro computador ou celular
    .concat(process.env.NODE_ENV === "production" ? [] : [/^http:\/\/(localhost|127\.0\.0\.1|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}):\d+$/]),
  producao: process.env.NODE_ENV === "production",
};
