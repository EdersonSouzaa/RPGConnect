import express from "express";
import { CotaExcedida } from "../config/cota.js";
import bcrypt from "bcryptjs";
import {
  autenticarHttp,
  definirCookieSessao,
  gerarToken,
  limparCookieSessao,
} from "../config/auth.js";
import { criarLimitador } from "../config/rateLimit.js";
import { isoDe } from "../config/firebase.js";
import { mensagens, usuarios, xp } from "../services/dados.js";
import { XP_IMPORTACAO_MAXIMA, XP_REGRAS, concederXP } from "../services/xp.js";
import { IDS_JOGOS } from "../services/catalogoJogos.js";
import { desconectarUsuario, emitirParaTodos, estaOnline } from "../socket.js";

// =====================================================
// VALIDAÇÃO
// =====================================================
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AVATAR_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const AVATAR_MAX = 350_000; // ~250 KB de imagem (o front reduz para 256x256)
// Qualquer jogo do catálogo próprio (services/catalogoJogos.js) pode ir para a estante

const normalizarEmail = (email) => (typeof email === "string" ? email.trim().toLowerCase() : "");
const texto = (valor) => (typeof valor === "string" ? valor.trim() : "");

// Comparação com hash fictício quando o e-mail não existe: o tempo de resposta não revela contas
const HASH_FICTICIO = bcrypt.hashSync("senha-ficticia-para-tempo-constante", 10);

// Tentativas de login com falha: 5 por e-mail+IP a cada 15 minutos
const limiteLogin = criarLimitador({ max: 5, janelaMs: 15 * 60_000 });
// Cadastros: 10 por IP por hora
const limiteCadastro = criarLimitador({ max: 10, janelaMs: 60 * 60_000 });

export default function createUserRoutes() {
  const router = express.Router();

  router.post("/cadastro", async (req, res) => {
    const nome = texto(req.body?.nome);
    const email = normalizarEmail(req.body?.email);
    const senha = typeof req.body?.senha === "string" ? req.body.senha : "";

    if (nome.length < 2 || nome.length > 50) return res.status(400).json({ error: "O nome deve ter entre 2 e 50 caracteres." });
    if (!EMAIL_REGEX.test(email) || email.length > 120) return res.status(400).json({ error: "Informe um e-mail válido." });
    if (senha.length < 6 || senha.length > 72) return res.status(400).json({ error: "A senha deve ter entre 6 e 72 caracteres." });
    if (!limiteCadastro.consumir(req.ip)) return res.status(429).json({ error: "Muitos cadastros a partir deste endereço. Tente mais tarde." });

    try {
      const novoUsuario = await usuarios.criar({ nome, email, senha: await bcrypt.hash(senha, 10) });
      if (!novoUsuario) return res.status(409).json({ error: "Este e-mail já está cadastrado." });

      emitirParaTodos("novo_usuario", { id: novoUsuario.id, nome: novoUsuario.nome });
      console.log(`🆕 Novo usuário cadastrado (ID: ${novoUsuario.id})`);

      res.status(201).json({ id: novoUsuario.id, nome: novoUsuario.nome, email });
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro no cadastro:", error.message);
      res.status(500).json({ error: "Não foi possível concluir o cadastro. Tente novamente." });
    }
  });


  router.post("/login", async (req, res) => {
    const email = normalizarEmail(req.body?.email);
    const senha = typeof req.body?.senha === "string" ? req.body.senha : "";
    if (!email || !senha) return res.status(400).json({ error: "Informe e-mail e senha." });

    const chaveLimite = `${req.ip}|${email}`;
    if (limiteLogin.excedeu(chaveLimite)) {
      return res.status(429).json({ error: "Muitas tentativas de login. Aguarde alguns minutos e tente novamente." });
    }

    try {
      const usuario = await usuarios.buscarPorEmail(email);
      const senhaOk = await bcrypt.compare(senha, usuario?.senha || HASH_FICTICIO);

      if (!usuario || !senhaOk) {
        limiteLogin.registrar(chaveLimite);
        return res.status(401).json({ error: "E-mail ou senha incorretos." });
      }

      limiteLogin.limpar(chaveLimite);
      definirCookieSessao(res, gerarToken(usuario));
      res.json({ usuario: usuarios.publico(usuario) });
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro no login:", error.message);
      res.status(500).json({ error: "Erro interno no servidor." });
    }
  });


  // Encerra a sessão: revoga os tokens emitidos (todos os dispositivos) e fecha os sockets abertos
  router.post("/logout", autenticarHttp, async (req, res) => {
    // O logout sempre conclui: mesmo sem conseguir gravar no banco (ex: cota esgotada),
    // os sockets são fechados e o cookie é apagado
    try {
      await usuarios.revogarSessoes(req.usuario.id);
    } catch (error) {
      console.error("Erro ao revogar sessão no banco:", error.message);
    }
    desconectarUsuario(req.usuario.id);
    limparCookieSessao(res);
    res.json({ message: "Sessão encerrada." });
  });


  router.get("/me", autenticarHttp, async (req, res) => {
    try {
      const usuario = await usuarios.buscar(req.usuario.id);
      if (!usuario) return res.status(404).json({ error: "Usuário não encontrado." });
      res.json(usuarios.publico(usuario));
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao carregar usuário:", error.message);
      res.status(500).json({ error: "Erro ao carregar seus dados." });
    }
  });


  // Lista de usuários com a última mensagem de cada conversa, não lidas e presença.
  // O usuário vem do token: o resumo das conversas é privado.
  router.get("/usuarios-online", autenticarHttp, async (req, res) => {
    try {
      const meuId = req.usuario.id;
      const [todos, resumos] = await Promise.all([usuarios.listar(), mensagens.resumosDoUsuario(meuId)]);
      const resumoCom = Object.fromEntries(
        resumos.map((r) => [r.participantes.find((p) => p !== meuId) ?? meuId, r])
      );

      const lista = todos
        .filter((u) => u.id !== meuId)
        .map((u) => {
          const r = resumoCom[u.id];
          return {
            id: u.id,
            nome: u.nome,
            jogos: u.jogos ?? null,
            avatar: u.avatar ?? null,
            xp: u.xp ?? 0,
            ultima_mensagem: r?.ultimaMensagem ?? null,
            ultimo_horario: r?.ultimoHorario ? isoDe(r.ultimoHorario) : null,
            ultimo_remetente_id: r?.ultimoRemetenteId ?? null,
            nao_lidas: Number(r?.naoLidas?.[meuId]) || 0,
            online: estaOnline(u.id),
          };
        })
        .sort((a, b) =>
          (b.ultimo_horario || "").localeCompare(a.ultimo_horario || "") || a.nome.localeCompare(b.nome)
        );
      res.json(lista);
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao buscar usuários:", error.message);
      res.status(500).json({ error: "Erro ao buscar usuários." });
    }
  });


  router.get("/historico/:meuId/:outroId", autenticarHttp, async (req, res) => {
    const meuId = Number(req.params.meuId);
    const outroId = Number(req.params.outroId);
    if (!Number.isInteger(meuId) || !Number.isInteger(outroId) || outroId <= 0) {
      return res.status(400).json({ error: "Parâmetros inválidos." });
    }
    // Só é possível consultar conversas das quais o usuário autenticado participa
    if (meuId !== req.usuario.id) {
      return res.status(403).json({ error: "Acesso negado a esta conversa." });
    }
    try {
      // Mesmo formato das mensagens em tempo real (id do banco + horário oficial em UTC)
      res.json(await mensagens.historico(meuId, outroId));
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao carregar histórico:", error.message);
      res.status(500).json({ error: "Erro ao carregar histórico." });
    }
  });


  router.put("/perfil-update", autenticarHttp, async (req, res) => {
    const corpo = req.body ?? {};
    // Cada usuário só pode alterar o próprio perfil
    if (corpo.id !== undefined && Number(corpo.id) !== req.usuario.id) {
      return res.status(403).json({ error: "Você só pode alterar o seu próprio perfil." });
    }
    const nome = texto(corpo.nome);
    const bio = texto(corpo.bio);
    const jogos = texto(corpo.jogos);
    const avatar = corpo.avatar ?? null;

    if (nome.length < 2 || nome.length > 50) return res.status(400).json({ error: "O nome deve ter entre 2 e 50 caracteres." });
    if (bio.length > 500) return res.status(400).json({ error: "A biografia pode ter no máximo 500 caracteres." });
    if (jogos.length > 300) return res.status(400).json({ error: "O grimório de jogos pode ter no máximo 300 caracteres." });
    if (avatar !== null && (typeof avatar !== "string" || !AVATAR_REGEX.test(avatar) || avatar.length > AVATAR_MAX)) {
      return res.status(400).json({ error: "Avatar inválido ou grande demais (use PNG, JPG ou WEBP)." });
    }

    try {
      const usuario = await usuarios.atualizar(req.usuario.id, { nome, bio: bio || null, jogos: jogos || null, avatar });
      emitirParaTodos("usuario_atualizado", { id: req.usuario.id });
      res.json({ message: "Perfil atualizado com sucesso!", usuario: usuarios.publico(usuario) });
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao atualizar perfil:", error.message);
      res.status(500).json({ error: "Erro ao sincronizar perfil com o servidor." });
    }
  });


  router.put("/favoritos", autenticarHttp, async (req, res) => {
    const favoritos = req.body?.favoritos;
    if (
      !Array.isArray(favoritos) ||
      favoritos.length > 3 ||
      new Set(favoritos).size !== favoritos.length ||
      !favoritos.every((f) => IDS_JOGOS.has(f))
    ) {
      return res.status(400).json({ error: "Escolha até 3 jogos válidos." });
    }
    try {
      await usuarios.atualizar(req.usuario.id, { favoritos });
      res.json({ favoritos });
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao salvar favoritos:", error.message);
      res.status(500).json({ error: "Erro ao salvar favoritos." });
    }
  });


  // Eventos de XP que o cliente pode solicitar; valor e limites são decididos aqui
  // Progresso de XP de hoje: quanto de cada evento já foi ganho e o máximo possível
  router.get("/xp/hoje", autenticarHttp, async (req, res) => {
    try {
      const feitos = await xp.hoje(req.usuario.id, XP_REGRAS);
      const eventos = Object.fromEntries(Object.entries(XP_REGRAS).map(([evento, r]) => {
        const limite = r.unico ? 1 : r.limiteDiario;
        return [evento, { feitos: Math.min(feitos[evento] || 0, limite), limite, xp: r.xp, unico: Boolean(r.unico) }];
      }));
      const diarios = Object.values(eventos).filter((e) => !e.unico);
      res.json({
        eventos,
        ganhoHoje: diarios.reduce((s, e) => s + e.feitos * e.xp, 0),
        maximoHoje: diarios.reduce((s, e) => s + e.limite * e.xp, 0),
      });
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao ler XP de hoje:", error.message);
      res.status(500).json({ error: "Erro ao ler o XP de hoje." });
    }
  });

  router.post("/xp", autenticarHttp, async (req, res) => {
    const evento = req.body?.evento;
    if (!XP_REGRAS[evento]?.cliente) return res.status(400).json({ error: "Evento de XP inválido." });
    try {
      if (evento === "favoritos_completos") {
        const usuario = await usuarios.buscar(req.usuario.id);
        if ((usuario?.favoritos || []).length !== 3) return res.status(400).json({ error: "Escolha 3 jogos favoritos primeiro." });
      }
      res.json(await concederXP(req.usuario.id, evento));
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao conceder XP:", error.message);
      res.status(500).json({ error: "Erro ao registrar XP." });
    }
  });


  // Importação única do XP que ficava só no navegador (versões antigas), com teto
  router.post("/xp/importar", autenticarHttp, async (req, res) => {
    const xpLocal = Math.floor(Math.max(0, Math.min(Number(req.body?.xp) || 0, XP_IMPORTACAO_MAXIMA)));
    try {
      res.json(await xp.importar(req.usuario.id, xpLocal));
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao importar XP:", error.message);
      res.status(500).json({ error: "Erro ao importar XP." });
    }
  });

  return router;
}
