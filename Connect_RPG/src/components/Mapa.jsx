import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

import {
  initMapa,
  sincronizarUsuario,
  focarLocal,
  locaisRPG,
  calcularStatusReal,
  criarRota
} from "../js/mapa";
import { addXP } from "../js/xp";

import "../styles/mapa.css";

import logoImg from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconChat from "../assets/chat_icon.png";
import iconPerfil from "../assets/icone_perfil.png";
import logo from "../assets/icone_logo.png";


export default function Mapa() {
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [locaisFiltrados, setLocaisFiltrados] = useState(locaisRPG);

  // Inicializa o mapa apenas uma vez
  useEffect(() => {
    initMapa();
    
    // Cleanup ao sair da tela de mapa
    return () => {
      const infoRota = document.getElementById("info-rota");
      if (infoRota) infoRota.remove();
    };
  }, []);

  // Filtro de busca + status
  useEffect(() => {
    const filtrados = locaisRPG.filter((local) => {
      const termo = busca.toLowerCase();

      const correspondeBusca =
        local.nome.toLowerCase().includes(termo) ||
        (local.desc && local.desc.toLowerCase().includes(termo));

      const status = calcularStatusReal(local);

      if (filtroStatus === "aberto")
        return correspondeBusca && status.aberto;

      if (filtroStatus === "fechado")
        return correspondeBusca && !status.aberto;

      return correspondeBusca;
    });

    setLocaisFiltrados(filtrados);
    
    // Ganhar XP ao realizar uma busca com sucesso
    if (busca.length > 2 && filtrados.length > 0) {
      addXP(10);
    }
  }, [busca, filtroStatus]);

  return (
    <div className="app-bg text-light min-vh-100">
      {/* NAVBAR */}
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
       <Link to="/" className="nav-icon-link" data-protected="true" title="Chat">
       <button className="btn-join">Inicio</button>
       </Link>
       
       {/* Ícones separados e sem fundo de grupo */}
   
       <Link to="/chat" className="nav-icon-link" data-protected="true" title="Chat">
         <img src={iconChat} alt="Chat" /> Chat
       </Link>
       <Link to="/perfil" className="nav-icon-link" data-protected="true" title="Perfil">
         <img src={iconPerfil} alt="Perfil" /> Perfil
       </Link>
     </div>
       </div>
     </header>

      {/* CONTEÚDO */}
      <main className="main-content container-fluid p-4">
        <div className="container mb-3 text-start">
          <h2 className="fw-bold" style={{ color: "#bd83f2" }}>
            Explorar Locais
          </h2>
          <p className="subtitle opacity-75">
            Descubra lugares tranquilos para suas sessões
          </p>
        </div>

        <div className="container map-section d-flex gap-4">
          {/* SIDEBAR */}
          <aside className="side-panel p-4">
            <div className="search-box mb-3">
              <input
                type="text"
                placeholder="Buscar locais..."
                className="bg-transparent border-0 text-white w-100"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                style={{ outline: "none" }}
              />
            </div>

            {/* FILTROS */}
            <div className="d-flex gap-2 mb-4">
              <button
                onClick={() => setFiltroStatus("todos")}
                className={`btn flex-grow-1 ${
                  filtroStatus === "todos"
                    ? "btn-primary"
                    : "btn-outline-secondary text-white"
                }`}
              >
                Todos
              </button>

              <button
                onClick={() => setFiltroStatus("aberto")}
                className={`btn flex-grow-1 ${
                  filtroStatus === "aberto"
                    ? "btn-success"
                    : "btn-outline-secondary text-white"
                }`}
              >
                Abertos
              </button>

              <button
                onClick={() => setFiltroStatus("fechado")}
                className={`btn flex-grow-1 ${
                  filtroStatus === "fechado"
                    ? "btn-danger"
                    : "btn-outline-secondary text-white"
                }`}
              >
                Fechados
              </button>
            </div>

            {/* LISTA DE LOCAIS */}
            <div
              className="recomendados-lista"
              style={{ maxHeight: "480px", overflowY: "auto" }}
            >
              {locaisFiltrados.map((local, index) => {
                const status = calcularStatusReal(local);

                return (
                  <div
                    key={index}
                    className="card-local mb-2 p-3"
                    onClick={() => {
                      focarLocal(local.coords);
                      criarRota(local.coords);
                      addXP(10); // XP por explorar local
                    }}
                    style={{
                      background: "#2a2550",
                      borderRadius: "12px",
                      cursor: "pointer",
                      borderLeft: `5px solid ${
                        status.aberto ? "#28a745" : "#dc3545"
                      }`
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start">
                      <strong style={{ fontSize: "14px" }}>
                        {local.nome}
                      </strong>

                      <span
                        style={{
                          fontSize: "11px",
                          color: status.aberto
                            ? "#28a745"
                            : "#dc3545"
                        }}
                      >
                        ● {status.aberto ? "Aberto" : "Fechado"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* BOTÃO LOCALIZAÇÃO */}
            <button
              className="btn_sincronizacao"
              onClick={sincronizarUsuario}
            >
              Minha Localização
            </button>
          </aside>

          {/* MAPA */}
          <div className="map-area">
            <div id="map"></div>
          </div>
        </div>
      </main>
    </div>
  );
}
