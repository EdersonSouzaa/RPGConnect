import { describe, expect, it } from "vitest";
import {
  avatarDe,
  chaveConversa,
  chaveDaMensagem,
  combinarHistorico,
  mesclarConfirmada,
  ordenarConfirmadas,
} from "./chatUtils";

const EU = 1;
// Ids de mensagem no Firestore são texto: "<remetente>_<clientId>"
const confirmada = (n, extra = {}) => ({
  id: `1_c-${n}`,
  clientId: `c-${n}`,
  remetenteId: EU,
  destinatarioId: 2,
  conteudo: `msg ${n}`,
  timestamp: new Date(Date.UTC(2026, 11, 17, 22, 0, n)).toISOString(),
  ...extra,
});

describe("chaves de conversa", () => {
  it("diferencia conversas privadas e grupos com o mesmo id", () => {
    expect(chaveConversa({ id: 5 })).toBe("u:5");
    expect(chaveConversa({ id: 5, isGroup: true })).toBe("g:5");
    expect(chaveConversa(null)).toBeNull();
  });

  it("identifica a conversa de uma mensagem enviada ou recebida", () => {
    expect(chaveDaMensagem({ remetenteId: EU, destinatarioId: 2 }, EU)).toBe("u:2");
    expect(chaveDaMensagem({ remetenteId: 2, destinatarioId: EU }, EU)).toBe("u:2");
    expect(chaveDaMensagem({ remetenteId: 3, grupoId: 9 }, EU)).toBe("g:9");
  });
});

describe("mesclarConfirmada", () => {
  it("substitui a mensagem temporária pela confirmada (mesmo clientId)", () => {
    const temp = { clientId: "c-1", remetenteId: EU, destinatarioId: 2, conteudo: "msg 1", status: "enviando" };
    const lista = mesclarConfirmada([temp], confirmada(1));
    expect(lista).toHaveLength(1);
    expect(lista[0]).toMatchObject({ id: "1_c-1", conteudo: "msg 1" });
    expect(lista[0].status).toBeUndefined();
  });

  it("não duplica a mesma mensagem recebida duas vezes", () => {
    let lista = mesclarConfirmada([], confirmada(1));
    lista = mesclarConfirmada(lista, confirmada(1));
    expect(lista).toHaveLength(1);
  });

  it("deduplica só pelo id (texto e horário iguais não bastam)", () => {
    const a = confirmada(1, { clientId: null });
    const b = { ...confirmada(2, { clientId: null }), conteudo: a.conteudo, timestamp: a.timestamp };
    expect(mesclarConfirmada([a], b)).toHaveLength(2);
  });
});

describe("combinarHistorico", () => {
  it("usa o servidor como fonte oficial e mantém só os envios ainda pendentes", () => {
    const doServidor = [confirmada(1), confirmada(2)];
    const naTela = [
      confirmada(1),
      { clientId: "c-2", remetenteId: EU, destinatarioId: 2, conteudo: "msg 2", status: "enviando" },
      { clientId: "c-novo", remetenteId: EU, destinatarioId: 2, conteudo: "ainda não gravada", status: "falhou" },
    ];
    const { lista, confirmados } = combinarHistorico(doServidor, naTela, EU);
    expect(lista.map((m) => m.id ?? m.clientId)).toEqual(["1_c-1", "1_c-2", "c-novo"]);
    expect(confirmados).toEqual(["c-2"]);
  });

  it("mantém mensagens que chegaram pelo socket depois da consulta, em ordem", () => {
    const { lista } = combinarHistorico([confirmada(1)], [confirmada(3), confirmada(2)], EU);
    expect(lista.map((m) => m.id)).toEqual(["1_c-1", "1_c-2", "1_c-3"]);
  });
});

describe("utilidades", () => {
  it("ordena por horário e, em empate, pelo id", () => {
    const mesmoHorario = "2026-12-17T22:00:00.000Z";
    const ordenada = [{ id: "2_b", timestamp: mesmoHorario }, { id: "1_a", timestamp: mesmoHorario }].sort(ordenarConfirmadas);
    expect(ordenada.map((m) => m.id)).toEqual(["1_a", "2_b"]);
  });

  it("codifica o nome no avatar padrão", () => {
    expect(avatarDe({ nome: "Ana & Bia #1" })).toContain("name=Ana%20%26%20Bia%20%231");
    expect(avatarDe({ nome: "x", avatar: "data:image/png;base64,AA" })).toBe("data:image/png;base64,AA");
  });
});
