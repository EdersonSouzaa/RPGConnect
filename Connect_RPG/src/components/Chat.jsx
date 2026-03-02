import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client"; // Mudança aqui para estabilidade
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

// Correção para o erro "global is not defined" em ambientes Vite/Webpack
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
  
  // Novos estados para o funcionamento do chat
  const [mensagens, setMensagens] = useState([]); 
  const [usuariosOnline, setUsuariosOnline] = useState([]);
  
  // Garantia de que usuarioLogado não seja null para evitar erros de leitura
  // No ChatPage.jsx
  const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado")) || {};
  const socket = useRef(null); // Agora usamos Socket.io
  const scrollRef = useRef(null);

  // === CONFIGURAÇÃO DO CHAT (SOCKET.IO) ===
  useEffect(() => {
    if (!usuarioLogado.id) return;

    // Conecta ao servidor Node.js
    socket.current = io("http://localhost:8080", {
      transports: ["websocket"], 
      autoConnect: true
    });

    // Entra na "sala" do usuário logado usando STRING para evitar erro de sala
    socket.current.emit("join", String(usuarioLogado.id));

    // Escuta quando uma nova mensagem chega
    socket.current.on("receber_mensagem", (novaMsg) => {
      console.log("Chegou mensagem nova via Socket:", novaMsg);

      setMensagens((prev) => {
        // 1. Evita duplicados (caso a mensagem venha pelo Socket e pelo handleSendMessage ao mesmo tempo)
        const jaExiste = prev.some(m => 
          m.timestamp === novaMsg.timestamp && 
          m.conteudo === novaMsg.conteudo &&
          m.remetenteId === novaMsg.remetenteId
        );
        
        if (jaExiste) return prev;

        // 2. Adiciona a mensagem na lista
        // Nota: Removi o filtro de 'usuarioSelecionado' aqui para garantir que a mensagem 
        // seja processada. O histórico se encarrega de limpar a tela ao trocar de chat.
        return [...prev, novaMsg];
      });
    });

    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
    // Removido usuarioSelecionado?.id daqui para o socket ficar estável
  }, [usuarioLogado.id]);

  // === BUSCA DE USUÁRIOS ONLINE ===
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

  // Scroll automático para a última mensagem
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  // === CARREGAR HISTÓRICO ===
  useEffect(() => {
    if (usuarioSelecionado && usuarioLogado.id) {
      fetch(`http://localhost:8080/usuarios/historico/${usuarioLogado.id}/${usuarioSelecionado.id}`)
        .then(res => {
          if (!res.ok) throw new Error("Rota não encontrada no servidor");
          return res.json();
        })
        .then(dados => setMensagens(Array.isArray(dados) ? dados : []))
        .catch(err => {
          console.warn("Sem histórico ou erro de conexão:", err.message);
          setMensagens([]); 
        });
    }
  }, [usuarioSelecionado, usuarioLogado.id]);

  // === FUNÇÃO DE ENVIAR MENSAGEM ===
  const handleSendMessage = (e) => {
  if (e) e.preventDefault();
  
  if (mensagem.trim() && usuarioSelecionado && socket.current?.connected) {
    const chatMessage = {
      remetenteId: Number(usuarioLogado.id), // Força ser número
      destinatarioId: Number(usuarioSelecionado.id), // Força ser número
      conteudo: mensagem,
      timestamp: new Date().toISOString()
    };

    console.log("Enviando para o servidor:", chatMessage);
    socket.current.emit("enviar_mensagem", chatMessage);
    
    // Adiciona na tela local
    setMensagens((prev) => [...prev, chatMessage]); 
    setMensagem("");
  } else {
    console.error("Socket desconectado ou falta de dados!", {
      socket: socket.current?.connected,
      user: usuarioSelecionado
    });
  }
};

  const handleCreateGroup = (e) => {
    e.preventDefault();
    alert(`Grupo "${groupName}" criado com sucesso!`);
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
                <Link className="nav-link nav-link-active rounded px-3 d-flex align-items-center gap-2" to="/inicio" style={{ backgroundColor: "#A345F5", color: "white" }}>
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
        <aside className="sidebar">
          <div className="mb-3 d-grid">
            <button className="botao_criar_grupo" onClick={() => setShowModal(true)}>
              ＋ Criar grupo
            </button>
          </div>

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
                      onClick={() => { setUsuarioSelecionado(user); setActiveTab("conversas"); setMensagens([]); }}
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
                    {usuarioSelecionado.nome?.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()}
                  </div>
                  <div className="chat-header-info">
                    <h5>{usuarioSelecionado.nome}</h5>
                    <span className="chat-status">Online</span>
                  </div>
                </div>

                <div className="chat-messages">
                  {mensagens.map((msg, index) => (
                    <div 
                      key={index} 
                      className={`message ${msg.remetenteId === usuarioLogado.id ? "sent" : "received"}`}
                    >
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
            <input 
              type="text" 
              placeholder="Nome do grupo" 
              value={groupName} 
              onChange={(e) => setGroupName(e.target.value)} 
            />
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