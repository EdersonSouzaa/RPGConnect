import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { aplicarXP, getLevelInfo, getUserLevel } from "../../lib/xp";
import { api, criarSocket, getUsuarioLogado, salvarUsuarioLogado, sessaoExpirada } from "../../lib/auth";
import {
  MAX_CARACTERES,
  avatarDe,
  chaveConversa,
  chaveDaMensagem,
  combinarHistorico,
  mesclarConfirmada,
  ordenarConfirmadas,
} from "../../lib/chatUtils";
import "./chat.css";
import { LIMITES } from "@shared/regras.js";
import "./chat-arena.css";
import { ArrowLeft, MessagesSquare, Search, Swords, Users } from "lucide-react";
import NavApp from "../../design-system/NavApp";

/* ===== ATIVOS ===== */

/* ===== REGRAS DO CHAT ===== */
const TIMEOUT_ENVIO_MS = 10000;       // sem confirmação do servidor nesse tempo = falha
const INTERVALO_DIGITANDO_MS = 1500;  // evita emitir "digitando" a cada tecla
const INTERVALO_LISTA_MS = 30000;     // atualização de segurança da lista (o tempo real vem do socket)
const MIN_PARTICIPANTES_GRUPO = LIMITES.grupoMinParticipantes; // shared/regras.js

// Cache local só com mensagens confirmadas pelo servidor (o banco é a fonte oficial)
const chaveCache = (meuId, conversa) => `chat_cache_v3_${meuId}_${conversa}`;

const lerCache = (meuId, conversa) => {
  try {
    const lista = JSON.parse(localStorage.getItem(chaveCache(meuId, conversa)));
    return Array.isArray(lista) ? lista.filter((m) => m && m.id != null) : [];
  } catch {
    return [];
  }
};

const salvarCache = (meuId, conversa, lista) => {
  try {
    const confirmadas = lista.filter((m) => m.id != null && !m.status).slice(-200);
    localStorage.setItem(chaveCache(meuId, conversa), JSON.stringify(confirmadas));
  } catch (err) {
    console.warn("Não foi possível salvar o cache do chat:", err.message);
  }
};

// Remove chaves de versões antigas do chat (históricos duplicados, hacks de "última visita")
const limparChavesAntigas = () => {
  Object.keys(localStorage)
    .filter((k) => k.startsWith("chat_history_") || k.startsWith("chat_cache_v2_") || k.startsWith("ultima_visita_chat_"))
    .forEach((k) => localStorage.removeItem(k));
  localStorage.removeItem("dashboard_has_notification");
  localStorage.removeItem("dashboard_unread_notifications");
};

// Identificador temporário do envio (também é a chave de idempotência no servidor)
const gerarClientId = () =>
  self.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

// Grupos antigos (guardados só no navegador) sobem para o servidor uma única vez por usuário.
// A mesma Promise é compartilhada por todas as montagens do chat, evitando corrida entre elas.
const migracoesGrupos = new Map();
const migrarGruposAntigos = (meuId) => {
  if (!migracoesGrupos.has(meuId)) {
    migracoesGrupos.set(meuId, (async () => {
      const chaveAntiga = `chat_groups_${meuId}`;
      let antigos = [];
      try {
        antigos = JSON.parse(localStorage.getItem(chaveAntiga)) || [];
      } catch {
        antigos = [];
      }
      localStorage.removeItem(chaveAntiga);
      for (const g of Array.isArray(antigos) ? antigos : []) {
        try {
          await api("/grupos", { method: "POST", body: { nome: g.name, membros: (g.members || []).map((m) => m.id) } });
        } catch (err) {
          console.warn(`Grupo antigo "${g.name}" não migrado:`, err.message);
        }
      }
    })());
  }
  return migracoesGrupos.get(meuId);
};

const normalizarGrupo = (grupo, meuId) => ({
  id: grupo.id,
  name: grupo.nome,
  members: (grupo.membros || []).filter((m) => Number(m.id) !== meuId),
  isGroup: true,
});

export default function ChatPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("conversas");
  const [showModal, setShowModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [erroModal, setErroModal] = useState("");
  const [criandoGrupo, setCriandoGrupo] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null); // usuário ou grupo (isGroup)
  const [mensagem, setMensagem] = useState("");
  const [mensagens, setMensagens] = useState([]);
  const [usuariosOnline, setUsuariosOnline] = useState([]);
  const [usuarioDigitando, setUsuarioDigitando] = useState(false);
  const [groupMembersSelected, setGroupMembersSelected] = useState([]);
  const [groups, setGroups] = useState([]);
  const [meuLevel, setMeuLevel] = useState(() => getLevelInfo().level);
  const [conectado, setConectado] = useState(false);
  const [erroChat, setErroChat] = useState("");
  const [sincronizacao, setSincronizacao] = useState(0); // incrementa a cada reconexão
  const [usuarioLogado, setUsuarioLogado] = useState(() => getUsuarioLogado() || {});
  const typingTimeoutRef = useRef(null);
  const ultimoDigitandoRef = useRef(0);
  const erroTimeoutRef = useRef(null);

  const meuId = Number(usuarioLogado.id) || null;

  // Dados do próprio perfil e nível (atualizados pelo servidor)
  useEffect(() => {
    const atualizar = () => {
      setUsuarioLogado(getUsuarioLogado() || {});
      setMeuLevel(getLevelInfo().level);
    };
    window.addEventListener("xpUpdated", atualizar);
    window.addEventListener("usuarioAtualizado", atualizar);
    return () => {
      window.removeEventListener("xpUpdated", atualizar);
      window.removeEventListener("usuarioAtualizado", atualizar);
    };
  }, []);

  useEffect(() => {
    limparChavesAntigas();
  }, []);

  const socket = useRef(null);
  const scrollRef = useRef(null);
  const fetchOnlineUsersRef = useRef(null); // Ref para invocar recarregamento da lista fora do escopo
  // Refs lidas DENTRO dos handlers do socket (evita closure stale)
  const usuarioSelecionadoRef = useRef(null);
  const usuariosOnlineRef = useRef([]);
  // Envios desta aba aguardando confirmação: clientId -> timer de timeout (null = já falhou)
  const pendentesRef = useRef(new Map());

  // Mantém as refs sincronizadas com o state
  useEffect(() => {
    usuarioSelecionadoRef.current = usuarioSelecionado;
  }, [usuarioSelecionado]);

  useEffect(() => {
    usuariosOnlineRef.current = usuariosOnline;
  }, [usuariosOnline]);

  const mostrarErro = (texto) => {
    setErroChat(texto);
    if (erroTimeoutRef.current) clearTimeout(erroTimeoutRef.current);
    erroTimeoutRef.current = setTimeout(() => setErroChat(""), 5000);
  };

  // Marca um envio temporário como falho (continua na tela, com opção de reenviar)
  const marcarFalha = (clientId, motivo) => {
    const pendente = pendentesRef.current.get(clientId);
    if (pendente) clearTimeout(pendente);
    pendentesRef.current.set(clientId, null);
    setMensagens((prev) =>
      prev.map((m) => (m.id == null && m.clientId === clientId ? { ...m, status: "falhou", erro: motivo } : m))
    );
  };

  const zerarNaoLidas = (outroId) =>
    setUsuariosOnline((prev) => prev.map((u) => (Number(u.id) === outroId && u.nao_lidas ? { ...u, nao_lidas: 0 } : u)));

  // 1. GERENCIAMENTO DO SOCKET (Conexão e Recebimento)
  useEffect(() => {
    if (!meuId) return;

    const s = criarSocket();
    socket.current = s;
    let jaConectou = false;
    const pendentes = pendentesRef.current;
    let recarregarLista = null;
    const agendarRecargaLista = () => {
      clearTimeout(recarregarLista);
      recarregarLista = setTimeout(() => fetchOnlineUsersRef.current?.(), 400);
    };

    s.on("connect", () => {
      setConectado(true);
      // Numa reconexão, recarrega histórico, conversas e grupos para recuperar o que chegou offline
      if (jaConectou) setSincronizacao((n) => n + 1);
      jaConectou = true;
    });

    s.on("disconnect", () => setConectado(false));

    s.on("connect_error", (err) => {
      setConectado(false);
      if (err.message === "nao_autorizado") sessaoExpirada();
      else console.error("❌ Erro de conexão socket:", err.message);
    });

    s.on("sessao_expirada", sessaoExpirada);

    // O servidor diz de quem é a sessão. Se não bate com o usuário desta aba (outra aba do mesmo
    // navegador entrou com outra conta), atualiza a aba para a conta real em vez de misturar conversas.
    s.on("identidade", ({ id } = {}) => {
      if (!id || Number(id) === meuId) return;
      api("/usuarios/me")
        .then((real) => {
          salvarUsuarioLogado(real);
          setUsuarioSelecionado(null);
          setMensagens([]);
          setUsuarioLogado(real); // muda meuId: socket, lista e histórico recarregam com a conta certa
          mostrarErro(`Esta aba foi atualizada para a conta de ${real.nome}, que entrou neste navegador.`);
        })
        .catch(() => sessaoExpirada());
    });

    // Mensagem confirmada pelo servidor (privada ou de grupo)
    const receberMensagem = (novaMsg) => {
      const minha = Number(novaMsg.remetenteId) === meuId;
      const conversa = chaveDaMensagem(novaMsg, meuId);

      // Confirmação de um envio feito nesta aba
      if (minha && novaMsg.clientId && pendentes.has(novaMsg.clientId)) {
        clearTimeout(pendentes.get(novaMsg.clientId));
        pendentes.delete(novaMsg.clientId);
      }

      // Mantém o cache da conversa atualizado mesmo que ela não esteja aberta
      salvarCache(meuId, conversa, mesclarConfirmada(lerCache(meuId, conversa), novaMsg));

      const aberta = chaveConversa(usuarioSelecionadoRef.current) === conversa;

      if (novaMsg.grupoId == null) {
        const outroId = minha ? Number(novaMsg.destinatarioId) : Number(novaMsg.remetenteId);
        const conhecido = usuariosOnlineRef.current.some((u) => Number(u.id) === outroId);
        if (conhecido) {
          // Sobe o contato para o topo, com a última mensagem e o contador de não lidas
          setUsuariosOnline((prev) => {
            const index = prev.findIndex((u) => Number(u.id) === outroId);
            if (index === -1) return prev;
            const atual = prev[index];
            const usuarioAtualizado = {
              ...atual,
              ultima_mensagem: novaMsg.conteudo,
              ultimo_horario: novaMsg.timestamp,
              ultimo_remetente_id: Number(novaMsg.remetenteId),
              nao_lidas: !minha && !aberta ? (atual.nao_lidas || 0) + 1 : aberta ? 0 : atual.nao_lidas,
            };
            return [usuarioAtualizado, ...prev.slice(0, index), ...prev.slice(index + 1)];
          });
        } else if (!minha) {
          agendarRecargaLista();
        }
        // Conversa aberta: a mensagem recebida já conta como lida
        if (!minha && aberta) s.emit("marcar_lidas", { outroId });
      }

      if (aberta) setMensagens((prev) => mesclarConfirmada(prev, novaMsg));
    };

    s.on("receber_mensagem", receberMensagem);
    s.on("receber_mensagem_grupo", receberMensagem);

    // Servidor recusou um envio
    s.on("erro_mensagem", (erro = {}) => {
      const motivo = erro.mensagem || "Não foi possível enviar a mensagem.";
      if (erro.clientId && pendentes.has(erro.clientId)) marcarFalha(erro.clientId, motivo);
      else mostrarErro(motivo);
    });

    // Lidas em outra aba/tela do mesmo usuário
    s.on("mensagens_lidas", ({ outroId } = {}) => outroId && zerarNaoLidas(Number(outroId)));

    // XP concedido pelo servidor por mensagem enviada
    s.on("xp_atualizado", ({ xp, ganho } = {}) => aplicarXP(xp, ganho));

    // Presença real (online/offline)
    s.on("presenca", ({ id, online } = {}) =>
      setUsuariosOnline((prev) => prev.map((u) => (Number(u.id) === Number(id) ? { ...u, online } : u)))
    );

    // Novo cadastro ou perfil alterado: recarrega a lista com os dados completos
    s.on("novo_usuario", agendarRecargaLista);
    s.on("usuario_atualizado", agendarRecargaLista);

    // Grupo criado por mim (outra aba) ou por alguém que me adicionou
    s.on("grupo_criado", (grupo) =>
      setGroups((prev) => (prev.some((g) => g.id === grupo.id) ? prev : [normalizarGrupo(grupo, meuId), ...prev]))
    );

    s.on("usuario_digitando", (id) => {
      const aberta = usuarioSelecionadoRef.current;
      if (aberta && !aberta.isGroup && Number(id) === Number(aberta.id)) setUsuarioDigitando(true);
    });

    s.on("usuario_parou_digitar", (id) => {
      const aberta = usuarioSelecionadoRef.current;
      if (aberta && !aberta.isGroup && Number(id) === Number(aberta.id)) setUsuarioDigitando(false);
    });

    return () => {
      // Se estava digitando, avisa o outro lado antes de sair
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
        const aberta = usuarioSelecionadoRef.current;
        if (aberta && !aberta.isGroup && s.connected) s.emit("parou_digitar", { destinatarioId: aberta.id });
      }
      clearTimeout(recarregarLista);
      pendentes.forEach((timer) => timer && clearTimeout(timer));
      pendentes.clear();
      s.removeAllListeners();
      s.disconnect();
      socket.current = null;
    };
  }, [meuId]);

  useEffect(() => () => erroTimeoutRef.current && clearTimeout(erroTimeoutRef.current), []);

  // 2. LISTA DE USUÁRIOS (conversas, presença, não lidas)
  useEffect(() => {
    if (!meuId) return;

    const fetchOnlineUsers = async () => {
      try {
        const data = await api("/usuarios/usuarios-online");
        // Remove só o próprio usuário e IDs repetidos (nomes iguais são pessoas diferentes)
        const vistos = new Set();
        setUsuariosOnline(data.filter((u) => {
          const id = Number(u.id);
          if (id === meuId || vistos.has(id)) return false;
          vistos.add(id);
          return true;
        }));
      } catch (err) {
        if (err.status !== 401) console.error("Erro ao buscar usuários:", err.message);
      }
    };

    fetchOnlineUsersRef.current = fetchOnlineUsers;
    fetchOnlineUsers();
    const interval = setInterval(fetchOnlineUsers, INTERVALO_LISTA_MS);
    return () => clearInterval(interval);
  }, [meuId, sincronizacao]);

  // 2.1 GRUPOS (do servidor; grupos antigos guardados só no navegador são migrados uma vez)
  useEffect(() => {
    if (!meuId) return;
    let cancelado = false;

    const carregarGrupos = async () => {
      await migrarGruposAntigos(meuId);
      try {
        const lista = await api("/grupos");
        if (!cancelado) setGroups(lista.map((g) => normalizarGrupo(g, meuId)));
      } catch (err) {
        if (err.status !== 401) console.error("Erro ao carregar grupos:", err.message);
      }
    };

    carregarGrupos();
    return () => {
      cancelado = true;
    };
  }, [meuId, sincronizacao]);

  // 2.2 AUTO-SELEÇÃO DE USUÁRIO (Vindo da notificação), uma única vez por navegação
  const autoSelectId = location.state?.autoSelectUserId ?? null;
  const [autoSelecionado, setAutoSelecionado] = useState(null);
  if (autoSelectId === null && autoSelecionado !== null) {
    setAutoSelecionado(null);
  } else if (autoSelectId !== null && autoSelecionado !== autoSelectId) {
    const targetUser = usuariosOnline.find((u) => Number(u.id) === Number(autoSelectId));
    if (targetUser) {
      setAutoSelecionado(autoSelectId);
      setUsuarioSelecionado(targetUser);
    }
  }

  // Limpa o state pelo router (window.history não atualiza o location do React Router
  // e fazia a conversa voltar sozinha para este usuário a cada atualização da lista)
  useEffect(() => {
    if (autoSelecionado !== null && autoSelectId === autoSelecionado) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [autoSelecionado, autoSelectId, location.pathname, navigate]);

  const conversaAtual = chaveConversa(usuarioSelecionado);

  // 3. AO TROCAR DE CONVERSA: limpa "digitando" e mostra o cache na hora,
  // mantendo envios pendentes desta conversa (ajuste de estado durante a renderização)
  const [conversaExibida, setConversaExibida] = useState(conversaAtual);
  if (conversaExibida !== conversaAtual) {
    setConversaExibida(conversaAtual);
    setUsuarioDigitando(false);
    setMensagens((prev) =>
      conversaAtual && meuId
        ? [
            ...lerCache(meuId, conversaAtual).sort(ordenarConfirmadas),
            ...prev.filter((m) => m.id == null && chaveDaMensagem(m, meuId) === conversaAtual),
          ]
        : []
    );
  }

  // 3.1 CARREGAR HISTÓRICO DO SERVIDOR (ao trocar de conversa e após reconectar)
  useEffect(() => {
    if (!conversaAtual || !meuId) return;

    const [tipo, idTexto] = conversaAtual.split(":");
    const alvoId = Number(idTexto);

    // O banco é a fonte oficial: substitui o cache e mantém só o que ainda não foi gravado
    const controller = new AbortController();
    const caminho = tipo === "g" ? `/grupos/${alvoId}/mensagens` : `/usuarios/historico/${meuId}/${alvoId}`;
    api(caminho, { signal: controller.signal })
      .then((dados) => {
        // Ignora respostas de uma conversa que já não está aberta
        if (chaveConversa(usuarioSelecionadoRef.current) !== conversaAtual) return;

        // Envios pendentes que o servidor já gravou deixam de esperar confirmação
        dados.forEach((m) => {
          if (Number(m.remetenteId) === meuId && m.clientId && pendentesRef.current.has(m.clientId)) {
            clearTimeout(pendentesRef.current.get(m.clientId));
            pendentesRef.current.delete(m.clientId);
          }
        });

        setMensagens((prev) => {
          const naTela = prev.filter((m) => chaveDaMensagem(m, meuId) === conversaAtual);
          const { lista } = combinarHistorico(dados, naTela, meuId);
          salvarCache(meuId, conversaAtual, lista);
          return lista;
        });

        if (tipo === "u") {
          socket.current?.emit("marcar_lidas", { outroId: alvoId });
          zerarNaoLidas(alvoId);
        }
      })
      .catch((err) => {
        if (err.name === "AbortError" || err.status === 401) return;
        // 503: limite diário do banco atingido (o servidor explica o motivo)
        mostrarErro(err.status === 503 ? err.message : "Não foi possível carregar o histórico desta conversa.");
      });

    return () => controller.abort();
  }, [conversaAtual, meuId, sincronizacao]);

  // 4. AUTO-SCROLL
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  const formatarHora = (dataString) => {
    if (!dataString) return "";
    const dt = new Date(dataString);
    if(isNaN(dt)) return "";
    return dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  // Envia (ou reenvia, com o mesmo clientId) uma mensagem. O horário oficial vem do servidor.
  // alvo = { isGroup, id } da conversa de destino
  const enviarMensagem = (conteudoBruto, alvo, clientIdReenvio = null) => {
    const conteudo = (conteudoBruto || "").trim();
    if (!alvo) return false;
    if (!conteudo) {
      mostrarErro("A mensagem não pode ser vazia.");
      return false;
    }
    if (conteudo.length > MAX_CARACTERES) {
      mostrarErro(`A mensagem passa do limite de ${MAX_CARACTERES} caracteres.`);
      return false;
    }

    const clientId = clientIdReenvio || gerarClientId();
    const alvoId = Number(alvo.id);
    const destino = alvo.isGroup ? { grupoId: alvoId } : { destinatarioId: alvoId };

    if (clientIdReenvio) {
      setMensagens((prev) =>
        prev.map((m) => (m.id == null && m.clientId === clientId ? { ...m, status: "enviando", erro: undefined } : m))
      );
    } else {
      setMensagens((prev) => [
        ...prev,
        { clientId, remetenteId: meuId, remetenteNome: usuarioLogado.nome, ...destino, conteudo, status: "enviando" },
      ]);
    }

    pendentesRef.current.set(clientId, null);
    if (!socket.current?.connected) {
      marcarFalha(clientId, "Sem conexão com o servidor.");
      return true;
    }

    socket.current.emit(alvo.isGroup ? "enviar_mensagem_grupo" : "enviar_mensagem", { clientId, ...destino, conteudo });
    pendentesRef.current.set(
      clientId,
      setTimeout(() => marcarFalha(clientId, "O servidor não confirmou o envio."), TIMEOUT_ENVIO_MS)
    );
    return true;
  };

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    const alvo = usuarioSelecionadoRef.current;
    if (!enviarMensagem(mensagem, alvo)) return;

    setMensagem("");
    // Para de digitar
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = null;
    ultimoDigitandoRef.current = 0;
    if (socket.current?.connected && alvo && !alvo.isGroup) {
      socket.current.emit("parou_digitar", { destinatarioId: alvo.id });
    }
  };

  const handleReenviar = (msg) =>
    enviarMensagem(
      msg.conteudo,
      msg.grupoId != null ? { isGroup: true, id: msg.grupoId } : { isGroup: false, id: msg.destinatarioId },
      msg.clientId
    );

  const handleDescartar = (msg) => {
    pendentesRef.current.delete(msg.clientId);
    setMensagens((prev) => prev.filter((m) => !(m.id == null && m.clientId === msg.clientId)));
  };

  const handleChangeInput = (e) => {
    setMensagem(e.target.value.slice(0, MAX_CARACTERES));
    const destinatario = usuarioSelecionado;
    if (!destinatario || destinatario.isGroup || !socket.current?.connected) return;

    const agora = Date.now();
    if (agora - ultimoDigitandoRef.current > INTERVALO_DIGITANDO_MS) {
      socket.current.emit("digitando", { destinatarioId: destinatario.id });
      ultimoDigitandoRef.current = agora;
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      typingTimeoutRef.current = null;
      ultimoDigitandoRef.current = 0;
      socket.current?.emit("parou_digitar", { destinatarioId: destinatario.id });
    }, 2000);
  };

  const handleToggleGroupMember = (userId) => {
    setGroupMembersSelected((prev) => {
      const exists = prev.includes(userId);
      if (exists) {
        return prev.filter((id) => id !== userId);
      }
      return [...prev, userId];
    });
  };

  const fecharModal = () => {
    setShowModal(false);
    setGroupName("");
    setGroupMembersSelected([]);
    setErroModal("");
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    const groupNameTrimmed = groupName.trim();
    if (!groupNameTrimmed) {
      setErroModal("Escolha um nome para o grupo antes de continuar.");
      return;
    }
    if (groupMembersSelected.length < MIN_PARTICIPANTES_GRUPO) {
      setErroModal(`Selecione pelo menos ${MIN_PARTICIPANTES_GRUPO} participantes para criar o grupo.`);
      return;
    }

    setCriandoGrupo(true);
    try {
      const criado = await api("/grupos", { method: "POST", body: { nome: groupNameTrimmed, membros: groupMembersSelected } });
      const grupo = normalizarGrupo(criado, meuId);
      setGroups((prev) => (prev.some((g) => g.id === grupo.id) ? prev : [grupo, ...prev]));
      setUsuarioSelecionado(grupo);
      fecharModal();
    } catch (err) {
      setErroModal(err.message);
    } finally {
      setCriandoGrupo(false);
    }
  };

  const handleSelectGroup = (group) => {
    setUsuarioSelecionado(group);
  };

  const ehSelecionado = (user) => !usuarioSelecionado?.isGroup && Number(usuarioSelecionado?.id) === Number(user.id);
  const caracteres = mensagem.length;
  const limiteAtingido = caracteres >= MAX_CARACTERES;
  // Conversas recentes + o contato aberto agora (mesmo sem mensagens ainda)
  const conversasRecentes = usuariosOnline.filter((u) => u.ultima_mensagem || ehSelecionado(u));

  const indicadorOnline = (user) => (
    <span
      title={user.online ? "Online" : "Offline"}
      className={`chat-presence-dot ${user.online ? "online" : "offline"}`}
      style={{ position: "absolute", bottom: "0px", right: "0px", width: "12px", height: "12px", borderRadius: "50%", border: "2px solid #121219" }}
    ></span>
  );

  const renderMensagens = (emGrupo) => (
    <div className="chat-messages">
      {mensagens.map((msg) => {
        const enviada = Number(msg.remetenteId) === meuId;
        const classeStatus = msg.status === "enviando" ? "pending" : msg.status === "falhou" ? "failed" : "";
        return (
          <div
            key={msg.id ?? `tmp-${msg.clientId}`}
            className={`message ${enviada ? "sent" : "received"} ${classeStatus}`}
            data-id={msg.id ?? ""}
          >
            {emGrupo && !enviada && <div className="msg-autor">{msg.remetenteNome || "Aventureiro"}</div>}
            <div className="msg-content">{msg.conteudo}</div>
            {msg.status === "falhou" ? (
              <div className="msg-status-erro">
                <span>⚠ {msg.erro || "Falha no envio"}</span>
                <button type="button" className="msg-retry-btn" onClick={() => handleReenviar(msg)}>Tentar novamente</button>
                <button type="button" className="msg-retry-btn" onClick={() => handleDescartar(msg)}>Descartar</button>
              </div>
            ) : (
              <div className="msg-time">{msg.status === "enviando" ? "Enviando..." : formatarHora(msg.timestamp)}</div>
            )}
          </div>
        );
      })}
      <div ref={scrollRef} style={{ float:"left", clear: "both" }} />
    </div>
  );

  const renderAvisoConexao = () =>
    (!conectado || erroChat) && (
      <div className="chat-alert-erro" role="alert">
        {erroChat || "Sem conexão com o servidor. Tentando reconectar..."}
      </div>
    );

  const renderCampoMensagem = () => (
    <form className="chat-input-area" onSubmit={handleSendMessage}>
      <div className="chat-input-wrapper">
        <input
          type="text"
          placeholder="Escreva uma mensagem..."
          value={mensagem}
          onChange={handleChangeInput}
          maxLength={MAX_CARACTERES}
          className="chat-input"
        />
        <div className={`chat-char-counter ${limiteAtingido ? "limite" : ""}`}>
          {limiteAtingido ? `Limite de ${MAX_CARACTERES} caracteres atingido` : `${caracteres}/${MAX_CARACTERES}`}
        </div>
      </div>
      <button type="submit" className="send-btn" title="Enviar" disabled={!mensagem.trim()}>
        <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
      </button>
    </form>
  );

  return (
    <div className="dp chat-dp chat-app-container">
      <NavApp />

      <section className={`chat-layout ${usuarioSelecionado ? "tem-conversa" : ""}`}>
        <aside className="sidebar">
          <div className="mb-3 d-grid">
            <button className="botao_criar_grupo" onClick={() => setShowModal(true)}>＋ Criar grupo</button>
          </div>

          <div className="user-self-profile">
            <img
              src={avatarDe(usuarioLogado)}
              className="user-self-avatar"
              alt="Me"
            />
            <div className="user-self-info">
              <div className="d-flex align-items-center gap-2">
                <h6>{usuarioLogado.nome || "Meu Perfil"}</h6>
                <div className="chat-level-badge">LVL {meuLevel}</div>
              </div>
              <p className="user-self-grimorio">{usuarioLogado.jogos || "Sem jogos no grimório"}</p>
            </div>
          </div>

          <div className="tabs">
            <button className={`tab-btn ${activeTab === "conversas" ? "active" : ""}`} onClick={() => setActiveTab("conversas")}>
              <Users size={17} aria-hidden="true" /> Conversas
            </button>
            <button className={`tab-btn ${activeTab === "buscar" ? "active" : ""}`} onClick={() => setActiveTab("buscar")}>
              <Search size={17} aria-hidden="true" /> Buscar
            </button>
          </div>

          <div className="sidebar-content">
            {activeTab === "conversas" ? (
              <>
                <div className="groups-section">
                  <div className="group-section-header">Grupos</div>
                  {groups.length > 0 ? (
                    groups.map((group) => (
                      <div
                        key={group.id}
                        className={`group-item ${usuarioSelecionado?.isGroup && usuarioSelecionado.id === group.id ? 'active-chat' : ''}`}
                        onClick={() => handleSelectGroup(group)}
                      >
                        <div className="group-item-icon"><Users size={18} aria-hidden="true" /></div>
                        <div className="group-item-info">
                          <h6>{group.name}</h6>
                          <p>{group.members.map((member) => member.nome).join(", ")}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-groups">Nenhum grupo criado ainda.</p>
                  )}
                </div>

                <div className="usuarios-online">
                  {conversasRecentes.length > 0 ? (
                    conversasRecentes.map((user) => (
                    <div
                      key={user.id}
                      className={`chat-item ${ehSelecionado(user) ? 'active-chat' : ''}`}
                      onClick={() => setUsuarioSelecionado(user)}
                    >
                      <div style={{ position: "relative", flexShrink: 0 }}>
                        <img
                          src={avatarDe(user)}
                          alt=""
                          style={{ width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,255,255,0.14)" }}
                        />
                        {indicadorOnline(user)}
                      </div>
                      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", minWidth: 0 }}>
                          <h6 title={user.nome || "Usuário"} style={{ margin: 0, fontWeight: 700, color: "#fff", fontSize: "16.5px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1, minWidth: 0 }}>{user.nome || "Usuário"}</h6>
                          <div className="chat-level-badge" style={{ flexShrink: 0, whiteSpace: "nowrap" }}>LVL {getUserLevel(user)}</div>
                        </div>
                        <p style={{ fontSize: "12px", color: "#9895a6", margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontStyle: "italic", display: "block" }}>
                          {user.jogos || "Sem jogos no grimório"}
                        </p>
                        {ehSelecionado(user) ? (
                          <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#d9f45a", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>Conversa ativa</p>
                        ) : (
                          <p style={{ margin: "2px 0 0", fontSize: "13px", color: user.nao_lidas ? "#fff" : "#9ca3af", fontWeight: user.nao_lidas ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "block" }}>
                            {user.ultima_mensagem || "Nenhuma mensagem ainda"}
                          </p>
                        )}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", marginLeft: "auto", alignSelf: "flex-start", flexShrink: 0, marginTop: "2px" }}>
                        {user.ultimo_horario && (
                          <div style={{ fontSize: "11px", color: "#9895a6" }}>
                            {formatarHora(user.ultimo_horario)}
                          </div>
                        )}
                        {user.nao_lidas > 0 && !ehSelecionado(user) && (
                          <span className="chat-unread-badge" title={`${user.nao_lidas} mensagem(ns) não lida(s)`}>{user.nao_lidas}</span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-users">Nenhuma conversa recente.</p>
                )}
              </div>
            </> ) : (
              <div className="usuarios-online">
                <input type="text" placeholder="Pesquisar..." className="sidebar-search-field" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                {usuariosOnline.filter(u => (u.nome || "").toLowerCase().includes((searchTerm || "").toLowerCase())).map((user) => (
                  <div key={user.id} className="chat-item" onClick={() => { setUsuarioSelecionado(user); setActiveTab("conversas"); }}>
                    <div style={{ position: "relative", flexShrink: 0 }}>
                      <img
                        src={avatarDe(user)}
                        alt=""
                        style={{ width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,255,255,0.14)" }}
                      />
                      {indicadorOnline(user)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%", minWidth: 0 }}>
                        <h6 title={user.nome || "Usuário"} style={{ margin: 0, fontWeight: 700, color: "#fff", fontSize: "15px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flex: 1, minWidth: 0 }}>{user.nome || "Usuário"}</h6>
                        <div className="chat-level-badge" style={{ flexShrink: 0, whiteSpace: "nowrap" }}>LVL {getUserLevel(user)}</div>
                      </div>
                      <p style={{ fontSize: "12px", color: "#9895a6", margin: "2px 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontStyle: "italic", display: "block" }}>
                        {user.jogos || ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        <main className="content">
            {!usuarioSelecionado ? (
              <div className="empty-state">
                <span className="chat-dp__vazio-icone"><MessagesSquare size={34} aria-hidden="true" /></span>
                <h2>Selecione uma conversa</h2>
                <p>Escolha alguém na lista ou crie um grupo para a sua mesa.</p>
              </div>
            ) : usuarioSelecionado.isGroup ? (
              <div className="chat-window group-window">
                <div className="chat-header-top">
                  <button type="button" className="chat-dp__voltar" aria-label="Voltar para a lista" onClick={() => setUsuarioSelecionado(null)}><ArrowLeft size={18} /></button>
                  <div className="chat-header-avatar" style={{ background: 'linear-gradient(135deg, #ff5ca8, #ff9d42)' }}>
                    <span style={{ fontSize: '1.3rem' }}>G</span>
                  </div>
                  <div className="chat-header-info">
                    <div className="d-flex align-items-center gap-2">
                      <h5>{usuarioSelecionado.name}</h5>
                      <div className="chat-level-badge">GRUPO</div>
                    </div>
                    <p className="user-grimorio-header">
                      Você, {usuarioSelecionado.members.map((member) => member.nome).join(", ")}
                    </p>
                  </div>
                </div>

                {renderAvisoConexao()}
                {renderMensagens(true)}
                {renderCampoMensagem()}
              </div>
            ) : (
              <div className="chat-window">
                <div className="chat-header-top">
                  <button type="button" className="chat-dp__voltar" aria-label="Voltar para a lista" onClick={() => setUsuarioSelecionado(null)}><ArrowLeft size={18} /></button>
                  <div className="chat-header-avatar">
                     {usuarioSelecionado.avatar ? (
                       <img src={usuarioSelecionado.avatar} alt="" style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} />
                     ) : (
                       (usuarioSelecionado.nome || "?").charAt(0)
                     )}
                  </div>
                  <div className="chat-header-info">
                    <div className="d-flex align-items-center gap-2">
                      <h5>{usuarioSelecionado.nome}</h5>
                      <div className="chat-level-badge">LVL {getUserLevel(usuarioSelecionado)}</div>
                    </div>
                    <p className="user-grimorio-header">
                      {usuarioSelecionado.jogos || "Aventureiro sem grimório"}
                    </p>
                  </div>
                </div>

                {renderAvisoConexao()}
                {renderMensagens(false)}

                {usuarioDigitando && (
                  <div className="typing-indicator">
                     <span></span><span></span><span></span>
                     <div style={{marginLeft: '8px'}}>{usuarioSelecionado.nome} está digitando...</div>
                  </div>
                )}

                {renderCampoMensagem()}
              </div>
            )}
        </main>
      </section>

      {/* MODAL ÚNICO E CORRIGIDO */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box" role="dialog" aria-labelledby="dialog-title" aria-describedby="dialog-description">
            <div className="modal-header">
              <div className="modal-header-icon"><Swords size={22} aria-hidden="true" /></div>
              <div className="modal-header-text">
                <h3 id="dialog-title">Criar novo grupo</h3>
                <p id="dialog-description">Inicie uma nova aventura com amigos e construa sua equipe épica.</p>
              </div>
            </div>
            <label className="modal-label" htmlFor="group-name">Nome do grupo</label>
            <input id="group-name" type="text" placeholder="Nome do grupo" maxLength={LIMITES.grupoNomeMax} value={groupName} onChange={(e) => { setGroupName(e.target.value); setErroModal(""); }} autoFocus />

            <label className="modal-label" htmlFor="group-members">Selecione participantes (mínimo {MIN_PARTICIPANTES_GRUPO})</label>
            <div className="selection-counter">Selecionados: {groupMembersSelected.length}</div>
            <div className="group-members-list" id="group-members">
              {usuariosOnline.length > 0 ? (
                usuariosOnline.map((user) => {
                  const selected = groupMembersSelected.includes(Number(user.id));
                  return (
                    <button
                      key={user.id}
                      type="button"
                      className={`group-member-item ${selected ? 'selected' : ''}`}
                      onClick={() => { handleToggleGroupMember(Number(user.id)); setErroModal(""); }}
                    >
                      <span className="member-name">{user.nome}</span>
                      <span className={`member-badge ${selected ? 'selected' : ''}`}>
                        {selected ? '✔ Selecionado' : 'Selecionar'}
                      </span>
                    </button>
                  );
                })
              ) : (
                <p className="modal-empty-message">Nenhum outro aventureiro cadastrado ainda.</p>
              )}
            </div>

            {erroModal && <div className="chat-alert-erro modal-erro" role="alert">{erroModal}</div>}

            <div className="modal-buttons">
              <button className="btn-create" onClick={handleCreateGroup} disabled={criandoGrupo}>{criandoGrupo ? "Criando..." : "Criar Grupo"}</button>
              <button className="btn-cancel" onClick={fecharModal}>Cancelar</button>
            </div>
            <p className="modal-note">Dica: use um nome épico como “Batalhão das Runas” e convide apenas parceiros de campanha.</p>
          </div>
        </div>
      )}
    </div>
  );
}
