/**
 * Experiência (XP) do RPGConnect.
 * O valor oficial fica no servidor (usuarios.xp); o navegador só mostra e pede eventos.
 * Cada 100 XP = 1 nível.
 */
import { api, getUsuarioLogado, salvarUsuarioLogado } from "./auth";
import { XP_POR_NIVEL, nivelDe } from "@shared/xp.js";

export { nivelDe };


export const getLevelInfo = () => {
  const xp = Number(getUsuarioLogado()?.xp) || 0;
  return { xp, level: nivelDe(xp), xpToNext: XP_POR_NIVEL, progress: xp % XP_POR_NIVEL };
};

// Nível de qualquer usuário a partir do XP enviado pelo servidor
export const getUserLevel = (user) => {
  if (!user) return 1;
  const eu = getUsuarioLogado();
  if (eu && Number(user.id) === Number(eu.id)) return nivelDe(eu.xp);
  return nivelDe(user.xp);
};

// Atualiza o XP local com o valor oficial e dispara os eventos usados pela interface
export const aplicarXP = (novoXP, ganho = 0) => {
  const usuario = getUsuarioLogado();
  if (!usuario) return;
  const nivelAntes = nivelDe(usuario.xp);
  salvarUsuarioLogado({ ...usuario, xp: Number(novoXP) || 0 });

  window.dispatchEvent(new CustomEvent("xpUpdated", { detail: { amount: ganho, total: novoXP } }));
  const nivelDepois = nivelDe(novoXP);
  if (nivelDepois > nivelAntes) {
    window.dispatchEvent(new CustomEvent("levelUp", { detail: { level: nivelDepois } }));
  }
};

// Pede ao servidor o XP de um evento (o servidor aplica valores e limites diários)
export const registrarXP = async (evento) => {
  try {
    const { concedido, xp } = await api("/usuarios/xp", { method: "POST", body: { evento } });
    aplicarXP(xp, concedido);
    return concedido;
  } catch (err) {
    console.warn(`XP de "${evento}" não registrado:`, err.message);
    return 0;
  }
};

// Versões antigas guardavam o XP só no navegador: importa uma única vez (com teto no servidor)
export const importarXPLocal = async () => {
  const usuario = getUsuarioLogado();
  if (!usuario) return;
  const chave = `xp_${usuario.id}`;
  const xpLocal = parseInt(localStorage.getItem(chave), 10) || 0;
  if (!xpLocal) return;
  try {
    const { xp, importado } = await api("/usuarios/xp/importar", { method: "POST", body: { xp: xpLocal } });
    localStorage.removeItem(chave);
    aplicarXP(xp, importado);
  } catch (err) {
    console.warn("XP local não importado:", err.message);
  }
};
