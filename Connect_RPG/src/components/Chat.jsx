import React, { useState, useEffect  } from "react";
import { Link } from "react-router-dom";
import "../styles/chat.css";

/* ===== IMAGENS NAVBAR ===== */
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconPerfil from "../assets/icone_perfil.png";

/* ===== ATIVOS ESPECÍFICOS DO CHAT ===== */
import iconChat from "../assets/chat_icon.png";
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

      if (!res.ok) {
        throw new Error("Erro ao buscar usuários online");
      }

      const data = await res.json();
      setUsuariosOnline(data);
    } catch (err) {
      console.error("Erro:", err);
    }
  };

  fetchOnlineUsers();
  const interval = setInterval(fetchOnlineUsers, 3000);

  return () => clearInterval(interval);
}, []);

  // MOCK de usuários
  const users = [
    "Aragorn", "Legolas", "Gandalf", "Frodo", "Sauron", 
    "Geralt", "Yennefer", "Kratos", "Atreus", "Zelda", "Link"
  ];

  const MIN_MEMBERS = 2;
  const MAX_MEMBERS = 10;

  function toggleMember(user) {
    if (selectedMembers.includes(user)) {
      setSelectedMembers(selectedMembers.filter((m) => m !== user));
    } else {
      if (selectedMembers.length >= MAX_MEMBERS) return;
      setSelectedMembers([...selectedMembers, user]);
    }
  }

  function handleCreateGroup(e) {
    e.preventDefault();
    if (!groupName.trim()) {
      alert("Digite um nome para o grupo.");
      return;
    }
    if (selectedMembers.length < MIN_MEMBERS) {
      alert(`O grupo precisa ter pelo menos ${MIN_MEMBERS} membros.`);
      return;
    }
    alert("Grupo criado com sucesso!");
    setGroupName("");
    setSelectedMembers([]);
    setSearchTerm("");
    setShowModal(false);
  }

  const filteredUsers = users.filter((user) =>
    user.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="chat-app-container">
      {/* ===== NAVBAR PADRÃO (100% LARGURA) ===== */}
      <nav className="navbar navbar-expand-lg navbar-dark app-navbar sticky-top w-100">
        <div className="container-fluid px-lg-5">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/inicio">
            <img src={logo} alt="logo" width={50} />
            <span className="fw-semibold text-white">RPGCONNECT</span>
          </Link>

          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#appNav">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="appNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
              <li className="nav-item">
                <Link 
                  className="nav-link nav-link-active rounded px-3 d-flex align-items-center gap-2" 
                  to="/"
                  style={{ backgroundColor: "#A345F5", color: "white" }}
                >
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

      {/* ===== LAYOUT DO CHAT ===== */}
      <section className="chat-layout">
        <aside className="sidebar">
          <div className="mb-3 d-grid">
            <button className="botao_criar_grupo" onClick={() => setShowModal(true)}>
              ＋ Criar grupo
            </button>
          </div>

          <div className="tabs">
            <button
              className={`tab-btn ${activeTab === "conversas" ? "active" : ""}`}
              onClick={() => setActiveTab("conversas")}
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


          <div className="usuarios-online">
  {usuariosOnline.length === 0 ? (
    <p className="no-users">Nenhum usuário online</p>
  ) : (
    usuariosOnline.map((user) => (
        <div 
            key={user.id} 
            className="chat-item"
            onClick={() => setUsuarioSelecionado(user)}
            style={{ cursor: "pointer" }}
        >
        <div className="chat-avatar">
          <img
            src={`https://ui-avatars.com/api/?name=${user.nome}&background=random`}
            alt={user.nome}
          />
          <span className="online-dot"></span>
        </div>

        <div className="chat-info">
                  <div className="chat-header">
                    <h6>{user.nome}</h6>
                    <span className="chat-time">08:00</span>
                  </div>
                        <p className="chat-last-message">
                          Clique para iniciar conversa...
                        </p>
                    </div>
                 </div>
               ))
             )}
        </div>

        </aside>

        <main className="content">
  <div className="content-inner">

    {!usuarioSelecionado ? (
      <div className="empty-state">
        <div className="hero-icon">
          <img src={chatImg} alt="ícone" />
        </div>
        <h2>Selecione uma conversa</h2>
        <p>Escolha uma conversa ou busque novos usuários</p>
      </div>
    ) : (
      <div className="chat-window">

        {/* HEADER */}
       {/* HEADER */}
<div className="chat-header-top">
  <div className="chat-header-avatar">
    {usuarioSelecionado.nome
      .split(" ")
      .map(n => n[0])
      .slice(0, 2)
      .join("")
    }
  </div>

  <div className="chat-header-info">
    <h5>{usuarioSelecionado.nome}</h5>
    <span className="chat-status">Online</span>
  </div>
</div>

        {/* ÁREA DE MENSAGENS */}
        <div className="chat-messages">
          <div className="message received">
            Inicie a conversa 👋
          </div>
        </div>

        {/* INPUT */}
        <div className="chat-input-area">
          <input
            type="text"
            placeholder="Digite sua mensagem..."
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            className="chat-input"
          />
          <button className="send-btn">
            Enviar
          </button>
        </div>

      </div>
    )}

  </div>
</main>
      </section>

      {/* ===== MODAL DE GRUPO ===== */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Criar Novo Grupo</h3>
            <form onSubmit={handleCreateGroup}>
              <input
                type="text"
                placeholder="Nome do grupo..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
              />
              <input
                type="text"
                placeholder="Buscar membros..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <div className="dropdown-users">
                {filteredUsers.map((user) => (
                  <div
                    key={user}
                    className={`dropdown-item ${selectedMembers.includes(user) ? "selected" : ""}`}
                    onClick={() => toggleMember(user)}
                  >
                    {user}
                  </div>
                ))}
              </div>
              <div className="selected-members">
                {selectedMembers.map((member) => (
                  <span key={member} className="member-tag">{member}</span>
                ))}
              </div>
              <p className="member-count">
                {selectedMembers.length} / {MAX_MEMBERS} membros
              </p>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-create">Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}