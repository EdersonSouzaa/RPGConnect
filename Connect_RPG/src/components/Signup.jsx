import { useState } from "react";
import logo from "../assets/icone_logo.png";
import "../styles/signup.css";

export default function Registro() {
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: "",
    confirmacao: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validação simples de preenchimento
    if (!form.nome || !form.email || !form.senha) {
        alert("Por favor, preencha todos os campos.");
        return;
    }

    if (form.senha !== form.confirmacao) {
      alert("As senhas não conferem");
      return;
    }

    try {
      // Certifique-se de que a porta 8080 é a que o seu backend está ouvindo
      const response = await fetch("http://localhost:8080/usuarios/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome: form.nome,
          email: form.email,
          senha: form.senha,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Se o backend retornar erro (ex: 409 email já cadastrado), mostra a mensagem vinda de lá
        alert(data.message || "Erro ao cadastrar");
        return;
      }

      alert("🎉 Usuário cadastrado com sucesso!");

      // Limpa o formulário após o sucesso
      setForm({
        nome: "",
        email: "",
        senha: "",
        confirmacao: "",
      });

    } catch (error) {
      console.error("Erro na requisição:", error);
      alert("Erro ao conectar com o servidor. Verifique se o backend está ligado.");
    }
  };

  return (
    <main className="signup-page">
      <div className="container" style={{ maxWidth: "520px" }}>
        
        <div className="text-center mb-4">
          <img src={logo} alt="logo" width="100" className="signup-logo"/>
          <h1 className="h2 mt-3 mb-0 fw-semibold">Crie sua conta</h1>
          <p className="subtitle_signup">
            Encontre jogadores e locais para a sua aventura
          </p>
        </div>

        <div className="card shadow-sm border-0">
          <div className="card-body p-4">
            <form onSubmit={handleSubmit} noValidate>

              <div className="mb-3"> {/* Usei classes padrão do Bootstrap para espaçamento */}
                <label className="form-label name_label">Nome</label>
                <input
                  type="text"
                  name="nome"
                  className="form-control"
                  placeholder="Seu nome"
                  value={form.nome}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label name_label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="voce@exemplo.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row g-3 mb-4">
                <div className="col-sm-6">
                  <label className="form-label name_label">Senha</label>
                  <input
                    type="password"
                    name="senha"
                    className="form-control"
                    placeholder="Mínimo 6 caracteres"
                    value={form.senha}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-sm-6">
                  <label className="form-label name_label">Confirmar senha</label>
                  <input
                    type="password"
                    name="confirmacao"
                    className="form-control"
                    placeholder="Repita a senha"
                    value={form.confirmacao}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-100 py-2">
                Registrar
              </button>
            </form>

            <p className="text-center text-secondary small mt-3 mb-0">
              Já tem conta?{" "}
              <a href="/login" className="link-primary text-decoration-none">
                Logar
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}