import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/icone_logo.png";
import "../styles/login.css";

export default function Registro() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    senha: "",
  });

  const [erro, setErro] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErro(""); // limpa erro ao digitar
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // 🔴 VALIDAÇÃO
    if (!form.email || !form.senha) {
      setErro("Email e senha são obrigatórios.");
      return;
    }

    // ✅ LOGIN SIMULADO COM SUCESSO
    localStorage.setItem("usuarioLogado", JSON.stringify({
      email: form.email
    }));

    navigate("/inicio"); // rota da TelaUsuario
  };

  return (
    <main className="login-page">
      <div className="container" style={{ maxWidth: "520px" }}>
        
        <div className="text-center mb-4">
          <img src={logo} alt="logo" width="100" className="login_logo" />
          <h1 className="h2 mt-3 mb-0 fw-semibold">Bem vindo(a) de volta</h1>
          <p className="subtitle_login">
            Volte a se conectar com a nossa comunidade de RPG
          </p>
        </div>

        <div className="card shadow-sm border-0">
          <div className="card-body p-4">
            <form onSubmit={handleSubmit} noValidate>

              {/* EMAIL */}
              <div className="email_label">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="voce@exemplo.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              {/* SENHA */}
              <div className="senha_label">
                <label className="form-label">Senha</label>
                <input
                  type="password"
                  name="senha"
                  className="form-control"
                  placeholder="Sua senha"
                  value={form.senha}
                  onChange={handleChange}
                />
              </div>

              {/* ERRO */}
              {erro && (
                <div className="text-danger text-center mt-3 fw-semibold">
                  {erro}
                </div>
              )}

              <button type="submit" className="btn_register">
                Entrar
              </button>
            </form>

            <p className="text-center text-secondary small mt-3 mb-0">
              Está entrando agora?
              <a href="/signup" className="link-primary ms-1">
                Cadastrar
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
