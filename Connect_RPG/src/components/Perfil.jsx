import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../styles/perfil.css';
import { api, getUsuarioLogado, salvarUsuarioLogado } from '../js/auth';
import { getLevelInfo } from '../js/xp';

import logo from "../assets/icone_logo.png";
import iconDashboard from "../assets/espadas_icone.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/icone_chat.png";

const TAMANHO_AVATAR = 256;           // o avatar é recortado e reduzido antes de enviar
const ARQUIVO_MAX = 10 * 1024 * 1024; // limite do arquivo original escolhido
const LIMITES = { nome: 50, bio: 500, jogos: 300 };

// Recorta a imagem em quadrado e reduz para 256x256 (JPEG), gerando poucas dezenas de KB
const reduzirImagem = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const lado = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = TAMANHO_AVATAR;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#1a1236"; // fundo para imagens com transparência
      ctx.fillRect(0, 0, TAMANHO_AVATAR, TAMANHO_AVATAR);
      ctx.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, TAMANHO_AVATAR, TAMANHO_AVATAR);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    img.src = src;
  });

// Versões antigas guardavam o perfil em chaves soltas do navegador
const chavesAntigas = (email) => ["nome", "bio", "jogos", "avatar"].map((c) => `${c}_${email}`);

export default function Perfil() {
  // Começa com os dados já conhecidos e atualiza com o servidor em seguida
  const [inicial] = useState(() => getUsuarioLogado() || {});
  const [nome, setNome] = useState(inicial.nome || "");
  const [bio, setBio] = useState(inicial.bio || "");
  const [jogos, setJogos] = useState(inicial.jogos || "");
  const [avatar, setAvatar] = useState(inicial.avatar || null);
  const [nivel, setNivel] = useState(() => getLevelInfo().level);
  const [salvando, setSalvando] = useState(false);
  const [alerta, setAlerta] = useState({ mensagem: "", tipo: "", visivel: false });

  const uploadInputRef = useRef(null);
  const alertaTimeoutRef = useRef(null);

  const preencher = (usuario) => {
    setNome(usuario.nome || "");
    setBio(usuario.bio || "");
    setJogos(usuario.jogos || "");
    setAvatar(usuario.avatar || null);
  };

  const exibirAlerta = (msg, tipo) => {
    setAlerta({ mensagem: msg, tipo: tipo, visivel: true });
    clearTimeout(alertaTimeoutRef.current);
    alertaTimeoutRef.current = setTimeout(() => setAlerta(prev => ({ ...prev, visivel: false })), 4000);
  };

  // Carrega do servidor (fonte oficial); dados antigos do navegador só preenchem campos vazios
  useEffect(() => {
    api("/usuarios/me")
      .then(async (usuario) => {
        salvarUsuarioLogado(usuario);
        const email = usuario.email || "anon";
        const [nomeAntigo, bioAntiga, jogosAntigos, avatarAntigo] = chavesAntigas(email).map((k) => localStorage.getItem(k));
        preencher({
          ...usuario,
          nome: usuario.nome || nomeAntigo,
          bio: usuario.bio || bioAntiga,
          jogos: usuario.jogos || jogosAntigos,
          avatar: usuario.avatar || (avatarAntigo ? await reduzirImagem(avatarAntigo).catch(() => null) : null),
        });
      })
      .catch((err) => {
        if (err.status !== 401) exibirAlerta("Não foi possível carregar seu perfil do servidor.", "danger");
      });

    const atualizarNivel = () => setNivel(getLevelInfo().level);
    window.addEventListener("xpUpdated", atualizarNivel);
    return () => {
      window.removeEventListener("xpUpdated", atualizarNivel);
      clearTimeout(alertaTimeoutRef.current);
    };
  }, []);

  // Envia o perfil ao servidor; retorna true se deu certo
  const enviarPerfil = async (dados, mensagemSucesso) => {
    const nomeLimpo = dados.nome.trim();
    if (nomeLimpo.length < 2) {
      exibirAlerta('Informe um nome com pelo menos 2 caracteres.', 'danger');
      return false;
    }
    setSalvando(true);
    try {
      const { usuario } = await api("/usuarios/perfil-update", {
        method: "PUT",
        body: { nome: nomeLimpo, bio: dados.bio.trim(), jogos: dados.jogos.trim(), avatar: dados.avatar },
      });
      salvarUsuarioLogado(usuario);
      chavesAntigas(usuario.email || "anon").forEach((k) => localStorage.removeItem(k));
      exibirAlerta(mensagemSucesso, 'success');
      return true;
    } catch (err) {
      if (err.status !== 401) exibirAlerta(err.message || 'Não foi possível salvar o perfil.', 'danger');
      return false;
    } finally {
      setSalvando(false);
    }
  };

  const handleUploadAvatar = async (e) => {
    const file = e.target.files[0];
    e.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
      exibirAlerta('Formato não suportado. Use PNG, JPG ou WEBP.', 'danger');
      return;
    }
    if (file.size > ARQUIVO_MAX) {
      exibirAlerta('Imagem muito grande (máximo de 10 MB).', 'danger');
      return;
    }

    const url = URL.createObjectURL(file);
    try {
      const reduzida = await reduzirImagem(url);
      const anterior = avatar;
      setAvatar(reduzida);
      const ok = await enviarPerfil({ nome, bio, jogos, avatar: reduzida }, 'Avatar atualizado!');
      if (!ok) setAvatar(anterior);
    } catch (err) {
      exibirAlerta(err.message, 'danger');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const salvarPerfil = () => enviarPerfil({ nome, bio, jogos, avatar }, 'Alterações salvas com sucesso!');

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
            <Link to="/" className="nav-icon-link" title="Início">
                  <button className="btn-join">Inicio</button>
            </Link>

            {/* Ícones separados e sem fundo de grupo */}
             <Link to="/dashboard" className="nav-icon-link" title="Dashboard">
            <img src={iconDashboard} alt="Dashboard" /> Dashboard
          </Link>
         <Link to="/mapa" className="nav-icon-link" title="Mapa">
            <img src={iconMapa} alt="Mapa" /> Mapa
          </Link>
            <Link to="/chat" className="nav-icon-link" title="Chat">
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
              onClick={() => !salvando && uploadInputRef.current.click()}
              style={{ overflow: 'hidden', position: 'relative' }}
              title="Trocar avatar"
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt="Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span className="plus-icon">+</span>
              )}
            </div>
            <input type="file" ref={uploadInputRef} onChange={handleUploadAvatar} accept="image/png,image/jpeg,image/webp,image/gif" className="d-none" />

            <div className="header-text">
              <h1 className="user-name-title">{nome || "Novo Aventureiro"}</h1>
              <p className="texto_user">Nível {nivel} • Pronto pra jogar?</p>
            </div>
          </div>

          <div className="info-grid">
            <div className="chat-card">
              <p className="chat-title">NOME DO PERSONAGEM</p>
              <input type="text" className="chat-subtitle" value={nome} maxLength={LIMITES.nome} onChange={(e) => setNome(e.target.value)} placeholder={nome || "Seu nome..."} />
              <p className="chat-user-email"></p>
            </div>

            <div className="chat-card">
              <p className="chat-title">BIOGRAFIA DO HERÓI</p>
              <textarea className="chat-subtitle" value={bio} maxLength={LIMITES.bio} onChange={(e) => setBio(e.target.value)} onInput={autoResize} placeholder="Sua história..." rows="1" />
            </div>

            <div className="chat-card">
              <p className="chat-title">GRIMÓRIO DE JOGOS</p>
              <textarea className="chat-subtitle" value={jogos} maxLength={LIMITES.jogos} onChange={(e) => setJogos(e.target.value)} onInput={autoResize} placeholder="D&D, Ordem, Tormenta..." rows="1" />
            </div>
          </div>

          <button className="botao_salvarPerfil" onClick={salvarPerfil} disabled={salvando}>{salvando ? "Gravando..." : "Gravar Alterações"}</button>
        </div>
      </main>
    </div>
  );
}
