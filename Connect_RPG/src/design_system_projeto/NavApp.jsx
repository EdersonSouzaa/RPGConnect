import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { Logo } from "./Marca";
import { BotaoMenu } from "./Navegacao";
import NotificationSystem from "../components/NotificationSystem";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "../components/alert-dialog";
import { getUsuarioLogado, logout } from "../js/auth";
import { getLevelInfo } from "../js/xp";
import { avatarDe } from "../js/chatUtils";

const LINKS_APP = [
  { para: "/dashboard", rotulo: "Painel" },
  { para: "/chat", rotulo: "Taberna" },
  { para: "/mapa", rotulo: "Explorar" },
  { para: "/guia", rotulo: "Guia" },
];

// Navegação das páginas logadas: a mesma pílula branca, presa ao topo ao rolar.
// Arquivo separado da navegação pública: só as páginas logadas carregam o sino de notificações.
export default function NavApp() {
  const navigate = useNavigate();
  const [aberto, setAberto] = useState(false);
  const usuario = getUsuarioLogado() || {};
  const { level } = getLevelInfo();

  const sair = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="cr-nav cr-nav--sobre">
      <div className="cr-container">
        <div className="cr-nav__pilula">
          <Logo para="/dashboard" />
          <nav className={`cr-nav__links ${aberto ? "aberto" : ""}`} aria-label="Principal">
            {LINKS_APP.map(({ para, rotulo }) => (
              <NavLink key={para} to={para} className={({ isActive }) => `cr-nav__link ${isActive ? "ativo" : ""}`} onClick={() => setAberto(false)}>
                {rotulo}
              </NavLink>
            ))}
          </nav>
          <div className="cr-nav__acoes">
            <NotificationSystem />
            <Link to="/perfil" className="cr-nav__perfil" title="Meu perfil">
              <img src={avatarDe(usuario)} alt="" />
              <span className="cr-numero">LVL {level}</span>
            </Link>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button type="button" className="cr-btn-circulo" aria-label="Sair" title="Sair">
                  <LogOut size={17} />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Encerrar a sessão?</AlertDialogTitle>
                  <AlertDialogDescription>Sua sessão será encerrada em todos os dispositivos.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="cr-btn cr-btn--contorno-claro cr-btn--sm">Voltar</AlertDialogCancel>
                  <AlertDialogAction onClick={sair} className="cr-btn cr-btn--chama cr-btn--sm">Sair</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <BotaoMenu aberto={aberto} alternar={() => setAberto((v) => !v)} />
          </div>
        </div>
      </div>
    </header>
  );
}
