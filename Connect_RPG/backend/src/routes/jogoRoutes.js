import { Router } from "express";
import { CATEGORIAS_JOGO, CATALOGO_JOGOS, buscarJogos } from "../services/catalogoJogos.js";

// API pública e gratuita do catálogo de jogos:
//   GET /jogos?busca=catan&categoria=estrategia   -> { total, categorias, jogos }
//   GET /jogos/:id                                -> um jogo
export function createJogoRoutes() {
  const router = Router();

  router.get("/", (req, res) => {
    const categoria = typeof req.query.categoria === "string" && CATEGORIAS_JOGO[req.query.categoria] ? req.query.categoria : "";
    const busca = typeof req.query.busca === "string" ? req.query.busca : "";
    const jogos = buscarJogos({ busca, categoria });
    res.set("Cache-Control", "public, max-age=300");
    res.json({ total: jogos.length, categorias: CATEGORIAS_JOGO, jogos });
  });

  router.get("/:id", (req, res) => {
    const jogo = CATALOGO_JOGOS.find((x) => x.id === req.params.id);
    if (!jogo) return res.status(404).json({ error: "Jogo não encontrado." });
    res.json({ ...jogo, categoriaNome: CATEGORIAS_JOGO[jogo.categoria] });
  });

  return router;
}
