import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/home.css";

/* ===== IMAGENS ===== */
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

export default function Home() {
  const navigate = useNavigate();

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
        navigate("/inicio");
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
    <div
      className="app-bg text-light min-vh-100"
      style={{ backgroundColor: "#120a1f" }}
    >
      {/* ===== NAVBAR ===== */}
      <nav className="navbar navbar-expand-lg navbar-dark app-navbar sticky-top">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/inicio">
            <img src={logo} alt="logo" width={50} />
            <span className="fw-semibold">RPGConnect</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#appNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="appNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <li className="nav-item">
                <Link
                  className="nav-link text-white rounded px-3 d-flex align-items-center gap-2"
                  style={{ backgroundColor: "#A345F5" }}
                  to="/inicio"
                >
                  <img src={iconInicio} width={20} /> Início
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/mapa" data-protected="true">
                  <img src={iconMapa} width={22} /> Mapa
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/chat" data-protected="true">
                  <img src={iconChat} width={22} /> Chat
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/perfil" data-protected="true">
                  <img src={iconPerfil} width={22} /> Perfil
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* ===== HERO ===== */}
      <section className="hero py-5 d-flex align-items-center text-center">
        <div className="container">
          <img src={logo} width={180} className="logo_site"/>
          <h2 className="fs-3 fw-semibold lh-base mt-3">
            Conecte-se com jogadores, descubra locais incríveis
            <br className="d-none d-md-inline" /> e embarque em novas aventuras
          </h2>

          <div className="mt-4">
            <Link
              to="/login"
              className="btn btn-lg text-white px-5"
              style={{ backgroundColor: "#A345F5", borderRadius: "10px", marginBottom: "20%"}}
            >
              Começar Aventura
            </Link>
          </div>
        </div>
      </section>

      {/* ===== VANTAGENS ===== */}
      <section className="container_aventuras">
        <div className="container text-center">
          <h2 className="mb-5 fw-bold" style={{ color: "#bd83f2" }}>
            Suas aventuras começam aqui
          </h2>

          <div className="row g-4 align-items-stretch">
            <FeatureCard
              title="Descubra locais"
              text="Encontre cafés, lojas e espaços para jogar perto de você"
              icon={<img src={iconLocation} width={35} />}
            />

            <FeatureCard
              title="Conecte-se"
              text="Conheça jogadores com os mesmos interesses e forme o seu grupo"
              icon={<img src={iconGrupos} width={50} />}
            />

            <FeatureCard
              title="Chat Integrado"
              text="Converse com outros jogadores e organize as suas sessões"
              icon={<img src={iconChat} width={32 } />}
            />
          </div>
        </div>
      </section>

      {/* ===== TIPOS DE JOGOS ===== */}
      <section className="container_games">
        <div className="container text-center">
          <h2 className="mb-5 fw-bold" style={{ color: "#bd83f2" }}>
            Tipos de jogos Suportados
          </h2>

          <div className="row row-cols-1 row-cols-md-4 g-4">
            <GameCard title="RPG de Mesa" subtitle="D&D, Pathfinder, Call of Cthulhu e muito mais" icon={<img src={icondices} width={40} />} />
            <GameCard title="Jogo de cartas" subtitle="Magic, Pokemon, Yugi-oh e outros jogos TCGs" icon={<img src={iconcards} width={40} />} />
            <GameCard title="Board Games" subtitle="Catan, Ticket to Ride, Carcassonne e muito mais" icon={<img src={iconTrophy} width={40} />} />
            <GameCard title="Wargames" subtitle="Warhammer, X-Wing, Bolt Action e outros" icon={<img src={iconStar} width={40} />} />
          </div>
        </div>
      </section>

      {/* ===== CALL TO ACTION FINAL ===== */}
<section className="py-5">
  <div className="container">
    <div
      className="text-center p-5 mx-auto"
      style={{
        maxWidth: "900px",
        backgroundColor: "#2a0f4d",
        borderRadius: "20px",
        border: "1px solid #3d1a66",
      }}
    >
      <h2 className="fw-bold mb-3 h2">
        Pronto para a aventura?
      </h2>

      <p className="text-secondary mb-4 h5 ">
        Junte-se à comunidade e nunca mais jogue sozinho
      </p>

      <Link
        to="/cadastro"
        className="btn btn-lg text-white px-5"
        style={{
          backgroundColor: "#A345F5",
          borderRadius: "10px",
        }}
      >
        Criar Conta Grátis
      </Link>
    </div>
  </div>
</section>


      {/* ===== FOOTER (RESTAURADO) ===== */}
      <footer
        className="text-center py-4 mt-5"
        style={{
          backgroundColor: "#1a062d",
          borderTop: "1px solid #350d58",
        }}
      >
        <p className="mb-0">
          © 2026 RPGConnect — Criado por aventureiros para aventureiros.
        </p>
        <small className="opacity-40">projeto web universitário</small>
      </footer>
    </div>
  );

  
}


/* ===== COMPONENTES ===== */

function FeatureCard({ title, text, icon }) {
  return (
    <div className="col-md-4">
      <div
        className="p-4 h-100 text-start"
        style={{
          backgroundColor: "#220d3d",
          borderRadius: "15px",
          border: "1px solid #3d1a66",
        }}
      >
        <div
          className="mb-3 d-flex align-items-center justify-content-center"
          style={{
            width: "68px",
            height: "68px",
            backgroundColor: "#3d1a66",
            borderRadius: "8px",
          }}
        >
          {icon}
        </div>

        <h4 className="fw-bold h4">{title}</h4>
        <p className="text-secondary small">{text}</p>
      </div>
    </div>
  );
}

function GameCard({ title, subtitle, icon }) {
  return (
    <div className="col">
      <div
        className="p-4 h-100 d-flex flex-column align-items-center justify-content-center"
        style={{
          backgroundColor: "#220d3d",
          borderRadius: "15px",
          border: "1px solid #3d1a66",
        }}>

      <div
          className="mb-3 d-flex align-items-center justify-content-center"
          style={{
            width: "68px",
            height: "68px",
            backgroundColor: "#3d1a66",
            borderRadius: "8px",
          }}
        >
          {icon}
        </div>

        <h5 className="fw-bold h4">{title}</h5>
        <p className="text-secondary small ">{subtitle}</p>
      </div>
    </div>
  );
}


