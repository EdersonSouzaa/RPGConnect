import { xp } from "./dados.js";
import { XP_REGRAS, XP_IMPORTACAO_MAXIMA, nivelDe, xpDaSequencia, eventoDoDia } from "../../../shared/xp.js";

// Regras, limite de importação e cálculo de nível vêm de shared/xp.js (as mesmas que o frontend exibe)
export { XP_REGRAS, XP_IMPORTACAO_MAXIMA, nivelDe };

// Só os eventos com limite por dia (ou únicos) entram no progresso de hoje
export const REGRAS_DO_DIA = Object.fromEntries(Object.entries(XP_REGRAS).filter(([, r]) => eventoDoDia(r)));

// =====================================================
// XP CONTROLADO PELO SERVIDOR
// =====================================================
// Cada evento tem um valor e um limite diário (ou é único, ou vale uma vez por pessoa/grupo).
// O cliente só pode pedir eventos "do cliente"; os sociais são concedidos pelo próprio servidor.

// Concede o XP de um evento respeitando o limite. Retorna { concedido, xp }.
// "alvo" identifica a pessoa (porPessoa) ou o grupo (porGrupo) para os eventos únicos por alvo.
export async function concederXP(usuarioId, evento, alvo = null) {
  const regra = XP_REGRAS[evento];
  if (!regra) throw new Error(`Evento de XP desconhecido: ${evento}`);
  if (evento === "visita_diaria") return xp.visitaDiaria(usuarioId, xpDaSequencia);
  if (regra.porPessoa || regra.porGrupo) {
    if (!alvo) throw new Error(`Evento ${evento} precisa de um alvo.`);
    return xp.conceder(usuarioId, evento, regra.xp, 1, true, `${regra.porPessoa ? "p" : "g"}${alvo}`);
  }
  return xp.conceder(usuarioId, evento, regra.xp, regra.unico ? 1 : regra.limiteDiario, Boolean(regra.unico));
}
