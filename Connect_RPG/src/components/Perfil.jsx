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
      <nav className="navbar navbar-expand-lg navbar-dark app-navbar sticky-top w-100">
        <div className="container-fluid px-lg-5"> {/* container-fluid para manter a largura total */}
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/inicio">
            <img src={logo} alt="logo" width="50" />
            <span className="fw-semibold text-white">RPGConnect</span>
          </Link>
          <div className="collapse navbar-collapse" id="appNav">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
              <li className="nav-item">
                <Link className="nav-link nav-link-active rounded px-3 d-flex align-items-center gap-2" to="/">
                  <img src={iconInicio} alt="Início" width="20" /> Início
                </Link>
              </li>
              <li className="nav-item"><Link className="nav-link" to="/dashboard"><img src={iconDashboard} width="22" alt="" /> Dashboard</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/mapa"><img src={iconMapa} width="22" alt="" /> Mapa</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/chat"><img src={iconChat} width="22" alt="" /> Chat</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/perfil"><img src={iconPerfil} width="22" alt="" /> Perfil</Link></li>
            </ul>
          </div>
        </div>
      </nav>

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