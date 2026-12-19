import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Loader2, MailCheck } from "lucide-react";
import { api } from "../../lib/auth";
import { Campo } from "../../design-system/ui";
import LayoutAcesso from "./LayoutAcesso";

import { validarEmail } from "@shared/regras.js";

export default function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState("");

  const enviar = async (e) => {
    e.preventDefault();
    const limpo = email.trim().toLowerCase();
    const erroEmail = validarEmail(limpo);
    if (erroEmail) return setErro(erroEmail);
    setEnviando(true);
    setErro("");
    try {
      const { message } = await api("/usuarios/esqueci-senha", { method: "POST", body: { email: limpo } });
      setEnviado(message);
    } catch (err) {
      setErro(err.status === 0 ? "Falha na comunicação com o servidor." : err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <LayoutAcesso titulo={<>Perdeu a<br /><span className="dp-degrade">chave?</span></>}>
      <form className="acesso-dp__form" onSubmit={enviar} noValidate>
        <div className="acesso-dp__cabecalho">
          <h1>Esqueci minha senha</h1>
          <p className="dp-mutado">Digite o e-mail da sua conta. Enviamos um link para você criar uma senha nova.</p>
        </div>

        {enviado ? (
          <div className="dp-aviso dp-aviso--sucesso" role="status">
            <MailCheck size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{enviado} Confira também a caixa de spam. O link vale por 30 minutos.</span>
          </div>
        ) : (
          <>
            <Campo rotulo="E-mail" id="esqueci-email">
              <input id="esqueci-email" className="dp-input" type="email" autoComplete="email" placeholder="voce@exemplo.com"
                value={email} onChange={(e) => { setEmail(e.target.value); setErro(""); }} disabled={enviando} autoFocus />
            </Campo>
            {erro && (
              <div className="dp-aviso dp-aviso--erro" role="alert">
                <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} /> {erro}
              </div>
            )}
            <button type="submit" className="dp-btn dp-btn--lima dp-btn--bloco" disabled={enviando}>
              {enviando ? <><Loader2 size={18} className="dp-girando" aria-hidden="true" /> Enviando...</> : "Enviar link"}
            </button>
          </>
        )}

        <p className="acesso-dp__troca">Lembrou a senha? <Link to="/login">Entrar</Link></p>
      </form>
    </LayoutAcesso>
  );
}
