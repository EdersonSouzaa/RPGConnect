import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { Logo } from "./Marca";
import { BotaoMenu, LinksNav } from "./Navegacao";
import NotificationSystem from "../shared/components/NotificationSystem";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "../shared/components/alert-dialog";
import { getUsuarioLogado, logout } from "../lib/auth";
import { getLevelInfo } from "../lib/xp";
import { avatarDe } from "../lib/chatUtils";

const LINKS_APP = [
  { para: "/dashboard", rotulo: "Painel" },
  { para: "/chat", rotulo: "Taberna" },
  { para: "/mapa", rotulo: "Mapa" },
  { para: "/guia", rotulo: "Guia" },
];

// Navegação das páginas logadas. Arquivo separado: só aqui carrega o sino (socket e animações).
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
    <header className="dp-nav">
      <div className="dp-container dp-nav__barra">
        <Logo para="/dashboard" />
        <LinksNav links={LINKS_APP} aberto={aberto} fechar={() => setAberto(false)} />
        <div className="dp-nav__acoes">
          <NotificationSystem />
          <Link to="/perfil" className="dp-nav__perfil" title="Meu perfil">
            <img src={avatarDe(usuario)} alt="" />
            <span>Nível {level}</span>
          </Link>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button type="button" className="dp-icone-btn" aria-label="Sair" title="Sair"><LogOut size={17} /></button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Sair da sua conta?</AlertDialogTitle>
                <AlertDialogDescription>A sessão será encerrada em todos os dispositivos.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="dp-btn dp-btn--contorno dp-btn--sm">Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={sair} className="dp-btn dp-btn--lima dp-btn--sm">Sair</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <BotaoMenu aberto={aberto} alternar={() => setAberto((v) => !v)} />
        </div>
      </div>
    </header>
  );
}
