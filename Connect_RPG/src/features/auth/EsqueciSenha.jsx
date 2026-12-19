import { Link } from "react-router-dom";
import { Hammer } from "lucide-react";
import LayoutAcesso from "./LayoutAcesso";

// Recuperação de senha pausada: o envio de e-mail ainda não funciona na hospedagem gratuita.
// O backend (/usuarios/esqueci-senha e /redefinir-senha) continua pronto para quando o envio voltar.
export default function EsqueciSenha() {
  return (
    <LayoutAcesso titulo={<>Perdeu a<br /><span className="dp-degrade">chave?</span></>}>
      <div className="acesso-dp__form">
        <div className="acesso-dp__cabecalho">
          <h1>Esqueci minha senha</h1>
          <p className="dp-mutado">Recuperar a senha pelo e-mail ainda não está disponível.</p>
        </div>

        <div className="dp-aviso dp-aviso--sucesso" role="status">
          <Hammer size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
          <span><strong>Em desenvolvimento.</strong> Essa função chega em breve.</span>
        </div>

        <Link to="/login" className="dp-btn dp-btn--lima dp-btn--bloco">Voltar para o login</Link>
      </div>
    </LayoutAcesso>
  );
}
