import { config } from "./config/env.js"; // precisa ser o primeiro import (carrega o .env)
import express from "express";
import cors from "cors";
import helmet from "helmet";
import http from "http";
import { Server } from "socket.io";
import { col, projectId, verificarConexao } from "./config/firebase.js";
import { carregarContagem, salvarContagem, salvarPeriodicamente, situacao } from "./config/cota.js";
import { iniciarCache, pararCache } from "./services/dados.js";
import { exigirCabecalhoCliente } from "./config/auth.js";
import { criarLimitador } from "./config/rateLimit.js";
import { configurarSocket } from "./socket.js";
import createUserRoutes from "./routes/usuarioRoutes.js";
import createGrupoRoutes from "./routes/grupoRoutes.js";
import { createAvatarRoutes } from "./routes/avatarRoutes.js";
import { createJogoRoutes } from "./routes/jogoRoutes.js";

// Produção exige um JWT_SECRET forte: sem ele as sessões cairiam a cada reinício (ou seriam fracas)
if (config.producao && (process.env.JWT_SECRET || "").length < 32) {
  console.error("❌ JWT_SECRET ausente ou curto (mínimo de 32 caracteres) — o servidor não sobe em produção sem ele.");
  process.exit(1);
}

const app = express();

// =====================================================
// SEGURANÇA E PARSERS
// =====================================================
app.disable("x-powered-by");
// Atrás de proxies (Vercel repassa /api para o Render, que tem o próprio balanceador): o IP real do
// visitante vem do X-Forwarded-For. Confia só no número exato de saltos, para o IP não ser falsificável.
const saltosProxy = Number(process.env.TRUST_PROXY ?? (config.producao ? 2 : 0));
if (saltosProxy > 0) app.set("trust proxy", saltosProxy);
app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));

// CORS para requisições HTTP normais (REST); o cookie de sessão exige credentials
app.use(cors({
  origin: config.corsOrigins,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

// Limite geral por IP (protege a cota do banco e o servidor contra abuso automatizado).
// Os limites específicos (login, cadastro, mensagens) continuam valendo por cima deste.
const LIMITE_POR_MINUTO = Number(process.env.API_LIMITE_POR_MINUTO) || 600;
const limiteGeral = criarLimitador({ max: LIMITE_POR_MINUTO, janelaMs: 60_000 });
const avisosLimite = criarLimitador({ max: 1, janelaMs: 60_000 }); // no máximo 1 aviso por IP por minuto no log
app.use((req, res, next) => {
  if (req.method === "OPTIONS" || limiteGeral.consumir(req.ip)) return next();
  if (avisosLimite.consumir(req.ip)) console.warn(`🚨 [seguranca] limite geral de requisições atingido (ip ${req.ip})`);
  res.set("Retry-After", "60");
  res.status(429).json({ error: "Muitas requisições. Aguarde um minuto e tente novamente." });
});

// 400 KB comporta o avatar já reduzido pelo frontend
app.use(express.json({ limit: "400kb" }));
app.use(exigirCabecalhoCliente);

// =====================================================
// SERVIDOR HTTP + SOCKET.IO
// =====================================================
const server = http.createServer(app);

const origemPermitida = (origem) =>
  !origem || config.corsOrigins.some((o) => (o instanceof RegExp ? o.test(origem) : o === origem));

const io = new Server(server, {
  cors: {
    origin: config.corsOrigins,
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ["polling", "websocket"],
  // Limita o tamanho de cada pacote recebido (padrão do socket.io é 1 MB)
  maxHttpBufferSize: 100_000,
  // O WebSocket não passa pelo CORS: o navegador conecta de qualquer site. Se a conexão vier de uma
  // página (cabeçalho Origin), ela precisa ser uma origem autorizada. Clientes sem navegador não têm
  // Origin, mas também não têm o cookie de ninguém, então continuam exigindo login normalmente.
  allowRequest: (req, callback) => {
    const ok = origemPermitida(req.headers.origin);
    if (!ok) console.warn(`🚨 [seguranca] conexão de socket recusada: origem não autorizada (${String(req.headers.origin).slice(0, 100)})`);
    callback(null, ok);
  },
});

configurarSocket(io);

// =====================================================
// ROTAS REST
// =====================================================
app.use("/usuarios", createUserRoutes());
app.use("/grupos", createGrupoRoutes());
app.use("/avatar", createAvatarRoutes());
app.use("/jogos", createJogoRoutes());

// Verificação pública de funcionamento: só o status. O consumo da cota do Firestore é detalhe interno
// e aparece apenas fora de produção (útil no desenvolvimento).
app.get("/health", (req, res) => res.json(config.producao ? { status: "ok" } : { status: "ok", firestore: situacao() }));

// Respostas de erro em JSON, sem stack trace nem caminhos do servidor
app.use((req, res) => res.status(404).json({ error: "Rota não encontrada." }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error("❌ Erro HTTP:", err.message);
  const mensagem = status === 413 ? "Requisição grande demais." : status < 500 ? "Requisição inválida." : "Erro interno no servidor.";
  res.status(status).json({ error: mensagem });
});

// =====================================================
// INICIAR / ENCERRAR SERVIDOR
// =====================================================
try {
  await verificarConexao();
  console.log(`🔥 Conectado ao Firestore (projeto ${projectId})`);
  // Retoma a contagem de cota do dia, carrega o cache e passa a salvar a contagem periodicamente
  await carregarContagem(col.contadores);
  await iniciarCache();
  salvarPeriodicamente();
  const cota = situacao();
  console.log(`📊 Cota do dia ${cota.dia}: ${cota.leituras}/${cota.limites.leituras || "∞"} leituras, ${cota.escritas}/${cota.limites.escritas || "∞"} escritas`);
} catch (err) {
  console.error(`❌ Falha ao conectar ao Firestore (projeto ${projectId}):`, err.message);
}

server.listen(config.port, "0.0.0.0", () => {
  console.log(`🚀 SERVIDOR RODANDO NA PORTA ${config.port}`);
});

// Encerramento gracioso: fecha sockets e para de aceitar conexões
let encerrando = false;
const encerrar = async (sinal) => {
  if (encerrando) return;
  encerrando = true;
  console.log(`🛑 ${sinal} recebido, encerrando servidor...`);
  const forcar = setTimeout(() => process.exit(1), 5000);
  forcar.unref();
  io.close();
  pararCache();
  await salvarContagem().catch(() => {});
  server.close(() => process.exit(0));
};
process.on("SIGINT", () => encerrar("SIGINT"));
process.on("SIGTERM", () => encerrar("SIGTERM"));
