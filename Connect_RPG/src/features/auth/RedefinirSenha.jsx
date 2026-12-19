import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { api, limparDadosLocais } from "../../lib/auth";
import { Campo } from "../../design-system/ui";
import LayoutAcesso from "./LayoutAcesso";

import { LIMITES, validarSenha } from "@shared/regras.js";

const SENHA_MIN = LIMITES.senhaMin;

export default function RedefinirSenha() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [erro, setErro] = useState("");
  const [status, setStatus] = useState("idle"); // idle | enviando | ok

  const salvar = async (e) => {
    e.preventDefault();
    const erroSenha = validarSenha(senha);
    if (erroSenha) return setErro(erroSenha);
    if (senha !== confirmacao) return setErro("As senhas não conferem.");
    setStatus("enviando");
    setErro("");
    try {
      await api("/usuarios/redefinir-senha", { method: "POST", body: { token, senha } });
      limparDadosLocais(); // a troca de senha encerra todas as sessões, inclusive a deste navegador
      setStatus("ok");
      setTimeout(() => navigate("/login", { replace: true }), 2000);
    } catch (err) {
      setErro(err.status === 0 ? "Falha na comunicação com o servidor." : err.message);
      setStatus("idle");
    }
  };

  const tipo = mostrar ? "text" : "password";

  return (
    <LayoutAcesso titulo={<>Nova<br /><span className="dp-degrade">senha</span></>}>
      <form className="acesso-dp__form" onSubmit={salvar} noValidate>
        <div className="acesso-dp__cabecalho">
          <h1>Criar nova senha</h1>
          <p className="dp-mutado">Ao salvar, você sai de todos os aparelhos e entra de novo com a senha nova.</p>
        </div>

        {!token ? (
          <div className="dp-aviso dp-aviso--erro" role="alert">
            <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
            <span>Link incompleto. Abra o link do e-mail de novo ou <Link to="/esqueci-senha" className="dp-link">peça um novo</Link>.</span>
          </div>
        ) : status === "ok" ? (
          <div className="dp-aviso dp-aviso--sucesso" role="status">
            <Check size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} /> Senha alterada! Levando você ao login...
          </div>
        ) : (
          <>
            <Campo rotulo="Nova senha" id="nova-senha" ajuda={`Mínimo de ${SENHA_MIN} caracteres`}>
              <div className="acesso-dp__senha">
                <input id="nova-senha" className="dp-input" type={tipo} autoComplete="new-password" placeholder="Crie uma senha"
                  value={senha} onChange={(e) => { setSenha(e.target.value); setErro(""); }} disabled={status !== "idle"} autoFocus />
                <button type="button" className="acesso-dp__olho" aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"} onClick={() => setMostrar((v) => !v)}>
                  {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Campo>
            <Campo rotulo="Confirmar nova senha" id="nova-senha-conf">
              <input id="nova-senha-conf" className="dp-input" type={tipo} autoComplete="new-password" placeholder="Repita a senha"
                value={confirmacao} onChange={(e) => { setConfirmacao(e.target.value); setErro(""); }} disabled={status !== "idle"} />
            </Campo>
            {erro && (
              <div className="dp-aviso dp-aviso--erro" role="alert">
                <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{erro} {/expirado|inválido/i.test(erro) && <Link to="/esqueci-senha" className="dp-link">Pedir novo link</Link>}</span>
              </div>
            )}
            <button type="submit" className="dp-btn dp-btn--lima dp-btn--bloco" disabled={status !== "idle"}>
              {status === "enviando" ? <><Loader2 size={18} className="dp-girando" aria-hidden="true" /> Salvando...</> : "Salvar nova senha"}
            </button>
          </>
        )}

        <p className="acesso-dp__troca"><Link to="/login">Voltar para o login</Link></p>
      </form>
    </LayoutAcesso>
  );
}
