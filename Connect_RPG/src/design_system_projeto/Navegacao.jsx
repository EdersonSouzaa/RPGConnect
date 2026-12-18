import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./Marca";
import { Botao } from "./ui";
import { getUsuarioLogado } from "../js/auth";

export function BotaoMenu({ aberto, alternar }) {
  return (
    <button type="button" className="cr-btn-circulo cr-nav__menu" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-expanded={aberto} onClick={alternar}>
      {aberto ? <X size={20} /> : <Menu size={20} />}
    </button>
  );
}

/**
 * Navegação pública: pílula branca flutuando sobre o hero (Dahon).
 * links: [{ href | para, rotulo, selo?, ativo? }]
 */
export function NavPublica({ links = [] }) {
  const [aberto, setAberto] = useState(false);
  const usuario = getUsuarioLogado();
  const fechar = () => setAberto(false);

  return (
    <header className="cr-nav">
      <div className="cr-container">
        <div className="cr-nav__pilula">
          <Logo />
          <nav className={`cr-nav__links ${aberto ? "aberto" : ""}`} aria-label="Principal">
            {links.map(({ href, para, rotulo, selo, ativo }) => {
              const classe = `cr-nav__link ${ativo ? "ativo" : ""}`;
              const conteudo = <>{rotulo}{selo != null && <span className="cr-nav__selo">{selo}</span>}</>;
              return para
                ? <Link key={rotulo} to={para} className={classe} onClick={fechar}>{conteudo}</Link>
                : <a key={rotulo} href={href} className={classe} onClick={fechar}>{conteudo}</a>;
            })}
            {usuario
              ? <Link to="/dashboard" className="cr-nav__link cr-so-celular" onClick={fechar}>Meu painel</Link>
              : <>
                <Link to="/login" className="cr-nav__link cr-so-celular" onClick={fechar}>Entrar</Link>
                <Link to="/signup" className="cr-nav__link cr-so-celular" onClick={fechar}>Criar conta</Link>
              </>}
          </nav>
          <div className="cr-nav__acoes">
            {usuario ? (
              <Botao variante="tinta" pequeno seta para="/dashboard" className="cr-so-desktop">Meu painel</Botao>
            ) : (
              <>
                <Link to="/login" className="cr-nav__link cr-so-desktop">Entrar</Link>
                <Botao variante="tinta" pequeno para="/signup" className="cr-so-largo">Criar conta</Botao>
              </>
            )}
            <BotaoMenu aberto={aberto} alternar={() => setAberto((v) => !v)} />
          </div>
        </div>
      </div>
    </header>
  );
}
