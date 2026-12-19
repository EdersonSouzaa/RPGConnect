import { Router } from "express";
import { autenticarHttp } from "../config/auth.js";

// Retrato de RPG gerado pela Pollinations.ai (gratuita, sem chave).
// O servidor busca a imagem em vez do navegador porque, ao estourar o limite gratuito
// (hoje: 1 imagem a cada 45s por rede), a Pollinations devolve uma imagem de aviso com status 402.
// O navegador exibiria esse aviso como se fosse o retrato; aqui ele vira um erro 429.
const RACAS = new Set(["elf", "dwarf", "human", "orc", "halfling", "tiefling", "dragonborn"]);
const CLASSES = new Set(["wizard", "warrior", "rogue", "cleric", "ranger", "paladin", "bard", "druid"]);
const INTERVALO_MS = 46_000;
const esperaDe = (resp, texto) => {
  // A Pollinations informa quanto falta no header Retry-After ou no texto ("Retry after 19s")
  const n = Number(resp.headers.get("retry-after")) || Number(/retry after (\d+)/i.exec(texto)?.[1]);
  return n > 0 ? n + 1 : Math.ceil(INTERVALO_MS / 1000);
};

export function createAvatarRoutes() {
  const router = Router();
  let ultimoPedido = 0;

  // Só usuários logados: a cota da Pollinations é uma só para o servidor inteiro, então um visitante
  // anônimo não pode consumi-la (nem usar o servidor como proxy gratuito de imagens)
  router.get("/rpg", autenticarHttp, async (req, res) => {
    const { raca, classe } = req.query;
    const semente = Number(req.query.semente);
    if (!RACAS.has(raca) || !CLASSES.has(classe) || !Number.isInteger(semente) || semente < 0) {
      return res.status(400).json({ error: "Parâmetros inválidos." });
    }

    const espera = ultimoPedido + INTERVALO_MS - Date.now();
    if (espera > 0) {
      res.set("Retry-After", String(Math.ceil(espera / 1000)));
      return res.status(429).json({ error: `Aguarde ${Math.ceil(espera / 1000)}s para gerar outro retrato.`, espera: Math.ceil(espera / 1000) });
    }
    ultimoPedido = Date.now();

    const prompt = `fantasy rpg character portrait, ${raca} ${classe}, head and shoulders, painted digital illustration, dramatic lighting`;
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=256&height=256&seed=${semente}&nologo=true`;
    try {
      const resp = await fetch(url, { signal: AbortSignal.timeout(45_000) });
      const tipo = resp.headers.get("content-type") || "";
      if (resp.status !== 200 || !tipo.startsWith("image/")) {
        // 402 = limite gratuito atingido (a imagem de aviso é descartada)
        const espera = esperaDe(resp, await resp.text().catch(() => ""));
        ultimoPedido = Date.now() + espera * 1000 - INTERVALO_MS;
        res.set("Retry-After", String(espera));
        return res.status(429).json({ error: `Limite do gerador gratuito. Tente de novo em ${espera}s.`, espera });
      }
      res.set("Content-Type", tipo);
      res.set("Cache-Control", "private, max-age=86400");
      res.set("X-Proxima-Em", String(Math.ceil(INTERVALO_MS / 1000)));
      res.send(Buffer.from(await resp.arrayBuffer()));
    } catch {
      ultimoPedido = 0;
      res.status(502).json({ error: "Não foi possível falar com o gerador de retratos." });
    }
  });

  return router;
}
