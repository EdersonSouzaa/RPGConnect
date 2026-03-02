import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";
import "../styles/chat.css";

/* ===== ATIVOS NAVBAR ===== */
import logo from "../assets/icone_logo.png";
import iconChat from "../assets/chat_icon.png"; // Verifique se o nome do arquivo está correto
import iconPerfil from "../assets/icone_perfil.png";
import iconMapa from "../assets/icone_mapa.png"; // Mantido caso queira adicionar na nova navbar

/* ===== ATIVOS ESPECÍFICOS DO CHAT ===== */
import chatImg from "../assets/imgchat.png";
import groupMembers from "../assets/group_members.png";
import searchIcon from "../assets/icon_search.png";

if (typeof window !== "undefined" && typeof global === "undefined") {
  window.global = window;
}

export default function ChatPage() {
  const [activeTab, setActiveTab] = useState("conversas");
  const [showModal, setShowModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);
  const [mensagem, setMensagem] = useState("");
  
  const [mensagens, setMensagens] = useState([]); 
  const [usuariosOnline, setUsuariosOnline] = useState([]);
  
  const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado")) || {};
  const socket = useRef(null); 
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!usuarioLogado.id) return;

    socket.current = io("http://localhost:8080", {
      transports: ["websocket"], 
      autoConnect: true
    });

    socket.current.emit("join", String(usuarioLogado.id));

    socket.current.on("receber_mensagem", (novaMsg) => {
      setMensagens((prev) => {
        const jaExiste = prev.some(m => 
          m.timestamp === novaMsg.timestamp && 
          m.conteudo === novaMsg.conteudo &&
          m.remetenteId === novaMsg.remetenteId
        );
        if (jaExiste) return prev;
        return [...prev, novaMsg];
      });
    });

    return () => {
      if (socket.current) socket.current.disconnect();
    };
  }, [usuarioLogado.id]);

  useEffect(() => {
    if (!usuarioLogado.id) return;
    const fetchOnlineUsers = async () => {
      try {
        const res = await fetch(`http://localhost:8080/usuarios/usuarios-online?usuarioId=${usuarioLogado.id}`);
        if (!res.ok) throw new Error("Erro ao buscar usuários");
        const data = await res.json();
        setUsuariosOnline(data);
      } catch (err) { 
        console.error("Erro ao buscar usuários online:", err); 
      }
    };
    fetchOnlineUsers();
    const interval = setInterval(fetchOnlineUsers, 3000);
    return () => clearInterval(interval);
  }, [usuarioLogado.id]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  useEffect(() => {
    if (usuarioSelecionado && usuarioLogado.id) {
      fetch(`http://localhost:8080/usuarios/historico/${usuarioLogado.id}/${usuarioSelecionado.id}`)
        .then(res => res.json())
        .then(dados => setMensagens(Array.isArray(dados) ? dados : []))
        .catch(() => setMensagens([]));
    }
  }, [usuarioSelecionado, usuarioLogado.id]);

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (mensagem.trim() && usuarioSelecionado && socket.current?.connected) {
      const chatMessage = {
        remetenteId: Number(usuarioLogado.id),
        destinatarioId: Number(usuarioSelecionado.id),
        conteudo: mensagem,
        timestamp: new Date().toISOString()
      };
      socket.current.emit("enviar_mensagem", chatMessage);
      setMensagens((prev) => [...prev, chatMessage]); 
      setMensagem("");
    }
  };

  const handleCreateGroup = (e) => {
    e.preventDefault();
    alert(`Grupo "${groupName}" criado com sucesso!`);
    setShowModal(false);
  };

  return (
    <div className="chat-app-container">
      {/* ===== NOVA NAVBAR (HEADER) ===== */}
      <header className="main-header">
        <div className="container header-container">
          <div className="header-left">
            <Link className="brand" to="/">
              <img src={logo} alt="Logo" className="nav-logo-img" />
              <span className="brand-text">RPG CONNECT</span>
            </Link>
          </div>

          <div className="header-right">
             <Link to="/" className="nav-icon-link" data-protected="true" title="Chat">
                <button className="btn-join">Inicio</button>
             </Link>
             <Link to="/mapa" className="nav-icon-link" data-protected="true" title="Mapa">
                <img src={iconMapa} alt="Mapa" /> Mapa
              </Link>
            <Link to="/perfil" className="nav-icon-link" data-protected="true" title="Perfil">
              <img src={iconPerfil} alt="Perfil" /> Perfil
            </Link>
          </div>
        </div>
      </header>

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
              <div className="usuarios-online">
                {usuarioSelecionado ? (
                  <div className="chat-item active-chat">
                    <div className="chat-avatar">
                      <img src={`https://ui-avatars.com/api/?name=${usuarioSelecionado.nome}&background=random`} alt="" />
                      <span className="online-dot"></span>
                    </div>
                    <div className="chat-info">
                      <div className="chat-header">
                        <h6>{usuarioSelecionado.nome}</h6>
                      </div>
                      <p className="chat-last-message">Conversa ativa</p>
                    </div>
                  </div>
                ) : (
                  <p className="no-users">Nenhuma conversa aberta.</p>
                )}
              </div>
            ) : (
              <div className="usuarios-online">
                <div className="sidebar-search-container px-2 mb-2">
                  <input
                    type="text"
                    placeholder="Pesquisar..."
                    className="sidebar-search-field w-100"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                {usuariosOnline
                  .filter(u => u.nome.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((user) => (
                    <div key={user.id} className="chat-item" onClick={() => { setUsuarioSelecionado(user); setActiveTab("conversas"); }}>
                      <div className="chat-avatar">
                        <img src={`https://ui-avatars.com/api/?name=${user.nome}&background=random`} alt="" />
                        <span className="online-dot"></span>
                      </div>
                      <div className="chat-info"><h6>{user.nome}</h6></div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </aside>

        <main className="content">
          <div className="content-inner">
            {!usuarioSelecionado ? (
              <div className="empty-state">
                <div className="hero-icon"><img src={chatImg} alt="ícone" /></div>
                <h2>Selecione uma conversa</h2>
                <p>Busque aventureiros para iniciar o chat.</p>
              </div>
            ) : (
              <div className="chat-window">
                <div className="chat-header-top">
                  <div className="chat-header-info">
                    <h5>{usuarioSelecionado.nome}</h5>
                    <span className="chat-status">Online</span>
                  </div>
                </div>

                <div className="chat-messages">
                  {mensagens.map((msg, index) => (
                    <div key={index} className={`message ${msg.remetenteId === Number(usuarioLogado.id) ? "sent" : "received"}`}>
                      {msg.conteudo}
                    </div>
                  ))}
                  <div ref={scrollRef} />
                </div>

                <form className="chat-input-area" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    placeholder="Digite sua mensagem..."
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    className="chat-input"
                  />
                  <button type="submit" className="send-btn">Enviar</button>
                </form>
              </div>
            )}
          </div>
        </main>
      </section>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Criar novo grupo</h3>
            <input type="text" placeholder="Nome do grupo" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
            <div className="modal-buttons">
              <button onClick={handleCreateGroup}>Criar</button>
              <button onClick={() => setShowModal(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}