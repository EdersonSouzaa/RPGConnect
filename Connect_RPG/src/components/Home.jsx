import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/home.css";

/* ===== SEUS IMPORTS DE ASSETS ===== */
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/chat_icon.png";
import iconPerfil from "../assets/icone_perfil.png";
import iconGrupos from "../assets/icone_grupos.png";
import iconLocation from "../assets/location_icon.png";
import icondices from "../assets/dices_icon.png";
import iconcards from "../assets/cards_icon.png";
import iconTrophy from "../assets/trophy_icon.png";
import iconStar from "../assets/star_icon.png";
import imgMountains from "../assets/mountains_rpg.png";


export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    const usuario = localStorage.getItem("usuarioLogado") || localStorage.getItem("token");
    const linksProtegidos = document.querySelectorAll('[data-protected="true"]');

    const handleClick = (e) => {
      if (!usuario) { 
        e.preventDefault();
        navigate("/inicio");
      }
    };

    linksProtegidos.forEach((link) => link.addEventListener("click", handleClick));
    return () => linksProtegidos.forEach((link) => link.removeEventListener("click", handleClick));
  }, [navigate]);

  return (
    <div className="mystical-portal">
      {/* ===== NAVBAR MINIMALISTA ===== */}
      <header className="main-header">
  <div className="container header-container">
    {/* LADO ESQUERDO: LOGO */}
    <div className="header-left">
      <Link className="brand" to="/">
        <img src={logo} alt="Logo" className="nav-logo-img" />
        <span className="brand-text">RPG CONNECT</span>
      </Link>
    </div>

    {/* LADO DIREITO: BOTÃO PRIMEIRO E ÍCONES DEPOIS */}
    <div className="header-right">
  {/* Botão Laranja vindo primeiro */}
  <button className="btn-join">Entrar na aventura</button>
  
  {/* Ícones separados e sem fundo de grupo */}
  <Link to="/inicio" className="nav-icon-link" title="Início">
    <img src={iconInicio} alt="Início" /> Inicio
  </Link>
  <Link to="/mapa" className="nav-icon-link" data-protected="true" title="Mapa">
    <img src={iconMapa} alt="Mapa" /> Mapa
  </Link>
  <Link to="/chat" className="nav-icon-link" data-protected="true" title="Chat">
    <img src={iconChat} alt="Chat" /> Chat
  </Link>
  <Link to="/perfil" className="nav-icon-link" data-protected="true" title="Perfil">
    <img src={iconPerfil} alt="Perfil" /> Perfil
  </Link>
</div>
  </div>
</header>

      <main>
        {/* ===== HERO SECTION ===== */}
        <section className="hero-section">
          <div className="hero-overlay"></div>
          <div className="container hero-inner">
            <div className="hero-content">
              <h1 className="hero-title">
                A <span className="italic-text">Saga</span>
              </h1>
              <div className="hero-footer">
                <p className="hero-description">
                  Conecte-se com jogadores, descubra locais incríveis e embarque em novas aventuras através do maior portal de RPG.
                </p>
                <Link to="/signup" className="btn-explore">
                  Começar Aventura 
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ===== TILTED MARQUEE ===== */}
        <div className="marquee-wrapper"> {/* Nova div de proteção */}
  <div className="tilted-marquee">
    <div className="marquee-content">
      ROLE DE INICIATIVA • ENCONTRE SEU GRUPO • ENTRE NA TAVERNA • ENTRE NA AVENTURA • 
      ROLE DE INICIATIVA • ENCONTRE SEU GRUPO • ENTRE NA TAVERNA • ENTRE NA AVENTURA
    </div>
  </div>
</div>

        {/* ===== FEATURES / VANTAGENS (DARK) ===== */}
        <section className="features-dark">
          <div className="container grid-3">
            <div className="f-card">
              <div className="f-icon-wrapper">
                <img src={iconLocation} alt="Localização" />
              </div>
              <h3>Descubra Locais</h3>
              <p>Encontre cafés, lojas e espaços para jogar RPG e board games perto de você.</p>
              <Link to="/mapa" className="btn-light">Explorar Mapa</Link>
            </div>
            <div className="f-card">
              <div className="f-icon-wrapper">
                <img src={iconGrupos} alt="Grupos" />
              </div>
              <h3>Conecte-se</h3>
              <p>Conheça jogadores com os mesmos interesses e forme o seu grupo ideal.</p>
              <button className="btn-light">Procurar Jogadores</button>
            </div>
            <div className="f-card">
              <div className="f-icon-wrapper">
                <img src={iconChat} alt="Chat" />
              </div>
              <h3>Chat Integrado</h3>
              <p>Converse em tempo real, organize sessões e compartilhe lore com sua party.</p>
              <Link to="/chat" className="btn-light">Abrir Chat</Link>
            </div>
          </div>
        </section>

        {/* ===== TIPOS DE JOGOS (SISTEMAS) ===== */}
     <section className="games-supported"> 
  <div className="container"> {/* O container agora envolve apenas o conteúdo */}
    <h2 className="serif-title text-center">Sistemas & Reinos Suportados</h2>
    <div className="games-grid">
      <div className="game-item">
        <img src={icondices} alt="RPG de Mesa" />
        <span>RPG DE MESA</span>
      </div>
      <div className="game-item">
        <img src={iconcards} alt="TCG" />
        <span>JOGO DE CARTAS</span>
      </div>
      <div className="game-item">
        <img src={iconTrophy} alt="Board Games" />
        <span>BOARD GAMES</span>
      </div>
      <div className="game-item">
        <img src={iconStar} alt="Wargames" />
        <span>WARGAMES</span>
      </div>
    </div>
  </div>
</section>


        {/* ===== COMMUNITY CHRONICLES ===== */}
<section className="community-chronicles">
  <div className="container chronicles-wrapper">
    
    {/* Coluna de Texto */}
    <div className="chronicles-content">
      <h2 className="editorial-title">
        Community <br />
        <span className="accent-orange">Chronicles</span>
      </h2>
      
      <div className="article-list">
        <div className="article-entry">
          <span className="entry-number">01</span>
          <div className="entry-text">
            <h4>A Arte de Construir Mundos: Além do Mapa</h4>
          </div>
        </div>

        <div className="article-entry">
          <span className="entry-number">02</span>
          <div className="entry-text">
            <h4>5 Regras para melhor Roleplaying na Mesa</h4>
          </div>
        </div>

        <div className="article-entry">
          <span className="entry-number">03</span>
          <div className="entry-text">
            <h4>Crie Vínculos: Por que sua Party Precisa incluir</h4>
          </div>
        </div>
      </div>
    </div>

    {/* Coluna da Imagem */}
    <div className="chronicles-visual">
      <div className="image-frame">
        <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuB82dgP0xvhbc9vUCVzxhvEy5rJVllqSMd9v3qSjyAlntnNJz7yJtLEwVAjsLXPCzLEUTnmMLTTkNrytL_kjmv1CLvK2bQ9lZ1aQknVc1rZiBnDUWVUj5P2Nj5fIC5b3EBdi4rSJKr1PGRz3vORfWJNK6LxBWKlMmsaCBOSj4YguTMzPGGsMdZ0Mctcq7I3ORdOulRUUt8xZ4PMR8VfMKZNrBWRA8zmOSZJZYZjteLsAPj6mmOkmbOrESneL_ii53elS5D_a2iQEw" alt="Players" />
        <div className="stat-badge">
          <span className="stat-number">50k+</span>
          <span className="stat-label">Players Ativos</span>
        </div>
      </div>
    </div>

  </div>
</section>


{/* ===== READY TO ROLL SECTION (CALL TO ACTION) ===== */}
<section 
        className="cta-ready-to-roll" 
        style={{ backgroundImage: `url(${imgMountains})` }}
      >
        <div className="cta-overlay"></div>
        <div className="container cta-content">
          <h2 className="cta-title">READY TO ROLL?</h2>
          <p className="cta-description">
            A taverna está aquecida, o hidromel está gelado e sua aventura está à espera. 
            Junte-se à guilda mais prestigiada do reino.
          </p>
          <Link to="/signup" className="btn-join-guild">
            Entrar no Time
          </Link>
        </div>
</section>

      </main>

      {/* ===== FOOTER MASSIVO ===== */}
      <footer className="massive-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand-col">
              <div className="brand mb-4">
                <img src={logo} className="nav-icon-small" />
                <span>RPG CONNECT</span>
              </div>
              <p>O hub definitivo para jogadores de mesa encontrarem seu grupo e compartilharem suas histórias.</p>
            </div>
            <div>
              <h4>A TABERNA</h4>
              <ul>
                <li><Link to="/mapa">Encontrar Campanha</Link></li>
                <li><Link to="/mapa">Locais Próximos</Link></li>
                <li><Link to="/perfil">Matching de Jogadores</Link></li>
              </ul>
            </div>
            <div>
              <h4>RECURSOS</h4>
              <ul>
                <li>Codex de Lore</li>
                <li>Guia do Mestre</li>
                <li>Ferramentas de Worldbuilding</li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 RPG Connect — Criado por aventureiros para aventureiros.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}