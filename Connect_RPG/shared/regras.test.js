import { describe, expect, it } from "vitest";
import { LIMITES, normalizarEmail, validarBio, validarEmail, validarMensagem, validarNome, validarNomeGrupo, validarSenha } from "./regras.js";
import { XP_POR_NIVEL, XP_REGRAS, nivelDe, textoLimite } from "./xp.js";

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

  it("XP: nível a cada 100 XP e textos de limite", () => {
    expect(nivelDe(0)).toBe(1);
    expect(nivelDe(XP_POR_NIVEL - 1)).toBe(1);
    expect(nivelDe(XP_POR_NIVEL)).toBe(2);
    expect(textoLimite(XP_REGRAS.visita_diaria)).toBe("1 vez por dia");
    expect(textoLimite(XP_REGRAS.busca_mapa)).toBe("até 5 por dia");
    expect(textoLimite(XP_REGRAS.favoritos_completos)).toBe("uma única vez");
  });

  it("as regras não podem ser alteradas em tempo de execução", () => {
    expect(Object.isFrozen(LIMITES)).toBe(true);
    expect(Object.isFrozen(XP_REGRAS)).toBe(true);
  });
});
