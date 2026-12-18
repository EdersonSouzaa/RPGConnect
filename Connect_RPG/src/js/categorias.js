// Ícone, cor e nome de exibição de cada categoria de local de jogo
import { Beer, BookOpen, DoorClosed, FlaskConical, Landmark, Shield, Store, Swords, Trees } from "lucide-react";

export const CATEGORIAS_LOCAL = {
  Guilda: { Icone: Shield, cor: "#7c3aed", nome: "Guilda" },
  Taverna: { Icone: Beer, cor: "#c2410c", nome: "Taverna" },
  Mercado: { Icone: Store, cor: "#0e7490", nome: "Mercado" },
  Biblioteca: { Icone: BookOpen, cor: "#1d4ed8", nome: "Biblioteca" },
  Templo: { Icone: Landmark, cor: "#9333ea", nome: "Templo" },
  Arena: { Icone: Swords, cor: "#b91c1c", nome: "Arena" },
  Masmorra: { Icone: DoorClosed, cor: "#334155", nome: "Masmorra" },
  Loja: { Icone: FlaskConical, cor: "#047857", nome: "Loja" },
  Praca: { Icone: Trees, cor: "#15803d", nome: "Praça" },
};

export const categoriaDe = (local) => CATEGORIAS_LOCAL[local.categoria] || CATEGORIAS_LOCAL.Guilda;
