// Testes unitários do limitador de cota do Firestore (não acessam o banco)
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

process.env.FIRESTORE_COTA_LEITURAS = "100";
process.env.FIRESTORE_COTA_ESCRITAS = "10";
const { contar, garantir, situacao, limites, CotaExcedida, diaDaCota, _redefinir } = await import("../src/config/cota.js");

beforeEach(() => _redefinir());

test("limites configuráveis por variável de ambiente", () => {
  assert.deepEqual(limites, { leituras: 100, escritas: 10 });
});

test("permite operações dentro do limite e conta o uso", () => {
  garantir(50, 5);
  contar(50, 5);
  assert.equal(situacao().leituras, 50);
  assert.equal(situacao().escritas, 5);
  garantir(50, 5); // exatamente no limite ainda é permitido
});

test("recusa quando a operação passaria do limite", () => {
  contar(95, 9);
  assert.throws(() => garantir(6, 0), (err) => err instanceof CotaExcedida && err.tipo === "leituras" && err.status === 503);
  assert.throws(() => garantir(0, 2), (err) => err instanceof CotaExcedida && /limite diário/.test(err.message));
  garantir(5, 1);
});

test("a contagem recomeça quando muda o dia da cota (horário do Pacífico)", () => {
  _redefinir({ dia: "2000-01-01", leituras: 100, escritas: 10 });
  garantir(10, 5); // dia antigo: a contagem é zerada antes de verificar
  assert.equal(situacao().dia, diaDaCota());
  assert.equal(situacao().leituras, 0);
});

test("o dia da cota segue o horário do Pacífico", () => {
  // 07:59 UTC = 23:59 do dia anterior em Los Angeles (inverno, UTC-8)
  assert.equal(diaDaCota(new Date("2026-12-18T07:59:00Z")), "2026-12-17");
  assert.equal(diaDaCota(new Date("2026-12-18T08:00:00Z")), "2026-12-18");
});
