import { autenticarSocket } from "./config/auth.js";
import { grupos, mensagens, usuarios } from "./services/dados.js";
import { criarLimitador } from "./config/rateLimit.js";
import { CotaExcedida } from "./config/cota.js";
import { concederXP } from "./services/xp.js";
import { LIMITES, validarMensagem } from "../../shared/regras.js";

// =====================================================
// REGRAS E UTILITÁRIOS
// =====================================================
export const MAX_CONTEUDO = LIMITES.mensagemMax; // shared/regras.js
const INTERVALO_DIGITANDO_MS = 300;
// Identificador temporário gerado pelo cliente (usado como chave de idempotência)
const CLIENT_ID_REGEX = /^[A-Za-z0-9-]{8,64}$/;

// No máximo 10 mensagens (privadas + grupo) por usuário a cada 10 segundos
const limiteMensagens = criarLimitador({ max: 10, janelaMs: 10_000 });

export const salaUsuario = (id) => `usuario:${id}`;
export const salaGrupo = (id) => `grupo:${id}`;

// Último autor de cada grupo (memória): mensagem de grupo só rende XP se responder outra pessoa
const ultimoRemetenteGrupo = new Map();

// Presença: usuarioId -> conjunto de sockets abertos (várias abas contam como um usuário)
const conexoes = new Map();
export const estaOnline = (id) => conexoes.has(Number(id));

// Converte para inteiro positivo ou retorna null se for inválido
export const toId = (valor) => {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const isObjeto = (data) => data !== null && typeof data === "object" && !Array.isArray(data);

// Envolve um handler para que nenhuma exceção (síncrona ou assíncrona) derrube o processo
const seguro = (nome, handler) => async (...args) => {
  try {
    await handler(...args);
  } catch (err) {
    console.error(`❌ Erro no evento socket "${nome}":`, err.message);
  }
};

// Valida o texto da mensagem; retorna { conteudo } ou { erro }
const validarConteudo = (valor) => {
  const erro = validarMensagem(valor);
  return erro ? { erro } : { conteudo: valor.trim() };
};

// =====================================================
// AÇÕES USADAS PELAS ROTAS REST
// =====================================================
let ioRef = null;

// Encerra todas as conexões de um usuário (logout / sessão revogada)
export const desconectarUsuario = (usuarioId) => {
  if (!ioRef) return;
  ioRef.to(salaUsuario(usuarioId)).emit("sessao_expirada");
  ioRef.in(salaUsuario(usuarioId)).disconnectSockets(true);
};

// Coloca os sockets abertos dos membros na sala de um grupo recém-criado
export const adicionarMembrosAoGrupo = (grupoId, membros) => {
  if (!ioRef) return;
  membros.forEach((id) => ioRef.in(salaUsuario(id)).socketsJoin(salaGrupo(grupoId)));
};

export const emitirParaUsuario = (usuarioId, evento, dados) => ioRef?.to(salaUsuario(usuarioId)).emit(evento, dados);
export const emitirParaTodos = (evento, dados) => ioRef?.emit(evento, dados);

// =====================================================
// CONEXÕES
// =====================================================
export function configurarSocket(io) {
  ioRef = io;

  // Toda conexão precisa do cookie de sessão válido no handshake
  io.use(autenticarSocket);

  io.on("connection", (socket) => {
    // Identidade vem SEMPRE do token validado, nunca do que o cliente envia
    const usuario = socket.data.usuario;
    const salaPropria = salaUsuario(usuario.id);
    socket.join(salaPropria);
    // Informa ao navegador de quem é a sessão (o cookie é um só por navegador: se outra aba
    // entrou com outra conta, esta aba descobre aqui e se ajusta em vez de misturar conversas)
    socket.emit("identidade", { id: usuario.id });
    console.log(`✅ Usuário ${usuario.id} conectado (socket ${socket.id})`);

    // Presença
    const abertas = conexoes.get(usuario.id) || new Set();
    abertas.add(socket.id);
    conexoes.set(usuario.id, abertas);
    if (abertas.size === 1) io.emit("presenca", { id: usuario.id, online: true });

    // Encerra a conexão quando o token expirar
    const expirarSessao = () => {
      socket.emit("sessao_expirada");
      socket.disconnect(true);
    };
    const timerExpiracao = setTimeout(expirarSessao, Math.max(0, usuario.exp * 1000 - Date.now()));
    const tokenExpirado = () => Date.now() >= usuario.exp * 1000;

    // Mantido por compatibilidade: o usuário já entra na própria sala ao conectar.
    // Pedidos para entrar na sala de outra pessoa são recusados.
    socket.on("join", seguro("join", (userId) => {
      if (toId(userId) === usuario.id) return;
      console.warn(`🚫 Usuário ${usuario.id} tentou entrar na sala de outro usuário.`);
      socket.emit("acesso_negado", { evento: "join" });
    }));

    // Concede XP a um usuário e avisa todas as abas dele (o servidor aplica valores e limites)
    const darXP = async (usuarioId, evento, alvo = null) => {
      try {
        const { concedido, xp } = await concederXP(usuarioId, evento, alvo);
        if (concedido) io.to(salaUsuario(usuarioId)).emit("xp_atualizado", { xp, ganho: concedido });
      } catch (err) {
        if (err instanceof CotaExcedida) return; // XP é dispensável quando a cota acaba
        console.error("❌ Erro ao conceder XP:", err.message);
      }
    };

    // ---------- Mensagens privadas ----------
    const processarMensagem = seguro("enviar_mensagem", async (data, dentroDoLimite) => {
      const clientId = isObjeto(data) && typeof data.clientId === "string" && CLIENT_ID_REGEX.test(data.clientId)
        ? data.clientId
        : null;
      const recusar = (motivo) => socket.emit("erro_mensagem", { clientId, mensagem: motivo });

      if (tokenExpirado()) return expirarSessao();
      if (!isObjeto(data) || !clientId) return recusar("Mensagem inválida.");

      const remetenteId = usuario.id;
      const destinatarioId = toId(data.destinatarioId);
      const { conteudo, erro } = validarConteudo(data.conteudo);

      if (!destinatarioId) return recusar("Destinatário inválido.");
      if (destinatarioId === remetenteId) return recusar("Não é possível enviar mensagem para si mesmo.");
      if (erro) return recusar(erro);
      if (!dentroDoLimite) return recusar("Você está enviando mensagens rápido demais. Aguarde alguns segundos.");

      try {
        // Os dois participantes precisam existir
        const participantes = await usuarios.buscarVarios([remetenteId, destinatarioId]);
        const nomes = Object.fromEntries(participantes.map((u) => [u.id, u.nome]));
        if (!(destinatarioId in nomes)) return recusar("Destinatário não encontrado.");
        if (!(remetenteId in nomes)) return expirarSessao();

        // Grava uma única vez por (remetente, clientId), com o horário oficial definido pelo servidor
        const { mensagem: salva, duplicada, resposta } = await mensagens.salvar({ remetenteId, destinatarioId, conteudo, clientId });
        const mensagem = { ...salva, remetenteNome: nomes[remetenteId] };

        if (duplicada) {
          // Reenvio de uma mensagem já gravada: só confirma ao remetente, sem duplicar
          io.to(salaPropria).emit("receber_mensagem", mensagem);
          return;
        }

        // Uma única emissão para as duas salas: cada socket recebe a mensagem só uma vez
        io.to(salaUsuario(destinatarioId)).to(salaPropria).emit("receber_mensagem", mensagem);
        console.log(`📩 Mensagem ${mensagem.id}: ${remetenteId} → ${destinatarioId} (${conteudo.length} caracteres)`);
        // XP só para respostas (mandar várias mensagens seguidas sem retorno não rende XP).
        // A primeira resposta também dá o bônus de conversa nova aos dois, uma vez por par.
        if (resposta) {
          darXP(remetenteId, "mensagem"); // fora da fila: não atrasa a próxima mensagem
          darXP(remetenteId, "conversa_nova", destinatarioId);
          darXP(destinatarioId, "conversa_nova", remetenteId);
        }
      } catch (err) {
        if (err instanceof CotaExcedida) return recusar(err.message);
        console.error("❌ Erro ao salvar mensagem no banco:", err.message);
        recusar("Erro ao enviar mensagem. Tente novamente.");
      }
    });

    // ---------- Mensagens de grupo ----------
    const processarMensagemGrupo = seguro("enviar_mensagem_grupo", async (data, dentroDoLimite) => {
      const clientId = isObjeto(data) && typeof data.clientId === "string" && CLIENT_ID_REGEX.test(data.clientId)
        ? data.clientId
        : null;
      const recusar = (motivo) => socket.emit("erro_mensagem", { clientId, mensagem: motivo });

      if (tokenExpirado()) return expirarSessao();
      if (!isObjeto(data) || !clientId) return recusar("Mensagem inválida.");

      const grupoId = toId(data.grupoId);
      const { conteudo, erro } = validarConteudo(data.conteudo);
      if (!grupoId) return recusar("Grupo inválido.");
      if (erro) return recusar(erro);
      if (!dentroDoLimite) return recusar("Você está enviando mensagens rápido demais. Aguarde alguns segundos.");

      try {
        // Só membros do grupo podem enviar
        if (!(await grupos.ehMembro(grupoId, usuario.id))) return recusar("Você não participa deste grupo.");

        const { dados, id, duplicada } = await grupos.salvarMensagem({ grupoId, remetenteId: usuario.id, conteudo, clientId });
        const mensagem = grupos.formatarMensagem(id, dados, usuario.nome);

        if (duplicada) {
          io.to(salaPropria).emit("receber_mensagem_grupo", mensagem);
          return;
        }

        io.to(salaGrupo(grupoId)).to(salaPropria).emit("receber_mensagem_grupo", mensagem);
        console.log(`📩 Mensagem de grupo ${mensagem.id}: ${usuario.id} → grupo ${grupoId}`);
        // No grupo, também só conta quem responde: a mensagem anterior precisa ser de outra pessoa
        const anterior = ultimoRemetenteGrupo.get(grupoId);
        ultimoRemetenteGrupo.set(grupoId, usuario.id);
        if (anterior && anterior !== usuario.id) darXP(usuario.id, "mensagem");
      } catch (err) {
        if (err instanceof CotaExcedida) return recusar(err.message);
        console.error("❌ Erro ao salvar mensagem de grupo:", err.message);
        recusar("Erro ao enviar mensagem. Tente novamente.");
      }
    });

    // As mensagens de um socket são processadas em fila, na ordem em que foram enviadas
    // (sem isso, consultas concorrentes ao banco entregavam mensagens seguidas fora de ordem).
    // O limite de frequência é contado na CHEGADA da mensagem (não no processamento), para que a
    // latência do banco não abra a janela. Mensagens inválidas não consomem o limite.
    const consumirLimite = (data) => {
      const valida = isObjeto(data) && typeof data.clientId === "string" && CLIENT_ID_REGEX.test(data.clientId) && !validarConteudo(data.conteudo).erro;
      return valida ? limiteMensagens.consumir(usuario.id) : true;
    };
    let filaEnvio = Promise.resolve();
    socket.on("enviar_mensagem", (data) => {
      const dentroDoLimite = consumirLimite(data);
      filaEnvio = filaEnvio.then(() => processarMensagem(data, dentroDoLimite));
    });
    socket.on("enviar_mensagem_grupo", (data) => {
      const dentroDoLimite = consumirLimite(data);
      filaEnvio = filaEnvio.then(() => processarMensagemGrupo(data, dentroDoLimite));
    });

    // ---------- Leitura ----------
    socket.on("marcar_lidas", seguro("marcar_lidas", async (data) => {
      if (!isObjeto(data) || tokenExpirado()) return;
      const outroId = toId(data.outroId);
      if (!outroId) return;
      const quantidade = await mensagens.marcarLidas(usuario.id, outroId);
      // Sincroniza as outras abas/telas do mesmo usuário (ex: sino de notificações)
      io.to(salaPropria).emit("mensagens_lidas", { outroId, quantidade });
    }));

    // ---------- Digitando ----------
    let ultimoDigitando = 0;
    const repassarDigitacao = (evento, eventoSaida) =>
      socket.on(evento, seguro(evento, (data) => {
        if (!isObjeto(data) || tokenExpirado()) return;
        const destinatarioId = toId(data.destinatarioId);
        if (!destinatarioId || destinatarioId === usuario.id) return;
        if (evento === "digitando") {
          const agora = Date.now();
          if (agora - ultimoDigitando < INTERVALO_DIGITANDO_MS) return;
          ultimoDigitando = agora;
        }
        io.to(salaUsuario(destinatarioId)).emit(eventoSaida, usuario.id);
      }));

    repassarDigitacao("digitando", "usuario_digitando");
    repassarDigitacao("parou_digitar", "usuario_parou_digitar");

    socket.on("error", (err) => console.error(`❌ Erro no socket ${socket.id}:`, err.message));

    socket.on("disconnect", () => {
      clearTimeout(timerExpiracao);
      const restantes = conexoes.get(usuario.id);
      restantes?.delete(socket.id);
      if (restantes && restantes.size === 0) {
        conexoes.delete(usuario.id);
        io.emit("presenca", { id: usuario.id, online: false });
      }
      console.log(`❌ Usuário ${usuario.id} desconectado (socket ${socket.id})`);
    });

    // Entra nas salas dos grupos dos quais participa
    grupos.idsDoUsuario(usuario.id)
      .then((ids) => ids.forEach((id) => socket.join(salaGrupo(id))))
      .catch((err) => console.error("❌ Erro ao carregar grupos do usuário:", err.message));
  });
}
