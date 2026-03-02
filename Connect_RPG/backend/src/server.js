// ... importações anteriores
import { db } from "./config/db.js"; 
import userRoutes from "./routes/usuarioRoutes.js";

// ... configurações de cors e express.json()

app.use("/usuarios", userRoutes); // Isso ativa todas as rotas acima

io.on("connection", (socket) => {
  console.log(`Usuário conectado: ${socket.id}`);

  // Forçamos o ID para String ao entrar na sala
  socket.on("join", (userId) => {
    if (userId) {
      const room = String(userId);
      socket.join(room);
      console.log(`Usuário ${room} monitorando mensagens.`);
    }
  });

  socket.on("enviar_mensagem", async (data) => {
    const { remetenteId, destinatarioId, conteudo } = data;

    try {
      // 1. Salva no Postgres
      await db.query(
        "INSERT INTO mensagens (remetente_id, destinatario_id, conteudo) VALUES ($1, $2, $3)",
        [remetenteId, destinatarioId, conteudo]
      );

      // 2. Envia para o destinatário (Forçando String no ID da sala)
      const targetRoom = String(destinatarioId);
      io.to(targetRoom).emit("receber_mensagem", data);
      
      console.log(`Mensagem de ${remetenteId} enviada para sala ${targetRoom}`);
    } catch (err) {
      console.error("Erro ao processar mensagem:", err);
    }
  });
});


// No seu server.js
socket.on("enviar_mensagem", async (data) => {
  console.log("---------------------------");
  console.log("RECEBI MENSAGEM DO FRONT:", data);
  
  const { remetenteId, destinatarioId, conteudo } = data;

  try {
    // Tente imprimir as salas ativas para ver se o destinatário está nela
    const salas = io.sockets.adapter.rooms;
    console.log(`Tentando enviar para a sala: ${destinatarioId}`);
    console.log("Salas ativas no momento:", Array.from(salas.keys()));

    await db.query(
      "INSERT INTO mensagens (remetente_id, destinatario_id, conteudo) VALUES ($1, $2, $3)",
      [remetenteId, destinatarioId, conteudo]
    );

    // O DESTINO FINAL:
    io.to(String(destinatarioId)).emit("receber_mensagem", data);
    console.log("MENSAGEM ENVIADA PELO SOCKET COM SUCESSO!");
  } catch (err) {
    console.error("ERRO NO BACKEND:", err);
  }
});