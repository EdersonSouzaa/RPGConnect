// Locais de jogo do Explorador de Reinos (Fortaleza) e cálculo de "aberto agora".
// Módulo sem dependências: pode ser usado em qualquer página sem carregar o Leaflet.
const FUSO_LOCAIS = "America/Fortaleza"; // horários dos locais são de Fortaleza

// ==============================
// LOCAIS RPG (Fortaleza)
// ==============================

export const locaisRPG = [
  { nome: "Guilda Arcana", coords: [-3.7445, -38.5322], horario: { abre: 8, fecha: 18 }, categoria: "Guilda" },
  { nome: "Taverna do Dragão Roxo", coords: [-3.7415, -38.5300], horario: { abre: 10, fecha: 23 }, categoria: "Taverna" },
  { nome: "Mercado Negro de Runas", coords: [-3.7470, -38.5280], horario: { abre: 18, fecha: 3 }, categoria: "Mercado" },
  { nome: "Biblioteca dos Magos Antigos", coords: [-3.7428, -38.5355], horario: { abre: 9, fecha: 17 }, categoria: "Biblioteca" },
  { nome: "Templo da Lua Carmesim", coords: [-3.7495, -38.5312], horario: { abre: 6, fecha: 20 }, categoria: "Templo" },
  { nome: "Arena dos Campeões", coords: [-3.7398, -38.5275], horario: { abre: 14, fecha: 22 }, categoria: "Arena" },
  { nome: "Cripta das Sombras", coords: [-3.7482, -38.5340], horario: { abre: 20, fecha: 4 }, categoria: "Masmorra" },
  { nome: "Loja de Poções Alquímicas", coords: [-3.7430, -38.5268], horario: { abre: 9, fecha: 18 }, categoria: "Loja" },
  { nome: "Praça dos Bardos", coords: [-3.7365, -38.5260], horario: { abre: 6, fecha: 22 }, categoria: "Praca" },
  { nome: "Café do Mago Errante", coords: [-3.7408, -38.5335], horario: { abre: 8, fecha: 20 }, categoria: "Taverna" },
  { nome: "Observatório Celestial", coords: [-3.7512, -38.5370], horario: { abre: 17, fecha: 23 }, categoria: "Arena" },
  { nome: "Fortaleza das Lâminas", coords: [-3.7330, -38.5288], horario: { abre: 10, fecha: 19 }, categoria: "Guilda" },
  { nome: "Jardim das Fadas Antigas", coords: [-3.7528, -38.5295], horario: { abre: 7, fecha: 18 }, categoria: "Praca" },
  { nome: "Taberna do Anão Dourado", coords: [-3.7387, -38.5358], horario: { abre: 11, fecha: 2 }, categoria: "Taverna" },
  { nome: "Círculo Arcano de Fortaleza", coords: [-3.7458, -38.5242], horario: { abre: 9, fecha: 21 }, categoria: "Templo" },
  { nome: "Porto das Caravelas Místicas", coords: [-3.7220, -38.5210], horario: { abre: 6, fecha: 18 }, categoria: "Mercado" },
  { nome: "Torre do Arquimago Azul", coords: [-3.7540, -38.5400], horario: { abre: 13, fecha: 22 }, categoria: "Biblioteca" },
  { nome: "Cripta dos Antigos Guardiões", coords: [-3.7468, -38.5425], horario: { abre: 19, fecha: 4 }, categoria: "Masmorra" },
  { nome: "Mercado das Relíquias Perdidas", coords: [-3.7352, -38.5309], horario: { abre: 8, fecha: 17 }, categoria: "Mercado" },
  { nome: "Salão dos Conselheiros Élficos", coords: [-3.7420, -38.5388], horario: { abre: 10, fecha: 18 }, categoria: "Guilda" }
];

// ==============================
// STATUS ABERTO / FECHADO
// ==============================

// Hora atual em Fortaleza, independente do fuso do navegador
const horaEmFortaleza = (data = new Date()) =>
  Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hourCycle: "h23", timeZone: FUSO_LOCAIS }).format(data));

export function calcularStatusReal(local, data = new Date()) {
  const agora = horaEmFortaleza(data);
  const { abre, fecha } = local.horario;

  let aberto;

  if (abre < fecha) {
    aberto = agora >= abre && agora < fecha;
  } else {
    aberto = agora >= abre || agora < fecha;
  }

  return {
    aberto,
    msg: aberto ? "🟢 Aberto agora" : "🔴 Fechado agora"
  };
}


// Horário de funcionamento formatado (ex: "10h às 23h")
export const formatarHorario = ({ horario }) => `${horario.abre}h às ${horario.fecha}h`;

export const CATEGORIAS = [...new Set(locaisRPG.map((l) => l.categoria))];
