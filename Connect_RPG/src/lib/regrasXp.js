// Lista "Como ganhar XP" exibida no site, gerada das regras que o servidor aplica (shared/xp.js)
import { XP_REGRAS, textoLimite } from "@shared/xp.js";

// id curto usado nas telas -> evento no servidor
const ORDEM = [
  ["visita", "visita_diaria"], ["mensagem", "mensagem"], ["conversa", "conversa_nova"], ["grupo", "grupo_criado"],
  ["entrar-grupo", "grupo_entrar"], ["busca", "busca_mapa"], ["rota", "rota_mapa"], ["favoritos", "favoritos_completos"],
];

export const REGRAS_XP = ORDEM.map(([id, evento]) => ({
  id,
  evento,
  acao: XP_REGRAS[evento].acao,
  xp: XP_REGRAS[evento].xp,
  limite: textoLimite(XP_REGRAS[evento]),
}));
