import "./env.js";

// =====================================================
// LIMITADOR DE COTA DO FIRESTORE (plano gratuito Spark)
// =====================================================
// O plano gratuito permite, por dia: 50.000 leituras, 20.000 escritas e 20.000 exclusões.
// A cota é reiniciada à meia-noite do horário do Pacífico (America/Los_Angeles).
// O servidor conta as operações que faz e, ao chegar no limite configurado (90% do plano por padrão),
// recusa novas operações com uma mensagem clara, em vez de deixar o Firestore começar a falhar.
// Variáveis: FIRESTORE_COTA_LEITURAS, FIRESTORE_COTA_ESCRITAS (0 = sem limite, ex: plano pago).
const PLANO_GRATUITO = { leituras: 50_000, escritas: 20_000 };
const MARGEM = 0.9;
const AVISOS = [0.5, 0.8, 0.95];

const limiteDe = (tipo, variavel) => {
  const valor = process.env[variavel];
  if (valor === undefined || valor === "") return Math.floor(PLANO_GRATUITO[tipo] * MARGEM);
  return Math.max(0, Number(valor) || 0);
};

export const limites = {
  leituras: limiteDe("leituras", "FIRESTORE_COTA_LEITURAS"),
  escritas: limiteDe("escritas", "FIRESTORE_COTA_ESCRITAS"),
};

export class CotaExcedida extends Error {
  constructor(tipo) {
    super(
      tipo === "escritas"
        ? "O limite diário de uso do banco de dados foi atingido. Novas mensagens e alterações voltam a funcionar amanhã."
        : "O limite diário de leituras do banco de dados foi atingido. O serviço volta ao normal amanhã."
    );
    this.tipo = tipo;
    this.status = 503;
  }
}

// Dia da cota (horário do Pacífico, como o Google)
export const diaDaCota = (data = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(data);

let estado = { dia: diaDaCota(), leituras: 0, escritas: 0 };
const avisados = new Set();

const virarDia = () => {
  const hoje = diaDaCota();
  if (estado.dia !== hoje) {
    estado = { dia: hoje, leituras: 0, escritas: 0 };
    avisados.clear();
  }
};

const avisarSeNecessario = (tipo) => {
  const limite = limites[tipo];
  if (!limite) return;
  for (const fracao of AVISOS) {
    const chave = `${tipo}:${fracao}`;
    if (estado[tipo] >= limite * fracao && !avisados.has(chave)) {
      avisados.add(chave);
      console.warn(`⚠️ Cota do Firestore: ${Math.round(fracao * 100)}% das ${tipo} do dia (${estado[tipo]}/${limite}).`);
    }
  }
};

// Registra operações já realizadas
export function contar(leituras = 0, escritas = 0) {
  virarDia();
  estado.leituras += leituras;
  estado.escritas += escritas;
  if (leituras) avisarSeNecessario("leituras");
  if (escritas) avisarSeNecessario("escritas");
}

// Garante que ainda há cota para as operações previstas; lança CotaExcedida se não houver
export function garantir(leituras = 0, escritas = 0) {
  virarDia();
  if (leituras && limites.leituras && estado.leituras + leituras > limites.leituras) throw new CotaExcedida("leituras");
  if (escritas && limites.escritas && estado.escritas + escritas > limites.escritas) throw new CotaExcedida("escritas");
}

export const situacao = () => {
  virarDia();
  return { dia: estado.dia, leituras: estado.leituras, escritas: estado.escritas, limites: { ...limites } };
};

// ---------- persistência (para não zerar a contagem quando o servidor reinicia) ----------
let referenciaDoDia = null;
let ultimoSalvo = "";

export async function carregarContagem(colecaoContadores) {
  referenciaDoDia = (dia) => colecaoContadores().doc(`cota_${dia}`);
  const snap = await referenciaDoDia(estado.dia).get();
  const salvo = snap.exists ? snap.data() : null;
  estado.leituras += Number(salvo?.leituras) || 0;
  estado.escritas += Number(salvo?.escritas) || 0;
  contar(1, 0);
  ultimoSalvo = JSON.stringify(estado);
}

export async function salvarContagem() {
  if (!referenciaDoDia) return;
  virarDia();
  const atual = JSON.stringify(estado);
  if (atual === ultimoSalvo) return;
  contar(0, 1); // a própria gravação conta como escrita
  await referenciaDoDia(estado.dia).set({ leituras: estado.leituras, escritas: estado.escritas });
  ultimoSalvo = JSON.stringify(estado);
}

// Salva a contagem a cada 5 minutos (cerca de 290 escritas por dia no máximo)
export function salvarPeriodicamente(intervaloMs = 5 * 60_000) {
  const timer = setInterval(() => salvarContagem().catch((err) => console.error("❌ Erro ao salvar a contagem da cota:", err.message)), intervaloMs);
  timer.unref();
  return timer;
}

// Só para testes
export const _redefinir = (novo = {}) => {
  estado = { dia: diaDaCota(), leituras: 0, escritas: 0, ...novo };
  avisados.clear();
};
