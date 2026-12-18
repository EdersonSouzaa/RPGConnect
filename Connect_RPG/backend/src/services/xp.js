import { xp } from "./dados.js";

// =====================================================
// XP CONTROLADO PELO SERVIDOR
// =====================================================
// Cada evento tem um valor e um limite diário (ou é único). O cliente só pode pedir eventos
// "do cliente"; o XP de mensagens é concedido pelo próprio servidor ao gravar a mensagem.
export const XP_REGRAS = {
  mensagem: { xp: 5, limiteDiario: 20 },            // até 100 XP/dia conversando
  busca_mapa: { xp: 10, limiteDiario: 5, cliente: true },
  rota_mapa: { xp: 15, limiteDiario: 5, cliente: true },
  visita_diaria: { xp: 20, limiteDiario: 1, cliente: true },
  favoritos_completos: { xp: 50, unico: true, cliente: true },
};

export const XP_IMPORTACAO_MAXIMA = 500;

export const nivelDe = (valor) => Math.floor((Number(valor) || 0) / 100) + 1;

// Concede o XP de um evento respeitando o limite. Retorna { concedido, xp }.
export async function concederXP(usuarioId, evento) {
  const regra = XP_REGRAS[evento];
  if (!regra) throw new Error(`Evento de XP desconhecido: ${evento}`);
  return xp.conceder(usuarioId, evento, regra.xp, regra.unico ? 1 : regra.limiteDiario, Boolean(regra.unico));
}
