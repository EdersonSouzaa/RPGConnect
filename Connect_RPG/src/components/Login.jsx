import { useState } from "react";
import logo from "../assets/icone_logo.png";
import "../styles/login.css";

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
    <main className="login-page">
      <div className="container" style={{ maxWidth: "520px" }}>
        
        <div className="text-center mb-4">
          <img src={logo} alt="logo" width="100" className="login_logo"/>
          <h1 className="h2 mt-3 mb-0 fw-semibold">Bem vindo(a) de volta</h1>
          <p className="subtitle_login">
            Volte a se conectar com a nossa comunidade de rpg
          </p>
        </div>

        <div className="card shadow-sm border-0">
          <div className="card-body p-4">
            <form onSubmit={handleSubmit} noValidate>

              <div className="name_label">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="voce@exemplo.com"
                  value={form.nome}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="email_label">
                <label className="form-label">Senha</label>
                <input
                  type="senha"
                  name="senha"
                  className="form-control"
                  placeholder="Seu nome"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

           

              <button type="submit" className="btn_register">
                Entrar
              </button>
            </form>

            <p className="text-center text-secondary small mt-3 mb-0">
              está entrando agora? {"   "}
              <a href="/signup" className="link-primary">
                Cadastrar
              </a>
            </p>
          </div>
        </div>

      </div>
    </main>
  );
}
