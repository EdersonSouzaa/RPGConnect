import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/tela_usuario.css";

/* ===== ASSETS ===== */
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/chat_icon.png";
import iconPerfil from "../assets/icone_perfil.png";
import iconDices from "../assets/dices_icon.png";

/* ============================= */
/*        COMPONENTE PRINCIPAL   */
/* ============================= */
const TelaUsuario = () => {
  const navigate = useNavigate();

  /* ===== PROTEÇÃO DE ROTAS ===== */
  useEffect(() => {
    const usuario =
      localStorage.getItem("usuarioLogado") ||
      localStorage.getItem("token");

    const linksProtegidos = document.querySelectorAll(
      '[data-protected="true"]'
    );

    const handleClick = (e) => {
      if (!usuario) {
        e.preventDefault();
        navigate("/login");
      }
    };

    linksProtegidos.forEach((link) =>
      link.addEventListener("click", handleClick)
    );

    return () =>
      linksProtegidos.forEach((link) =>
        link.removeEventListener("click", handleClick)
      );
  }, [navigate]);

  return (
    <div className="app-bg min-vh-100 pb-5">
      {/* ===== NAVBAR ===== */}
      <nav className="navbar navbar-expand-lg navbar-dark app-navbar sticky-top">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/inicio">
            <img src={logo} alt="logo" width={50} />
            <span className="fw-semibold">RPGConnect</span>
          </Link>

          <div className="collapse navbar-collapse">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <NavItem to="/inicio" icon={iconInicio} label="Início" active />
              <NavItem to="/mapa" icon={iconMapa} label="Mapa" protectedRoute />
              <NavItem to="/chat" icon={iconChat} label="Chat" protectedRoute />
              <NavItem to="/perfil" icon={iconPerfil} label="Perfil" protectedRoute />
            </ul>
          </div>
        </div>
      </nav>

      {/* ===== CONTEÚDO ===== */}
      <main className="container mt-5 pt-3">
        <HeaderUsuario />
        <AcessoRapido />
        <ConteudoUsuario />
        <Estatisticas />
      </main>
    </div>
  );
};

export default TelaUsuario;

/* ============================= */
/*           COMPONENTES         */
/* ============================= */

/* ----- NAV ITEM ----- */
const NavItem = ({ to, icon, label, active, protectedRoute }) => (
  <li className="nav-item">
    <Link
      to={to}
      data-protected={protectedRoute}
      className={`nav-link d-flex align-items-center gap-2 ${
        active ? "text-white rounded px-3" : "nav-link-standard"
      }`}
      style={active ? { backgroundColor: "#A345F5" } : {}}
    >
      <img src={icon} width={20} alt="" />
      {label}
    </Link>
  </li>
);

/* ----- HEADER USUÁRIO ----- */
const HeaderUsuario = () => (
  <header className="d-flex align-items-center mb-5">
    <div className="avatar-wrapper">
      <img src="https://i.imgur.com/8Km9tLL.png" alt="User" />
    </div>

    <div className="ms-3">
      <h1 className="h2 mb-0 text-white fw-bold">Olá, José</h1>
      <p className="texto_user mb-0">Pronto pra jogar?</p>
    </div>
  </header>
);

/* ----- ACESSO RÁPIDO ----- */
const AcessoRapido = () => (
  <>
    <h3 className="titulo_secao mb-4">Acesso rápido</h3>

    <div className="row g-4 mb-5">
      <CardAcesso
        titulo="Chat de conversas"
        desc="converse com outros jogadores disponíveis"
        img={iconChat}
      />
      <CardAcesso
        titulo="Explorar mapa"
        desc="encontre locais próximos de você"
        img={iconMapa}
      />
      <CardAcesso
        titulo="Guia RPG"
        desc="técnicas e estratégias para mestres"
        img={iconDices}
      />
    </div>
  </>
);

/* ----- CONTEÚDO PRINCIPAL ----- */
const ConteudoUsuario = () => (
  <div className="container_cards_jogos_classe">
    <div className="col-md-6">
      <div className="card_jogo_favorito">
        <div className="card-body p-4">
          <h4 className="text_jogos_favoritos">Meus Jogos Favoritos</h4>

          <div className="circulo_favoritos">
              <i class="bi bi-controller"></i>

            
          </div>

          <button
            className="btn btn-sm btn-outline-light mt-2"
            style={{ borderColor: "#A345F5" }}
          >
            Editar Favoritos
          </button>
        </div>
      </div>
    </div>

    <div className="container_classe_rpg">
      <div className="card card-conteudo h-100">
        <div className="card-body p-4">
          <h4 className="fw-bold text-white mb-3">Minha Classe do Dia</h4>

          <div className="d-flex align-items-center gap-3 mb-3">
            <div className="user-square">⚔️</div>
            <h5 className="text-purple-light mb-0">Paladino</h5>
          </div>

          <p className="text-secondarys small">
            Curiosidade: Paladinos são guerreiros movidos por juramentos sagrados
            de convicção absoluta.
          </p>
        </div>
      </div>
    </div>
  </div>
);

/* ----- ESTATÍSTICAS ----- */
const Estatisticas = () => (
  <>
    <h3 className="titulo_secao mb-4">Estatísticas do Usuário:</h3>

    <div className="row g-4">
      <StatCard label="Locais salvos no total:" value="0" />
      <StatCard label="Contatos adicionados:" value="0" />
      <StatCard label="Mensagens feitas:" value="0" />
    </div>
  </>
);

/* ----- CARD ACESSO (TOPO) ----- */

const CardAcesso = ({ titulo, desc, img }) => (
  <div className="col-md-4">
    <div className="card card-acesso">
      <div className="card-body">
        <div className="text-container">
          <h5 className="fw-bold">{titulo}</h5>
          <p>{desc}</p>
        </div>

        <div className="icon-box-dark">
          <img src={img} alt={titulo} />
        </div>
      </div>
    </div>
  </div>
);

/* ----- CARD ESTATÍSTICA ----- */
const StatCard = ({ label, value }) => (
  <div className="col-md-4">
    <div className="card card-stat">
      <div className="card-body d-flex justify-content-between align-items-center p-4">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
      </div>
    </div>
  </div>
);
