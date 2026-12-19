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
// Design system "Arena" (classes dp-*, isoladas dos estilos antigos)
import "./design_system_projeto/index.css";

import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import Inicio from "./paginas/Inicio";
import Cadastro from "./paginas/Cadastro";
import Entrar from "./paginas/Entrar";
import GlobalNotification from "./components/GlobalNotification";
import { api, getUsuarioLogado, salvarUsuarioLogado } from "./js/auth";
import { importarXPLocal } from "./js/xp";

// Páginas carregadas sob demanda (o mapa e o chat trazem bibliotecas pesadas)
const Painel = lazy(() => import("./paginas/Painel"));
const Mapa = lazy(() => import("./components/Mapa"));
const Perfil = lazy(() => import("./paginas/Perfil"));
const Chat = lazy(() => import("./components/Chat"));
const Guia = lazy(() => import("./paginas/Guia"));
const EsqueciSenha = lazy(() => import("./paginas/EsqueciSenha"));
const RedefinirSenha = lazy(() => import("./paginas/RedefinirSenha"));
const ConfirmarEmail = lazy(() => import("./paginas/ConfirmarEmail"));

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

  // Outra aba deste navegador entrou com outra conta ou saiu (o cookie de sessão é compartilhado):
  // esta aba acompanha, para não continuar mostrando/enviando como a conta anterior
  useEffect(() => {
    const aoMudarConta = (e) => {
      if (e.key !== "usuarioLogado" && e.key !== null) return;
      const antes = (() => { try { return JSON.parse(e.oldValue)?.id; } catch { return null; } })();
      const agora = getUsuarioLogado()?.id;
      if (antes === agora) return; // só os dados do perfil mudaram
      if (!agora) navigate("/login", { replace: true });
      else window.location.reload();
    };
    window.addEventListener("storage", aoMudarConta);
    return () => window.removeEventListener("storage", aoMudarConta);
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
      <Suspense fallback={<div className="dp" style={{ display: "grid", placeItems: "center" }}><p className="dp-pequeno">Carregando aventura...</p></div>}>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/signup" element={<Cadastro />} />
          <Route path="/login" element={<Entrar />} />
          <Route path="/esqueci-senha" element={<EsqueciSenha />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />
          <Route path="/confirmar-email" element={<ConfirmarEmail />} />
          <Route path="/dashboard" element={protegida(<Painel />)} />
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
