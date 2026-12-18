import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { api, salvarUsuarioLogado } from "../js/auth";
import { importarXPLocal } from "../js/xp";
import { Campo, Rotulo } from "../design_system_projeto/ui";
import LayoutAcesso from "./LayoutAcesso";

const TEMPO_SUCESSO_MS = 600; // tempo para mostrar o ✓ antes de entrar

export default function Entrar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", senha: "" });
  const [erro, setErro] = useState("");
  const [status, setStatus] = useState("idle");
  const [mostrarSenha, setMostrarSenha] = useState(false);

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

  const ocupado = status !== "idle";

  return (
    <LayoutAcesso rotulo="Bem-vindo de volta" titulo={<>Sua party <br />te espera</>} frase="a mesa já está posta">
      <form className="acesso-cr__form" onSubmit={handleSubmit} noValidate>
        <Link to="/" className="cr-link-seta acesso-cr__voltar"><ArrowLeft size={15} aria-hidden="true" /> Início</Link>
        <div className="acesso-cr__cabecalho">
          <Rotulo chama>Entrar</Rotulo>
          <h2 className="cr-serifa">Bom te ver, <em>aventureiro</em></h2>
          <p className="cr-mutado">Volte para a taberna, para os seus grupos e para a sua ficha.</p>
        </div>

        <Campo rotulo="E-mail" id="login-email">
          <input id="login-email" className="cr-input" type="email" name="email" autoComplete="email" placeholder="voce@exemplo.com"
            value={form.email} onChange={handleChange} disabled={ocupado} />
        </Campo>

        <Campo rotulo="Senha" id="login-senha">
          <div className="acesso-cr__senha">
            <input id="login-senha" className="cr-input" type={mostrarSenha ? "text" : "password"} name="senha" autoComplete="current-password"
              placeholder="Sua senha" value={form.senha} onChange={handleChange} disabled={ocupado} />
            <button type="button" className="acesso-cr__olho" aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"} onClick={() => setMostrarSenha((v) => !v)}>
              {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Campo>

        {erro && (
          <div className="cr-aviso cr-aviso--erro" role="alert">
            <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} /> {erro}
          </div>
        )}

        <button type="submit" className={`cr-btn cr-btn--chama cr-btn--bloco ${status === "success" ? "acesso-cr__sucesso" : ""}`} disabled={ocupado}>
          {status === "loading" && <><Loader2 size={18} className="cr-girando" aria-hidden="true" /> Validando...</>}
          {status === "success" && <><Check size={20} aria-hidden="true" /> Tudo certo!</>}
          {status === "idle" && "Entrar"}
        </button>

        <p className="acesso-cr__troca">Ainda não tem uma conta? <Link to="/signup">Criar conta</Link></p>
      </form>
    </LayoutAcesso>
  );
}
