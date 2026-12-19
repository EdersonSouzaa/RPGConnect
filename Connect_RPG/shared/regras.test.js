import { describe, expect, it } from "vitest";
import { LIMITES, normalizarEmail, validarBio, validarEmail, validarMensagem, validarNome, validarNomeGrupo, validarSenha } from "./regras.js";
import { XP_REGRAS, infoNivel, nivelDe, textoLimite, xpDaSequencia, xpParaProximo } from "./xp.js";

describe("regras compartilhadas", () => {
  it("senha: mínimo de 8 e máximo de 72 caracteres", () => {
    expect(validarSenha("1234567")).toMatch(/8 e 72/);
    expect(validarSenha("12345678")).toBeNull();
    expect(validarSenha("x".repeat(73))).not.toBeNull();
    expect(validarSenha(undefined)).not.toBeNull();
  });

  it("e-mail: formato e tamanho, normalizado sem espaços e em minúsculas", () => {
    expect(validarEmail("  Ana@Exemplo.com ")).toBeNull();
    expect(normalizarEmail("  Ana@Exemplo.com ")).toBe("ana@exemplo.com");
    expect(validarEmail("sem-arroba")).not.toBeNull();
    expect(validarEmail(`${"a".repeat(120)}@x.com`)).not.toBeNull();
  });

  it("nome, bio, mensagem e grupo respeitam os limites", () => {
    expect(validarNome("A")).not.toBeNull();
    expect(validarNome("Ana")).toBeNull();
    expect(validarNome("x".repeat(LIMITES.nomeMax + 1))).not.toBeNull();
    expect(validarBio("x".repeat(LIMITES.bioMax))).toBeNull();
    expect(validarBio("x".repeat(LIMITES.bioMax + 1))).not.toBeNull();
    expect(validarMensagem("   ")).toMatch(/vazia/);
    expect(validarMensagem("x".repeat(LIMITES.mensagemMax + 1))).toMatch(/limite/);
    expect(validarNomeGrupo("")).not.toBeNull();
    expect(validarNomeGrupo("Mesa de sexta")).toBeNull();
  });

  it("XP: curva de níveis crescente", () => {
    expect(xpParaProximo(1)).toBe(100);
    expect(xpParaProximo(5)).toBe(1118);
    expect(xpParaProximo(10)).toBe(3162);
    expect(nivelDe(0)).toBe(1);
    expect(nivelDe(99)).toBe(1);
    expect(nivelDe(100)).toBe(2);
    expect(nivelDe(100 + 283)).toBe(3); // nível 2 pede 283
    expect(infoNivel(150)).toEqual({ level: 2, progress: 50, xpToNext: 283 });
    expect(nivelDe(-10)).toBe(1);
  });

  it("XP: sequência de dias vai de 20 a 50", () => {
    expect(xpDaSequencia(1)).toBe(20);
    expect(xpDaSequencia(3)).toBe(30);
    expect(xpDaSequencia(7)).toBe(50);
    expect(xpDaSequencia(30)).toBe(50);
    expect(xpDaSequencia(0)).toBe(20);
  });

  it("XP: textos de limite", () => {
    expect(textoLimite(XP_REGRAS.visita_diaria)).toBe("até 50 XP com dias seguidos");
    expect(textoLimite(XP_REGRAS.busca_mapa)).toBe("até 5 por dia");
    expect(textoLimite(XP_REGRAS.favoritos_completos)).toBe("uma única vez");
    expect(textoLimite(XP_REGRAS.conversa_nova)).toBe("1 vez por pessoa");
    expect(textoLimite(XP_REGRAS.grupo_entrar)).toBe("1 vez por grupo");
  });

  it("as regras não podem ser alteradas em tempo de execução", () => {
    expect(Object.isFrozen(LIMITES)).toBe(true);
    expect(Object.isFrozen(XP_REGRAS)).toBe(true);
  });
});
