import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import "../styles/guia.css";
import "../styles/home.css";

// Assets
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/icone_chat.png";
import iconPerfil from "../assets/icone_perfil.png";
import rpgPhoto from "../assets/rpg_photo.png";
import bookIcon from "../assets/book.png";
import magicChar from "../assets/magic_character_photo.png";
import treasureChest from "../assets/treasure_chest_photo.png";
import guiaPdf from "../assets/Guia_RPG.pdf";

const Guia = () => {
  // Bloqueia tentativa de arrastar/soltar arquivos na página
  useEffect(() => {
    const handleDragOver = (e) => e.preventDefault();
    const handleDrop = (e) => e.preventDefault();
    
    document.addEventListener("dragover", handleDragOver);
    document.addEventListener("drop", handleDrop);
    
    return () => {
      document.removeEventListener("dragover", handleDragOver);
      document.removeEventListener("drop", handleDrop);
    };
  }, []);

  const baixarGuia = () => {
    const link = document.createElement("a");
    link.href = guiaPdf;
    link.download = "Guia_Premium_RPG_e_Jogos_de_Tabuleiro.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="guia-page-body min-vh-100">
      {/* ===== NOVA NAVBAR PADRONIZADA ===== */}
      <header className="main-header">
        <div className="container header-container">
          {/* LADO ESQUERDO: LOGO */}
          <div className="header-left">
            <Link className="brand" to="/">
              <img src={logo} alt="Logo" className="nav-logo-img" />
              <span className="brand-text">RPG CONNECT</span>
            </Link>
          </div>

          {/* LADO DIREITO: BOTÃO E LINKS */}
          <div className="header-right">
            <Link to="/" className="nav-icon-link" title="Inicio">
              <button className="btn-join">Inicio</button>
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

      {/* 🔹 CONTEÚDO PRINCIPAL */}
      <main className="guia-main">
        <h1 className="titulo-guia">🧙‍♂️ Guia dos Reinos de RPG</h1>
        <p className="subtitulo-guia">
          Explore os universos lendários dos RPGs de mesa! Aprenda regras, técnicas e histórias dos jogos que moldaram gerações
          — de <b>Dungeons & Dragons</b> a <b>Tormenta</b>, <b>Pathfinder</b> e <b>Call of Cthulhu</b>. Seu destino está nos dados!
        </p>

        <div className="galeria-guia">
          <div className="card-ilustracao">
            <img src={rpgPhoto} alt="RPG Dado" />
            <p>Crie heróis, lute contra dragões e descubra tesouros em reinos fantásticos.</p>
          </div>

          <div className="card-ilustracao">
            <img src={bookIcon} alt="Livro RPG" />
            <p>Reviva as maiores aventuras de mesa em jogos estratégicos e colaborativos.</p>
          </div>

          <div className="card-ilustracao">
            <img src={magicChar} alt="Fantasia personagem" />
            <p>Entre em mundos cheios de magia e criaturas místicas com seus amigos.</p>
          </div>

          <div className="card-ilustracao">
            <img src={treasureChest} alt="Tesouro" />
            <p>Role os dados e deixe o destino decidir o rumo da sua história!</p>
          </div>
        </div>

        {/* 🔹 BOTÃO FIXO PARA BAIXAR APENAS O PDF AUTORIZADO */}
        <button className="botao-download" onClick={baixarGuia}>
          📘 Baixar Guia Completo em PDF
        </button>
      </main>

      {/* 🔹 RODAPÉ */}
      <footer className="guia-footer">
        © 2026 RPGConnect — Criado por aventureiros para aventureiros.
        <br />
        <p className="text_footer_guia">projeto RPG</p>
      </footer>
    </div>
  );
};

export default Guia;
