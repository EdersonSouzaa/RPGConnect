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



export const loginUsuario = (req, res) => {
  const { email, senha } = req.body;

  // 1. Verifica se os campos foram enviados
  if (!email || !senha) {
    return res.status(400).json({ message: "E-mail e senha são obrigatórios" });
  }

  // 2. Busca o usuário no banco de dados
  const sql = "SELECT * FROM usuarios WHERE email = ? AND senha = ?";

  db.query(sql, [email, senha], (err, data) => {
    if (err) {
      return res.status(500).json({ message: "Erro no servidor" });
    }

    // 3. Se o banco retornar vazio, as credenciais estão erradas
    if (data.length === 0) {
      return res.status(401).json({ message: "E-mail ou senha incorretos" });
    }

    // 4. Sucesso: Retorna os dados do usuário (exceto a senha por segurança)
    const { senha, ...usuario } = data[0];
    res.status(200).json({
      message: "Login realizado com sucesso",
      usuario
    });
  });
};