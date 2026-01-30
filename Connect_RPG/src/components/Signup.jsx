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

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(form);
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

              <div className="name_label">
                <label className="form-label">Nome</label>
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

              <div className="email_label">
                <label className="form-label">Email</label>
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

              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="senha_label">Senha</label>
                  <input
                    type="password"
                    name="senha"
                    className="form-control2"
                    placeholder="Mínimo 6 caracteres"
                    value={form.senha}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-sm-6">
                  <label className="senha_cnf_label">Confirmar senha</label>
                  <input
                    type="password"
                    name="confirmacao"
                    className="form-control2"
                    placeholder="Repita a senha"
                    value={form.confirmacao}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn_register">
                Registrar
              </button>
            </form>

            <p className="text-center text-secondary small mt-3 mb-0">
              Já tem conta?{" "}
              <a href="/login" className="link-primary">
                logar
              </a>
            </p>
          </div>
        </div>

      </div>
    </main>
  );
}
