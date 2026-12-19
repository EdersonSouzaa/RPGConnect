// =====================================================
// REGRAS DE XP COMPARTILHADAS (backend aplica, frontend exibe)
// =====================================================
// Valor de cada evento, limite diário (ou se é único) e o texto mostrado ao usuário.
// "cliente": o navegador pode pedir esse evento; os demais o servidor concede sozinho.

export const XP_POR_NIVEL = 100;

export const XP_REGRAS = Object.freeze({
  visita_diaria: { xp: 20, limiteDiario: 1, cliente: true, acao: "Abrir o seu painel" },
  mensagem: { xp: 5, limiteDiario: 20, acao: "Mandar mensagem na Taberna" }, // até 100 XP/dia conversando
  busca_mapa: { xp: 10, limiteDiario: 5, cliente: true, acao: "Buscar um local no mapa" },
  rota_mapa: { xp: 15, limiteDiario: 5, cliente: true, acao: "Traçar a rota até um local" },
  favoritos_completos: { xp: 50, unico: true, cliente: true, acao: "Escolher seus 3 jogos favoritos" },
});

export const XP_IMPORTACAO_MAXIMA = 500;

export const nivelDe = (valor) => Math.floor((Number(valor) || 0) / XP_POR_NIVEL) + 1;

// Texto do limite para a interface ("1 vez por dia", "até 5 por dia", "uma única vez")
export const textoLimite = (regra) =>
  regra.unico ? "uma única vez" : regra.limiteDiario === 1 ? "1 vez por dia" : `até ${regra.limiteDiario} por dia`;
