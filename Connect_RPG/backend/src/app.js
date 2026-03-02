import express from "express";
import cors from "cors";
import http from "http"; // 1. Importe o módulo HTTP nativo
import { Server } from "socket.io"; // 2. Importe o Server do Socket.io
import userRoutes from "./routes/usuarioRoutes.js";

const app = express();

// Configuração do CORS
app.use(cors({
  origin: "http://localhost:5173", 
  methods: ["GET", "POST"],
  credentials: true
}));

app.use(express.json());

// 3. CRIE O SERVIDOR HTTP ENVOLVENDO O APP EXPRESS
const server = http.createServer(app);

// 4. CONFIGURE O SOCKET.IO VINCULADO AO SERVIDOR
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Lógica básica do Socket
io.on("connection", (socket) => {
  console.log(`Usuário conectado: ${socket.id}`);
  
  socket.on("join", (userId) => {
    socket.join(String(userId));
    console.log(`Usuário ${userId} entrou na sala.`);
  });

  socket.on("disconnect", () => {
    console.log("Usuário desconectado");
  });
});

// Rotas
app.use("/usuarios", userRoutes);

app.get("/sou-eu", (req, res) => res.send("Sim, estou rodando o código novo!"));
app.get("/health", (req, res) => res.json({ status: "ok" }));

const PORT = 8080;

// 5. AGORA O server.listen VAI FUNCIONAR!
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 SERVIDOR RODANDO NA PORTA ${PORT}`);
});