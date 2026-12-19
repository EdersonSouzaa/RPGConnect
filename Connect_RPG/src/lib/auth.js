import { io } from "socket.io-client";

/**
 * Sessão do usuário e acesso à API.
 * O token JWT fica num cookie httpOnly definido pelo servidor no login: o JavaScript não o lê.
 * No navegador guardamos apenas os dados públicos do perfil (usuarioLogado) para a interface.
 */
// Desenvolvimento: o servidor roda no mesmo endereço do site, na porta 8080 (funciona também de
// outro aparelho da rede, ex.: http://192.168.0.10:5173).
// Produção (Vercel): as chamadas vão para /api, que o Vercel repassa ao servidor no Render. Assim o
// cookie de sessão é do próprio site (cookies "de terceiros" são bloqueados por vários navegadores).
const API_DEV = `${window.location.protocol}//${window.location.hostname}:8080`;
export const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : API_DEV);
// O chat em tempo real conecta direto no servidor (o repasse do Vercel não mantém conexões abertas)
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || (import.meta.env.PROD ? "" : API_DEV);

// Chaves locais de versões antigas e caches por usuário: removidas no logout
const PREFIXOS_LOCAIS = [
  "chat_cache_", "chat_history_", "chat_groups_", "ultima_visita_chat_",
  "nome_", "bio_", "jogos_", "avatar_", "xp_", "bonus_", "classe_", "favoritos_", "last_visit_",
];
const CHAVES_LOCAIS = ["usuarioLogado", "token", "dashboard_has_notification", "dashboard_unread_notifications"];

export const getUsuarioLogado = () => {
  try {
    const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));
    return usuario && usuario.id ? usuario : null;
  } catch {
    return null;
  }
};

export const salvarUsuarioLogado = (usuario) => {
  try {
    localStorage.setItem("usuarioLogado", JSON.stringify(usuario));
  } catch (err) {
    console.warn("Não foi possível salvar os dados do usuário localmente:", err.message);
  }
  window.dispatchEvent(new Event("usuarioAtualizado"));
};

export const limparDadosLocais = () => {
  CHAVES_LOCAIS.forEach((chave) => localStorage.removeItem(chave));
  Object.keys(localStorage)
    .filter((chave) => PREFIXOS_LOCAIS.some((p) => chave.startsWith(p)))
    .forEach((chave) => localStorage.removeItem(chave));
  sessionStorage.clear();
};

// Sessão recusada pelo servidor: limpa tudo e avisa o App para ir ao login
export const sessaoExpirada = () => {
  limparDadosLocais();
  window.dispatchEvent(new Event("sessaoExpirada"));
};

export class ErroApi extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.status = status;
  }
}

// fetch para a API: envia o cookie de sessão e o cabeçalho anti-CSRF exigido pelo servidor
export async function api(caminho, { method = "GET", body, signal } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${caminho}`, {
      method,
      signal,
      credentials: "include",
      headers: {
        "X-RPG-Client": "1",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ErroApi("Não foi possível conectar ao servidor.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && caminho !== "/usuarios/login") {
    sessaoExpirada();
    throw new ErroApi(data.error || "Sessão expirada. Faça login novamente.", 401);
  }
  if (!res.ok) throw new ErroApi(data.error || `Erro ${res.status}`, res.status);
  return data;
}

export const logout = async () => {
  try {
    await api("/usuarios/logout", { method: "POST" });
  } catch {
    // Mesmo sem resposta do servidor, a sessão local é encerrada
  }
  limparDadosLocais();
};

// Socket autenticado pelo cookie de sessão (enviado automaticamente no handshake)
// A cada conexão (e reconexão) o site pede um passe de 2 minutos ao servidor e o envia no handshake
export const criarSocket = () =>
  io(SOCKET_URL || undefined, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    auth: (enviar) => {
      api("/usuarios/socket-token")
        .then(({ token }) => enviar({ token }))
        .catch(() => enviar({}));
    },
  });
