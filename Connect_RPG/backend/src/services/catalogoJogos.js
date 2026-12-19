// Catálogo próprio de jogos de mesa (API gratuita do RPGConnect).
// As APIs públicas de jogos de tabuleiro hoje exigem cadastro/chave (BoardGameGeek) ou foram
// desativadas (Board Game Atlas), então o catálogo fica no próprio servidor.
// Os ids "catan", "dd", "ttr" e "war" são os jogos originais da estante (com foto própria no site).
export const CATEGORIAS_JOGO = {
  rpg: "RPG de mesa",
  estrategia: "Estratégia",
  familia: "Família",
  cartas: "Cartas",
  cooperativo: "Cooperativo",
  festa: "Festa",
};

// Capas dos jogos em public/jogos/, baixadas da Wikipédia/Wikimedia (encontradas pela API gratuita da Wikipédia).
// Servidas pelo próprio site: carregam rápido e não dependem de limite de acesso externo.
// Jogos sem imagem (Tormenta20, The Crew) usam a capa ilustrada da categoria.
const IMAGENS = {
  "7-wonders": "7-wonders.png",
  "arkham-horror": "arkham-horror.jpg",
  "azul": "azul.jpg",
  "banco-imobiliario": "banco-imobiliario.jpg",
  "brass": "brass.jpg",
  "call-of-cthulhu": "call-of-cthulhu.jpg",
  "cara-a-cara": "cara-a-cara.png",
  "carcassonne": "carcassonne.jpg",
  "cascadia": "cascadia.jpg",
  "codenames": "codenames.jpg",
  "cyberpunk-red": "cyberpunk-red.jpg",
  "daggerheart": "daggerheart.png",
  "detetive": "detetive.png",
  "dixit": "dixit.jpg",
  "dobble": "dobble.jpg",
  "exploding-kittens": "exploding-kittens.png",
  "forbidden-island": "forbidden-island.jpg",
  "gloomhaven": "gloomhaven.jpg",
  "hanabi": "hanabi.jpg",
  "just-one": "just-one.png",
  "kingdomino": "kingdomino.png",
  "love-letter": "love-letter.jpg",
  "magic": "magic.jpg",
  "mansions-of-madness": "mansions-of-madness.png",
  "mork-borg": "mork-borg.png",
  "munchkin": "munchkin.jpg",
  "old-dragon": "old-dragon.png",
  "ordem-paranormal": "ordem-paranormal.png",
  "pandemic": "pandemic.jpg",
  "pathfinder": "pathfinder.jpg",
  "puerto-rico": "puerto-rico.jpg",
  "root": "root.jpg",
  "savage-worlds": "savage-worlds.jpg",
  "scythe": "scythe.png",
  "spirit-island": "spirit-island.jpg",
  "splendor": "splendor.jpg",
  "telestrations": "telestrations.jpg",
  "terraforming-mars": "terraforming-mars.jpg",
  "uno": "uno.png",
  "vampiro": "vampiro.jpg",
  "werewolf": "werewolf.jpg",
  "wingspan": "wingspan.png",
};

const j = (id, nome, categoria, jogadores, minutos, ano, descricao) => ({ id, nome, categoria, jogadores, minutos, ano, descricao, imagem: IMAGENS[id] ? `/jogos/${IMAGENS[id]}` : null });

export const CATALOGO_JOGOS = [
  // Originais da estante
  j("dd", "D&D", "rpg", "2-7", 180, 1974, "O RPG de fantasia mais famoso do mundo: masmorras, dragões e o dado de 20 lados."),
  j("catan", "Catan", "estrategia", "3-4", 75, 1995, "Colonize uma ilha, troque recursos e construa estradas e cidades."),
  j("ttr", "Ticket to Ride", "familia", "2-5", 60, 2004, "Ligue cidades com rotas de trem e complete seus bilhetes de destino."),
  j("war", "War", "estrategia", "3-6", 180, 1972, "Conquiste territórios e cumpra seu objetivo secreto antes dos outros."),
  // RPG de mesa
  j("tormenta20", "Tormenta20", "rpg", "3-6", 180, 2020, "O maior RPG brasileiro, com deuses, heróis e a ameaça da Tormenta."),
  j("pathfinder", "Pathfinder", "rpg", "3-6", 180, 2009, "Fantasia heroica com muitas opções de personagem e regras detalhadas."),
  j("call-of-cthulhu", "Call of Cthulhu", "rpg", "2-6", 180, 1981, "Investigação e horror cósmico: descubra a verdade sem perder a sanidade."),
  j("ordem-paranormal", "Ordem Paranormal", "rpg", "3-6", 180, 2020, "RPG brasileiro de investigação paranormal e terror moderno."),
  j("vampiro", "Vampiro: A Máscara", "rpg", "3-6", 180, 1991, "Intriga, política e sangue entre os vampiros das grandes cidades."),
  j("cyberpunk-red", "Cyberpunk RED", "rpg", "2-6", 180, 2020, "Mercenários, implantes e corporações num futuro sombrio."),
  j("old-dragon", "Old Dragon", "rpg", "3-6", 180, 2010, "RPG nacional com regras simples, inspirado na fantasia clássica."),
  j("savage-worlds", "Savage Worlds", "rpg", "3-6", 150, 2003, "Sistema rápido e genérico para qualquer cenário: faroeste, sci-fi, fantasia."),
  j("daggerheart", "Daggerheart", "rpg", "3-6", 180, 2025, "Fantasia focada em narrativa, com dados de Esperança e Medo."),
  j("mork-borg", "Mörk Borg", "rpg", "2-5", 120, 2020, "RPG curto e brutal sobre um mundo que está acabando."),
  // Estratégia
  j("terraforming-mars", "Terraforming Mars", "estrategia", "1-5", 120, 2016, "Corporações competem para tornar Marte habitável."),
  j("wingspan", "Wingspan", "estrategia", "1-5", 70, 2019, "Atraia aves para a sua reserva e monte combinações de habilidades."),
  j("scythe", "Scythe", "estrategia", "1-5", 115, 2016, "Uma Europa alternativa com robôs gigantes, fazendas e território."),
  j("azul", "Azul", "estrategia", "2-4", 45, 2017, "Escolha azulejos e decore a parede do palácio com padrões."),
  j("carcassonne", "Carcassonne", "estrategia", "2-5", 45, 2000, "Monte o mapa com peças e ocupe cidades, estradas e campos."),
  j("7-wonders", "7 Wonders", "estrategia", "3-7", 30, 2010, "Desenvolva sua civilização e construa uma das maravilhas do mundo."),
  j("puerto-rico", "Puerto Rico", "estrategia", "3-5", 90, 2002, "Produza, comercialize e embarque mercadorias na era colonial."),
  j("gloomhaven", "Gloomhaven", "estrategia", "1-4", 120, 2017, "Campanha tática de masmorras com cartas no lugar dos dados."),
  j("root", "Root", "estrategia", "2-4", 90, 2018, "Facções de animais disputam uma floresta, cada uma com regras próprias."),
  j("brass", "Brass: Birmingham", "estrategia", "2-4", 120, 2018, "Construa indústrias e canais na Revolução Industrial inglesa."),
  // Família
  j("dixit", "Dixit", "familia", "3-8", 30, 2008, "Conte uma pista sobre uma carta ilustrada e adivinhe a dos outros."),
  j("splendor", "Splendor", "familia", "2-4", 30, 2014, "Colete gemas, compre cartas e atraia nobres."),
  j("kingdomino", "Kingdomino", "familia", "2-4", 15, 2016, "Monte seu reino com peças de dominó de terrenos."),
  j("detetive", "Detetive", "familia", "3-6", 45, 1949, "Descubra quem cometeu o crime, com qual arma e em que cômodo."),
  j("banco-imobiliario", "Banco Imobiliário", "familia", "2-6", 120, 1935, "Compre propriedades, cobre aluguel e leve os outros à falência."),
  j("cascadia", "Cascadia", "familia", "1-4", 45, 2021, "Monte habitats e posicione animais da natureza do Pacífico."),
  // Cartas
  j("magic", "Magic: The Gathering", "cartas", "2+", 30, 1993, "O card game colecionável original: monte seu deck e duele."),
  j("uno", "UNO", "cartas", "2-10", 20, 1971, "Descarte por cor ou número e não esqueça de gritar UNO."),
  j("exploding-kittens", "Exploding Kittens", "cartas", "2-5", 15, 2015, "Evite o gatinho explosivo com cartas de ação absurdas."),
  j("love-letter", "Love Letter", "cartas", "2-6", 20, 2012, "Dedução rápida com só 16 cartas para chegar à princesa."),
  j("the-crew", "The Crew", "cartas", "2-5", 20, 2019, "Jogo de vazas cooperativo em missões pelo espaço."),
  j("munchkin", "Munchkin", "cartas", "3-6", 90, 2001, "Paródia de RPG: mate monstros, pegue tesouros e passe a perna nos amigos."),
  // Cooperativo
  j("pandemic", "Pandemic", "cooperativo", "2-4", 45, 2008, "Trabalhem juntos para conter quatro doenças pelo mundo."),
  j("spirit-island", "Spirit Island", "cooperativo", "1-4", 120, 2017, "Espíritos da ilha defendem sua terra dos colonizadores."),
  j("hanabi", "Hanabi", "cooperativo", "2-5", 25, 2010, "Monte um show de fogos sem ver as próprias cartas."),
  j("arkham-horror", "Arkham Horror", "cooperativo", "1-6", 180, 2005, "Investigadores enfrentam os Grandes Antigos em Arkham."),
  j("mansions-of-madness", "Mansions of Madness", "cooperativo", "1-5", 150, 2011, "Exploração de mansões assombradas guiada por aplicativo."),
  j("forbidden-island", "Ilha Proibida", "cooperativo", "2-4", 30, 2010, "Recupere os tesouros antes que a ilha afunde."),
  // Festa
  j("codenames", "Codenames", "festa", "2-8", 15, 2015, "Dê uma palavra-pista para a equipe achar seus agentes."),
  j("cara-a-cara", "Cara a Cara", "festa", "2", 20, 1979, "Faça perguntas de sim ou não para descobrir o personagem."),
  j("dobble", "Dobble", "festa", "2-8", 15, 2009, "Ache o símbolo igual entre duas cartas antes de todo mundo."),
  j("just-one", "Just One", "festa", "3-7", 20, 2018, "Dicas de uma palavra para o colega adivinhar, sem repetir."),
  j("werewolf", "Lobisomem", "festa", "8-18", 30, 1986, "A vila tenta descobrir quem são os lobisomens antes que seja tarde."),
  j("telestrations", "Telestrations", "festa", "4-8", 30, 2009, "Telefone sem fio desenhado: desenhe, adivinhe e ria."),
];

export const IDS_JOGOS = new Set(CATALOGO_JOGOS.map((jogo) => jogo.id));

const normalizar = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Busca no catálogo por nome e/ou categoria. */
export function buscarJogos({ busca = "", categoria = "", limite = 60 } = {}) {
  const termo = normalizar(busca).slice(0, 60);
  return CATALOGO_JOGOS.filter((jogo) =>
    (!categoria || jogo.categoria === categoria) &&
    (!termo || normalizar(jogo.nome).includes(termo) || normalizar(jogo.descricao).includes(termo)))
    .slice(0, limite)
    .map((jogo) => ({ ...jogo, categoriaNome: CATEGORIAS_JOGO[jogo.categoria] }));
}
