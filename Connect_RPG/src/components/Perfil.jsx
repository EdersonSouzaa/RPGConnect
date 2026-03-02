import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/perfil.css'; 

import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconDashboard from "../assets/espadas_icone.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/icone_chat.png";
import iconPerfil from "../assets/icone_perfil.png";

export default function Perfil() {
  const [usuarioEmail, setUsuarioEmail] = useState("");
  const [nome, setNome] = useState("");
  const [bio, setBio] = useState("");
  const [jogos, setJogos] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [alerta, setAlerta] = useState({ mensagem: "", tipo: "", visivel: false });

  const uploadInputRef = useRef(null);

  useEffect(() => {
    const emailLogado = sessionStorage.getItem('usuarioAtualEmail') || 
                        localStorage.getItem('usuarioAtualEmail') || 
                        "Aventureiro@RPGConnect.com";
    setUsuarioEmail(emailLogado);
    setAvatar(localStorage.getItem(`avatar_${emailLogado}`));
    setNome(localStorage.getItem(`nome_${emailLogado}`) || "");
    setBio(localStorage.getItem(`bio_${emailLogado}`) || "");
    setJogos(localStorage.getItem(`jogos_${emailLogado}`) || "");
  }, []);

  const exibirAlerta = (msg, tipo) => {
    setAlerta({ mensagem: msg, tipo: tipo, visivel: true });
    setTimeout(() => setAlerta(prev => ({ ...prev, visivel: false })), 4000);
  };

  const handleUploadAvatar = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageData = event.target.result;
        setAvatar(imageData);
        localStorage.setItem(`avatar_${usuarioEmail}`, imageData);
        exibirAlerta('Avatar atualizado!', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  const salvarPerfil = () => {
    if (!nome.trim() || !bio.trim() || !jogos.trim()) {
      exibirAlerta('Por favor, preencha todos os campos.', 'danger');
      return;
    }
    localStorage.setItem(`nome_${usuarioEmail}`, nome);
    localStorage.setItem(`bio_${usuarioEmail}`, bio);
    localStorage.setItem(`jogos_${usuarioEmail}`, jogos);
    exibirAlerta('Perfil salvo com sucesso!', 'success');
  };

  const autoResize = (e) => {
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
  };

  return (
    <div className="perfil-page-bg min-vh-100">
      {/* NAVBAR - OCUPANDO 100% DA LARGURA */}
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
             <Link to="/dashboard" className="nav-icon-link" data-protected="true" title="Mapa">
            <img src={iconDashboard} alt="Dashboard" /> Dashboard
          </Link>
         <Link to="/mapa" className="nav-icon-link" data-protected="true" title="Mapa">
            <img src={iconMapa} alt="Mapa" /> Mapa
          </Link>
            <Link to="/chat" className="nav-icon-link" data-protected="true" title="Chat">
              <img src={iconChat} alt="Chat" /> Chat
            </Link>
          </div>
            </div>
          </header>

      <main className="container py-5">
        {alerta.visivel && (
          <div className={`alert alert-${alerta.tipo} alert-custom fade show`} role="alert">
            {alerta.mensagem}
          </div>
        )}

        {/* CONTAINER DO PERFIL COM LARGURA MÉDIA */}
        <div className="user-profile-glass medium-size">
          <div className="profile-header mb-4">
            <div 
              className="avatar_usuario" 
              style={{ backgroundImage: avatar ? `url(${avatar})` : 'none' }}
              onClick={() => uploadInputRef.current.click()}
            >
              {!avatar && <span className="plus-icon">+</span>}
            </div>
            <input type="file" ref={uploadInputRef} onChange={handleUploadAvatar} accept="image/*" className="d-none" />
            
            <div className="header-text">
              <h1 className="user-name-title">{nome || "Novo Aventureiro"}</h1>
              <p className="texto_user">Nível 1 • Pronto pra jogar?</p>
            </div>
          </div>

          <div className="info-grid">
            <div className="chat-card">
              <p className="chat-title">NOME DO PERSONAGEM</p>
              <input type="text" className="chat-subtitle" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome..." />
              <p className="chat-user-email">{usuarioEmail}</p>
            </div>

            <div className="chat-card">
              <p className="chat-title">BIOGRAFIA DO HERÓI</p>
              <textarea className="chat-subtitle" value={bio} onChange={(e) => setBio(e.target.value)} onInput={autoResize} placeholder="Sua história..." rows="1" />
            </div>

            <div className="chat-card">
              <p className="chat-title">GRIMÓRIO DE JOGOS</p>
              <textarea className="chat-subtitle" value={jogos} onChange={(e) => setJogos(e.target.value)} onInput={autoResize} placeholder="D&D, Ordem, Tormenta..." rows="1" />
            </div>
          </div>

          <button className="botao_salvarPerfil" onClick={salvarPerfil}>Gravar Alterações</button>
        </div>
      </main>
    </div>
  );
}