import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiLoader, FiAlertTriangle } from "react-icons/fi"; 
import logo from "../assets/icone_logo.png";
import "../styles/login.css";
import { HiCheck } from "react-icons/hi";
import { api, salvarUsuarioLogado } from "../js/auth";
import { importarXPLocal } from "../js/xp";

const TEMPO_SUCESSO_MS = 600; // tempo para mostrar o ✓ antes de entrar

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", senha: "" });
  const [erro, setErro] = useState("");
  const [status, setStatus] = useState("idle");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (erro) setErro(""); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // O e-mail é normalizado (o servidor faz o mesmo); a senha é enviada exatamente como digitada
    const emailLimpo = form.email.trim().toLowerCase();
    const senha = form.senha;

    if (!emailLimpo || !senha) {
      setErro("Preencha todos os campos.");
      return;
    }

    setStatus("loading");
    setErro("");

    try {
      // O servidor responde com os dados públicos do usuário e define o cookie de sessão (httpOnly)
      const data = await api("/usuarios/login", { method: "POST", body: { email: emailLimpo, senha } });
      salvarUsuarioLogado(data.usuario);
      importarXPLocal();
      setStatus("success");
      setTimeout(() => navigate(location.state?.from || "/dashboard", { replace: true }), TEMPO_SUCESSO_MS);
    } catch (error) {
      setErro(error.status === 0 ? "Falha na comunicação com o servidor." : error.message);
      setStatus("idle");
    }
  };

  return (
    <main className="login-page">
      <div className="container" style={{ maxWidth: "520px" }}>
        <div className="text-center mb-4">
          <img src={logo} alt="logo" width="100" className="login_logo" />
          <h1 className="text_login">Bem vindo(a) de volta</h1>
          <p className="subtitle_login">Acesse sua conta de RPG</p>
        </div>

        <div className="card shadow-sm border-0">
          <div className="card-body p-4">
            <form onSubmit={handleSubmit} noValidate>
              <div className="email_label mb-3">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="email@gmail.com"
                  value={form.email}
                  onChange={handleChange}
                  disabled={status !== "idle"}
                />
              </div>

              <div className="senha_label mb-3">
                <label className="form-label">Senha</label>
                <input
                  type="password"
                  name="senha"
                  className="form-control"
                  placeholder="Digite sua senha"
                  value={form.senha}
                  onChange={handleChange}
                  disabled={status !== "idle"}
                />
              </div>

              <AnimatePresence mode="wait">
                {erro && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="alert-erro-rpg"
                  >
                    <FiAlertTriangle /> {erro}
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                type="submit" 
                className={`btn_register w-100 mt-4 ${status === "success" ? "btn-success-anim" : ""}`}
                disabled={status !== "idle"}
              >
                <AnimatePresence mode="wait">
                  {status === "loading" ? (
                    <motion.div 
                      key="l" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      exit={{ opacity: 0 }}
                      className="d-flex align-items-center gap-2"
                    >
                      <FiLoader className="spinner" /> Validando...
                    </motion.div>
                  ) : status === "success" ? (
                    <motion.div 
                      key="s" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }} 
                      className="d-flex align-items-center gap-2"
                    >
                      <HiCheck size={28} color="#fff" />
                    </motion.div>
                  ) : (
                    <motion.span 
                      key="t" 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }}
                    >
                      Entrar
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </form>

            <p className="text-center text-secondary small mt-3 mb-0">
               Não tem uma conta?{" "}
               <Link to="/signup" className="link-primary text-decoration-none" style={{fontWeight: "bold", color: "#a345f5"}}>
                 Cadastrar-se
               </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}