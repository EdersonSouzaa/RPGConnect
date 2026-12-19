import express from "express";
import { autenticarHttp } from "../config/auth.js";
import { CotaExcedida } from "../config/cota.js";
import { grupos, usuarios } from "../services/dados.js";
import { adicionarMembrosAoGrupo, emitirParaUsuario, toId } from "../socket.js";
import { concederXP } from "../services/xp.js";
import { LIMITES, validarNomeGrupo } from "../../../shared/regras.js";

const MIN_PARTICIPANTES = LIMITES.grupoMinParticipantes; // shared/regras.js
const MAX_PARTICIPANTES = LIMITES.grupoMaxParticipantes;

export default function createGrupoRoutes() {
  const router = express.Router();
  router.use(autenticarHttp);

  router.get("/", async (req, res) => {
    try {
      res.json(await grupos.doUsuario(req.usuario.id));
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao listar grupos:", error.message);
      res.status(500).json({ error: "Erro ao carregar grupos." });
    }
  });

  router.post("/", async (req, res) => {
    const nome = typeof req.body?.nome === "string" ? req.body.nome.trim() : "";
    const membros = Array.isArray(req.body?.membros) ? [...new Set(req.body.membros.map(toId))] : [];
    const outros = membros.filter((id) => id && id !== req.usuario.id);

    const erroNome = validarNomeGrupo(nome);
    if (erroNome) return res.status(400).json({ error: erroNome });
    if (outros.length < MIN_PARTICIPANTES) return res.status(400).json({ error: `Selecione pelo menos ${MIN_PARTICIPANTES} participantes.` });
    if (outros.length > MAX_PARTICIPANTES) return res.status(400).json({ error: `Um grupo pode ter no máximo ${MAX_PARTICIPANTES} participantes.` });

    try {
      const existentes = await usuarios.buscarVarios(outros);
      if (existentes.length !== outros.length) return res.status(400).json({ error: "Algum participante não existe." });

      const todos = [req.usuario.id, ...outros];
      const grupoId = await grupos.criar({ nome, criadorId: req.usuario.id, membros: todos });
      const [criado] = await grupos.doUsuario(req.usuario.id, grupoId);

      // Sockets abertos dos membros entram na sala do grupo e recebem o aviso
      adicionarMembrosAoGrupo(grupoId, todos);
      todos.forEach((id) => emitirParaUsuario(id, "grupo_criado", criado));
      res.status(201).json(criado);

      // XP depois da resposta (não atrasa a criação): criar vale até 2×/dia; entrar, 1× por grupo
      const darXP = (id, evento, alvo) =>
        concederXP(id, evento, alvo)
          .then(({ concedido, xp }) => concedido && emitirParaUsuario(id, "xp_atualizado", { xp, ganho: concedido }))
          .catch((err) => { if (!(err instanceof CotaExcedida)) console.error("❌ Erro ao conceder XP de grupo:", err.message); });
      darXP(req.usuario.id, "grupo_criado");
      outros.forEach((id) => darXP(id, "grupo_entrar", grupoId));
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao criar grupo:", error.message);
      res.status(500).json({ error: "Erro ao criar grupo." });
    }
  });

  router.get("/:id/mensagens", async (req, res) => {
    const grupoId = toId(req.params.id);
    if (!grupoId) return res.status(400).json({ error: "Grupo inválido." });
    try {
      if (!(await grupos.ehMembro(grupoId, req.usuario.id))) {
        return res.status(403).json({ error: "Você não participa deste grupo." });
      }
      res.json(await grupos.historico(grupoId));
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao carregar mensagens do grupo:", error.message);
      res.status(500).json({ error: "Erro ao carregar mensagens do grupo." });
    }
  });

  return router;
}
