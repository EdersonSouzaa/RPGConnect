// APIs públicas e gratuitas usadas no painel (sem chave):
// - DiceBear (https://www.dicebear.com): gera retratos de aventureiro (estilo "adventurer")
// - D&D 5e API (https://www.dnd5eapi.co): classes oficiais do SRD de D&D 5ª edição

import { API_URL } from "./auth";

/* ---------------- Pollinations.ai (retrato de RPG gerado por IA) ---------------- */
// Gratuita e sem chave: a imagem é criada a partir de um texto. A mesma semente + texto gera sempre a mesma imagem.
const RACAS = [["elf", "Elfo"], ["dwarf", "Anão"], ["human", "Humano"], ["orc", "Orc"], ["halfling", "Halfling"], ["tiefling", "Tiefling"], ["dragonborn", "Draconato"]];
const CLASSES = [["wizard", "Mago"], ["warrior", "Guerreiro"], ["rogue", "Ladino"], ["cleric", "Clérigo"], ["ranger", "Patrulheiro"], ["paladin", "Paladino"], ["bard", "Bardo"], ["druid", "Druida"]];
const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

/** Novo personagem: { semente, raca: [en, pt], classe: [en, pt] } */
export const novoAvatarRpg = () => ({ semente: Math.floor(Math.random() * 1e9), raca: sortear(RACAS), classe: sortear(CLASSES) });

/**
 * Pede o retrato ao nosso backend (que consulta a Pollinations e descarta a imagem de "limite atingido").
 * Devolve o personagem com `imagem` em data URL, pronto para guardar no navegador.
 * Em caso de limite, lança um erro com `espera` (segundos).
 */
const paraDataUrl = (blob) => new Promise((ok, falha) => {
  const leitor = new FileReader();
  leitor.onload = () => ok(leitor.result);
  leitor.onerror = falha;
  leitor.readAsDataURL(blob);
});

// 1ª tentativa: o navegador pede direto à Pollinations (cota da rede do próprio usuário).
// Usa fetch, não <img>, para ler o status: o aviso de limite vem com 402 e é descartado.
async function retratoDireto(personagem) {
  const prompt = `fantasy rpg character portrait, ${personagem.raca[0]} ${personagem.classe[0]}, head and shoulders, painted digital illustration, dramatic lighting`;
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=256&height=256&seed=${personagem.semente}&nologo=true`;
  const resp = await fetch(url, { signal: AbortSignal.timeout(45_000) });
  const tipo = resp.headers.get("content-type") || "";
  if (resp.status !== 200 || !tipo.startsWith("image/")) throw new Error("limite");
  return paraDataUrl(await resp.blob());
}

// 2ª tentativa: pelo nosso servidor (rota exige login)
async function retratoPeloServidor(personagem) {
  const p = new URLSearchParams({ raca: personagem.raca[0], classe: personagem.classe[0], semente: String(personagem.semente) });
  const resp = await fetch(`${API_URL}/avatar/rpg?${p}`, { credentials: "include" });
  if (!resp.ok) {
    const corpo = await resp.json().catch(() => ({}));
    const erro = new Error(corpo.error || "Não foi possível gerar o retrato.");
    erro.espera = corpo.espera || 0;
    throw erro;
  }
  return paraDataUrl(await resp.blob());
}

export async function gerarRetratoRpg(personagem = novoAvatarRpg()) {
  let imagem;
  try {
    imagem = await retratoDireto(personagem);
  } catch {
    imagem = await retratoPeloServidor(personagem);
  }
  return { ...personagem, imagem };
}

/* ---------------- D&D 5e API ---------------- */
const BASE = "https://www.dnd5eapi.co";

const NOMES_PT = {
  barbarian: "Bárbaro", bard: "Bardo", cleric: "Clérigo", druid: "Druida", fighter: "Guerreiro", monk: "Monge",
  paladin: "Paladino", ranger: "Patrulheiro", rogue: "Ladino", sorcerer: "Feiticeiro", warlock: "Bruxo", wizard: "Mago",
};
const RESUMO_PT = {
  barbarian: "Guerreiro selvagem movido pela fúria. Aguenta muito dano e bate forte.",
  bard: "Artista mágico que inspira o grupo com música e palavras.",
  cleric: "Servo de uma divindade. Cura aliados e enfrenta o mal com magia divina.",
  druid: "Guardião da natureza que conjura magias e pode virar animal.",
  fighter: "Mestre do combate com qualquer arma ou armadura.",
  monk: "Lutador ágil que usa artes marciais e energia interior (ki).",
  paladin: "Cavaleiro sagrado preso a um juramento. Combina espada e magia.",
  ranger: "Caçador e rastreador, ótimo com arco e em terreno selvagem.",
  rogue: "Furtivo e esperto. Especialista em armadilhas, fechaduras e ataques precisos.",
  sorcerer: "Tem magia no sangue e molda feitiços de forma instintiva.",
  warlock: "Fez um pacto com um ser poderoso em troca de magia.",
  wizard: "Estudioso da magia arcana, com o maior repertório de feitiços.",
};
export const ATRIBUTOS_PT = {
  STR: "Força", DEX: "Destreza", CON: "Constituição", INT: "Inteligência", WIS: "Sabedoria", CHA: "Carisma",
};

const cache = new Map();
async function buscar(caminho) {
  if (cache.has(caminho)) return cache.get(caminho);
  const promessa = fetch(`${BASE}${caminho}`).then((r) => {
    if (!r.ok) throw new Error(`D&D 5e API respondeu ${r.status}`);
    return r.json();
  });
  cache.set(caminho, promessa);
  promessa.catch(() => cache.delete(caminho));
  return promessa;
}

/** Lista das classes: [{ index, nome, nomeOriginal }] */
export async function listarClassesDnd() {
  const { results } = await buscar("/api/2014/classes");
  return results.map((c) => ({ index: c.index, nome: NOMES_PT[c.index] || c.name, nomeOriginal: c.name }));
}

/** Detalhes de uma classe, já organizados para a tela */
export async function detalhesClasseDnd(index) {
  const c = await buscar(`/api/2014/classes/${index}`);
  const escolha = c.proficiency_choices?.[0];
  return {
    index: c.index,
    nome: NOMES_PT[c.index] || c.name,
    nomeOriginal: c.name,
    resumo: RESUMO_PT[c.index] || "",
    dadoVida: c.hit_die,
    resistencias: (c.saving_throws || []).map((s) => ATRIBUTOS_PT[s.name] || s.name),
    proficiencias: (c.proficiencies || []).filter((p) => !p.index.startsWith("saving-throw")).map((p) => p.name),
    pericias: escolha ? { quantas: escolha.choose, total: escolha.from?.options?.length || 0 } : null,
    subclasses: (c.subclasses || []).map((s) => s.name),
    conjurador: Boolean(c.spellcasting),
    atributoMagia: c.spellcasting?.spellcasting_ability?.name ? ATRIBUTOS_PT[c.spellcasting.spellcasting_ability.name] : null,
  };
}

/* ---- Ficha completa (atributos calculados a partir da API) ---- */
const ORDEM_ATRIBUTOS = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
const ARRAY_PADRAO = [15, 14, 13, 12, 10, 8]; // distribuição oficial de D&D 5e
const modificador = (v) => Math.floor((v - 10) / 2);

/**
 * Atributos sugeridos para a classe, usando o "array padrão" de D&D 5e:
 * 1º os atributos exigidos pela classe (pré-requisitos de multiclasse), depois os testes de
 * resistência, depois Constituição (vida) e o restante. Mais as regras do nível 1.
 */
export async function fichaClasseDnd(index) {
  const [c, nivel1, base] = await Promise.all([
    buscar(`/api/2014/classes/${index}`),
    buscar(`/api/2014/classes/${index}/levels/1`),
    detalhesClasseDnd(index),
  ]);
  const mc = c.multi_classing || {};
  const principais = [
    ...(mc.prerequisites || []).map((p) => p.ability_score.name),
    ...(mc.prerequisite_options?.from?.options || []).slice(0, 1).map((o) => o.ability_score?.name),
  ].filter(Boolean);
  const resist = (c.saving_throws || []).map((s) => s.name);
  const ordem = [...new Set([...principais, ...resist, "CON", "DEX", "WIS", ...ORDEM_ATRIBUTOS])];
  const valores = Object.fromEntries(ordem.map((a, i) => [a, ARRAY_PADRAO[i]]));
  const atributos = ORDEM_ATRIBUTOS.map((sigla) => ({
    sigla,
    nome: ATRIBUTOS_PT[sigla],
    valor: valores[sigla],
    mod: modificador(valores[sigla]),
    principal: principais.includes(sigla),
    resistencia: resist.includes(sigla),
  }));
  const magia = nivel1.spellcasting;
  return {
    ...base,
    atributos,
    principais: principais.map((s) => ATRIBUTOS_PT[s]),
    vidaNivel1: c.hit_die + modificador(valores.CON),
    bonusProficiencia: nivel1.prof_bonus,
    recursosNivel1: (nivel1.features || []).map((f) => f.name),
    truques: magia?.cantrips_known || 0,
    espacosMagia: magia?.spell_slots_level_1 || 0,
    equipamento: (c.starting_equipment || []).map((e) => `${e.quantity}× ${e.equipment.name}`),
  };
}

export async function classeDndAleatoria(atual) {
  const lista = await listarClassesDnd();
  const opcoes = lista.filter((c) => c.index !== atual);
  return opcoes[Math.floor(Math.random() * opcoes.length)].index;
}
