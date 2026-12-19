import { xp } from "./dados.js";
import { XP_REGRAS, XP_IMPORTACAO_MAXIMA, nivelDe } from "../../../shared/xp.js";

// Regras, limite de importação e cálculo de nível vêm de shared/xp.js (as mesmas que o frontend exibe)
export { XP_REGRAS, XP_IMPORTACAO_MAXIMA, nivelDe };

// =====================================================
// XP CONTROLADO PELO SERVIDOR
// =====================================================
// Cada evento tem um valor e um limite diário (ou é único). O cliente só pode pedir eventos
// "do cliente"; o XP de mensagens é concedido pelo próprio servidor ao gravar a mensagem.



// Concede o XP de um evento respeitando o limite. Retorna { concedido, xp }.
export async function concederXP(usuarioId, evento) {
  const regra = XP_REGRAS[evento];
  if (!regra) throw new Error(`Evento de XP desconhecido: ${evento}`);
  return xp.conceder(usuarioId, evento, regra.xp, regra.unico ? 1 : regra.limiteDiario, Boolean(regra.unico));
}
