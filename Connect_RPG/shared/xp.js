// =====================================================
// REGRAS DE XP COMPARTILHADAS (backend aplica, frontend exibe)
// =====================================================
// Valor de cada evento, limite diário (ou se é único) e o texto mostrado ao usuário.
// "cliente": o navegador pode pedir esse evento; os demais o servidor concede sozinho.
// "porPessoa"/"porGrupo": vale uma vez para cada pessoa/grupo (não entra na conta do dia).

export const XP_REGRAS = Object.freeze({
  visita_diaria: { xp: 20, xpMaximo: 50, limiteDiario: 1, cliente: true, acao: "Entrar todo dia (sequência)" },
  mensagem: { xp: 5, limiteDiario: 20, acao: "Responder alguém na Taberna" }, // só respostas contam
  conversa_nova: { xp: 25, porPessoa: true, acao: "Começar uma conversa que for respondida" },
  grupo_criado: { xp: 40, limiteDiario: 2, acao: "Criar um grupo com 3 ou mais pessoas" },
  grupo_entrar: { xp: 15, porGrupo: true, acao: "Entrar em um grupo" },
  busca_mapa: { xp: 10, limiteDiario: 5, cliente: true, acao: "Buscar um local no mapa" },
  rota_mapa: { xp: 15, limiteDiario: 5, cliente: true, acao: "Traçar a rota até um local" },
  favoritos_completos: { xp: 50, unico: true, cliente: true, acao: "Escolher seus 3 jogos favoritos" },
});

export const XP_IMPORTACAO_MAXIMA = 500;

// ---------- 1. Curva de níveis ----------
// XP para sair do nível n: 100 × n^1,5 (nível 1 → 100, nível 5 → 1.118, nível 10 → 3.162).
// Os primeiros níveis continuam rápidos; os altos passam a valer mais.
export const NIVEL_MAXIMO = 999;
export const xpParaProximo = (nivel) => Math.round(100 * nivel ** 1.5);

// { level, progress (XP dentro do nível), xpToNext (XP que o nível pede) }
export const infoNivel = (valor) => {
  let resto = Math.max(0, Math.floor(Number(valor) || 0));
  let level = 1;
  while (level < NIVEL_MAXIMO && resto >= xpParaProximo(level)) {
    resto -= xpParaProximo(level);
    level += 1;
  }
  return { level, progress: resto, xpToNext: xpParaProximo(level) };
};

export const nivelDe = (valor) => infoNivel(valor).level;

// ---------- 2. Sequência de dias ----------
// Dia 1: 20 XP, +5 por dia seguido, até 50 XP (dia 7 em diante). Faltar um dia recomeça.
export const xpDaSequencia = (dias) =>
  Math.min(XP_REGRAS.visita_diaria.xp + (Math.max(1, Number(dias) || 1) - 1) * 5, XP_REGRAS.visita_diaria.xpMaximo);

// Eventos com limite por dia (ou únicos): entram no "progresso de hoje"
export const eventoDoDia = (regra) => !regra.porPessoa && !regra.porGrupo;

// Texto do limite para a interface ("1 vez por dia", "até 5 por dia", "uma única vez"...)
export const textoLimite = (regra) =>
  regra.porPessoa ? "1 vez por pessoa"
    : regra.porGrupo ? "1 vez por grupo"
      : regra.unico ? "uma única vez"
        : regra.xpMaximo ? `até ${regra.xpMaximo} XP com dias seguidos`
          : regra.limiteDiario === 1 ? "1 vez por dia" : `até ${regra.limiteDiario} por dia`;
