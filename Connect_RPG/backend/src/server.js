import express from "express";
import cors from "cors";
import userRoutes from "./routes/usuarioRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// ALTERE DE "/users" PARA "/usuarios"
app.use("/usuarios", userRoutes); 

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(8080, () => {
  console.log("Servidor rodando na porta 8080");
});