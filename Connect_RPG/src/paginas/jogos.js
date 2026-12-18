// Jogos com as fotos em alta resolução (versões *_2, ~1080px).
// Os ids são os mesmos de LISTA_JOGOS, que é o que o servidor guarda nos favoritos.
import { LISTA_JOGOS } from "../js/classes";
import catan from "../assets/catan_2.png";
import dd from "../assets/dungeons_and_dragons_2.png";
import ttr from "../assets/ticket_to_ride_2.png";
import war from "../assets/war_2.png";

const IMAGENS = { catan, dd, ttr, war };

export const JOGOS = LISTA_JOGOS.map((j) => ({ ...j, imagem: IMAGENS[j.id] || j.imagem }));
export const jogoPorId = (id) => JOGOS.find((j) => j.id === id);
