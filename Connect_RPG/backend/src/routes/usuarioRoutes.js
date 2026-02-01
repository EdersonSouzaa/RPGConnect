import express from "express";
const router = express.Router();
import { db } from "../config/db.js"; // Supondo que sua conexão esteja aqui

router.post("/register", async (req, res) => {
  const { nome, email, senha } = req.body;

  try {
    // Insere no MySQL (certifique-se de que os nomes das colunas batem)
    const [result] = await db.execute(
      "INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)",
      [nome, email, senha]
    );

    res.status(201).json({ message: "Usuário criado com sucesso!", id: result.insertId });
  } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: "Este e-mail já está cadastrado." });
    }
    res.status(500).json({ message: "Erro interno no servidor." });
  }
});

// Rota para buscar todos os usuários
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT id, nome, email FROM usuarios");
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao buscar usuários." });
  }
});
export default router;