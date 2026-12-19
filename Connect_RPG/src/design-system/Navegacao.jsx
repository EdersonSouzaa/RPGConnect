import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "./Marca";
import { Botao } from "./ui";
import { getUsuarioLogado } from "../lib/auth";
import { avatarDe } from "../lib/chatUtils";

export function BotaoMenu({ aberto, alternar }) {
  return (
    <button type="button" className="dp-nav__menu" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-expanded={aberto} onClick={alternar}>
      {aberto ? <X size={20} /> : <Menu size={20} />}
    </button>
  );
}

export function LinksNav({ links, aberto, fechar, extras }) {
  return (
    <nav className={`dp-nav__links ${aberto ? "aberto" : ""}`} aria-label="Principal">
      {links.map(({ para, href, rotulo }) => (para
        ? <NavLink key={rotulo} to={para} end className={({ isActive }) => (isActive ? "ativo" : "")} onClick={fechar}>{rotulo}</NavLink>
        : <a key={rotulo} href={href} onClick={fechar}>{rotulo}</a>))}
      {extras}
    </nav>
  );
}

/** Navegação pública: logo à esquerda, links no centro, conta à direita. */
export function NavPublica({ links }) {
  const [aberto, setAberto] = useState(false);
  const usuario = getUsuarioLogado();
  const fechar = () => setAberto(false);
  return (
    <header className="dp-nav">
      <div className="dp-container dp-nav__barra">
        <Logo />
        <LinksNav links={links} aberto={aberto} fechar={fechar}
          extras={!usuario && <Link to="/login" className="dp-so-celular" onClick={fechar}>Entrar</Link>} />
        <div className="dp-nav__acoes">
          {usuario ? (
            <Link to="/dashboard" className="dp-nav__perfil"><img src={avatarDe(usuario)} alt="" /><span>Meu painel</span></Link>
          ) : (
            <>
              <Link to="/login" className="dp-so-desktop">Entrar</Link>
              <Botao variante="branco" pequeno para="/signup">Criar conta</Botao>
            </>
          )}
          <BotaoMenu aberto={aberto} alternar={() => setAberto((v) => !v)} />
        </div>
      </div>
    </header>
  );
}
