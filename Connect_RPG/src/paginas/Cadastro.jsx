import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { api, salvarUsuarioLogado } from "../js/auth";
import { Campo } from "../design_system_projeto/ui";
import LayoutAcesso from "./LayoutAcesso";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Cadastro() {
  const navigate = useNavigate();
  const [busca] = useSearchParams();
  // O e-mail digitado no convite da página inicial já chega preenchido
  const [form, setForm] = useState(() => ({ nome: "", email: busca.get("email") || "", senha: "", confirmacao: "" }));
  const [aviso, setAviso] = useState(null); // { tipo: "erro" | "sucesso", texto }
  const [enviando, setEnviando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const redirecionarRef = useRef(null);

  useEffect(() => () => clearTimeout(redirecionarRef.current), []);

  const erro = (texto) => setAviso({ tipo: "erro", texto });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (aviso?.tipo === "erro") setAviso(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nome = form.nome.trim();
    const email = form.email.trim().toLowerCase();

    if (!nome || !email || !form.senha) return erro("Preencha todos os campos.");
    // Mesmas regras validadas pelo servidor
    if (nome.length < 2 || nome.length > 50) return erro("O nome deve ter entre 2 e 50 caracteres.");
    if (!EMAIL_REGEX.test(email)) return erro("Informe um e-mail válido.");
    if (form.senha.length < 6) return erro("A senha deve ter no mínimo 6 caracteres.");
    if (form.senha !== form.confirmacao) return erro("As senhas não conferem.");

    setEnviando(true);
    try {
      await api("/usuarios/cadastro", { method: "POST", body: { nome, email, senha: form.senha } });
      // Já entra com a conta recém-criada e vai direto para o painel
      try {
        const { usuario } = await api("/usuarios/login", { method: "POST", body: { email, senha: form.senha } });
        salvarUsuarioLogado(usuario);
        setAviso({ tipo: "sucesso", texto: "Conta criada! Abrindo o seu painel..." });
        redirecionarRef.current = setTimeout(() => navigate("/dashboard", { replace: true }), 1000);
      } catch {
        // Conta criada, mas o login automático falhou: segue pelo login normal
        setAviso({ tipo: "sucesso", texto: "Conta criada com sucesso! Entre com seu e-mail e senha." });
        redirecionarRef.current = setTimeout(() => navigate("/login", { state: { email } }), 2000);
      }
      setForm({ nome: "", email: "", senha: "", confirmacao: "" });
    } catch (error) {
      erro(error.status === 0 ? "Erro ao conectar com o servidor." : error.message);
      setEnviando(false);
    }
  };

  const tipoSenha = mostrarSenha ? "text" : "password";

  return (
    <LayoutAcesso titulo={<>Entre para<br />a <span className="dp-degrade">guilda</span></>}>
      <form className="acesso-dp__form" onSubmit={handleSubmit} noValidate>
        <div className="acesso-dp__cabecalho">
          <h1>Criar conta</h1>
          <p className="dp-mutado">Só precisa de nome, e-mail e uma senha.</p>
        </div>

        <Campo rotulo="Nome" id="cadastro-nome">
          <input id="cadastro-nome" className="dp-input" type="text" name="nome" autoComplete="name" maxLength={50}
            placeholder="Como quer ser chamado" value={form.nome} onChange={handleChange} disabled={enviando} />
        </Campo>

        <Campo rotulo="E-mail" id="cadastro-email">
          <input id="cadastro-email" className="dp-input" type="email" name="email" autoComplete="email"
            placeholder="voce@exemplo.com" value={form.email} onChange={handleChange} disabled={enviando} />
        </Campo>

        <div className="acesso-dp__duplo">
          <Campo rotulo="Senha" id="cadastro-senha" ajuda="Mínimo de 6 caracteres">
            <div className="acesso-dp__senha">
              <input id="cadastro-senha" className="dp-input" type={tipoSenha} name="senha" autoComplete="new-password"
                placeholder="Crie uma senha" value={form.senha} onChange={handleChange} disabled={enviando} />
              <button type="button" className="acesso-dp__olho" aria-label={mostrarSenha ? "Ocultar senhas" : "Mostrar senhas"} onClick={() => setMostrarSenha((v) => !v)}>
                {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Campo>
          <Campo rotulo="Confirmar senha" id="cadastro-confirmacao">
            <input id="cadastro-confirmacao" className="dp-input" type={tipoSenha} name="confirmacao" autoComplete="new-password"
              placeholder="Repita a senha" value={form.confirmacao} onChange={handleChange} disabled={enviando} />
          </Campo>
        </div>

        {aviso && (
          <div className={`dp-aviso dp-aviso--${aviso.tipo}`} role={aviso.tipo === "erro" ? "alert" : "status"}>
            {aviso.tipo === "erro"
              ? <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
              : <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />}
            {aviso.texto}
          </div>
        )}

        <button type="submit" className="dp-btn dp-btn--lima dp-btn--bloco" disabled={enviando}>
          {enviando ? <><Loader2 size={18} className="dp-girando" aria-hidden="true" /> Criando conta...</> : "Criar minha conta"}
        </button>

        <p className="acesso-dp__troca">Já tem conta? <Link to="/login">Entrar</Link></p>
      </form>
    </LayoutAcesso>
  );
}
