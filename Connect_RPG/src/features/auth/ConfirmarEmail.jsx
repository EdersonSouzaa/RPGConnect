import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, Check, Loader2 } from "lucide-react";
import { api, getUsuarioLogado, salvarUsuarioLogado } from "../../lib/auth";
import LayoutAcesso from "./LayoutAcesso";

// Aberta pelo link do e-mail: confirma automaticamente e mostra o resultado
export default function ConfirmarEmail() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [estado, setEstado] = useState(token ? { tipo: "carregando" } : { tipo: "erro", texto: "Link incompleto. Abra o link do e-mail de novo." });
  const pediu = useRef(false); // o React em modo de desenvolvimento roda efeitos duas vezes: o link é de uso único

  useEffect(() => {
    if (!token || pediu.current) return;
    pediu.current = true;
    api("/usuarios/confirmar-email", { method: "POST", body: { token } })
      .then(() => {
        setEstado({ tipo: "ok" });
        // Se a pessoa está logada neste navegador, atualiza o perfil (some o aviso do painel)
        if (getUsuarioLogado()) api("/usuarios/me").then(salvarUsuarioLogado).catch(() => {});
      })
      .catch((err) => setEstado({ tipo: "erro", texto: err.status === 0 ? "Falha na comunicação com o servidor." : err.message }));
  }, [token]);

  const logado = Boolean(getUsuarioLogado());

  return (
    <LayoutAcesso titulo={<>Confirme<br />seu <span className="dp-degrade">e-mail</span></>}>
      <div className="acesso-dp__form">
        <div className="acesso-dp__cabecalho">
          <h1>Confirmação de e-mail</h1>
        </div>

        {estado.tipo === "carregando" && (
          <p className="dp-mutado"><Loader2 size={18} className="dp-girando" aria-hidden="true" /> Confirmando...</p>
        )}
        {estado.tipo === "ok" && (
          <div className="dp-aviso dp-aviso--sucesso" role="status">
            <Check size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} /> E-mail confirmado! Sua conta está completa.
          </div>
        )}
        {estado.tipo === "erro" && (
          <div className="dp-aviso dp-aviso--erro" role="alert">
            <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} /> {estado.texto}
          </div>
        )}

        <Link to={logado ? "/dashboard" : "/login"} className="dp-btn dp-btn--lima dp-btn--bloco">
          {logado ? "Ir para o meu painel" : "Entrar"}
        </Link>
      </div>
    </LayoutAcesso>
  );
}
