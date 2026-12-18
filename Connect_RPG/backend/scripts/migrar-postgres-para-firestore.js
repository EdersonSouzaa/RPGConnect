// Copia os dados do PostgreSQL antigo para o Firestore.
//
// Uso (dentro de Connect_RPG/backend):
//   npm run migrar:firestore -- --simular   (só lê e mostra o que seria copiado)
//   npm run migrar:firestore                (copia de verdade)
//
// Lê a conexão do PostgreSQL de DB_HOST, DB_PORT, DB_NAME, DB_USER e DB_PASSWORD (backend/.env)
// e grava no projeto Firebase configurado (backend/serviceAccountKey.json).
// Funciona com o schema original e com o schema atualizado. Pode ser executado mais de uma vez:
// os documentos têm ids determinísticos e são sobrescritos, sem duplicar nada.
import "../src/config/env.js";
import pg from "pg";
import bcrypt from "bcryptjs";
import { col, db, projectId, Timestamp, chaveConversa } from "../src/config/firebase.js";

const SIMULAR = process.argv.includes("--simular");
const BCRYPT = /^\$2[aby]\$\d\d\$/;
const LOTE = 400;

const pgClient = new pg.Client({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Grava em lotes (o Firestore aceita até 500 operações por lote)
async function gravar(operacoes, descricao) {
  if (SIMULAR) {
    console.log(`   [simulação] ${operacoes.length} documento(s) de ${descricao}`);
    return;
  }
  for (let i = 0; i < operacoes.length; i += LOTE) {
    const lote = db.batch();
    operacoes.slice(i, i + LOTE).forEach(([ref, dados]) => lote.set(ref, dados));
    await lote.commit();
  }
  console.log(`   ✅ ${operacoes.length} documento(s) de ${descricao}`);
}

const colunasDe = async (tabela) => {
  const r = await pgClient.query(
    "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1",
    [tabela]
  );
  return Object.fromEntries(r.rows.map((c) => [c.column_name, c.data_type]));
};

// Horário sem fuso foi gravado como UTC pelas versões antigas do app
const expressaoHorario = (tipo) =>
  tipo === "timestamp without time zone" ? `("timestamp" AT TIME ZONE 'UTC')` : `"timestamp"`;

const ts = (valor) => (valor ? Timestamp.fromDate(new Date(valor)) : Timestamp.now());

async function migrarUsuarios() {
  const c = await colunasDe("usuarios");
  if (!c.id) throw new Error("Tabela 'usuarios' não encontrada no PostgreSQL.");
  const r = await pgClient.query("SELECT * FROM usuarios ORDER BY id");
  const ops = [];
  const emailsUsados = new Map();
  let senhasConvertidas = 0;

  for (const u of r.rows) {
    const email = String(u.email || "").trim().toLowerCase();
    let senha = u.senha || "";
    if (!BCRYPT.test(senha)) {
      senha = await bcrypt.hash(senha, 10);
      senhasConvertidas++;
    }
    ops.push([
      col.usuarios().doc(String(u.id)),
      {
        nome: u.nome || "Aventureiro",
        email,
        senha,
        jogos: u.jogos ?? null,
        avatar: u.avatar ?? null,
        bio: u.bio ?? null,
        xp: Number(u.xp) || 0,
        xpImportado: Boolean(u.xp_importado),
        favoritos: Array.isArray(u.favoritos) ? u.favoritos : [],
        tokenVersion: Number(u.token_version) || 0,
        criadoEm: Timestamp.now(),
      },
    ]);
    // Contas antigas com o mesmo e-mail em caixas diferentes: o login fica com a de menor id
    if (email && !emailsUsados.has(email)) emailsUsados.set(email, u.id);
    else if (email) console.warn(`   ⚠️ E-mail repetido (${email}): a conta ${u.id} não poderá fazer login; a conta ${emailsUsados.get(email)} mantém o acesso.`);
  }
  emailsUsados.forEach((usuarioId, email) => ops.push([col.emails().doc(email), { usuarioId }]));

  const maxId = r.rows.reduce((m, u) => Math.max(m, u.id), 0);
  ops.push([col.contadores().doc("usuarios"), { valor: maxId }]);
  await gravar(ops, `usuários (${r.rowCount}) + índice de e-mails (${emailsUsados.size})`);
  if (senhasConvertidas) console.log(`   🔒 ${senhasConvertidas} senha(s) em texto puro convertida(s) para bcrypt`);
}

async function migrarMensagens() {
  const c = await colunasDe("mensagens");
  if (!c.remetente_id) return console.log("   (sem tabela 'mensagens')");
  const r = await pgClient.query(`
    SELECT ${c.id ? "id" : "row_number() OVER (ORDER BY \"timestamp\")"} AS id_pg,
           remetente_id, destinatario_id, conteudo,
           ${c.client_id ? "client_id" : "NULL AS client_id"},
           ${c.lida ? "lida" : "true AS lida"},
           ${expressaoHorario(c.timestamp)} AS horario
    FROM mensagens
    WHERE remetente_id IS NOT NULL AND destinatario_id IS NOT NULL
    ORDER BY horario, id_pg`);

  const ops = [];
  const conversas = new Map();
  for (const m of r.rows) {
    const remetenteId = Number(m.remetente_id);
    const destinatarioId = Number(m.destinatario_id);
    const clientId = m.client_id || `pg-${m.id_pg}`;
    const conversa = chaveConversa(remetenteId, destinatarioId);
    const horario = ts(m.horario);
    ops.push([
      col.mensagens().doc(`${remetenteId}_${clientId}`),
      { remetenteId, destinatarioId, conversa, conteudo: m.conteudo ?? "", clientId, timestamp: horario },
    ]);

    // Resumo da conversa: a última mensagem (ordem cronológica) e as não lidas de cada participante
    const resumo = conversas.get(conversa) || {
      participantes: [remetenteId, destinatarioId].sort((a, b) => a - b),
      naoLidas: {},
    };
    Object.assign(resumo, { ultimaMensagem: m.conteudo ?? "", ultimoHorario: horario, ultimoRemetenteId: remetenteId });
    if (m.lida === false) resumo.naoLidas[destinatarioId] = (resumo.naoLidas[destinatarioId] || 0) + 1;
    conversas.set(conversa, resumo);
  }
  conversas.forEach((resumo, chave) => ops.push([col.conversas().doc(chave), resumo]));
  await gravar(ops, `mensagens privadas (${r.rowCount}) + resumos de conversa (${conversas.size})`);
}

async function migrarGrupos() {
  const c = await colunasDe("grupos");
  if (!c.id) return console.log("   (sem tabela 'grupos')");
  const g = await pgClient.query(`
    SELECT g.id, g.nome, g.criador_id, g.criado_em, array_agg(m.usuario_id ORDER BY m.usuario_id) AS membros
    FROM grupos g JOIN grupo_membros m ON m.grupo_id = g.id
    GROUP BY g.id ORDER BY g.id`);
  const ops = g.rows.map((x) => [
    col.grupos().doc(String(x.id)),
    { nome: x.nome, criadorId: Number(x.criador_id), membros: x.membros.map(Number), criadoEm: ts(x.criado_em) },
  ]);
  ops.push([col.contadores().doc("grupos"), { valor: g.rows.reduce((m, x) => Math.max(m, x.id), 0) }]);

  const msgs = await pgClient.query(`SELECT * FROM mensagens_grupo ORDER BY "timestamp", id`);
  for (const m of msgs.rows) {
    const clientId = m.client_id || `pg-${m.id}`;
    ops.push([
      col.mensagensGrupo().doc(`${m.remetente_id}_${clientId}`),
      { grupoId: Number(m.grupo_id), remetenteId: Number(m.remetente_id), conteudo: m.conteudo, clientId, timestamp: ts(m.timestamp) },
    ]);
  }
  await gravar(ops, `grupos (${g.rowCount}) + mensagens de grupo (${msgs.rowCount})`);
}

async function migrarXP() {
  const c = await colunasDe("xp_eventos");
  if (!c.usuario_id) return console.log("   (sem tabela 'xp_eventos')");
  const r = await pgClient.query("SELECT usuario_id, evento, to_char(dia, 'YYYY-MM-DD') AS dia, quantidade FROM xp_eventos");
  const ops = r.rows.map((e) => {
    const dia = e.dia === "1970-01-01" ? "sempre" : e.dia; // eventos únicos
    return [
      col.xpEventos().doc(`${e.usuario_id}_${e.evento}_${dia}`),
      { usuarioId: Number(e.usuario_id), evento: e.evento, dia, quantidade: Number(e.quantidade) },
    ];
  });
  await gravar(ops, `eventos de XP (${r.rowCount})`);
}

try {
  console.log(`🚚 PostgreSQL (${process.env.DB_NAME}@${process.env.DB_HOST || "localhost"}) → Firestore (projeto ${projectId})${SIMULAR ? " [SIMULAÇÃO]" : ""}`);
  await pgClient.connect();
  console.log("1/4 Usuários");
  await migrarUsuarios();
  console.log("2/4 Mensagens privadas");
  await migrarMensagens();
  console.log("3/4 Grupos");
  await migrarGrupos();
  console.log("4/4 XP");
  await migrarXP();
  console.log(SIMULAR ? "✅ Simulação concluída (nada foi gravado)." : "✅ Migração concluída.");
} catch (err) {
  const codigo = err.code || err.errors?.[0]?.code;
  const local = `${process.env.DB_HOST || "localhost"}:${process.env.DB_PORT || 5432}`;
  const motivo =
    codigo === "ECONNREFUSED" ? `não há PostgreSQL respondendo em ${local}. Rode este comando na máquina onde o banco está, ou ajuste DB_HOST/DB_PORT em backend/.env.`
    : codigo === "28P01" ? "usuário ou senha do PostgreSQL incorretos (DB_USER/DB_PASSWORD em backend/.env)."
    : codigo === "3D000" ? `o banco "${process.env.DB_NAME}" não existe (DB_NAME em backend/.env).`
    : err.message || err.errors?.[0]?.message || String(codigo || err);
  console.error("❌ Migração interrompida:", motivo);
  process.exitCode = 1;
} finally {
  await pgClient.end().catch(() => {});
}
