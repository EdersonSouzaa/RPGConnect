import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { api } from "../js/auth";
import { Campo, Rotulo } from "../design_system_projeto/ui";
import LayoutAcesso from "./LayoutAcesso";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Cadastro() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: "", email: "", senha: "", confirmacao: "" });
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
      setAviso({ tipo: "sucesso", texto: "Conta criada com sucesso! Levando você ao login..." });
      setForm({ nome: "", email: "", senha: "", confirmacao: "" });
      redirecionarRef.current = setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      erro(error.status === 0 ? "Erro ao conectar com o servidor." : error.message);
      setEnviando(false);
    }
  };

  const tipoSenha = mostrarSenha ? "text" : "password";

  return (
    <LayoutAcesso rotulo="Entre para a guilda" titulo={<>Toda campanha <br />começa com <br />um convite</>} frase="role a iniciativa">
      <form className="acesso-cr__form" onSubmit={handleSubmit} noValidate>
        <Link to="/" className="cr-link-seta acesso-cr__voltar"><ArrowLeft size={15} aria-hidden="true" /> Início</Link>
        <div className="acesso-cr__cabecalho">
          <Rotulo chama>Criar conta</Rotulo>
          <h2 className="cr-serifa">Crie seu <em>personagem</em></h2>
          <p className="cr-mutado">Encontre jogadores e locais para a sua próxima aventura. Leva menos de um minuto.</p>
        </div>

        <Campo rotulo="Nome" id="cadastro-nome">
          <input id="cadastro-nome" className="cr-input" type="text" name="nome" autoComplete="name" maxLength={50}
            placeholder="Como quer ser chamado" value={form.nome} onChange={handleChange} disabled={enviando} />
        </Campo>

        <Campo rotulo="E-mail" id="cadastro-email">
          <input id="cadastro-email" className="cr-input" type="email" name="email" autoComplete="email"
            placeholder="voce@exemplo.com" value={form.email} onChange={handleChange} disabled={enviando} />
        </Campo>

        <div className="acesso-cr__duplo">
          <Campo rotulo="Senha" id="cadastro-senha" ajuda="Mínimo de 6 caracteres">
            <div className="acesso-cr__senha">
              <input id="cadastro-senha" className="cr-input" type={tipoSenha} name="senha" autoComplete="new-password"
                placeholder="Crie uma senha" value={form.senha} onChange={handleChange} disabled={enviando} />
              <button type="button" className="acesso-cr__olho" aria-label={mostrarSenha ? "Ocultar senhas" : "Mostrar senhas"} onClick={() => setMostrarSenha((v) => !v)}>
                {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Campo>
          <Campo rotulo="Confirmar senha" id="cadastro-confirmacao">
            <input id="cadastro-confirmacao" className="cr-input" type={tipoSenha} name="confirmacao" autoComplete="new-password"
              placeholder="Repita a senha" value={form.confirmacao} onChange={handleChange} disabled={enviando} />
          </Campo>
        </div>

        {aviso && (
          <div className={`cr-aviso cr-aviso--${aviso.tipo}`} role={aviso.tipo === "erro" ? "alert" : "status"}>
            {aviso.tipo === "erro"
              ? <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
              : <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />}
            {aviso.texto}
          </div>
        )}

        <button type="submit" className="cr-btn cr-btn--chama cr-btn--bloco" disabled={enviando}>
          {enviando ? <><Loader2 size={18} className="cr-girando" aria-hidden="true" /> Criando conta...</> : "Criar minha conta"}
        </button>

        <p className="acesso-cr__troca">Já tem conta? <Link to="/login">Entrar</Link></p>
      </form>
    </LayoutAcesso>
  );
}
