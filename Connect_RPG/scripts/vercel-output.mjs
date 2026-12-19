// Monta o pacote de publicação do Vercel (Build Output API v3) a partir de dist/.
// Só o site estático vai para o Vercel; /api é repassado ao servidor no Render.
// Uso: npm run deploy:vercel   (build + este script + vercel deploy --prebuilt --prod)
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const SERVIDOR = (process.env.RENDER_URL || "https://rpgconnect-api.onrender.com").replace(/\/$/, "");
const saida = join(raiz, ".vercel", "output");

if (!existsSync(join(raiz, "dist", "index.html"))) throw new Error("Rode `npm run build` antes (dist/ não existe).");
rmSync(saida, { recursive: true, force: true });
mkdirSync(saida, { recursive: true });
cpSync(join(raiz, "dist"), join(saida, "static"), { recursive: true });

const seguranca = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)",
  "Cross-Origin-Opener-Policy": "same-origin",
};

const config = {
  version: 3,
  routes: [
    // Cabeçalhos de segurança em todas as respostas
    { src: "/(.*)", headers: seguranca, continue: true },
    { src: "/assets/(.*)", headers: { "Cache-Control": "public, max-age=31536000, immutable" }, continue: true },
    // API: repassada ao servidor no Render (o cookie de sessão continua sendo do próprio site)
    { src: "/api/(.*)", dest: `${SERVIDOR}/$1`, headers: { "Cache-Control": "no-store" } },
    // Arquivos do site (JS, CSS, imagens, capas dos jogos)
    { handle: "filesystem" },
    // Qualquer outra rota é do React (ex.: /dashboard, /login)
    { src: "/(.*)", dest: "/index.html" },
  ],
};
writeFileSync(join(saida, "config.json"), JSON.stringify(config, null, 2));
console.log(`Pacote do Vercel pronto em .vercel/output (API -> ${SERVIDOR})`);
