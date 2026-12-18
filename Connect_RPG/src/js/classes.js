// Classes de herói do RPGConnect, jogos de mesa e curiosidades.
// Compartilhado entre a página inicial e o painel do usuário.
import swordShield from "../assets/sword_shield.png";
import magicPhoto from "../assets/magic_character_photo.png";
import adventurePhoto from "../assets/adventure.png";
import rpgPhoto from "../assets/rpg_photo.png";
import treasurePhoto from "../assets/treasure_chest_photo.png";
import bookPhoto from "../assets/book.png";
import iconPerfil from "../assets/icone_perfil.png";
import iconInicio from "../assets/icone_botao_inicio.png";
import iconDices from "../assets/dices_icon.png";
import logo from "../assets/icone_logo.png";

import catanImg from "../assets/catan_1.png";
import ddImg from "../assets/dungeons_and_dragons_1.png";
import ttrImg from "../assets/ticket_to_ride_1.png";
import warImg from "../assets/war_1.png";

export const LISTA_JOGOS = [
  { id: "catan", nome: "Catan", tipo: "Estratégia", imagem: catanImg },
  { id: "dd", nome: "D&D", tipo: "RPG de mesa", imagem: ddImg },
  { id: "ttr", nome: "Ticket to Ride", tipo: "Rotas e trens", imagem: ttrImg },
  { id: "war", nome: "War", tipo: "Guerra e território", imagem: warImg },
];

export const CLASSES_RPG = [
  {
    nome: "Paladino",
    descricao: "Um guerreiro sagrado que utiliza a fé para proteger seus aliados.",
    imagem: swordShield,
    cor: "#ffd700",
    stats: { for: 85, int: 40, agi: 30, vit: 90 },
    skills: ["Escudo Divino", "Golpe Radiante"]
  },
  {
    nome: "Mago Arcano",
    descricao: "Mestre das energias místicas, capaz de dobrar a realidade.",
    imagem: magicPhoto,
    cor: "#a345f5",
    stats: { for: 20, int: 95, agi: 40, vit: 35 },
    skills: ["Chuva de Meteoros", "Teletransporte"]
  },
  {
    nome: "Explorador",
    descricao: "Vanguardista que desbrava terras desconhecidas em busca de glória.",
    imagem: adventurePhoto,
    cor: "#2ecc71",
    stats: { for: 55, int: 60, agi: 85, vit: 70 },
    skills: ["Sexto Sentido", "Mestre de Terreno"]
  },
  {
    nome: "Mestre de Armas",
    descricao: "Um veterano de mil batalhas que domina qualquer lâmina.",
    imagem: rpgPhoto,
    cor: "#e74c3c",
    stats: { for: 90, int: 30, agi: 65, vit: 80 },
    skills: ["Corte Preciso", "Contra-Ataque"]
  },
  {
    nome: "Guardião do Tesouro",
    descricao: "Protetor das relíquias mais raras, ninguém passa pelo seu escudo.",
    imagem: treasurePhoto,
    cor: "#f1c40f",
    stats: { for: 70, int: 50, agi: 35, vit: 95 },
    skills: ["Muralha de Ferro", "Olhar da Ganância"]
  },
  {
    nome: "Escriba Místico",
    descricao: "Conhecedor de rituais antigos e segredos que o tempo esqueceu.",
    imagem: bookPhoto,
    cor: "#3498db",
    stats: { for: 15, int: 98, agi: 30, vit: 40 },
    skills: ["Glifo de Proteção", "Invocação de Saber"]
  },
  {
    nome: "Sombra Carmesim",
    descricao: "Especialista em infiltração que ataca de onde menos se espera.",
    imagem: iconPerfil,
    cor: "#4a4a4a",
    stats: { for: 45, int: 50, agi: 95, vit: 40 },
    skills: ["Passo das Sombras", "Ataque Crítico"]
  },
  {
    nome: "Berserker Furioso",
    descricao: "Alimentado pela fúria, ignora a dor para destruir seus inimigos.",
    imagem: iconInicio,
    cor: "#ff4d4d",
    stats: { for: 95, int: 10, agi: 60, vit: 75 },
    skills: ["Grito de Guerra", "Fúria Incontrolável"]
  },
  {
    nome: "Arquimago",
    descricao: "A forma definitiva do conhecimento místico e poder elemental.",
    imagem: iconDices,
    cor: "#8e44ad",
    stats: { for: 25, int: 99, agi: 45, vit: 40 },
    skills: ["Buraco Negro", "Singularidade"]
  },
  {
    nome: "Sentinela",
    descricao: "Atirador de elite que vigia as fronteiras do reino com olhos de águia.",
    imagem: logo,
    cor: "#16a085",
    stats: { for: 40, int: 35, agi: 92, vit: 55 },
    skills: ["Olho de Rapina", "Tiro Perfurante"]
  }
];

export const CURIOSIDADES_RPG = [
  {
    titulo: "O Primeiro RPG",
    fato: "Dungeons & Dragons, o primeiro RPG comercial, foi publicado em 1974 por Gary Gygax e Dave Arneson."
  },
  {
    titulo: "Origem dos Dados",
    fato: "Os dados de 20 lados (d20) já existiam no Antigo Egito, embora não fossem usados para jogos de RPG na época."
  },
  {
    titulo: "Impacto Cultural",
    fato: "O 'Efeito Stranger Things' trouxe milhões de novos jogadores ao hobby na última década."
  },
  {
    titulo: "Poder da Imaginação",
    fato: "Estudos sugerem que jogar RPG ajuda a desenvolver empatia, resolução de problemas e habilidades sociais."
  }
];

// Classe sempre igual para o mesmo usuário (derivada do nome, e-mail e id)
export const classeDoUsuario = (nome, email, id) => {
  const seed = `${nome || ""}-${email || ""}-${id || ""}`.toLowerCase();
  if (!seed || seed === "--") return CLASSES_RPG[0];

  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  return CLASSES_RPG[Math.abs(hash * 31) % CLASSES_RPG.length];
};

export const ATRIBUTOS = [
  { chave: "for", rotulo: "Força" },
  { chave: "int", rotulo: "Inteligência" },
  { chave: "agi", rotulo: "Agilidade" },
  { chave: "vit", rotulo: "Vitalidade" },
];
