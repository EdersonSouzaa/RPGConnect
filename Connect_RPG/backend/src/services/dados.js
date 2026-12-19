import { db, col, FieldValue, Timestamp, proximoId, chaveConversa, isoDe } from "../config/firebase.js";
import { contar, garantir } from "../config/cota.js";

// =====================================================
// ACESSO AOS DADOS NO FIRESTORE
// =====================================================
// Coleções:
//   usuarios/{id}          id numérico sequencial; senha em bcrypt; tokenVersion para revogar sessões
//   emails/{email}         garante e-mail único -> { usuarioId }
//   mensagens/{rem_cli}    mensagem privada; o id (remetente + clientId) torna o envio idempotente
//   conversas/{a_b}        resumo da conversa: última mensagem e não lidas por usuário
//   grupos/{id}            id numérico; membros: [ids]
//   mensagensGrupo/{rem_cli}
//   xpEventos/{uid_evento_dia}
//   contadores/{sequencia}
//
// ECONOMIA DE COTA: usuários, grupos e resumos de conversa ficam num cache em memória, mantido por
// listeners do Firestore (onSnapshot). O listener lê tudo uma vez ao iniciar e depois só os documentos
// que mudam; as gravações do próprio servidor atualizam o cache na hora (write-through). Assim, listar
// conversas, validar sessões, fazer login e checar membros de grupo não gastam leituras.
// Toda operação passa pelo limitador de cota (config/cota.js).

export const LIMITE_HISTORICO = 300; // últimas mensagens carregadas por conversa

const cache = {
  usuarios: new Map(),
  grupos: new Map(),
  conversas: new Map(),
  pronto: false,
};
let cancelarListeners = [];
let tentativaReconexao = null;

const ouvir = (consulta, mapa) =>
  new Promise((resolve, reject) => {
    let primeiro = true;
    const cancelar = consulta.onSnapshot(
      (snap) => {
        const mudancas = snap.docChanges();
        contar(Math.max(1, mudancas.length), 0);
        mudancas.forEach((m) => {
          if (m.type === "removed") mapa.delete(m.doc.id);
          else mapa.set(m.doc.id, m.doc.data());
        });
        if (primeiro) {
          primeiro = false;
          resolve();
        }
      },
      (err) => {
        console.error("❌ Listener do cache do Firestore parou:", err.message);
        cache.pronto = false;
        if (primeiro) reject(err);
        else reiniciarCacheDepois();
      }
    );
    cancelarListeners.push(cancelar);
  });

const reiniciarCacheDepois = () => {
  if (tentativaReconexao) return;
  tentativaReconexao = setTimeout(() => {
    tentativaReconexao = null;
    iniciarCache().catch(() => reiniciarCacheDepois());
  }, 30_000);
  tentativaReconexao.unref();
};

export async function iniciarCache() {
  pararCache();
  cache.usuarios.clear();
  cache.grupos.clear();
  cache.conversas.clear();
  await Promise.all([
    ouvir(col.usuarios(), cache.usuarios),
    ouvir(col.grupos(), cache.grupos),
    ouvir(col.conversas(), cache.conversas),
  ]);
  cache.pronto = true;
  console.log(`🧠 Cache carregado: ${cache.usuarios.size} usuário(s), ${cache.grupos.size} grupo(s), ${cache.conversas.size} conversa(s)`);
}

export function pararCache() {
  cancelarListeners.forEach((cancelar) => cancelar());
  cancelarListeners = [];
  cache.pronto = false;
}

// Leitura direta com contagem (usada quando o cache não está disponível)
const lerDoc = async (ref) => {
  garantir(1, 0);
  const snap = await ref.get();
  contar(1, 0);
  return snap;
};

const lerConsulta = async (consulta) => {
  garantir(1, 0);
  const snap = await consulta.get();
  contar(Math.max(1, snap.size), 0);
  return snap;
};

// Executa uma transação contando as operações previstas
const transacao = async (leituras, escritas, fn) => {
  garantir(leituras, escritas);
  const resultado = await db.runTransaction(fn);
  contar(leituras, escritas);
  return resultado;
};

const comId = (id, dados) => (dados ? { ...dados, id: Number(id) } : null);

// ---------------- Usuários ----------------
export const CAMPOS_PUBLICOS = ["id", "nome", "email", "jogos", "avatar", "bio", "xp", "favoritos", "emailVerificado", "sequencia"];

const publico = (u) =>
  u && {
    id: u.id,
    nome: u.nome,
    email: u.email,
    jogos: u.jogos ?? null,
    avatar: u.avatar ?? null,
    bio: u.bio ?? null,
    xp: u.xp ?? 0,
    favoritos: u.favoritos ?? [],
    emailVerificado: Boolean(u.emailVerificado),
    sequencia: sequenciaAtual(u),
  };

// Dias seguidos de visita; vale 0 se a última visita foi antes de ontem (a sequência quebrou)
const sequenciaAtual = (u) => {
  if (!u.ultimaVisita) return 0;
  const ontem = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza" }).format(new Date(Date.now() - 86_400_000));
  return u.ultimaVisita === diaAtual() || u.ultimaVisita === ontem ? Number(u.sequencia) || 0 : 0;
};

const atualizarCacheUsuario = (id, campos) => {
  const atual = cache.usuarios.get(String(id));
  if (atual) cache.usuarios.set(String(id), { ...atual, ...campos });
};

export const usuarios = {
  publico,

  async buscar(id) {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) return null;
    if (cache.pronto) return comId(id, cache.usuarios.get(String(id)));
    const snap = await lerDoc(col.usuarios().doc(String(id)));
    return snap.exists ? comId(snap.id, snap.data()) : null;
  },

  async buscarVarios(ids) {
    const unicos = [...new Set(ids.map(Number))].filter((id) => id > 0);
    if (!unicos.length) return [];
    if (cache.pronto) return unicos.map((id) => comId(id, cache.usuarios.get(String(id)))).filter(Boolean);
    garantir(unicos.length, 0);
    const snaps = await db.getAll(...unicos.map((id) => col.usuarios().doc(String(id))));
    contar(unicos.length, 0);
    return snaps.filter((s) => s.exists).map((s) => comId(s.id, s.data()));
  },

  async buscarPorEmail(email) {
    if (cache.pronto) {
      for (const [id, u] of cache.usuarios) if (u.email === email) return comId(id, u);
      return null;
    }
    const indice = await lerDoc(col.emails().doc(email));
    if (!indice.exists) return null;
    return usuarios.buscar(indice.data().usuarioId);
  },

  async listar() {
    if (cache.pronto) return [...cache.usuarios].map(([id, u]) => comId(id, u));
    const snap = await lerConsulta(col.usuarios());
    return snap.docs.map((d) => comId(d.id, d.data()));
  },

  // Cria o usuário e reserva o e-mail numa transação; retorna null se o e-mail já existe
  async criar({ nome, email, senha }) {
    if (cache.pronto && (await usuarios.buscarPorEmail(email))) return null;
    const criado = await transacao(2, 3, async (tx) => {
      const emailRef = col.emails().doc(email);
      if ((await tx.get(emailRef)).exists) return null;
      const id = await proximoId("usuarios", tx);
      const dados = {
        nome, email, senha,
        jogos: null, avatar: null, bio: null,
        xp: 0, xpImportado: false, favoritos: [], tokenVersion: 0,
        criadoEm: Timestamp.now(),
      };
      tx.set(col.usuarios().doc(String(id)), dados);
      tx.set(emailRef, { usuarioId: id });
      return { ...dados, id };
    });
    if (criado) {
      const { id, ...dados } = criado;
      cache.usuarios.set(String(id), dados);
    }
    return criado;
  },

  async atualizar(id, campos) {
    garantir(0, 1);
    await col.usuarios().doc(String(id)).update(campos);
    contar(0, 1);
    atualizarCacheUsuario(id, campos);
    return usuarios.buscar(id);
  },

  async revogarSessoes(id) {
    // Vale na hora pelo cache, mesmo que a gravação no banco falhe (ex: cota esgotada)
    const atual = cache.usuarios.get(String(id));
    if (atual) atualizarCacheUsuario(id, { tokenVersion: (Number(atual.tokenVersion) || 0) + 1 });
    garantir(0, 1);
    await col.usuarios().doc(String(id)).update({ tokenVersion: FieldValue.increment(1) });
    contar(0, 1);
  },
};

// ---------------- Mensagens privadas ----------------
const formatarPrivada = (id, m, remetenteNome) => ({
  id,
  clientId: m.clientId ?? null,
  remetenteId: Number(m.remetenteId),
  remetenteNome,
  destinatarioId: Number(m.destinatarioId),
  conteudo: m.conteudo,
  timestamp: isoDe(m.timestamp),
});

export const mensagens = {
  formatar: formatarPrivada,

  // Grava uma única vez por (remetente, clientId) e atualiza o resumo da conversa na mesma transação.
  // Retorna { mensagem, duplicada, resposta }.
  async salvar({ remetenteId, destinatarioId, conteudo, clientId }) {
    const id = `${remetenteId}_${clientId}`;
    const ref = col.mensagens().doc(id);
    const conversa = chaveConversa(remetenteId, destinatarioId);
    let resumoNovo = null;
    // É resposta se a mensagem anterior da conversa veio da outra pessoa (lido do cache, sem custo)
    const anterior = cache.pronto ? cache.conversas.get(conversa) : null;
    const resposta = Number(anterior?.ultimoRemetenteId) === Number(destinatarioId);

    const resultado = await transacao(1, 2, async (tx) => {
      const existente = await tx.get(ref);
      if (existente.exists) return { mensagem: formatarPrivada(id, existente.data()), duplicada: true };

      // Horário oficial: definido pelo servidor (único escritor do banco) e gravado em UTC
      const dados = { remetenteId, destinatarioId, conversa, conteudo, clientId, timestamp: Timestamp.now() };
      tx.create(ref, dados);
      resumoNovo = {
        participantes: [remetenteId, destinatarioId].sort((a, b) => a - b),
        ultimaMensagem: conteudo,
        ultimoHorario: dados.timestamp,
        ultimoRemetenteId: remetenteId,
      };
      tx.set(
        col.conversas().doc(conversa),
        { ...resumoNovo, naoLidas: { [destinatarioId]: FieldValue.increment(1) } },
        { merge: true }
      );
      return { mensagem: formatarPrivada(id, dados), duplicada: false };
    });

    if (resumoNovo) {
      const atual = cache.conversas.get(conversa) || { naoLidas: {} };
      const naoLidas = { ...atual.naoLidas, [destinatarioId]: (Number(atual.naoLidas?.[destinatarioId]) || 0) + 1 };
      cache.conversas.set(conversa, { ...atual, ...resumoNovo, naoLidas });
    }
    return { ...resultado, resposta: !resultado.duplicada && resposta };
  },

  // Últimas LIMITE_HISTORICO mensagens, em ordem cronológica
  async historico(a, b) {
    const snap = await lerConsulta(
      col.mensagens()
        .where("conversa", "==", chaveConversa(a, b))
        .orderBy("timestamp", "desc")
        .limit(LIMITE_HISTORICO)
    );
    return snap.docs.reverse().map((d) => formatarPrivada(d.id, d.data()));
  },

  // Zera as não lidas do usuário nesta conversa; retorna quantas eram
  async marcarLidas(usuarioId, outroId) {
    const chave = chaveConversa(usuarioId, outroId);
    const ref = col.conversas().doc(chave);

    if (cache.pronto) {
      const atual = cache.conversas.get(chave);
      const quantidade = Number(atual?.naoLidas?.[usuarioId]) || 0;
      if (!quantidade) return 0; // nada a fazer: nenhuma operação no banco
      garantir(0, 1);
      await ref.set({ naoLidas: { [usuarioId]: 0 } }, { merge: true });
      contar(0, 1);
      cache.conversas.set(chave, { ...atual, naoLidas: { ...atual.naoLidas, [usuarioId]: 0 } });
      return quantidade;
    }

    return transacao(1, 1, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) return 0;
      const quantidade = Number(snap.data().naoLidas?.[usuarioId]) || 0;
      if (quantidade) tx.set(ref, { naoLidas: { [usuarioId]: 0 } }, { merge: true });
      return quantidade;
    });
  },

  async resumosDoUsuario(usuarioId) {
    const id = Number(usuarioId);
    if (cache.pronto) return [...cache.conversas.values()].filter((c) => c.participantes?.includes(id));
    const snap = await lerConsulta(col.conversas().where("participantes", "array-contains", id));
    return snap.docs.map((d) => d.data());
  },
};

// ---------------- Grupos ----------------
const formatarGrupoMsg = (id, m, remetenteNome) => ({
  id,
  clientId: m.clientId ?? null,
  grupoId: Number(m.grupoId),
  remetenteId: Number(m.remetenteId),
  remetenteNome,
  conteudo: m.conteudo,
  timestamp: isoDe(m.timestamp),
});

const gruposDoUsuarioBrutos = async (usuarioId) => {
  const id = Number(usuarioId);
  if (cache.pronto) {
    return [...cache.grupos].filter(([, g]) => g.membros?.includes(id)).map(([gid, g]) => comId(gid, g));
  }
  const snap = await lerConsulta(col.grupos().where("membros", "array-contains", id));
  return snap.docs.map((d) => comId(d.id, d.data()));
};

export const grupos = {
  formatarMensagem: formatarGrupoMsg,

  async criar({ nome, criadorId, membros }) {
    const dados = { nome, criadorId, membros, criadoEm: Timestamp.now() };
    const id = await transacao(1, 2, async (tx) => {
      const novoId = await proximoId("grupos", tx);
      tx.set(col.grupos().doc(String(novoId)), dados);
      return novoId;
    });
    cache.grupos.set(String(id), dados);
    return id;
  },

  async buscar(id) {
    if (cache.pronto) return comId(id, cache.grupos.get(String(id)));
    const snap = await lerDoc(col.grupos().doc(String(id)));
    return snap.exists ? comId(snap.id, snap.data()) : null;
  },

  async ehMembro(grupoId, usuarioId) {
    const grupo = await grupos.buscar(grupoId);
    return Boolean(grupo && grupo.membros.includes(Number(usuarioId)));
  },

  async idsDoUsuario(usuarioId) {
    return (await gruposDoUsuarioBrutos(usuarioId)).map((g) => g.id);
  },

  // Grupos do usuário com os dados públicos dos membros
  async doUsuario(usuarioId, apenasId = null) {
    const lista = (await gruposDoUsuarioBrutos(usuarioId)).filter((g) => apenasId === null || g.id === Number(apenasId));
    const pessoas = Object.fromEntries(
      (await usuarios.buscarVarios(lista.flatMap((g) => g.membros))).map((u) => [u.id, u])
    );
    return lista
      .sort((a, b) => b.criadoEm.toMillis() - a.criadoEm.toMillis())
      .map((g) => ({
        id: g.id,
        nome: g.nome,
        criadorId: g.criadorId,
        criadoEm: isoDe(g.criadoEm),
        membros: g.membros
          .map((id) => pessoas[id])
          .filter(Boolean)
          .map((u) => ({ id: u.id, nome: u.nome, avatar: u.avatar ?? null, jogos: u.jogos ?? null }))
          .sort((a, b) => a.nome.localeCompare(b.nome)),
      }));
  },

  async salvarMensagem({ grupoId, remetenteId, conteudo, clientId }) {
    const id = `${remetenteId}_${clientId}`;
    const ref = col.mensagensGrupo().doc(id);
    return transacao(1, 1, async (tx) => {
      const existente = await tx.get(ref);
      if (existente.exists) return { dados: existente.data(), id, duplicada: true };
      const dados = { grupoId, remetenteId, conteudo, clientId, timestamp: Timestamp.now() };
      tx.create(ref, dados);
      return { dados, id, duplicada: false };
    });
  },

  // Últimas LIMITE_HISTORICO mensagens do grupo, em ordem cronológica
  async historico(grupoId) {
    const snap = await lerConsulta(
      col.mensagensGrupo()
        .where("grupoId", "==", Number(grupoId))
        .orderBy("timestamp", "desc")
        .limit(LIMITE_HISTORICO)
    );
    const docs = snap.docs.reverse();
    const nomes = Object.fromEntries(
      (await usuarios.buscarVarios(docs.map((d) => d.data().remetenteId))).map((u) => [u.id, u.nome])
    );
    return docs.map((d) => formatarGrupoMsg(d.id, d.data(), nomes[d.data().remetenteId]));
  },
};

// ---------------- XP ----------------
// Dia corrente no fuso do app, para os limites diários
export const diaAtual = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza" }).format(new Date());

// Eventos que já atingiram o limite (evita transações inúteis, ex: XP de mensagens após o teto do dia)
const eventosEsgotados = new Set();

export const xp = {
  // Registra o evento se o limite permitir e soma o XP. Retorna { concedido, xp }.
  // "alvo" (ex.: "p7" = pessoa 7, "g3" = grupo 3) torna o evento único por alvo, para sempre.
  async conceder(usuarioId, evento, valor, limite, unico, alvo = null) {
    const dia = alvo ? `${alvo}_sempre` : unico ? "sempre" : diaAtual();
    const chave = `${usuarioId}_${evento}_${dia}`;
    const xpEmCache = Number(cache.usuarios.get(String(usuarioId))?.xp) || 0;
    if (eventosEsgotados.has(chave)) return { concedido: 0, xp: xpEmCache };

    const eventoRef = col.xpEventos().doc(chave);
    const usuarioRef = col.usuarios().doc(String(usuarioId));
    const resultado = await transacao(2, 2, async (tx) => {
      const [evSnap, uSnap] = await Promise.all([tx.get(eventoRef), tx.get(usuarioRef)]);
      const atual = Number(uSnap.data()?.xp) || 0;
      const quantidade = evSnap.exists ? Number(evSnap.data().quantidade) : 0;
      if (quantidade >= limite) return { concedido: 0, xp: atual, esgotado: true };
      tx.set(eventoRef, { usuarioId, evento, dia, quantidade: quantidade + 1 });
      tx.update(usuarioRef, { xp: atual + valor });
      return { concedido: valor, xp: atual + valor, esgotado: quantidade + 1 >= limite };
    });

    if (resultado.esgotado) eventosEsgotados.add(chave);
    if (resultado.concedido) atualizarCacheUsuario(usuarioId, { xp: resultado.xp });
    return { concedido: resultado.concedido, xp: resultado.xp };
  },

  // Visita do dia com sequência: dias seguidos aumentam o XP (regra em shared/xp.js).
  // Retorna { concedido, xp, sequencia }.
  async visitaDiaria(usuarioId, xpDaSequencia) {
    const dia = diaAtual();
    const ontem = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza" }).format(new Date(Date.now() - 86_400_000));
    const chave = `${usuarioId}_visita_diaria_${dia}`;
    const emCache = cache.usuarios.get(String(usuarioId));
    if (eventosEsgotados.has(chave)) return { concedido: 0, xp: Number(emCache?.xp) || 0, sequencia: Number(emCache?.sequencia) || 1 };

    const eventoRef = col.xpEventos().doc(chave);
    const usuarioRef = col.usuarios().doc(String(usuarioId));
    const resultado = await transacao(2, 2, async (tx) => {
      const [evSnap, uSnap] = await Promise.all([tx.get(eventoRef), tx.get(usuarioRef)]);
      const u = uSnap.data() || {};
      const atual = Number(u.xp) || 0;
      if (evSnap.exists) return { concedido: 0, xp: atual, sequencia: Number(u.sequencia) || 1 };
      const sequencia = u.ultimaVisita === ontem ? (Number(u.sequencia) || 0) + 1 : 1;
      const valor = xpDaSequencia(sequencia);
      tx.set(eventoRef, { usuarioId, evento: "visita_diaria", dia, quantidade: 1, xp: valor });
      tx.update(usuarioRef, { xp: atual + valor, sequencia, ultimaVisita: dia });
      return { concedido: valor, xp: atual + valor, sequencia };
    });

    eventosEsgotados.add(chave);
    if (resultado.concedido) atualizarCacheUsuario(usuarioId, { xp: resultado.xp, sequencia: resultado.sequencia, ultimaVisita: dia });
    return resultado;
  },

  // Quantas vezes cada evento já foi concedido hoje (e os únicos, desde sempre). Retorna { evento: quantidade }.
  async hoje(usuarioId, regras) {
    const dia = diaAtual();
    const chaves = Object.entries(regras).map(([evento, r]) => [evento, `${usuarioId}_${evento}_${r.unico ? "sempre" : dia}`]);
    garantir(chaves.length, 0);
    const snaps = await db.getAll(...chaves.map(([, c]) => col.xpEventos().doc(c)));
    contar(chaves.length, 0);
    return Object.fromEntries(chaves.map(([evento], i) => [evento, snaps[i].exists ? Number(snaps[i].data().quantidade) || 0 : 0]));
  },

  async importar(usuarioId, quantidade) {
    const emCache = cache.usuarios.get(String(usuarioId));
    if (cache.pronto && emCache?.xpImportado) return { importado: 0, xp: Number(emCache.xp) || 0 };

    const ref = col.usuarios().doc(String(usuarioId));
    const resultado = await transacao(1, 1, async (tx) => {
      const u = (await tx.get(ref)).data();
      const atual = Number(u?.xp) || 0;
      if (!u || u.xpImportado) return { importado: 0, xp: atual };
      tx.update(ref, { xp: atual + quantidade, xpImportado: true });
      return { importado: quantidade, xp: atual + quantidade };
    });
    atualizarCacheUsuario(usuarioId, { xp: resultado.xp, xpImportado: true });
    return resultado;
  },
};

// Limpa a memória de eventos esgotados quando o dia muda
setInterval(() => {
  const hoje = diaAtual();
  for (const chave of eventosEsgotados) if (!chave.endsWith(hoje) && !chave.endsWith("_sempre")) eventosEsgotados.delete(chave);
}, 60 * 60_000).unref();
