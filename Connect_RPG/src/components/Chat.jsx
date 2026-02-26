import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../styles/chat.css";

/* ===== IMAGENS NAVBAR ===== */
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconPerfil from "../assets/icone_perfil.png";

/* ===== ATIVOS ESPECÍFICOS DO CHAT ===== */
import chatImg from "../assets/imgchat.png";
import groupMembers from "../assets/group_members.png";
import searchIcon from "../assets/icon_search.png";

export default function ChatPage() {
  const [activeTab, setActiveTab] = useState("conversas");
  const [showModal, setShowModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);
  const [mensagem, setMensagem] = useState("");

  const [usuariosOnline, setUsuariosOnline] = useState([]);
  const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado"));

  useEffect(() => {
    const fetchOnlineUsers = async () => {
      try {
        const res = await fetch(`http://localhost:8080/usuarios/usuarios-online?usuarioId=${usuarioLogado.id}`);
        if (!res.ok) throw new Error("Erro ao buscar usuários");
        const data = await res.json();
        setUsuariosOnline(data);
      } catch (err) {
        console.error("Erro:", err);
      }
    };

    fetchOnlineUsers();
    const interval = setInterval(fetchOnlineUsers, 3000);
    return () => clearInterval(interval);
  }, [usuarioLogado.id]);

  const handleCreateGroup = (e) => {
    e.preventDefault();
    alert("Grupo criado com sucesso!");
    setShowModal(false);
  };

  return (
    <div className="chat-app-container">
      {/* ===== NAVBAR ===== */}
      <nav className="navbar navbar-expand-lg navbar-dark app-navbar sticky-top w-100">
        <div className="container-fluid px-lg-5">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/inicio">
            <img src={logo} alt="logo" width={50} />
            <span className="fw-semibold text-white">RPGCONNECT</span>
          </Link>
          <div className="collapse navbar-collapse" id="appNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
              <li className="nav-item">
                <Link className="nav-link nav-link-active rounded px-3 d-flex align-items-center gap-2" to="/" style={{ backgroundColor: "#A345F5", color: "white" }}>
                  <img src={iconInicio} alt="Início" width="20" /> Início
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/mapa">
                  <img src={iconMapa} width={22} alt="Mapa" /> Mapa
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/perfil">
                  <img src={iconPerfil} width={22} alt="Perfil" /> Perfil
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <section className="chat-layout">
        {/* ===== SIDEBAR ===== */}
        <aside className="sidebar">
          <div className="mb-3 d-grid">
            <button className="botao_criar_grupo" onClick={() => setShowModal(true)}>
              ＋ Criar grupo
            </button>
          </div>

          {/* BARRA DE BUSCA (Aparece apenas na aba Buscar) */}
          {activeTab === "buscar" && (
            <div className="sidebar-search-container">
              <input
                type="text"
                placeholder="Pesquisar usuário..."
                className="sidebar-search-field"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
              <img src={searchIcon} className="sidebar-search-icon-inside" alt="" />
            </div>
          )}

          <div className="tabs">
            <button
              className={`tab-btn ${activeTab === "conversas" ? "active" : ""}`}
              onClick={() => { setActiveTab("conversas"); setSearchTerm(""); }}
            >
              <img src={groupMembers} width={22} alt="" /> Conversas
            </button>
            <button
              className={`tab-btn ${activeTab === "buscar" ? "active" : ""}`}
              onClick={() => setActiveTab("buscar")}
            >
              <img src={searchIcon} width={19} alt="" /> Buscar
            </button>
          </div>

          <div className="sidebar-content">
            {activeTab === "conversas" ? (
              /* ABA CONVERSAS: Mostra apenas quem você está conversando no momento */
              <div className="usuarios-online">
                {usuarioSelecionado ? (
                  <div className="chat-item active-chat" onClick={() => setUsuarioSelecionado(usuarioSelecionado)}>
                    <div className="chat-avatar">
                      <img src={`https://ui-avatars.com/api/?name=${usuarioSelecionado.nome}&background=random`} alt="" />
                      <span className="online-dot"></span>
                    </div>
                    <div className="chat-info">
                      <div className="chat-header">
                        <h6>{usuarioSelecionado.nome}</h6>
                        <span className="chat-time">agora</span>
                      </div>
                      <p className="chat-last-message">Conversa ativa</p>
                    </div>
                  </div>
                ) : (
                  <p className="no-users">Nenhuma conversa aberta no momento.</p>
                )}
              </div>
            ) : (
              /* ABA BUSCAR: Toda a lista da API fica aqui */
              <div className="usuarios-online">
                {(() => {
                  const filtered = usuariosOnline.filter(u => 
                    u.nome.toLowerCase().includes(searchTerm.toLowerCase())
                  );

                  if (filtered.length === 0 && searchTerm.trim() !== "") {
                    return (
                      <div className="user-not-found">
                        <div className="not-found-icon">🔍</div>
                        <h6>Usuário não encontrado</h6>
                        <p>Nenhum aventureiro com esse nome foi localizado.</p>
                      </div>
                    );
                  }

                  return filtered.map((user) => (
                    <div 
                      key={user.id} 
                      className="chat-item" 
                      onClick={() => { setUsuarioSelecionado(user); setActiveTab("conversas"); }}
                    >
                      <div className="chat-avatar">
                        <img src={`https://ui-avatars.com/api/?name=${user.nome}&background=random`} alt={user.nome} />
                        <span className="online-dot"></span>
                      </div>
                      <div className="chat-info">
                        <div className="chat-header"><h6>{user.nome}</h6></div>
                        <p className="chat-last-message">Clique para iniciar conversa</p>
                      </div>
                    </div>
                  ));
                })()}
              </div>
            )}
          </div>
        </aside>

        {/* ===== CONTEÚDO DO CHAT ===== */}
        <main className="content">
          <div className="content-inner">
            {!usuarioSelecionado ? (
              <div className="empty-state">
                <div className="hero-icon"><img src={chatImg} alt="ícone" /></div>
                <h2>Selecione uma conversa</h2>
                <p>Vá na aba "Buscar" para encontrar usuários online.</p>
              </div>
            ) : (
              <div className="chat-window">
                <div className="chat-header-top">
                  <div className="chat-header-avatar">
                    {usuarioSelecionado.nome.split(" ").map(n => n[0]).slice(0, 2).join("")}
                  </div>
                  <div className="chat-header-info">
                    <h5>{usuarioSelecionado.nome}</h5>
                    <span className="chat-status">Online</span>
                  </div>
                </div>
                <div className="chat-messages">
                  <div className="message received">Inicie sua jornada com {usuarioSelecionado.nome} 👋</div>
                </div>
                <div className="chat-input-area">
                  <input
                    type="text"
                    placeholder="Digite sua mensagem..."
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    className="chat-input"
                  />
                  <button className="send-btn">Enviar</button>
                </div>
              </div>
            )}
          </div>
        </main>
      </section>
      
      {/* ... Modal (mantido conforme seu original) ... */}
    </div>
  );
}