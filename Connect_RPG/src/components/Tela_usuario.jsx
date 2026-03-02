import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/tela_usuario.css";

// Assets
import logo from "../assets/icone_logo.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconMapa from "../assets/icone_mapa.png";
import iconChat from "../assets/chat_icon.png";
import iconPerfil from "../assets/icone_perfil.png";
import iconDices from "../assets/dices_icon.png";
import plusIcon from "../assets/plus.png";
import swordShield from "../assets/sword_shield.png";
import logoutIcon from "../assets/logout.png";
import iconeNotificacao from "../assets/notificacao.png";

// Popup
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "./alert-dialog";

/* ========================= */
/* ===== LISTA DE CLASSES ===== */
const classesRPG = [
  { nome: "Paladino", descricao: "Guerreiro sagrado movido por juramentos divinos.", imagem: swordShield },
  { nome: "Mago", descricao: "Mestre das artes arcanas e do conhecimento oculto.", imagem: iconDices },
  { nome: "Ladino", descricao: "Especialista em furtividade e ataques surpresa.", imagem: iconPerfil },
  { nome: "Bárbaro", descricao: "Combatente feroz com força bruta incomparável.", imagem: iconInicio },
];

const TelaUsuario = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("usuarioLogado");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const dadosStored = localStorage.getItem("usuarioLogado");
  let nomeParaExibir = "Aventureiro";

  if (dadosStored) {
    try {
      const usuarioObj = JSON.parse(dadosStored);
      nomeParaExibir = usuarioObj.nome.replace(/[0-9]/g, "");
    } catch (error) {
      console.error("Erro ao processar dados do usuário:", error);
    }
  }

  useEffect(() => {
    const usuario = localStorage.getItem("usuarioLogado") || localStorage.getItem("token");
    const linksProtegidos = document.querySelectorAll('[data-protected="true"]');

    const handleClick = (e) => {
      if (!usuario) {
        e.preventDefault();
        navigate("/login");
      }
    };

    linksProtegidos.forEach((link) => link.addEventListener("click", handleClick));
    return () => linksProtegidos.forEach((link) => link.removeEventListener("click", handleClick));
  }, [navigate]);

  return (
    <div className="app-bg min-vh-100 pb-5">
      
      {/* ===== NOVA NAVBAR PADRONIZADA ===== */}
      <header className="main-header">
        <div className="container header-container">
          
          {/* LADO ESQUERDO: LOGO */}
          <div className="header-left">
            <Link className="brand" to="/inicio">
              <img src={logo} alt="Logo" className="nav-logo-img" />
              <span className="brand-text">RPG CONNECT</span>
            </Link>
          </div>

          {/* LADO DIREITO: BOTÃO E LINKS */}
          <div className="header-right">
            <Link to="/" className="nav-icon-link" data-protected="true" title="Chat">
              <button className="btn-join">Inicio</button>
            </Link>
            
            <Link to="/mapa" className="nav-icon-link" data-protected="true" title="Mapa">
              <img src={iconMapa} alt="Mapa" /> Mapa
            </Link>

            <Link to="/chat" className="nav-icon-link" data-protected="true" title="Chat">
              <img src={iconChat} alt="Chat" /> Chat
            </Link>

            <Link to="/perfil" className="nav-icon-link" data-protected="true" title="Perfil">
              <img src={iconPerfil} alt="Perfil" /> Perfil
            </Link>

            {/* LOGOUT INTEGRADO */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button className="btn_deslogar">
                  <img src={logoutIcon} alt="Sair" /> Deslogar
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Sair da Aventura?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Sua jornada será pausada. Tem certeza que deseja deslogar?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="voltar_btn">Voltar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleLogout} className="sair_btn">Sair</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>

      <main className="container mt-5 pt-3">
        <HeaderUsuario nome={nomeParaExibir} />
        <AcessoRapido />
        <ConteudoUsuario />
      </main>
    </div>
  );
};

/* ========================= */
/* ===== COMPONENTES AUXILIARES ===== */

const HeaderUsuario = ({ nome }) => (
  <header className="d-flex align-items-center mb-5">
    <div className="avatar-wrapper">
      <img src="https://i.imgur.com/8Km9tLL.png" alt="User" />
    </div>
    <div className="ms-3">
      <h1 className="h2 mb-0 text-white fw-bold">Olá, {nome}</h1>
      <p className="texto_user mb-0">Pronto pra jogar?</p>
    </div>
  </header>
);

const AcessoRapido = () => (
  <>
    <h3 className="titulo_secao mb-4">Acesso rápido</h3>
    <div className="row g-4 mb-5">
      <CardAcesso titulo="Chat de conversas" desc="Converse com outros jogadores" img={iconChat} rota="/chat" />
      <CardAcesso titulo="Explorar mapa" desc="Encontre locais próximos" img={iconMapa} rota="/mapa" />
      <CardAcesso titulo="Guia RPG" desc="Técnicas para mestres" img={iconDices} rota="/guia" />
    </div>
    <h4 className="text_jogos_favoritos">Meus Jogos Favoritos</h4>
  </>
);

const ConteudoUsuario = () => {
  const [classe, setClasse] = useState(null);

  useEffect(() => {
    const dadosStored = localStorage.getItem("usuarioLogado");
    if (!dadosStored) return;
    try {
      const usuarioObj = JSON.parse(dadosStored);
      const identificador = usuarioObj.id || usuarioObj.email || usuarioObj.nome;
      const chaveClasse = `classe_${identificador}`;
      let classeSalva = localStorage.getItem(chaveClasse);

      if (!classeSalva) {
        const classeAleatoria = classesRPG[Math.floor(Math.random() * classesRPG.length)];
        localStorage.setItem(chaveClasse, JSON.stringify(classeAleatoria));
        setClasse(classeAleatoria);
      } else {
        setClasse(JSON.parse(classeSalva));
      }
    } catch (error) {
      console.error("Erro ao gerar classe:", error);
    }
  }, []);

  if (!classe) return null;

  return (
    <div className="container_cards_jogos_classe">
      <section>
        <div className="card_jogo_favorito">
          <div className="card-body p-4 text-center">
            <h5 className="subtext_jogos_favoritos">Você ainda não tem jogos favoritos</h5>
            <div className="circulo_favoritos">
              <img src={plusIcon} alt="Adicionar" style={{ width: 35, height: 35 }} />
            </div>
          </div>
        </div>
      </section>

      <section>
        <h4 className="text_classe_rpg mb-3">Minha Classe do Dia</h4>
        <div className="container_classe_rpg">
          <div className="card card-conteudo">
            <div className="container_teste p-4">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div className="classe-icon-box">
                  <img src={classe.imagem} alt={classe.nome} />
                </div>
                <h5 className="text_classe mb-0">{classe.nome}</h5>
              </div>
              <p className="text_classe_descricao mb-0">{classe.descricao}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const CardAcesso = ({ titulo, desc, img, rota }) => {
  const navigate = useNavigate();
  return (
    <div className="col-md-4">
      <div className="card card-acesso" style={{ cursor: "pointer" }} onClick={() => navigate(rota)}>
        <div className="card-body">
          <div className="text-container">
            <h5 className="fw-bold">{titulo}</h5>
            <p>{desc}</p>
          </div>
          <div className="icon-box-dark">
            <img src={img} alt={titulo} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TelaUsuario;