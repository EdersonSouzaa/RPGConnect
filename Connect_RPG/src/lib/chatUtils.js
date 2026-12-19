/**
 * Regras puras do chat (sem React), usadas pelo Chat.jsx e pelos testes.
 */
import { LIMITES } from "@shared/regras.js";

export const MAX_CARACTERES = LIMITES.mensagemMax; // o mesmo limite que o servidor aplica (shared/regras.js)

// Identifica uma conversa: "u:<id>" (privada) ou "g:<id>" (grupo)
export const chaveConversa = (conversa) =>
  conversa ? `${conversa.isGroup ? "g" : "u"}:${conversa.id}` : null;

// Conversa à qual uma mensagem pertence, do ponto de vista do usuário logado
export const chaveDaMensagem = (msg, meuId) => {
  if (msg.grupoId != null) return `g:${msg.grupoId}`;
  const remetente = Number(msg.remetenteId);
  return `u:${remetente === meuId ? Number(msg.destinatarioId) : remetente}`;
};

// Ordem cronológica; em empate de horário, desempata pelo id (texto no Firestore)
export const ordenarConfirmadas = (a, b) =>
  new Date(a.timestamp) - new Date(b.timestamp) || String(a.id).localeCompare(String(b.id));

// Insere ou atualiza uma mensagem confirmada pelo servidor.
// A deduplicação é feita pelo id do banco; o clientId só liga a mensagem temporária à confirmada.
export const mesclarConfirmada = (lista, msg) => {
  const porId = lista.findIndex((m) => m.id != null && m.id === msg.id);
  if (porId !== -1) {
    const nova = [...lista];
    nova[porId] = msg;
    return nova;
  }
  const temporaria = msg.clientId
    ? lista.findIndex((m) => m.id == null && m.clientId === msg.clientId)
    : -1;
  if (temporaria !== -1) {
    const nova = [...lista];
    nova[temporaria] = msg;
    return nova;
  }
  return [...lista, msg];
};

// Junta o histórico oficial do servidor com o que já está na tela:
// mensagens que chegaram pelo socket depois da consulta e envios ainda sem confirmação.
// Retorna { lista, confirmados } (clientIds de envios pendentes que o servidor já gravou).
export const combinarHistorico = (doServidor, naTela, meuId) => {
  const lista = [...doServidor];
  naTela.forEach((m) => {
    if (m.id != null && !lista.some((x) => x.id === m.id)) lista.push(m);
  });
  lista.sort(ordenarConfirmadas);

  const confirmados = [];
  naTela.forEach((m) => {
    if (m.id != null) return;
    const gravada = lista.find((x) => x.clientId && x.clientId === m.clientId && Number(x.remetenteId) === meuId);
    if (gravada) confirmados.push(m.clientId);
    else lista.push(m);
  });
  return { lista, confirmados };
};

// Avatar padrão com o nome codificado corretamente na URL
export const avatarDe = (usuario) =>
  usuario?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(usuario?.nome || "User")}&background=random`;
