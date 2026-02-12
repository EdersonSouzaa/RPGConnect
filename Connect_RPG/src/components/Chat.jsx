import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/chat.css";

/* ===== IMAGENS NAVBAR ===== */
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/chat_icon.png";
import iconPerfil from "../assets/icone_perfil.png";
import chatImg from "../assets/imgchat.png";
import groupMembers from "../assets/group_members.png";
import searchIcon from "../assets/icon_search.png";

export default function ChatPage() {
  const [activeTab, setActiveTab] = useState("conversas");
  const [showModal, setShowModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);

  // MOCK de usuários (depois você liga na API)
  const users = [
    "Aragorn",
    "Legolas",
    "Gandalf",
    "Frodo",
    "Sauron",
    "Geralt",
    "Yennefer",
    "Kratos",
    "Atreus",
    "Zelda",
    "Link",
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
    <>
      {/* ===== NAVBAR ===== */}
      <nav className="navbar navbar-expand-lg navbar-dark app-navbar sticky-top">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/inicio">
            <img src={logo} alt="logo" width={50} />
            <span className="fw-semibold">RPGConnect</span>
          </Link>

          <div className="collapse navbar-collapse show">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <li className="nav-item">
                <Link
                  className="nav-link text-white rounded px-3 d-flex align-items-center gap-2 nav-active"
                  to="/"
                >
                  <img src={iconInicio} width={20} alt="" /> Início
                </Link>
              </li>

              <li className="nav-item">
                <Link className="nav-link d-flex align-items-center gap-2" to="/mapa">
                  <img src={iconMapa} width={22} alt="" /> Mapa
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

      {/* ===== LAYOUT ===== */}
      <section className="chat-layout">
        <aside className="sidebar">
          <div className="mb-3 d-grid">
            <button
              className="botao_criar_grupo"
              onClick={() => setShowModal(true)}
            >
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
        </aside>

        <main className="content">
          <div className="content-inner">
            <div className="empty-state">
              <div className="hero-icon">
                <img src={chatImg} alt="ícone" />
              </div>
              <h2>Selecione uma conversa</h2>
              <p>Escolha uma conversa ou busque novos usuários</p>
            </div>
          </div>
        </main>
      </section>

      {/* ===== MODAL ===== */}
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

              {/* BUSCA MEMBROS */}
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
                    className={`dropdown-item ${
                      selectedMembers.includes(user) ? "selected" : ""
                    }`}
                    onClick={() => toggleMember(user)}
                  >
                    {user}
                  </div>
                ))}
              </div>

              {/* SELECIONADOS */}
              <div className="selected-members">
                {selectedMembers.map((member) => (
                  <span key={member} className="member-tag">
                    {member}
                  </span>
                ))}
              </div>

              <p className="member-count">
                {selectedMembers.length} / {MAX_MEMBERS} membros
              </p>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </button>

                <button type="submit" className="btn-create">
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
