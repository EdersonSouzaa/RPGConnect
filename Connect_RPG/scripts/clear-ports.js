import { execSync } from "child_process";

// Libera as portas do projeto antes de "npm run dev", encerrando apenas processos Node
// que estejam ESCUTANDO exatamente nessas portas (nunca conexões de saída nem outros programas).
const PORTAS = [5173, 8080];

const executar = (comando) => {
  try {
    return execSync(comando, { stdio: ["ignore", "pipe", "ignore"] }).toString();
  } catch {
    return "";
  }
};

// PIDs em LISTEN na porta exata (Windows: netstat; Linux/macOS: lsof)
const pidsEscutando = (porta) => {
  if (process.platform === "win32") {
    return executar("netstat -ano -p tcp")
      .split(/\r?\n/)
      .map((linha) => linha.trim().split(/\s+/))
      .filter((p) => p[0] === "TCP" && p[3] === "LISTENING" && p[1].endsWith(`:${porta}`))
      .map((p) => p[4]);
  }
  return executar(`lsof -nP -iTCP:${porta} -sTCP:LISTEN -t`).split(/\s+/).filter(Boolean);
};

const nomeDoProcesso = (pid) => {
  if (process.platform === "win32") {
    const linha = executar(`tasklist /FI "PID eq ${pid}" /FO CSV /NH`).trim();
    return (linha.split(",")[0] || "").replace(/"/g, "").toLowerCase();
  }
  return executar(`ps -p ${pid} -o comm=`).trim().toLowerCase();
};

console.log(`🧹 Verificando portas ${PORTAS.join(", ")}...`);

for (const porta of PORTAS) {
  for (const pid of new Set(pidsEscutando(porta))) {
    if (!/^\d+$/.test(pid) || pid === "0" || Number(pid) === process.pid) continue;
    const nome = nomeDoProcesso(pid);
    if (!/^node(\.exe)?$/.test(nome)) {
      console.warn(`⚠️ A porta ${porta} está em uso por "${nome || "desconhecido"}" (PID ${pid}). Encerre-o manualmente.`);
      continue;
    }
    console.log(`🔫 Encerrando processo Node ${pid} na porta ${porta}`);
    executar(process.platform === "win32" ? `taskkill /F /PID ${pid}` : `kill ${pid}`);
  }
}

console.log("✅ Portas verificadas!");
