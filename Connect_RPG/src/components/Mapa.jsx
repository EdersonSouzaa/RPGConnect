import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

import {
  initMapa,
  destruirMapa,
  atualizarStatusMarcadores,
  sincronizarUsuario,
  focarLocal,
  locaisRPG,
  calcularStatusReal,
  criarRota
} from "../js/mapa";
import { registrarXP } from "../js/xp";

import "../styles/mapa.css";

import iconChat from "../assets/chat_icon.png";
import iconPerfil from "../assets/icone_perfil.png";
import iconDashboard from "../assets/espadas_icone.png";
import logo from "../assets/icone_logo.png";

const ATRASO_XP_BUSCA_MS = 800; // XP da busca só depois que o usuário para de digitar

export default function Mapa() {
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [agora, setAgora] = useState(() => new Date()); // atualiza o status aberto/fechado
  const mapaRef = useRef(null);

  // Cria o mapa ao entrar na página e o destrói ao sair (permite voltar à página sem tela em branco)
  useEffect(() => {
    initMapa(mapaRef.current);
    const relogio = setInterval(() => {
      setAgora(new Date());
      atualizarStatusMarcadores();
    }, 60_000);
    return () => {
      clearInterval(relogio);
      destruirMapa();
    };
  }, []);

  // Filtro de busca + status
  const locaisFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return locaisRPG.filter((local) => {
      const correspondeBusca =
        local.nome.toLowerCase().includes(termo) ||
        (local.desc && local.desc.toLowerCase().includes(termo));

      const status = calcularStatusReal(local, agora);

      if (filtroStatus === "aberto") return correspondeBusca && status.aberto;
      if (filtroStatus === "fechado") return correspondeBusca && !status.aberto;
      return correspondeBusca;
    });
  }, [busca, filtroStatus, agora]);

  // XP por busca com resultado (o servidor limita a quantidade por dia)
  useEffect(() => {
    if (busca.trim().length <= 2 || locaisFiltrados.length === 0) return;
    const timer = setTimeout(() => registrarXP("busca_mapa"), ATRASO_XP_BUSCA_MS);
    return () => clearTimeout(timer);
  }, [busca, locaisFiltrados.length]);

  const handleSelecionarLocal = (local) => {
    focarLocal(local.coords);
    // XP só quando a rota é realmente traçada
    if (criarRota(local.coords)) registrarXP("rota_mapa");
  };

  return (
    <div className="map-page-wrapper">
      <header className="main-header">
        <div className="container header-container">
          <div className="header-left">
            <Link className="brand" to="/">
              <img src={logo} alt="Logo" className="nav-logo-img" />
              <span className="brand-text">RPG CONNECT</span>
            </Link>
          </div>
          <div className="header-right">
            <Link to="/" className="nav-icon-link">
              <button className="btn-join">Inicio</button>
            </Link>
            <Link to="/dashboard" className="nav-icon-link">
              <img src={iconDashboard} alt="Dashboard" /> Dashboard
            </Link>
            <Link to="/chat" className="nav-icon-link">
              <img src={iconChat} alt="Chat" /> Chat
            </Link>
            <Link to="/perfil" className="nav-icon-link">
              <img src={iconPerfil} alt="Perfil" /> Perfil
            </Link>
          </div>
        </div>
      </header>

      <main className="map-dashboard">
        <div className="sidebar-rpg">
          <div className="sidebar-header-rpg">
            <h2 className="rpg-title-gold">Explorador de Reinos</h2>
            <p className="rpg-subtitle">Onde a sua próxima aventura começa</p>
          </div>

          <div className="rpg-search-container">
            <div className="rpg-search-input">
              <input
                type="text"
                placeholder="Nome da taverna, guilda..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
              <span className="search-glow"></span>
            </div>
          </div>

          <div className="rpg-filter-pills">
            <button onClick={() => setFiltroStatus("todos")} className={filtroStatus === "todos" ? "active" : ""}>Todos</button>
            <button onClick={() => setFiltroStatus("aberto")} className={filtroStatus === "aberto" ? "active" : ""}>Abertos</button>
            <button onClick={() => setFiltroStatus("fechado")} className={filtroStatus === "fechado" ? "active" : ""}>Fechados</button>
          </div>

          <div className="locais-scroll-area">
            {locaisFiltrados.length > 0 ? (
              locaisFiltrados.map((local) => {
                const status = calcularStatusReal(local, agora);
                return (
                  <div
                    key={local.nome}
                    className={`rpg-location-card ${status.aberto ? 'status-open' : 'status-closed'}`}
                    onClick={() => handleSelecionarLocal(local)}
                  >
                    <div className="card-top">
                      <span className="category-tag">{local.categoria}</span>
                      <span className={`status-dot ${status.aberto ? 'online' : 'offline'}`}></span>
                    </div>
                    <h3 className="location-name">{local.nome}</h3>
                    <div className="card-footer">
                      <span className="status-label">{status.aberto ? "Portões Abertos" : "Caminho Bloqueado"}</span>
                      <span className="explore-hint">Zarpas para cá →</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-state-rpg">Nenhum local encontrado nos mapas...</div>
            )}
          </div>

          <button className="btn-gps-rpg" onClick={sincronizarUsuario}>
            <span className="gps-icon">📍</span> Sincronizar Bússola
          </button>
        </div>

        <div className="map-viewer-container">
          <div id="map" ref={mapaRef} className="rpg-map-frame" style={{ position: "relative" }}></div>
          <div className="map-overlay-vignette"></div>
        </div>
      </main>
    </div>
  );
}
