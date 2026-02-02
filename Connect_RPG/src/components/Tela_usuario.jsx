import React, { useEffect } from 'react';
import { Link, useNavigate } from "react-router-dom";
import '../styles/tela_usuario.css';

/* ===== ASSETS ===== */
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/chat_icon.png";
import iconPerfil from "../assets/icone_perfil.png";
import iconDices from "../assets/dices_icon.png"; 

const TelaUsuario = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const usuario = localStorage.getItem("usuarioLogado") || localStorage.getItem("token");
    const linksProtegidos = document.querySelectorAll('[data-protected="true"]');
    const handleClick = (e) => {
      if (!usuario) { e.preventDefault(); navigate("/login"); }
    };
    linksProtegidos.forEach((link) => link.addEventListener("click", handleClick));
    return () => linksProtegidos.forEach((link) => link.removeEventListener("click", handleClick));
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
          <div className="collapse navbar-collapse" id="appNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <li className="nav-item">
                <Link className="nav-link text-white rounded px-3 d-flex align-items-center gap-2" style={{ backgroundColor: "#A345F5" }} to="/inicio">
                  <img src={iconInicio} width={20} alt="" /> Início
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/mapa" data-protected="true">
                  <img src={iconMapa} width={22} alt="" /> Mapa
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/chat" data-protected="true">
                  <img src={iconChat} width={22} alt="" /> Chat
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/perfil" data-protected="true">
                  <img src={iconPerfil} width={22} alt="" /> Perfil
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <main className="container mt-5 pt-3">
        {/* ===== HEADER USUÁRIO ===== */}
        <header className="d-flex align-items-center mb-5">
          <div className="avatar-wrapper">
             <img src="https://i.imgur.com/8Km9tLL.png" alt="User" />
          </div>
          <div className="ms-3">
            <h1 className="h2 mb-0 text-white fw-bold">Olá, josé</h1>
            <p className="texto_user mb-0">Pronto pra jogar?</p>
          </div>
        </header>

        {/* ===== ACESSO RÁPIDO ===== */}
        <h3 className="titulo_secao mb-4">Acesso rápido</h3>
        <div className="row g-4 mb-4">
          <CardAcesso titulo="Chat de conversas" desc="converse com outros jogadores" img={iconChat} />
          <CardAcesso titulo="Explorar mapa" desc="encontre locais próximos" img={iconMapa} />
          <CardAcesso titulo="Guia RPG" desc="técnicas e estratégias" img={iconDices} />
        </div>

        {/* ===== NOVOS CARDS (JOGOS E CLASSE) ===== */}
        <div className="row g-4 mb-5">
          <div className="col-md-6">
            <div className="card flex-card h-100">
              <div className="card-body p-4">
                <h4 className="text-white fw-bold mb-3">Meus Jogos Favoritos</h4>
                <ul className="list-unstyled text-secondarys">
                  <li>🎲 Dungeons & Dragons 5e</li>
                  <li>🃏 Magic: The Gathering</li>
                  <li>♟️ Catan (Board Game)</li>
                </ul>
                <button className="btn btn-sm btn-outline-light mt-2" style={{borderColor: '#A345F5'}}>Editar Favoritos</button>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card flex-card h-100">
              <div className="card-body p-4">
                <h4 className="text-white fw-bold mb-3">Minha Classe do Dia</h4>
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="user-square p-2">⚔️</div>
                  <h5 className="text-purple-light mb-0">Paladino</h5>
                </div>
                <p className="text-secondarys small">
                  Curiosidade: Paladinos são guerreiros movidos por juramentos sagrados de convicção absoluta.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ===== ESTATÍSTICAS ===== */}
        <h3 className="titulo_secao mb-4">Estatísticas do Usuário:</h3>
        <div className="row g-4">
          <StatCard label="Locais salvos no total :" value="0" />
          <StatCard label="Contatos adicionados:" value="0" />
          <StatCard label="Mensagens feitas:" value="0" />
        </div>
      </main>
    </div>
  );
};

/* Componentes Auxiliares */
const CardAcesso = ({ titulo, desc, img }) => (
  <div className="col-md-4">
    <div className="card border-0 flex-card">
      <div className="card-body d-flex align-items-center justify-content-between">
        <div>
          <h5 className="mb-1 text-white fw-bold" style={{fontSize: '1rem'}}>{titulo}</h5>
          <p className="mb-0 text-secondarys small">{desc}</p>
        </div>
        <div className="user-square d-flex align-items-center justify-content-center">
          <img src={img} width={25} alt="" />
        </div>
      </div>
    </div>
  </div>
);

const StatCard = ({ label, value }) => (
  <div className="col-md-4">
    <div className="card border-0 flex-card">
      <div className="card-body d-flex justify-content-between align-items-center p-4">
        <span className="text-white fw-bold">{label}</span>
        <span className="display-5 fw-bold text-white">{value}</span>
      </div>
    </div>
  </div>
);

export default TelaUsuario;