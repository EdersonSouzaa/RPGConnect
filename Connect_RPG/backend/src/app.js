import express from "express";
import cors from "cors";
import userRoutes from "./routes/usuarioRoutes.js";

const app = express();

// Configuração essencial para o React conseguir "falar" com o Node
app.use(cors({
  origin: "http://localhost:5173", // URL do seu Vite
  methods: ["GET", "POST"],
  credentials: true
}));

app.use(express.json()); // Permite ler o corpo (body) da requisição

app.use("/usuarios", userRoutes);

app.get("/sou-eu", (req, res) => res.send("Sim, estou rodando o código novo!"));

// Rota de teste
app.get("/health", (req, res) => res.json({ status: "ok" }));

const PORT = 8080;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 SERVIDOR RODANDO NA PORTA ${PORT}`);
});

// Adicione isso apenas para testar se o problema é o arquivo de rotas
app.get("/testar", (req, res) => res.json({ message: "Rota direta funcionando!" }));