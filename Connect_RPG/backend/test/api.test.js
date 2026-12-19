// Testes de integração do backend com o Firestore e o servidor real.
//
// Rodam contra:
//   - o emulador do Firestore, se FIRESTORE_EMULATOR_HOST estiver definido
//     (ex: firebase emulators:exec --only firestore "npm test"), ou
//   - o projeto Firebase configurado (backend/serviceAccountKey.json), usando só as coleções "teste_*",
//     que são apagadas antes e depois. Os dados reais do app não são tocados.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { io as ioClient } from "socket.io-client";

const PREFIXO = "teste_";
process.env.FIRESTORE_PREFIXO = PREFIXO; // antes de carregar a configuração do Firebase
const { col, db, Timestamp } = await import("../src/config/firebase.js");

const RAIZ = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORTA_API = 18000 + Math.floor(Math.random() * 1000);
const API = `http://localhost:${PORTA_API}`;
const SEGREDO = "segredo-somente-para-testes";
const COLECOES = ["usuarios", "emails", "mensagens", "conversas", "grupos", "mensagensGrupo", "xpEventos", "contadores"];

let servidor;
const sockets = [];

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
// Espera uma condição ficar verdadeira (o Firestore real tem latência de rede)
const ate = async (condicao, limiteMs = 10000) => {
  const inicio = Date.now();
  while (Date.now() - inicio < limiteMs) {
    if (await condicao()) return true;
    await esperar(100);
  }
  return false;
};

const limparColecoes = async () => {
  for (const nome of COLECOES) await db.recursiveDelete(db.collection(PREFIXO + nome));
};

// ---------- utilitários HTTP / socket ----------
const requisicao = async (caminho, { method = "GET", body, cookie, semCabecalhoCliente = false } = {}) => {
  const res = await fetch(API + caminho, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(semCabecalhoCliente ? {} : { "X-RPG-Client": "1" }),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const texto = await res.text();
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    dados = texto;
  }
  return { status: res.status, dados, headers: res.headers };
};

const login = async (email, senha = "123456") => {
  const r = await requisicao("/usuarios/login", { method: "POST", body: { email, senha } });
  assert.equal(r.status, 200, `login de ${email} falhou: ${JSON.stringify(r.dados)}`);
  const cookie = r.headers.getSetCookie().find((c) => c.startsWith("rpg_token="));
  return { usuario: r.dados.usuario, cookie: cookie.split(";")[0], setCookie: cookie };
};

const conectar = (cookie) =>
  new Promise((resolve) => {
    const s = ioClient(API, { transports: ["websocket"], reconnection: false, extraHeaders: cookie ? { Cookie: cookie } : {} });
    sockets.push(s);
    const coleta = { msgs: [], grupo: [], erros: [], negado: [], lidas: [], presenca: [], expirou: false, desconexao: null };
    s.on("receber_mensagem", (m) => coleta.msgs.push(m));
    s.on("receber_mensagem_grupo", (m) => coleta.grupo.push(m));
    s.on("erro_mensagem", (e) => coleta.erros.push(e));
    s.on("acesso_negado", (e) => coleta.negado.push(e));
    s.on("mensagens_lidas", (e) => coleta.lidas.push(e));
    s.on("presenca", (e) => coleta.presenca.push(e));
    s.on("sessao_expirada", () => (coleta.expirou = true));
    s.on("disconnect", (motivo) => (coleta.desconexao = motivo));
    s.on("connect", () => resolve({ s, c: coleta, ok: true }));
    s.on("connect_error", (err) => resolve({ s, c: coleta, ok: false, erro: err.message }));
  });

const enviar = (s, destinatarioId, conteudo, clientId = randomUUID()) => {
  s.emit("enviar_mensagem", { clientId, destinatarioId, conteudo });
  return clientId;
};

// ---------- preparação ----------
before(async () => {
  await limparColecoes();

  // Usuários iniciais (ids sequenciais como no app)
  const hash = await bcrypt.hash("123456", 10);
  const base = [
    [1, "Bob", "bob@t.com"], [2, "Carol", "carol@t.com"], [3, "Eve", "eve@t.com"],
    [4, "Bob", "bob2@t.com"], [5, "Dave", "dave@t.com"], [6, "Flood", "flood@t.com"],
  ];
  const lote = db.batch();
  for (const [id, nome, email] of base) {
    lote.set(col.usuarios().doc(String(id)), {
      nome, email, senha: hash, jogos: null, avatar: null, bio: null,
      xp: 0, xpImportado: false, favoritos: [], tokenVersion: 0, criadoEm: Timestamp.now(),
    });
    lote.set(col.emails().doc(email), { usuarioId: id });
  }
  lote.set(col.contadores().doc("usuarios"), { valor: base.length });
  await lote.commit();

  servidor = spawn(process.execPath, ["src/app.js"], {
    cwd: RAIZ,
    // SMTP_HOST vazio: os testes nunca enviam e-mail de verdade (o link vai para o log), mesmo com o
    // Gmail configurado no backend/.env.local (o dotenv não sobrescreve variáveis já definidas)
    env: { ...process.env, PORT: String(PORTA_API), FIRESTORE_PREFIXO: PREFIXO, JWT_SECRET: SEGREDO, JWT_EXPIRES_IN: "1h", SMTP_HOST: "", APPS_SCRIPT_URL: "" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  servidor.saida = "";
  servidor.stdout.on("data", (d) => (servidor.saida += d));
  servidor.stderr.on("data", (d) => (servidor.saida += d));

  const subiu = await ate(async () => {
    try {
      return (await fetch(API + "/health")).ok;
    } catch {
      return false;
    }
  }, 20000);
  if (!subiu) throw new Error("Servidor não subiu:\n" + servidor.saida);
});

after(async () => {
  sockets.forEach((s) => s.close());
  servidor?.kill();
  await limparColecoes();
});

// ---------- autenticação ----------
test("login: cookie httpOnly, e-mail sem diferenciar caixa, senha sem trim", async () => {
  const { setCookie, usuario } = await login("  CAROL@t.com ");
  assert.equal(usuario.id, 2);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Strict/i);
  assert.equal(usuario.senha, undefined);

  const errada = await requisicao("/usuarios/login", { method: "POST", body: { email: "bob@t.com", senha: "123456 " } });
  assert.equal(errada.status, 401);
});

test("login: bloqueio após 5 tentativas erradas", async () => {
  const status = [];
  for (let i = 0; i < 6; i++) {
    status.push((await requisicao("/usuarios/login", { method: "POST", body: { email: "dave@t.com", senha: "errada" } })).status);
  }
  assert.deepEqual(status, [401, 401, 401, 401, 401, 429]);
});

test("cadastro: validação, e-mail duplicado em outra caixa e bcrypt", async () => {
  assert.equal((await requisicao("/usuarios/cadastro", { method: "POST", body: { nome: "", email: "x", senha: "1" } })).status, 400);
  assert.equal((await requisicao("/usuarios/cadastro", { method: "POST", body: { nome: "Ana", email: "ana@t.com", senha: "123" } })).status, 400);
  assert.equal((await requisicao("/usuarios/cadastro", { method: "POST", body: { nome: "Bobby", email: "BOB@T.COM", senha: "abcdefgh" } })).status, 409);
  assert.equal((await requisicao("/usuarios/cadastro", { method: "POST", body: { nome: "Ana", email: "ana7@t.com", senha: "1234567" } })).status, 400, "senha com menos de 8 caracteres");

  const novo = await requisicao("/usuarios/cadastro", { method: "POST", body: { nome: "Ana", email: " Ana@T.com ", senha: "segredo1" } });
  assert.equal(novo.status, 201);
  assert.equal(novo.dados.id, 7, "ids continuam sequenciais");
  const salvo = (await col.usuarios().doc("7").get()).data();
  assert.equal(salvo.email, "ana@t.com");
  assert.ok(salvo.senha.startsWith("$2"));
  await login("ana@t.com", "segredo1");
});

test("CSRF: alteração sem o cabeçalho X-RPG-Client é recusada", async () => {
  const r = await requisicao("/usuarios/login", { method: "POST", body: { email: "bob@t.com", senha: "123456" }, semCabecalhoCliente: true });
  assert.equal(r.status, 403);
});

test("socket: recusa conexão sem cookie, inválido, expirado, adulterado e alg=none", async () => {
  const eve = await login("eve@t.com");
  const token = eve.cookie.split("=")[1];
  const [h, p, s] = token.split(".");
  const payload = JSON.parse(Buffer.from(p, "base64url"));
  const adulterado = [h, Buffer.from(JSON.stringify({ ...payload, sub: "1" })).toString("base64url"), s].join(".");
  const none = `${Buffer.from('{"alg":"none"}').toString("base64url")}.${Buffer.from('{"sub":"1","ver":0}').toString("base64url")}.`;
  const expirado = jwt.sign({ nome: "Bob", ver: 0 }, SEGREDO, { subject: "1", expiresIn: -10 });
  const outroSegredo = jwt.sign({ nome: "Bob", ver: 0 }, "outro", { subject: "1" });

  for (const cookie of [null, "rpg_token=abc.def.ghi", `rpg_token=${expirado}`, `rpg_token=${adulterado}`, `rpg_token=${none}`, `rpg_token=${outroSegredo}`]) {
    const r = await conectar(cookie);
    assert.equal(r.ok, false, `deveria recusar: ${cookie}`);
    assert.equal(r.erro, "nao_autorizado");
  }
  assert.equal((await conectar(eve.cookie)).ok, true);
});

test("socket: conexão encerrada quando o token expira", async () => {
  const curto = jwt.sign({ nome: "Eve", ver: 0 }, SEGREDO, { subject: "3", expiresIn: 3 });
  const { c, ok } = await conectar(`rpg_token=${curto}`);
  assert.equal(ok, true);
  assert.ok(await ate(() => c.expirou && c.desconexao === "io server disconnect", 8000));
});

// ---------- privacidade ----------
test("salas privadas, personificação e autorização REST", async () => {
  const bob = await login("bob@t.com");
  const carol = await login("carol@t.com");
  const eve = await login("eve@t.com");
  const B = await conectar(bob.cookie);
  const C = await conectar(carol.cookie);
  const E = await conectar(eve.cookie);

  E.s.emit("join", "2");
  E.s.emit("join", "usuario:2");
  const id = enviar(B.s, 2, "segredo Bob->Carol");
  E.s.emit("enviar_mensagem", { clientId: randomUUID(), remetenteId: 1, destinatarioId: 2, conteudo: "sou o Bob" });
  assert.ok(await ate(() => C.c.msgs.some((m) => m.clientId === id) && C.c.msgs.some((m) => m.conteudo === "sou o Bob")));
  await esperar(300);

  assert.equal(E.c.negado.length, 2);
  assert.ok(!E.c.msgs.some((m) => m.clientId === id), "Eve não pode receber conversa alheia");
  assert.equal(C.c.msgs.find((m) => m.conteudo === "sou o Bob").remetenteId, 3, "o remetente vem do token, não do cliente");

  assert.equal((await requisicao("/usuarios/historico/1/2")).status, 401);
  assert.equal((await requisicao("/usuarios/historico/1/2", { cookie: eve.cookie })).status, 403);
  assert.equal((await requisicao("/grupos")).status, 401);
  assert.equal((await requisicao("/usuarios/perfil-update", { method: "PUT", cookie: eve.cookie, body: { id: 2, nome: "HACK" } })).status, 403);
  const lista = await requisicao("/usuarios/usuarios-online?usuarioId=1", { cookie: eve.cookie });
  assert.ok(!lista.dados.some((u) => u.ultima_mensagem === "segredo Bob->Carol"));
});

// ---------- envio ----------
test("validação, deduplicação, idempotência, ordem e horário oficial", async () => {
  const bob = await login("bob@t.com");
  const carol = await login("carol@t.com");
  const B = await conectar(bob.cookie);
  const C = await conectar(carol.cookie);
  const C2 = await conectar(carol.cookie); // segunda aba

  const vazia = enviar(B.s, 2, "   ");
  const ok2000 = enviar(B.s, 2, "A".repeat(2000));
  const longa = enviar(B.s, 2, "B".repeat(2001));
  const repetida = randomUUID();
  enviar(B.s, 2, "mesmo envio", repetida);
  enviar(B.s, 2, "mesmo envio", repetida);
  const seq = [1, 2, 3].map((n) => enviar(B.s, 2, `seq ${n}`));
  assert.ok(await ate(() => seq.every((cid) => C.c.msgs.some((m) => m.clientId === cid) && B.c.msgs.some((m) => m.clientId === cid)), 20000));
  await esperar(500);

  const erroDe = (cid) => B.c.erros.find((e) => e.clientId === cid)?.mensagem;
  assert.match(erroDe(vazia), /vazia/);
  assert.match(erroDe(longa), /2000/);
  assert.ok(C.c.msgs.some((m) => m.clientId === ok2000 && m.conteudo.length === 2000));
  assert.equal(C.c.msgs.filter((m) => m.clientId === repetida).length, 1, "idempotência");
  for (const cid of seq) {
    assert.equal(C.c.msgs.filter((m) => m.clientId === cid).length, 1);
    assert.equal(C2.c.msgs.filter((m) => m.clientId === cid).length, 1);
    assert.equal(B.c.msgs.filter((m) => m.clientId === cid).length, 1);
  }
  assert.deepEqual(C.c.msgs.filter((m) => seq.includes(m.clientId)).map((m) => m.conteudo), ["seq 1", "seq 2", "seq 3"]);

  const viva = C.c.msgs.find((m) => m.clientId === seq[0]);
  const eco = B.c.msgs.find((m) => m.clientId === seq[0]);
  const historico = await requisicao("/usuarios/historico/2/1", { cookie: carol.cookie });
  const salva = historico.dados.find((m) => m.clientId === seq[0]);
  assert.equal(viva.id, eco.id);
  assert.equal(viva.id, salva.id);
  assert.equal(viva.timestamp, eco.timestamp);
  assert.equal(viva.timestamp, salva.timestamp);

  const gravadas = await col.mensagens().where("clientId", "==", repetida).get();
  assert.equal(gravadas.size, 1, "um único documento por envio");
});

test("rate limit: 10 mensagens a cada 10 segundos", async () => {
  const flood = await login("flood@t.com");
  const F = await conectar(flood.cookie);
  for (let i = 0; i < 15; i++) enviar(F.s, 2, `flood ${i}`);
  assert.ok(await ate(() => F.c.msgs.length === 10 && F.c.erros.length === 5, 20000));
  assert.equal(F.c.erros.filter((e) => /rápido demais/.test(e.mensagem)).length, 5);
});

// ---------- leitura e presença ----------
test("não lidas, marcar como lidas e presença", async () => {
  const eve = await login("eve@t.com");
  const bob2 = await login("bob2@t.com");
  const E = await conectar(eve.cookie);
  const B2 = await conectar(bob2.cookie);

  const a = enviar(B2.s, 3, "oi Eve 1");
  const b = enviar(B2.s, 3, "oi Eve 2");
  assert.ok(await ate(() => [a, b].every((cid) => E.c.msgs.some((m) => m.clientId === cid))));

  let lista = await requisicao("/usuarios/usuarios-online", { cookie: eve.cookie });
  const doBob2 = lista.dados.find((u) => u.id === 4);
  assert.equal(doBob2.nao_lidas, 2);
  assert.equal(doBob2.online, true);
  assert.equal(doBob2.ultimo_remetente_id, 4);
  assert.equal(doBob2.ultima_mensagem, "oi Eve 2");

  E.s.emit("marcar_lidas", { outroId: 4 });
  assert.ok(await ate(() => E.c.lidas.some((l) => l.outroId === 4)));
  lista = await requisicao("/usuarios/usuarios-online", { cookie: eve.cookie });
  assert.equal(lista.dados.find((u) => u.id === 4).nao_lidas, 0);

  B2.s.disconnect();
  assert.ok(await ate(() => E.c.presenca.some((p) => p.id === 4 && p.online === false)));
});

// ---------- grupos ----------
test("grupos: criação, mensagens só para membros e histórico protegido", async () => {
  const bob = await login("bob@t.com");
  const carol = await login("carol@t.com");
  const eve = await login("eve@t.com");
  const bob2 = await login("bob2@t.com");
  const B = await conectar(bob.cookie);
  const C = await conectar(carol.cookie);
  const E = await conectar(eve.cookie);

  const poucos = await requisicao("/grupos", { method: "POST", cookie: bob.cookie, body: { nome: "Pequeno", membros: [2] } });
  assert.equal(poucos.status, 400);

  const criado = await requisicao("/grupos", { method: "POST", cookie: bob.cookie, body: { nome: "Batalhão das Runas", membros: [2, 4, 7] } });
  assert.equal(criado.status, 201, JSON.stringify(criado.dados));
  assert.equal(criado.dados.id, 1);
  const grupoId = criado.dados.id;
  await esperar(300);

  // XP de grupo: quem cria ganha 40; quem entra ganha 15 (uma vez por grupo)
  assert.ok(await ate(async () => (await requisicao("/usuarios/me", { cookie: carol.cookie })).dados.xp >= 15), "membro ganha XP ao entrar");
  const xpBob = (await requisicao("/usuarios/me", { cookie: bob.cookie })).dados.xp;
  assert.ok(xpBob >= 40, `criador ganha XP (tem ${xpBob})`);

  const cid = randomUUID();
  B.s.emit("enviar_mensagem_grupo", { clientId: cid, grupoId, conteudo: "olá grupo" });
  const intruso = randomUUID();
  E.s.emit("enviar_mensagem_grupo", { clientId: intruso, grupoId, conteudo: "entrei?" });
  assert.ok(await ate(() => C.c.grupo.some((m) => m.clientId === cid) && E.c.erros.some((e) => e.clientId === intruso)));
  await esperar(300);

  assert.equal(C.c.grupo.filter((m) => m.clientId === cid).length, 1, "membro recebe 1x");
  assert.equal(B.c.grupo.filter((m) => m.clientId === cid).length, 1, "remetente recebe confirmação 1x");
  assert.ok(!E.c.grupo.some((m) => m.clientId === cid), "não membro não recebe");
  assert.match(E.c.erros.find((e) => e.clientId === intruso).mensagem, /não participa/);

  assert.equal((await requisicao(`/grupos/${grupoId}/mensagens`, { cookie: eve.cookie })).status, 403);
  const hist = await requisicao(`/grupos/${grupoId}/mensagens`, { cookie: bob2.cookie });
  assert.equal(hist.status, 200);
  assert.equal(hist.dados.length, 1);
  assert.equal(hist.dados[0].remetenteNome, "Bob");

  const lista = await requisicao("/grupos", { cookie: carol.cookie });
  assert.deepEqual(lista.dados.map((g) => g.nome), ["Batalhão das Runas"]);
  assert.deepEqual(lista.dados[0].membros.map((m) => m.id).sort(), [1, 2, 4, 7]);
});

// ---------- XP ----------
test("XP: controlado pelo servidor, com limites", async () => {
  const carol = await login("carol@t.com");
  const xpInicial = (await requisicao("/usuarios/me", { cookie: carol.cookie })).dados.xp;
  const ganhos = [];
  for (let i = 0; i < 7; i++) {
    ganhos.push((await requisicao("/usuarios/xp", { method: "POST", cookie: carol.cookie, body: { evento: "busca_mapa" } })).dados.concedido);
  }
  assert.deepEqual(ganhos, [10, 10, 10, 10, 10, 0, 0]);

  assert.equal((await requisicao("/usuarios/xp", { method: "POST", cookie: carol.cookie, body: { evento: "mensagem" } })).status, 400);
  assert.equal((await requisicao("/usuarios/xp", { method: "POST", cookie: carol.cookie, body: { evento: "favoritos_completos" } })).status, 400);

  await requisicao("/usuarios/favoritos", { method: "PUT", cookie: carol.cookie, body: { favoritos: ["catan", "dd", "war"] } });
  const bonus1 = await requisicao("/usuarios/xp", { method: "POST", cookie: carol.cookie, body: { evento: "favoritos_completos" } });
  const bonus2 = await requisicao("/usuarios/xp", { method: "POST", cookie: carol.cookie, body: { evento: "favoritos_completos" } });
  assert.equal(bonus1.dados.concedido, 50);
  assert.equal(bonus2.dados.concedido, 0, "bônus único");

  const imp1 = await requisicao("/usuarios/xp/importar", { method: "POST", cookie: carol.cookie, body: { xp: 99999 } });
  const imp2 = await requisicao("/usuarios/xp/importar", { method: "POST", cookie: carol.cookie, body: { xp: 100 } });
  assert.equal(imp1.dados.importado, 500, "importação com teto");
  assert.equal(imp2.dados.importado, 0, "importação única");
  const me = await requisicao("/usuarios/me", { cookie: carol.cookie });
  assert.equal(me.dados.xp - xpInicial, 50 + 50 + 500);
});

test("XP: no chat só respostas rendem XP (e a conversa nova dá bônus aos dois)", async () => {
  const eve = await login("eve@t.com");
  const bob2 = await login("bob2@t.com");
  const E = await conectar(eve.cookie);
  const B = await conectar(bob2.cookie);
  const xpDe = async (u) => (await requisicao("/usuarios/me", { cookie: u.cookie })).dados.xp;

  // Eve manda a primeira (pode ou não ser resposta a algo antigo) e depois mais duas seguidas
  enviar(E.s, 4, "oi");
  assert.ok(await ate(() => B.c.msgs.length >= 1));
  await esperar(2500); // o XP é concedido em segundo plano; espera assentar
  const eveAntes = await xpDe(eve);
  enviar(E.s, 4, "tudo bem?");
  enviar(E.s, 4, "bora jogar?");
  assert.ok(await ate(() => B.c.msgs.length >= 3));
  await esperar(1500);
  assert.equal(await xpDe(eve), eveAntes, "mensagens seguidas sem resposta não rendem XP");

  // Bob2 responde: ganha o XP da mensagem (e o bônus de conversa nova, se for a primeira vez do par)
  const bobAntes = await xpDe(bob2);
  enviar(B.s, 3, "bora!");
  assert.ok(await ate(async () => (await xpDe(bob2)) >= bobAntes + 5), "resposta rende XP");

  // Eve responde de volta: agora conta
  enviar(E.s, 4, "fechado");
  assert.ok(await ate(async () => (await xpDe(eve)) >= eveAntes + 5), "responder rende XP");
});

test("XP: visita do dia com sequência", async () => {
  const bob2 = await login("bob2@t.com");
  const v1 = await requisicao("/usuarios/xp", { method: "POST", cookie: bob2.cookie, body: { evento: "visita_diaria" } });
  const v2 = await requisicao("/usuarios/xp", { method: "POST", cookie: bob2.cookie, body: { evento: "visita_diaria" } });
  assert.equal(v1.dados.concedido, 20, "primeiro dia vale 20");
  assert.equal(v2.dados.concedido, 0, "1 vez por dia");
  const hoje = await requisicao("/usuarios/xp/hoje", { cookie: bob2.cookie });
  assert.equal(hoje.dados.sequencia, 1);
  assert.equal(hoje.dados.eventos.visita_diaria.feitos, 1);
  assert.equal(hoje.dados.eventos.conversa_nova, undefined, "eventos por pessoa ficam fora do progresso do dia");
  assert.equal((await requisicao("/usuarios/xp", { method: "POST", cookie: bob2.cookie, body: { evento: "conversa_nova" } })).status, 400, "cliente não pede XP social");
});

// ---------- perfil ----------
test("perfil: bio salva, avatar validado", async () => {
  const bob2 = await login("bob2@t.com");
  const ok = await requisicao("/usuarios/perfil-update", { method: "PUT", cookie: bob2.cookie, body: { nome: "Bob Dois", bio: "Bardo", jogos: "D&D", avatar: null } });
  assert.equal(ok.status, 200);
  assert.equal(ok.dados.usuario.bio, "Bardo");
  const ruim = await requisicao("/usuarios/perfil-update", { method: "PUT", cookie: bob2.cookie, body: { nome: "Bob", avatar: "javascript:alert(1)" } });
  assert.equal(ruim.status, 400);
});

// ---------- logout ----------
test("logout revoga a sessão e fecha os sockets", async () => {
  const eve = await login("eve@t.com");
  const E = await conectar(eve.cookie);
  const r = await requisicao("/usuarios/logout", { method: "POST", cookie: eve.cookie });
  assert.equal(r.status, 200);
  assert.ok(await ate(() => E.c.expirou));
  assert.equal((await requisicao("/usuarios/me", { cookie: eve.cookie })).status, 401, "token antigo não vale mais");
  assert.equal((await conectar(eve.cookie)).ok, false);
});

// ---------- economia de cota ----------
test("cache: lista de conversas, sessões e login não gastam leituras do Firestore", async () => {
  const leituras = async () => (await (await fetch(API + "/health")).json()).firestore.leituras;
  const carol = await login("carol@t.com");
  // Espera os listeners do cache terminarem de receber as gravações dos testes anteriores
  let antes = await leituras();
  for (let estavel = 0; estavel < 4; ) {
    await esperar(500);
    const agora = await leituras();
    estavel = agora === antes ? estavel + 1 : 0;
    antes = agora;
  }

  for (let i = 0; i < 5; i++) {
    assert.equal((await requisicao("/usuarios/usuarios-online", { cookie: carol.cookie })).status, 200);
    assert.equal((await requisicao("/usuarios/me", { cookie: carol.cookie })).status, 200);
    assert.equal((await requisicao("/grupos", { cookie: carol.cookie })).status, 200);
  }
  await login("bob@t.com");
  const { s, ok } = await conectar(carol.cookie);
  assert.equal(ok, true);
  s.emit("marcar_lidas", { outroId: 5 }); // conversa sem não lidas: nenhuma operação
  await esperar(500);

  assert.equal(await leituras(), antes, "nenhuma leitura extra no banco");
});

test("limitador: com a cota esgotada, recusa com mensagem clara e mantém login e logout", async () => {
  const porta = PORTA_API + 1;
  const api2 = `http://localhost:${porta}`;
  const outro = spawn(process.execPath, ["src/app.js"], {
    cwd: RAIZ,
    env: { ...process.env, PORT: String(porta), FIRESTORE_PREFIXO: PREFIXO, JWT_SECRET: SEGREDO, FIRESTORE_COTA_ESCRITAS: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  try {
    assert.ok(await ate(async () => {
      try {
        return (await fetch(api2 + "/health")).ok;
      } catch {
        return false;
      }
    }, 20000));

    const pedir = (caminho, opcoes = {}) =>
      fetch(api2 + caminho, {
        method: opcoes.method || "GET",
        headers: { "X-RPG-Client": "1", "Content-Type": "application/json", ...(opcoes.cookie ? { Cookie: opcoes.cookie } : {}) },
        body: opcoes.body ? JSON.stringify(opcoes.body) : undefined,
      });

    // Login continua funcionando (lê do cache)
    const r = await pedir("/usuarios/login", { method: "POST", body: { email: "bob2@t.com", senha: "123456" } });
    assert.equal(r.status, 200);
    const cookie = r.headers.getSetCookie().find((c) => c.startsWith("rpg_token=")).split(";")[0];

    // Cadastro e alteração de perfil: recusados com a mensagem do limitador
    const cadastro = await pedir("/usuarios/cadastro", { method: "POST", body: { nome: "Zed", email: "zed@t.com", senha: "abcdefgh" } });
    assert.equal(cadastro.status, 503);
    assert.match((await cadastro.json()).error, /limite diário/);

    // Mensagem: recusada pelo socket com a mesma explicação
    const s = ioClient(api2, { transports: ["websocket"], reconnection: false, extraHeaders: { Cookie: cookie } });
    sockets.push(s);
    const erros = [];
    s.on("erro_mensagem", (e) => erros.push(e));
    await new Promise((resolve) => s.on("connect", resolve));
    s.emit("enviar_mensagem", { clientId: randomUUID(), destinatarioId: 2, conteudo: "sem cota" });
    assert.ok(await ate(() => erros.length > 0));
    assert.match(erros[0].mensagem, /limite diário/);

    // Logout sempre conclui
    assert.equal((await pedir("/usuarios/logout", { method: "POST", cookie })).status, 200);
    assert.equal((await pedir("/usuarios/me", { cookie })).status, 401, "sessão revogada mesmo sem gravar no banco");
  } finally {
    outro.kill();
  }
});

// ---------- robustez ----------
test("payloads inválidos não derrubam o servidor e erros não vazam detalhes", async () => {
  const bob = await login("bob@t.com");
  const { s } = await conectar(bob.cookie);
  for (const evento of ["enviar_mensagem", "enviar_mensagem_grupo", "digitando", "parou_digitar", "marcar_lidas", "join"]) {
    for (const lixo of [null, undefined, 42, "x", [], {}, { destinatarioId: {} }]) s.emit(evento, lixo);
  }
  await esperar(1500);
  assert.equal((await fetch(API + "/health")).status, 200);

  const malformado = await fetch(API + "/usuarios/login", { method: "POST", headers: { "Content-Type": "application/json", "X-RPG-Client": "1" }, body: "{ruim" });
  const corpo = await malformado.text();
  assert.equal(malformado.status, 400);
  assert.doesNotMatch(corpo, /node_modules|at |\\/);
  assert.equal((await fetch(API + "/health")).headers.get("x-powered-by"), null);
  assert.doesNotMatch(servidor.saida, /eyJ[A-Za-z0-9_-]{10,}/, "tokens nunca aparecem nos logs");
});

// ---------- regressão da auditoria de segurança ----------
test("auditoria: proxy de avatar exige login", async () => {
  const anonimo = await requisicao("/avatar/rpg?raca=elf&classe=wizard&semente=1");
  assert.equal(anonimo.status, 401, "visitante anônimo não pode consumir a cota de imagens do servidor");
  const bob = await login("bob@t.com");
  const invalido = await requisicao("/avatar/rpg?raca=../../etc&classe=wizard&semente=1", { cookie: bob.cookie });
  assert.equal(invalido.status, 400, "só raças e classes da lista fixa (sem injeção no prompt/URL)");
});

test("auditoria: Socket.IO recusa conexões vindas de sites não autorizados", async () => {
  const bob = await login("bob@t.com");
  const conectarComOrigem = (origem) => new Promise((resolve) => {
    const s = ioClient(API, { transports: ["websocket"], reconnection: false, extraHeaders: { Cookie: bob.cookie, Origin: origem } });
    sockets.push(s);
    s.on("connect", () => resolve(true));
    s.on("connect_error", () => resolve(false));
  });
  assert.equal(await conectarComOrigem("https://site-malicioso.example"), false, "origem estranha é recusada mesmo com cookie válido");
  assert.equal(await conectarComOrigem("http://localhost:5173"), true, "origem do próprio site continua funcionando");
});

test("auditoria: o socket informa a identidade real da sessão", async () => {
  const carol = await login("carol@t.com");
  const id = await new Promise((resolve) => {
    const s = ioClient(API, { transports: ["websocket"], reconnection: false, autoConnect: false, extraHeaders: { Cookie: carol.cookie } });
    sockets.push(s);
    s.on("identidade", (d) => resolve(d?.id));
    s.on("connect_error", () => resolve(null));
    s.connect();
  });
  assert.equal(id, carol.usuario.id, "a aba descobre de quem é o cookie e não mistura contas");
});

test("auditoria: /jogos é público e só aceita filtros válidos; rotas privadas exigem login", async () => {
  const filtroInvalido = await requisicao("/jogos?categoria=__proto__&busca=" + encodeURIComponent("<script>alert(1)</script>"));
  assert.equal(filtroInvalido.status, 200);
  assert.equal(filtroInvalido.dados.total, 0, "categoria inválida é ignorada e a busca é só texto");
  for (const rota of ["/usuarios/me", "/usuarios/usuarios-online", "/usuarios/xp/hoje", "/grupos", "/usuarios/historico/1/2"]) {
    assert.equal((await requisicao(rota)).status, 401, `${rota} sem login`);
  }
});

// ---------- recuperação de senha e confirmação de e-mail ----------
// Sem SMTP nos testes, o servidor (fora de produção) escreve o link no log: o teste lê o token de lá
const ultimoToken = async (tipo, email) => {
  let token = null;
  await ate(() => {
    const linhas = servidor.saida.split("\n").map((l, i, todas) => [l, todas[i + 1] || ""]);
    const achada = linhas.reverse().find(([l]) => l.includes(`link de ${tipo} para ${email}`));
    token = achada ? decodeURIComponent(/token=([^\s]+)/.exec(achada[1])?.[1] || "") : null;
    return Boolean(token);
  }, 5000);
  return token;
};

test("recuperação de senha: resposta neutra, link de uso único e sessões encerradas", async () => {
  const neutro = await requisicao("/usuarios/esqueci-senha", { method: "POST", body: { email: "naoexiste@t.com" } });
  const real = await requisicao("/usuarios/esqueci-senha", { method: "POST", body: { email: "eve@t.com" } });
  assert.equal(neutro.status, 200);
  assert.equal(real.status, 200);
  assert.equal(neutro.dados.message, real.dados.message, "não revela se o e-mail tem conta");

  const sessaoAntiga = await login("eve@t.com");
  const token = await ultimoToken("recuperação de senha", "eve@t.com");
  assert.ok(token, "link de recuperação gerado");
  const salvo = (await col.usuarios().doc("3").get()).data();
  assert.ok(salvo.resetHash && !String(salvo.resetHash).includes(token.split(".")[1]), "banco guarda só o hash do token");

  const curta = await requisicao("/usuarios/redefinir-senha", { method: "POST", body: { token, senha: "1234567" } });
  assert.equal(curta.status, 400, "nova senha também precisa de 8+ caracteres");
  const adulterado = await requisicao("/usuarios/redefinir-senha", { method: "POST", body: { token: token.slice(0, -2) + "xx", senha: "novaSenha123" } });
  assert.equal(adulterado.status, 400, "token adulterado é recusado");
  const outroUsuario = await requisicao("/usuarios/redefinir-senha", { method: "POST", body: { token: "1." + token.split(".")[1], senha: "novaSenha123" } });
  assert.equal(outroUsuario.status, 400, "token de um usuário não serve para outro");

  const ok = await requisicao("/usuarios/redefinir-senha", { method: "POST", body: { token, senha: "novaSenha123" } });
  assert.equal(ok.status, 200);
  assert.equal((await requisicao("/usuarios/me", { cookie: sessaoAntiga.cookie })).status, 401, "sessões antigas são encerradas");
  const reuso = await requisicao("/usuarios/redefinir-senha", { method: "POST", body: { token, senha: "outraSenha123" } });
  assert.equal(reuso.status, 400, "link só funciona uma vez");

  assert.equal((await requisicao("/usuarios/login", { method: "POST", body: { email: "eve@t.com", senha: "123456" } })).status, 401, "senha antiga deixa de valer");
  await login("eve@t.com", "novaSenha123");
});

test("confirmação de e-mail: cadastro envia link e o link confirma uma única vez", async () => {
  const cad = await requisicao("/usuarios/cadastro", { method: "POST", body: { nome: "Gil", email: "gil@t.com", senha: "senhaForte1" } });
  assert.equal(cad.status, 201);
  const gil = await login("gil@t.com", "senhaForte1");
  assert.equal(gil.usuario.emailVerificado, false, "conta nova começa sem confirmação");

  const token = await ultimoToken("confirmação", "gil@t.com");
  assert.ok(token, "e-mail de confirmação gerado no cadastro");
  assert.equal((await requisicao("/usuarios/confirmar-email", { method: "POST", body: { token: "lixo" } })).status, 400);
  assert.equal((await requisicao("/usuarios/confirmar-email", { method: "POST", body: { token } })).status, 200);
  assert.equal((await requisicao("/usuarios/me", { cookie: gil.cookie })).dados.emailVerificado, true);
  assert.equal((await requisicao("/usuarios/confirmar-email", { method: "POST", body: { token } })).status, 400, "link só funciona uma vez");
  assert.equal((await requisicao("/usuarios/reenviar-confirmacao", { method: "POST", cookie: gil.cookie })).status, 400, "já confirmado");
  assert.equal((await requisicao("/usuarios/reenviar-confirmacao", { method: "POST" })).status, 401, "reenvio exige login");
});

// ---------- passe temporário do chat (produção: site e servidor em domínios diferentes) ----------
test("passe de socket: abre o chat sem cookie e não se confunde com a sessão", async () => {
  const bob = await login("bob@t.com");
  assert.equal((await requisicao("/usuarios/socket-token")).status, 401, "passe exige login");
  const { dados } = await requisicao("/usuarios/socket-token", { cookie: bob.cookie });
  assert.ok(dados.token, "passe emitido");

  const conectarComAuth = (auth) => new Promise((resolve) => {
    const s = ioClient(API, { transports: ["websocket"], reconnection: false, auth });
    sockets.push(s);
    s.on("connect", () => resolve(true));
    s.on("connect_error", () => resolve(false));
  });
  assert.equal(await conectarComAuth({ token: dados.token }), true, "passe válido conecta sem cookie");
  const tokenDaSessao = bob.cookie.split("=")[1];
  assert.equal(await conectarComAuth({ token: tokenDaSessao }), false, "token de sessão não vale como passe");
  assert.equal(await conectarComAuth({ token: dados.token.slice(0, -3) + "abc" }), false, "passe adulterado é recusado");
  assert.equal((await requisicao("/usuarios/me", { cookie: `rpg_token=${dados.token}` })).status, 401, "passe não vale como sessão");
});
