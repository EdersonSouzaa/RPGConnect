import { Map, MessagesSquare, Sparkles } from "lucide-react";
import { Logo, Simbolo } from "../design_system_projeto/Marca";
import { Rotulo } from "../design_system_projeto/ui";
import "../styles/projeto/acesso.css";
import imgMontanhas from "../assets/mountains_rpg.png";

const DESTAQUES = [
  { Icone: MessagesSquare, texto: "Taberna em tempo real" },
  { Icone: Map, texto: "Locais para jogar" },
  { Icone: Sparkles, texto: "Classe, nível e XP" },
];

// Tela de acesso: céu de pôr do sol com título pesado (Aterra) + cartão claro arredondado (Dahon)
export default function LayoutAcesso({ rotulo, titulo, frase, children }) {
  return (
    <div className="cr acesso-cr">
      <section className="cr-hero acesso-cr__lado">
        <img src={imgMontanhas} alt="" className="cr-hero__foto" />
        <div className="cr-sol acesso-cr__sol" aria-hidden="true">
          <Simbolo cor="rgba(255, 255, 255, 0.9)" traco={0.55} tamanho="100%" />
        </div>
        <Logo corSimbolo="#fff" />
        <div className="cr-pilha cr-sobre-foto" style={{ gap: 22 }}>
          <Rotulo className="cr-rotulo--claro">{rotulo}</Rotulo>
          <h1 className="cr-display acesso-cr__titulo">{titulo}<span className="cr-ponto">.</span></h1>
          {frase && <p className="cr-script acesso-cr__frase">{frase}</p>}
          <ul className="acesso-cr__destaques">
            {DESTAQUES.map(({ Icone, texto }) => (
              <li key={texto}><Icone size={17} aria-hidden="true" /> {texto}</li>
            ))}
          </ul>
        </div>
      </section>
      <main className="acesso-cr__lado-form">
        <div className="acesso-cr__cartao">{children}</div>
      </main>
    </div>
  );
}
