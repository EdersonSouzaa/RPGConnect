import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api, criarSocket, getUsuarioLogado, sessaoExpirada } from "../js/auth";
import { aplicarXP } from "../js/xp";
import "../styles/notification_system.css";

// Assets
import { Bell } from "lucide-react";

// Notificações de mensagens não lidas. A contagem oficial vem do servidor (mensagens.lida);
// o socket só atualiza em tempo real enquanto a tela está aberta.
const NotificationSystem = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // Uma entrada por remetente: { remetenteId, nome, conteudo, timestamp, count }
  const [notificacoes, setNotificacoes] = useState([]);
  const socketRef = useRef(null);

  const meuId = Number(getUsuarioLogado()?.id) || null;

  // 1. Estado inicial: conversas com mensagens não lidas
  useEffect(() => {
    if (!meuId) return;
    api("/usuarios/usuarios-online")
      .then((usuarios) =>
        setNotificacoes(
          usuarios
            .filter((u) => u.nao_lidas > 0)
            .map((u) => ({
              remetenteId: Number(u.id),
              nome: u.nome,
              conteudo: u.ultimo_remetente_id === meuId ? "Nova mensagem" : u.ultima_mensagem,
              timestamp: u.ultimo_horario,
              count: u.nao_lidas,
            }))
        )
      )
      .catch((err) => {
        if (err.status !== 401) console.error("❌ Erro ao carregar notificações:", err.message);
      });
  }, [meuId]);

  // 2. Socket em tempo real (autenticado pelo cookie; o servidor coloca o usuário na própria sala)
  useEffect(() => {
    if (!meuId) return;
    const s = criarSocket();
    socketRef.current = s;

    s.on("connect_error", (err) => {
      if (err.message === "nao_autorizado") sessaoExpirada();
    });
    s.on("sessao_expirada", sessaoExpirada);
    s.on("xp_atualizado", ({ xp, ganho } = {}) => aplicarXP(xp, ganho));

    s.on("receber_mensagem", (novaMsg) => {
      const remetenteId = Number(novaMsg.remetenteId);
      if (remetenteId === meuId) return; // mensagens enviadas por mim não notificam
      setNotificacoes((prev) => {
        const atual = prev.find((n) => n.remetenteId === remetenteId);
        const entrada = {
          remetenteId,
          nome: novaMsg.remetenteNome || atual?.nome || "Aventureiro",
          conteudo: novaMsg.conteudo,
          timestamp: novaMsg.timestamp,
          count: (atual?.count || 0) + 1,
        };
        return [entrada, ...prev.filter((n) => n.remetenteId !== remetenteId)];
      });
    });

    // Conversa lida (no chat ou em outra aba)
    s.on("mensagens_lidas", ({ outroId } = {}) =>
      setNotificacoes((prev) => prev.filter((n) => n.remetenteId !== Number(outroId)))
    );

    return () => {
      s.removeAllListeners();
      s.disconnect();
      socketRef.current = null;
    };
  }, [meuId]);

  const handleVerMensagem = (remetenteId) => {
    // O chat marca a conversa como lida ao abri-la
    navigate("/chat", { state: { autoSelectUserId: remetenteId } });
    setIsSidebarOpen(false);
  };

  const handleLimparTudo = () => {
    notificacoes.forEach((n) => socketRef.current?.emit("marcar_lidas", { outroId: n.remetenteId }));
    setNotificacoes([]);
  };

  const totalNotificacoes = notificacoes.reduce((total, n) => total + n.count, 0);

  return (
    <>
      {/* O ÍCONE (SINO) */}
      <button
        type="button"
        className="notif-bell-container"
        onClick={() => setIsSidebarOpen(true)}
        title="Notificações de mensagens"
        aria-label={totalNotificacoes > 0 ? `Notificações: ${totalNotificacoes} novas` : "Notificações de mensagens"}
      >
        <motion.div
          className="notif-bell-wrapper"
          animate={totalNotificacoes > 0 ? {
            rotate: [0, -15, 15, -15, 15, 0],
          } : {
            rotate: 0
          }}
          transition={totalNotificacoes > 0 ? {
            repeat: Infinity,
            duration: 0.6,
            ease: "easeInOut"
          } : {
            duration: 0.3
          }}
        >
          <Bell className="notif-bell-img" strokeWidth={1.8} aria-hidden="true" />
          <AnimatePresence>
            {totalNotificacoes > 0 && (
              <motion.span
                className="notif-badge"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
              >
                {totalNotificacoes}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </button>

      {/* SIDEBAR (VIA PORTAL) */}
      {ReactDOM.createPortal(
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                className="notif-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSidebarOpen(false)}
              />
              <motion.aside
                className="notif-sidebar"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
              >
                <div className="notif-sidebar-header">
                  <h3>Notificações</h3>
                  <button className="notif-close-btn" onClick={() => setIsSidebarOpen(false)}>&times;</button>
                </div>

                <div className="notif-sidebar-content">
                  {notificacoes.length === 0 ? (
                    <div className="notif-empty">
                      <p>Sua jornada está tranquila por enquanto...</p>
                    </div>
                  ) : (
                    <div className="notif-list">
                      {notificacoes.map((notif) => (
                        <motion.div
                          key={notif.remetenteId}
                          className="notif-item"
                          whileHover={{ x: -5, backgroundColor: "rgba(189, 131, 242, 0.1)" }}
                          onClick={() => handleVerMensagem(notif.remetenteId)}
                        >
                          <div className="notif-item-avatar">
                            {notif.nome?.charAt(0).toUpperCase() || "A"}
                            {notif.count > 1 && <span className="notif-item-count">{notif.count}</span>}
                          </div>
                          <div className="notif-item-info">
                            <span className="notif-item-user">{notif.nome || "Aventureiro"}</span>
                            <p className="notif-item-text">{notif.conteudo}</p>
                            <span className="notif-item-time">
                              {notif.timestamp ? new Date(notif.timestamp).toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' }) : ""}
                            </span>
                          </div>
                          <div className="notif-item-sword">⚔️</div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>

                {notificacoes.length > 0 && (
                  <div className="notif-sidebar-footer">
                    <button className="notif-clear-btn" onClick={handleLimparTudo}>Limpar Tudo</button>
                  </div>
                )}
              </motion.aside>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default NotificationSystem;
