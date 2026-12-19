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
import { configurarSocket } from "./socket.js";
import createUserRoutes from "./routes/usuarioRoutes.js";
import createGrupoRoutes from "./routes/grupoRoutes.js";
import { createAvatarRoutes } from "./routes/avatarRoutes.js";
import { createJogoRoutes } from "./routes/jogoRoutes.js";

const app = express();

// =====================================================
// SEGURANÇA E PARSERS
// =====================================================
app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));

// CORS para requisições HTTP normais (REST); o cookie de sessão exige credentials
app.use(cors({
  origin: config.corsOrigins,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

// 400 KB comporta o avatar já reduzido pelo frontend
app.use(express.json({ limit: "400kb" }));
app.use(exigirCabecalhoCliente);

// =====================================================
// SERVIDOR HTTP + SOCKET.IO
// =====================================================
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: config.corsOrigins,
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ["polling", "websocket"],
  // Limita o tamanho de cada pacote recebido (padrão do socket.io é 1 MB)
  maxHttpBufferSize: 100_000
});

configurarSocket(io);

// =====================================================
// ROTAS REST
// =====================================================
app.use("/usuarios", createUserRoutes());
app.use("/grupos", createGrupoRoutes());
app.use("/avatar", createAvatarRoutes());
app.use("/jogos", createJogoRoutes());

// Situação do servidor e consumo da cota diária do Firestore
app.get("/health", (req, res) => res.json({ status: "ok", firestore: situacao() }));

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
