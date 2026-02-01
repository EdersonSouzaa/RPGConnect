import { db } from "../config/db.js";

export const criarUsuario = (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ msg: "Campos obrigatórios" });
  }

  const sql = `
    INSERT INTO usuarios (nome, email, senha)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [nome, email, senha], (err) => {
    if (err) {
      return res.status(500).json(err);
    }
    res.status(201).json({ msg: "Usuário criado com sucesso" });
  });
};
