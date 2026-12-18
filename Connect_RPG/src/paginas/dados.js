// Regras reais de XP do servidor (backend/src/services/xp.js)
export const REGRAS_XP = [
  { id: "visita", acao: "Abrir o seu painel", xp: 20, limite: "1 vez por dia" },
  { id: "mensagem", acao: "Mandar mensagem na Taberna", xp: 5, limite: "até 20 por dia" },
  { id: "busca", acao: "Buscar um local no mapa", xp: 10, limite: "até 5 por dia" },
  { id: "rota", acao: "Traçar a rota até um local", xp: 15, limite: "até 5 por dia" },
  { id: "favoritos", acao: "Escolher seus 3 jogos favoritos", xp: 50, limite: "uma única vez" },
];
