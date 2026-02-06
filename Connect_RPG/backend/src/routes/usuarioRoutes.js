import express from "express";
const router = express.Router();
import { db } from "../config/db.js";

// --- ROTA DE REGISTRO ---
router.post("/register", async (req, res) => {
  const { nome, email, senha } = req.body;
  try {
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

// --- ROTA DE LOGIN (A QUE ESTAVA FALTANDO) ---
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  try {
    // Busca o usuário que tenha o email E a senha informada
    const [rows] = await db.execute(
      "SELECT id, nome, email FROM usuarios WHERE email = ? AND senha = ?",
      [email, senha]
    );

    if (rows.length === 0) {
      // Se não achar nada, retorna erro 401 (Não autorizado)
      return res.status(401).json({ message: "E-mail ou senha incorretos." });
    }

    // Se achou, retorna os dados do usuário
    const usuario = rows[0];
    res.json({
      message: "Login realizado com sucesso!",
      usuario: usuario
    });

  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({ message: "Erro interno no servidor." });
  }
});

// --- ROTA PARA BUSCAR TODOS ---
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