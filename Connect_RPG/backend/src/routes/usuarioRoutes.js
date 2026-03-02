import express from "express";
import { db } from "../config/db.js";

const router = express.Router();

// --- ROTA DE CADASTRO ---
// URL: http://localhost:8080/usuarios/cadastro
router.post("/cadastro", async (req, res) => {
  const { nome, email, senha } = req.body;
  try {
    const result = await db.query(
      "INSERT INTO usuarios (nome, email, senha) VALUES ($1, $2, $3) RETURNING id, nome, email",
      [nome, email, senha]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Erro no cadastro:", error);
    res.status(500).json({ error: "Erro ao cadastrar. O e-mail pode já existir." });
  }
});

// --- ROTA DE LOGIN ---
// URL: http://localhost:8080/usuarios/login
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  try {
    const result = await db.query(
      "SELECT id, nome, email FROM usuarios WHERE email = $1 AND senha = $2",
      [email, senha]
    );

    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.status(401).json({ error: "E-mail ou senha incorretos." });
    }
  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({ error: "Erro interno no servidor." });
  }
});

// --- LISTAGEM DE USUÁRIOS (Para a aba Buscar) ---
// URL: http://localhost:8080/usuarios/usuarios-online
router.get("/usuarios-online", async (req, res) => {
  try {
    const { usuarioId } = req.query;
    const result = await db.query(
      "SELECT id, nome FROM usuarios WHERE id != $1", 
      [usuarioId || 0]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar usuários." });
  }
});

// --- HISTÓRICO DE MENSAGENS ---
// URL: http://localhost:8080/usuarios/historico/:meuId/:outroId
router.get("/historico/:meuId/:outroId", async (req, res) => {
  try {
    const { meuId, outroId } = req.params;
    const result = await db.query(
      `SELECT remetente_id as "remetenteId", destinatario_id as "destinatarioId", conteudo, timestamp 
       FROM mensagens 
       WHERE (remetente_id = $1 AND destinatario_id = $2) 
          OR (remetente_id = $2 AND destinatario_id = $1)
       ORDER BY timestamp ASC`,
      [meuId, outroId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Erro ao carregar histórico." });
  }
});

export default router;