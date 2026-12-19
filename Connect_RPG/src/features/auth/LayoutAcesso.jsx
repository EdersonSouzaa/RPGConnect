import { useRef } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../../design-system/Marca";
import Dado from "../../design-system/Dado";
import { useMouseParallax, useMovimento } from "../../design-system/movimento";
import { locaisRPG } from "../../lib/locais";
import { CLASSES_RPG } from "../../lib/classes";
import { JOGOS } from "../../lib/jogos";
import "./acesso.css";

// Tela de acesso: palco com título condensado, dados e caixa de jogo à esquerda; formulário de vidro à direita
export default function LayoutAcesso({ titulo, children }) {
  const palcoRef = useRef(null);
  useMouseParallax(palcoRef);
  useMovimento();
  return (
    <div className="dp acesso-dp">
      <section ref={palcoRef} className="dp-grade acesso-dp__palco">
        <Logo />
        <p className="dp-display dp-display--lg acesso-dp__titulo dp-revelar" data-revelar="esquerda" aria-hidden="true">{titulo}</p>
        <div className="acesso-dp__objetos" aria-hidden="true">
          <span className="acesso-dp__caixa" data-profundidade="-20"><img src={JOGOS[1].imagem} alt="" className="dp-flutuar" style={{ "--duracao": "8s" }} /></span>
          <span className="acesso-dp__d1" data-profundidade="36"><Dado cor="lima" tamanho={110} numero={20} className="dp-flutuar" /></span>
          <span className="acesso-dp__d2" data-profundidade="52"><Dado cor="rosa" tamanho={70} className="dp-flutuar" style={{ "--atraso": "-2s" }} /></span>
        </div>
        <ul className="acesso-dp__fatos">
          <li><strong>{locaisRPG.length}</strong> locais para jogar</li>
          <li><strong>{CLASSES_RPG.length}</strong> classes de herói</li>
        </ul>
      </section>
      <main className="acesso-dp__lado">
        <div className="dp-vidro acesso-dp__cartao dp-revelar" data-revelar="zoom">{children}</div>
        <p className="dp-pequeno"><Link to="/" className="dp-link">Voltar para o início</Link></p>
      </main>
    </div>
  );
}
