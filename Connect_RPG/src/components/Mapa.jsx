import { useEffect } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "leaflet/dist/leaflet.css";

import { initMapa } from "../js/mapa";
import "../styles/mapa.css";

/* ===== IMPORTAÇÃO DOS ÍCONES (IGUAL À HOME) ===== */
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/chat_icon.png";
import iconPerfil from "../assets/icone_perfil.png";

export default function Mapa() {
  useEffect(() => {
    const timer = setTimeout(() => {
      initMapa();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="app-bg text-light">
      {/* ===== NAVBAR COM ÍCONES REPLICADOS ===== */}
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
                  <img src={iconInicio} width={20} alt="" /> Início
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/chat">
                  <img src={iconChat} width={22} alt="" /> Chat
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/perfil">
                  <img src={iconPerfil} width={22} alt="" /> Perfil
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* ===== CONTEÚDO DO MAPA ===== */}
      <main className="main-content container-fluid p-4">
        <div className="container mb-3 text-start">
          <h2 className="fw-bold" style={{ color: "#bd83f2" }}>Explorar Locais</h2>
          <p className="subtitle opacity-75">
            Descubra lugares tranquilos para suas sessões
          </p>
        </div>

        <div className="container map-section">
          <aside className="side-panel p-4">
            <div className="search-box mb-3">
               <i className="fa-solid fa-magnifying-glass me-2" style={{color: "#A345F5"}}></i>
               <input 
                 type="text" 
                 placeholder="Buscar locais..." 
                 className="bg-transparent border-0 text-white w-100"
                 style={{ outline: "none" }}
               />
            </div>
            <button className="btn-sync w-100">
              Sincronizar Localização
            </button>
          </aside>

          <div className="map-area">
            <div id="map"></div>
          </div>
        </div>
      </main>

     
    </div>
  );
}