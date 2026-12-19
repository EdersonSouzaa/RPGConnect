import crypto from "crypto";
import jwt from "jsonwebtoken";
import { parse as parseCookie } from "cookie";
import { config } from "./env.js";
import { usuarios } from "../services/dados.js";

// =====================================================
// AUTENTICAÇÃO JWT EM COOKIE httpOnly (rotas REST e Socket.IO)
// =====================================================
// O token fica num cookie httpOnly: o JavaScript da página não consegue lê-lo (protege contra roubo via XSS).
// A revogação usa usuarios.token_version: o logout incrementa a versão e invalida os tokens emitidos antes.
export const COOKIE_NOME = "rpg_token";

// Lidos sob demanda, depois que o .env foi carregado
const expiracao = () => process.env.JWT_EXPIRES_IN || "8h";
const sameSite = () => (process.env.COOKIE_SAMESITE || "strict").toLowerCase();

// Se JWT_SECRET não estiver definido (backend/.env.local), usamos um segredo aleatório por execução:
// funciona, mas todos precisam logar de novo quando o servidor reinicia.
const segredoTemporario = crypto.randomBytes(32).toString("hex");
let avisou = false;
const segredo = () => {
  if (process.env.JWT_SECRET) {
    if (config.producao && process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET curto demais para produção (mínimo de 32 caracteres).");
    return process.env.JWT_SECRET;
  }
  // Em produção, um segredo aleatório derrubaria as sessões a cada reinício: exige configuração
  if (config.producao) throw new Error("JWT_SECRET é obrigatório em produção (defina em backend/.env.local ou no ambiente).");
  if (!avisou) {
    console.warn("⚠️ JWT_SECRET não definido (backend/.env.local) — usando segredo temporário (sessões expiram ao reiniciar o servidor).");
    avisou = true;
  }
  return segredoTemporario;
};

export const gerarToken = (usuario) =>
  jwt.sign({ nome: usuario.nome, ver: Number(usuario.tokenVersion) || 0 }, segredo(), {
    subject: String(usuario.id),
    expiresIn: expiracao(),
    algorithm: "HS256",
  });

// Passe curto para o chat em tempo real (Socket.IO). Em produção o chat conecta direto no servidor
// (outro domínio), onde o cookie de sessão seria "de terceiros" e bloqueado por vários navegadores.
// O site pede este passe pela API (com o cookie, no próprio domínio) e o envia ao conectar.
// Vale 2 minutos, só serve para o socket ("aud") e carrega a expiração da sessão original.
export const gerarPasseSocket = (usuario) =>
  jwt.sign({ ver: Number(usuario.tokenVersion) || 0, sessExp: usuario.exp }, segredo(), {
    subject: String(usuario.id),
    audience: "socket",
    expiresIn: "2m",
    algorithm: "HS256",
  });

const opcoesCookie = () => ({
  httpOnly: true,
  sameSite: sameSite(),
  secure: config.producao || sameSite() === "none",
  path: "/",
});

export const definirCookieSessao = (res, token) => {
  const { exp } = jwt.decode(token);
  res.cookie(COOKIE_NOME, token, { ...opcoesCookie(), expires: new Date(exp * 1000) });
};

export const limparCookieSessao = (res) => res.clearCookie(COOKIE_NOME, opcoesCookie());

class SessaoInvalida extends Error {}

// Valida assinatura e expiração e confere no banco se o usuário existe e a sessão não foi revogada.
// Retorna { id, nome, exp }. Lança SessaoInvalida (token ruim) ou o erro do banco (indisponível).
export const verificarToken = async (token, tipo = "sessao") => {
  let payload;
  try {
    if (typeof token !== "string" || !token) throw new Error("token ausente");
    payload = tipo === "socket"
      ? jwt.verify(token, segredo(), { algorithms: ["HS256"], audience: "socket" })
      : jwt.verify(token, segredo(), { algorithms: ["HS256"] });
    // Um passe de socket nunca vale como sessão (e vice-versa, pela checagem de "aud" acima)
    if (tipo === "sessao" && payload.aud) throw new Error("token de outro tipo");
  } catch (err) {
    throw new SessaoInvalida(err.message);
  }
  const id = Number(payload.sub);
  if (!Number.isInteger(id) || id <= 0) throw new SessaoInvalida("token sem usuário válido");

  const usuario = await usuarios.buscar(id);
  if (!usuario || Number(usuario.tokenVersion) !== Number(payload.ver ?? 0)) {
    throw new SessaoInvalida("sessão revogada");
  }
  return { id, nome: usuario.nome, tokenVersion: usuario.tokenVersion, exp: payload.sessExp ?? payload.exp };
};

export const tokenDoCookie = (cabecalho) => parseCookie(cabecalho || "")[COOKIE_NOME];

// Middleware Express: exige o cookie de sessão
export const autenticarHttp = async (req, res, next) => {
  try {
    req.usuario = await verificarToken(tokenDoCookie(req.headers.cookie));
    next();
  } catch (err) {
    if (err instanceof SessaoInvalida) {
      limparCookieSessao(res);
      return res.status(401).json({ error: "Sessão inválida ou expirada. Faça login novamente." });
    }
    console.error("❌ Erro ao validar sessão:", err.message);
    res.status(503).json({ error: "Servidor temporariamente indisponível." });
  }
};

// Middleware Socket.IO: valida o cookie do handshake e associa a identidade ao socket
export const autenticarSocket = async (socket, next) => {
  try {
    // Passe temporário (produção, outro domínio) ou cookie de sessão (desenvolvimento, mesmo domínio)
    const passe = socket.handshake.auth?.token;
    socket.data.usuario = passe
      ? await verificarToken(passe, "socket")
      : await verificarToken(tokenDoCookie(socket.handshake.headers.cookie));
    next();
  } catch (err) {
    if (!(err instanceof SessaoInvalida)) console.error("❌ Erro ao validar sessão do socket:", err.message);
    next(new Error(err instanceof SessaoInvalida ? "nao_autorizado" : "servidor_indisponivel"));
  }
};

// Proteção contra CSRF: requisições que alteram dados precisam de um cabeçalho customizado.
// Um site de terceiros não consegue enviá-lo sem passar pelo CORS, que só libera as origens autorizadas.
export const exigirCabecalhoCliente = (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  if (req.headers["x-rpg-client"] !== "1") {
    return res.status(403).json({ error: "Requisição não autorizada." });
  }
  next();
};
