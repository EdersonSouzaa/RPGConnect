// Estilos de todas as páginas, carregados de uma vez e na ordem original:
// as páginas compartilham regras entre si (ex: títulos do dashboard), então a cascata precisa ser a mesma
// mesmo com o JavaScript das páginas carregado sob demanda.
import "./styles/home.css";
import "./styles/signup.css";
import "./styles/login.css";
import "./styles/tela_usuario.css";
import "./styles/notification_system.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "./styles/mapa.css";
import "./styles/perfil.css";
import "./styles/chat.css";
import "./styles/guia.css";
import "./styles/global_notification.css";

import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import Home from "./components/Home";
import Signup from "./components/Signup";
import Login from "./components/Login";
import GlobalNotification from "./components/GlobalNotification";
import { api, getUsuarioLogado, salvarUsuarioLogado } from "./js/auth";
import { importarXPLocal } from "./js/xp";

// Páginas carregadas sob demanda (o mapa e o chat trazem bibliotecas pesadas)
const Tela_usuario = lazy(() => import("./components/Tela_usuario"));
const Mapa = lazy(() => import("./components/Mapa"));
const Perfil = lazy(() => import("./components/Perfil"));
const Chat = lazy(() => import("./components/Chat"));
const Guia = lazy(() => import("./components/Guia"));

// Só renderiza a página se houver sessão; o servidor ainda valida o cookie em cada chamada
function RotaProtegida({ children }) {
  const location = useLocation();
  if (!getUsuarioLogado()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

function App() {
  const navigate = useNavigate();

  // Sessão recusada pelo servidor (expirada, revogada ou inexistente): volta ao login
  useEffect(() => {
    const irParaLogin = () => navigate("/login", { replace: true });
    window.addEventListener("sessaoExpirada", irParaLogin);
    return () => window.removeEventListener("sessaoExpirada", irParaLogin);
  }, [navigate]);

  // Ao abrir o app com sessão: confirma no servidor e atualiza os dados do perfil
  useEffect(() => {
    if (!getUsuarioLogado()) return;
    api("/usuarios/me")
      .then((usuario) => {
        salvarUsuarioLogado(usuario);
        return importarXPLocal();
      })
      .catch(() => {});
  }, []);

  const protegida = (elemento) => <RotaProtegida>{elemento}</RotaProtegida>;

  return (
    <>
      <GlobalNotification />
      <Suspense fallback={<div className="loading-rpg" style={{ color: "#fff", padding: "2rem" }}>Carregando aventura...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={protegida(<Tela_usuario />)} />
          <Route path="/mapa" element={protegida(<Mapa />)} />
          <Route path="/chat" element={protegida(<Chat />)} />
          <Route path="/perfil" element={protegida(<Perfil />)} />
          <Route path="/guia" element={<Guia />} />
          <Route path="/inicio" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
export default App;
