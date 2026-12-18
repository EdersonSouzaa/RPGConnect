import "./env.js";
import { existsSync, readFileSync } from "fs";
import { fileURLToPath } from "url";
import { initializeApp, cert, applicationDefault, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import { contar } from "./cota.js";

// =====================================================
// CONEXÃO COM O FIRESTORE (firebase-admin)
// =====================================================
// O backend é o único cliente do banco. As credenciais vêm de uma chave de conta de serviço:
//   - FIREBASE_SERVICE_ACCOUNT_JSON: conteúdo JSON da chave (útil em hospedagens), ou
//   - FIREBASE_SERVICE_ACCOUNT: caminho do arquivo (padrão: backend/serviceAccountKey.json), ou
//   - GOOGLE_APPLICATION_CREDENTIALS / credenciais padrão do Google Cloud.
// Com FIRESTORE_EMULATOR_HOST definido, conecta ao emulador local.
const CAMINHO_PADRAO = fileURLToPath(new URL("../../serviceAccountKey.json", import.meta.url));

const carregarCredencial = () => {
  if (process.env.FIRESTORE_EMULATOR_HOST) return undefined;
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON));
  }
  const caminho = process.env.FIREBASE_SERVICE_ACCOUNT || CAMINHO_PADRAO;
  if (existsSync(caminho)) return cert(JSON.parse(readFileSync(caminho, "utf8")));
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return applicationDefault();
  throw new Error(
    "Credenciais do Firebase não encontradas. Gere uma chave em Configurações do projeto > Contas de serviço " +
      "e salve como backend/serviceAccountKey.json (ou defina FIREBASE_SERVICE_ACCOUNT)."
  );
};

export const projectId = process.env.FIREBASE_PROJECT_ID || "rpgconnect-f23fe";

const app = getApps()[0] || initializeApp({ credential: carregarCredencial(), projectId });

export const db = getFirestore(app);
db.settings({ ignoreUndefinedProperties: true });

// Prefixo opcional das coleções (ex: "teste_") para isolar testes no mesmo projeto
const PREFIXO = process.env.FIRESTORE_PREFIXO || "";
const nome = (colecao) => `${PREFIXO}${colecao}`;

export const col = {
  usuarios: () => db.collection(nome("usuarios")),
  emails: () => db.collection(nome("emails")),           // índice único de e-mails: emails/{email} -> { usuarioId }
  mensagens: () => db.collection(nome("mensagens")),
  conversas: () => db.collection(nome("conversas")),     // resumo por conversa: última mensagem e não lidas
  grupos: () => db.collection(nome("grupos")),
  mensagensGrupo: () => db.collection(nome("mensagensGrupo")),
  xpEventos: () => db.collection(nome("xpEventos")),
  contadores: () => db.collection(nome("contadores")),   // ids numéricos sequenciais (usuários e grupos)
};

export { FieldValue, Timestamp };

// Próximo id numérico de uma sequência (usuários e grupos são criados raramente)
export const proximoId = (sequencia, transacao) => {
  const ref = col.contadores().doc(sequencia);
  const executar = async (tx) => {
    const atual = await tx.get(ref);
    const valor = (atual.exists ? Number(atual.data().valor) : 0) + 1;
    tx.set(ref, { valor });
    return valor;
  };
  return transacao ? executar(transacao) : db.runTransaction(executar);
};

// Chave única de uma conversa privada entre dois usuários (independe da ordem)
export const chaveConversa = (a, b) => {
  const [x, y] = [Number(a), Number(b)].sort((m, n) => m - n);
  return `${x}_${y}`;
};

// Converte Timestamp do Firestore em ISO (UTC)
export const isoDe = (valor) => (valor?.toDate ? valor.toDate() : new Date(valor)).toISOString();

// Verifica a conexão na inicialização, com uma mensagem clara em caso de erro
export async function verificarConexao() {
  await col.contadores().limit(1).get();
  contar(1, 0);
}
