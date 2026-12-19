import express from "express";
import { CotaExcedida } from "../config/cota.js";
import bcrypt from "bcryptjs";
import {
  autenticarHttp,
  definirCookieSessao,
  gerarPasseSocket,
  gerarToken,
  limparCookieSessao,
} from "../config/auth.js";
import { criarLimitador } from "../config/rateLimit.js";
import { isoDe } from "../config/firebase.js";
import { mensagens, usuarios, xp } from "../services/dados.js";
import { XP_IMPORTACAO_MAXIMA, XP_REGRAS, REGRAS_DO_DIA, concederXP } from "../services/xp.js";
import { xpDaSequencia } from "../../../shared/xp.js";
import { IDS_JOGOS } from "../services/catalogoJogos.js";
import { enviarConfirmacao, enviarRecuperacao } from "../services/email.js";
import { consumirCampos, gerarTokenConta, validarTokenConta } from "../services/tokensConta.js";
import { desconectarUsuario, emitirParaTodos, emitirParaUsuario, estaOnline } from "../socket.js";
import { LIMITES, normalizarEmail, validarBio, validarEmail, validarJogos, validarNome, validarSenha } from "../../../shared/regras.js";

// =====================================================
// VALIDAÇÃO
// =====================================================
const AVATAR_REGEX = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const AVATAR_MAX = 350_000; // ~250 KB de imagem (o front reduz para 256x256)
// Qualquer jogo do catálogo próprio (services/catalogoJogos.js) pode ir para a estante

const texto = (valor) => (typeof valor === "string" ? valor.trim() : "");

// Comparação com hash fictício quando o e-mail não existe: o tempo de resposta não revela contas
const HASH_FICTICIO = bcrypt.hashSync("senha-ficticia-para-tempo-constante", 10);

// Tentativas de login com falha: 5 por e-mail+IP a cada 15 minutos
const limiteLogin = criarLimitador({ max: 5, janelaMs: 15 * 60_000 });
// Cadastros: 10 por IP por hora
const limiteCadastro = criarLimitador({ max: 10, janelaMs: 60 * 60_000 });
// Recuperação de senha: 5 pedidos por IP a cada 15 min e 3 por e-mail por hora (evita spam de e-mails)
const limiteRecuperacaoIp = criarLimitador({ max: 5, janelaMs: 15 * 60_000 });
const limiteRecuperacaoEmail = criarLimitador({ max: 3, janelaMs: 60 * 60_000 });
// Uso de links (redefinir/confirmar): 20 tentativas por IP a cada 15 min
const limiteTokens = criarLimitador({ max: 20, janelaMs: 15 * 60_000 });
// Reenvio do e-mail de confirmação: 3 por usuário por hora
const limiteReenvio = criarLimitador({ max: 3, janelaMs: 60 * 60_000 });

// Regras de nome, e-mail, senha, bio e jogos: shared/regras.js (as mesmas que as telas usam)
const senhaInvalida = validarSenha;

// Envia o e-mail sem atrasar nem derrubar a resposta (falha de SMTP não impede o cadastro)
// E-mail mascarado para os logs (ex.: ed***@gmail.com)
const mascarar = (email) => String(email).replace(/^(.{2}).*(@.*)$/, "$1***$2");
const enviarEmSegundoPlano = (promessa, tipo) =>
  promessa
    .then((enviado) => enviado && console.log(`✉️  E-mail de ${tipo} enviado.`))
    .catch((err) => console.error(`❌ Falha ao enviar e-mail de ${tipo}:`, err.message));

export default function createUserRoutes() {
  const router = express.Router();

  router.post("/cadastro", async (req, res) => {
    const nome = texto(req.body?.nome);
    const email = normalizarEmail(req.body?.email);
    const senha = typeof req.body?.senha === "string" ? req.body.senha : "";

    const erroDados = validarNome(nome) || validarEmail(email);
    if (erroDados) return res.status(400).json({ error: erroDados });
    const erroSenha = senhaInvalida(senha);
    if (erroSenha) return res.status(400).json({ error: erroSenha });
    if (!limiteCadastro.consumir(req.ip)) return res.status(429).json({ error: "Muitos cadastros a partir deste endereço. Tente mais tarde." });

    try {
      const novoUsuario = await usuarios.criar({ nome, email, senha: await bcrypt.hash(senha, 10) });
      if (!novoUsuario) return res.status(409).json({ error: "Este e-mail já está cadastrado." });

      emitirParaTodos("novo_usuario", { id: novoUsuario.id, nome: novoUsuario.nome });
      console.log(`🆕 Novo usuário cadastrado (ID: ${novoUsuario.id})`);
      enviarEmSegundoPlano(
        gerarTokenConta(novoUsuario.id, "verificacao").then((token) => enviarConfirmacao(novoUsuario, token)),
        "confirmação",
      );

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
      // Evento de segurança: sem o e-mail (dado pessoal), só o IP e o tipo de evento
      console.warn(`🚨 [seguranca] login bloqueado por excesso de tentativas (ip ${req.ip})`);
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


  // ---------- Recuperação de senha ----------
  // Resposta sempre igual, exista ou não a conta: não revela quais e-mails estão cadastrados
  router.post("/esqueci-senha", async (req, res) => {
    const email = normalizarEmail(req.body?.email);
    const erroEmail = validarEmail(email);
    if (erroEmail) return res.status(400).json({ error: erroEmail });
    if (!limiteRecuperacaoIp.consumir(req.ip)) {
      console.warn(`🚨 [seguranca] excesso de pedidos de recuperação de senha (ip ${req.ip})`);
      return res.status(429).json({ error: "Muitos pedidos. Aguarde alguns minutos e tente novamente." });
    }
    const resposta = { message: "Se este e-mail tiver uma conta, enviamos um link para criar uma nova senha." };
    try {
      const usuario = await usuarios.buscarPorEmail(email);
      if (!usuario) console.log(`✉️  Recuperação pedida para ${mascarar(email)}: nenhuma conta com esse e-mail.`);
      if (usuario && !limiteRecuperacaoEmail.consumir(email)) console.warn(`✉️  Recuperação para ${mascarar(email)} bloqueada: limite de pedidos por e-mail.`);
      else if (usuario) {
        const token = await gerarTokenConta(usuario.id, "recuperacao");
        enviarEmSegundoPlano(enviarRecuperacao(usuario, token), "recuperação de senha");
      }
      res.json(resposta);
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro na recuperação de senha:", error.message);
      res.status(500).json({ error: "Não foi possível processar o pedido. Tente novamente." });
    }
  });

  // Troca a senha com o link do e-mail: uso único, 30 min, encerra todas as sessões abertas
  router.post("/redefinir-senha", async (req, res) => {
    const token = req.body?.token;
    const senha = typeof req.body?.senha === "string" ? req.body.senha : "";
    const erroSenha = senhaInvalida(senha);
    if (erroSenha) return res.status(400).json({ error: erroSenha });
    if (!limiteTokens.consumir(req.ip)) return res.status(429).json({ error: "Muitas tentativas. Aguarde alguns minutos." });
    try {
      const usuario = await validarTokenConta(token, "recuperacao");
      if (!usuario) return res.status(400).json({ error: "Link inválido ou expirado. Peça um novo." });
      // Quem recebeu o link no e-mail também comprovou que o e-mail é seu
      // Uma única gravação: senha nova, link consumido e sessões revogadas (nova versão do token).
      // Em duas gravações, o cache em tempo real podia reaplicar a versão antiga por alguns instantes.
      await usuarios.atualizar(usuario.id, {
        senha: await bcrypt.hash(senha, 10),
        emailVerificado: true,
        tokenVersion: (Number(usuario.tokenVersion) || 0) + 1,
        ...consumirCampos("recuperacao"),
      });
      desconectarUsuario(usuario.id);
      limiteLogin.limpar(`${req.ip}|${usuario.email}`);
      console.log(`🔑 Senha redefinida (ID: ${usuario.id})`);
      res.json({ message: "Senha alterada! Entre com a nova senha." });
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao redefinir senha:", error.message);
      res.status(500).json({ error: "Não foi possível alterar a senha. Tente novamente." });
    }
  });

  // ---------- Confirmação de e-mail ----------
  router.post("/confirmar-email", async (req, res) => {
    if (!limiteTokens.consumir(req.ip)) return res.status(429).json({ error: "Muitas tentativas. Aguarde alguns minutos." });
    try {
      const usuario = await validarTokenConta(req.body?.token, "verificacao");
      if (!usuario) return res.status(400).json({ error: "Link inválido ou expirado. Peça um novo no seu painel." });
      await usuarios.atualizar(usuario.id, { emailVerificado: true, ...consumirCampos("verificacao") });
      emitirParaUsuario(usuario.id, "email_confirmado", {});
      res.json({ message: "E-mail confirmado!" });
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao confirmar e-mail:", error.message);
      res.status(500).json({ error: "Não foi possível confirmar o e-mail. Tente novamente." });
    }
  });

  router.post("/reenviar-confirmacao", autenticarHttp, async (req, res) => {
    try {
      const usuario = await usuarios.buscar(req.usuario.id);
      if (usuario?.emailVerificado) return res.status(400).json({ error: "Seu e-mail já está confirmado." });
      if (!limiteReenvio.consumir(req.usuario.id)) return res.status(429).json({ error: "Você já pediu vários e-mails. Tente de novo em uma hora." });
      const token = await gerarTokenConta(usuario.id, "verificacao");
      enviarEmSegundoPlano(enviarConfirmacao(usuario, token), "confirmação");
      res.json({ message: `Enviamos um novo link para ${usuario.email}.` });
    } catch (error) {
      if (error instanceof CotaExcedida) return res.status(503).json({ error: error.message });
      console.error("Erro ao reenviar confirmação:", error.message);
      res.status(500).json({ error: "Não foi possível reenviar o e-mail." });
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


  // Passe de 2 minutos para conectar ao chat em tempo real (ver gerarPasseSocket)
  router.get("/socket-token", autenticarHttp, (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ token: gerarPasseSocket(req.usuario) });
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

    const erroPerfil = validarNome(nome) || validarBio(bio) || validarJogos(jogos);
    if (erroPerfil) return res.status(400).json({ error: erroPerfil });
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
      favoritos.length > LIMITES.favoritosMax ||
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
      const [feitos, eu] = await Promise.all([xp.hoje(req.usuario.id, REGRAS_DO_DIA), usuarios.buscar(req.usuario.id)]);
      // Visita: vale o XP da sequência (de hoje, se já entrou; senão o do próximo dia seguido)
      const sequencia = eu ? usuarios.publico(eu).sequencia : 0;
      const visitou = (feitos.visita_diaria || 0) >= 1;
      const xpVisita = xpDaSequencia(visitou ? sequencia : sequencia + 1);
      const eventos = Object.fromEntries(Object.entries(REGRAS_DO_DIA).map(([evento, r]) => {
        const limite = r.unico ? 1 : r.limiteDiario;
        const valor = evento === "visita_diaria" ? xpVisita : r.xp;
        return [evento, { feitos: Math.min(feitos[evento] || 0, limite), limite, xp: valor, unico: Boolean(r.unico) }];
      }));
      const diarios = Object.values(eventos).filter((e) => !e.unico);
      res.json({
        eventos,
        ganhoHoje: diarios.reduce((s, e) => s + e.feitos * e.xp, 0),
        maximoHoje: diarios.reduce((s, e) => s + e.limite * e.xp, 0),
        sequencia: visitou ? sequencia : 0,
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
