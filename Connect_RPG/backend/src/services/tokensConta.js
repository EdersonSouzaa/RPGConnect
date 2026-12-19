import crypto from "crypto";
import { usuarios } from "./dados.js";

// =====================================================
// TOKENS DE USO ÚNICO (confirmação de e-mail e recuperação de senha)
// =====================================================
// Formato enviado no link: "<idDoUsuario>.<32 bytes aleatórios em base64url>".
// No banco fica só o HASH SHA-256 da parte aleatória (vazar o banco não revela links válidos),
// com a data de expiração. Cada novo pedido substitui o anterior; ao usar, o token é apagado.
export const TIPOS = {
  verificacao: { campoHash: "verificacaoHash", campoExpira: "verificacaoExpira", validadeMs: 24 * 60 * 60_000 },
  recuperacao: { campoHash: "resetHash", campoExpira: "resetExpira", validadeMs: 30 * 60_000 },
};

const hash = (segredo) => crypto.createHash("sha256").update(segredo).digest("hex");

/** Gera um token novo para o usuário, grava o hash e devolve o token em texto (para o e-mail). */
export async function gerarTokenConta(usuarioId, tipo) {
  const { campoHash, campoExpira, validadeMs } = TIPOS[tipo];
  const segredo = crypto.randomBytes(32).toString("base64url");
  await usuarios.atualizar(usuarioId, { [campoHash]: hash(segredo), [campoExpira]: Date.now() + validadeMs });
  return `${usuarioId}.${segredo}`;
}

/** Confere o token (formato, existência, expiração, comparação em tempo constante). Devolve o usuário ou null. */
export async function validarTokenConta(token, tipo) {
  const { campoHash, campoExpira } = TIPOS[tipo];
  const [idTexto, segredo] = typeof token === "string" ? token.split(".") : [];
  const id = Number(idTexto);
  if (!Number.isInteger(id) || id <= 0 || !segredo || !/^[A-Za-z0-9_-]{43}$/.test(segredo)) return null;

  const usuario = await usuarios.buscar(id);
  const guardado = usuario?.[campoHash];
  if (!guardado || !(Number(usuario[campoExpira]) > Date.now())) return null;

  const a = Buffer.from(hash(segredo), "hex");
  const b = Buffer.from(String(guardado), "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return usuario;
}

/** Campos que apagam o token depois de usado. */
export const consumirCampos = (tipo) => ({ [TIPOS[tipo].campoHash]: null, [TIPOS[tipo].campoExpira]: null });
