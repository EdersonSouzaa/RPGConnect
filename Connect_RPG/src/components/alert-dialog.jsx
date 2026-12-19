import * as React from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";

// Estilos da Overlay (Fundo escuro) com animação
const overlayStyle = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  .rpg-alert-overlay {
    background-color: rgba(5, 5, 8, 0.75);
    backdrop-filter: blur(6px);
    position: fixed;
    inset: 0;
    z-index: 9999;
    animation: fadeIn 0.3s ease-out;
  }
`;

// Estilos do Conteúdo com animação de escala
const contentStyle = `
  @keyframes contentShow {
    from { opacity: 0; transform: translate(-50%, -48%) scale(0.96); }
    to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
  }
  .rpg-alert-content {
    background-color: var(--dp-noite-2, #14141c);
    color: var(--dp-branco, #fff);
    font-family: var(--dp-fonte, inherit);
    border-radius: var(--dp-raio-lg, 20px);
    box-shadow: 0 20px 50px rgba(0,0,0,0.6);
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 90vw;
    max-width: 400px;
    padding: 24px;
    z-index: 10000;
    border: 1px solid var(--dp-vidro-borda, #333);
    animation: contentShow 0.3s ease-out forwards;
  }
`;

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

export const AlertDialogContent = ({ children }) => (
  <AlertDialogPrimitive.Portal>
    <style>{overlayStyle + contentStyle}</style>
    <AlertDialogPrimitive.Overlay className="rpg-alert-overlay" />
    <AlertDialogPrimitive.Content className="rpg-alert-content">
      {children}
    </AlertDialogPrimitive.Content>
  </AlertDialogPrimitive.Portal>
);

export const AlertDialogHeader = ({ children }) => (
  <div style={{ marginBottom: "16px" }}>{children}</div>
);

export const AlertDialogTitle = ({ children }) => (
  <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: "bold", fontFamily: "inherit" }}>{children}</h2>
);

export const AlertDialogDescription = ({ children }) => (
  <p style={{ marginTop: "12px", color: "var(--dp-texto-2, #ccc)", fontSize: "0.95rem", lineHeight: "1.4" }}>{children}</p>
);

export const AlertDialogFooter = ({ children }) => (
  <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "24px" }}>
    {children}
  </div>
);

export const AlertDialogAction = AlertDialogPrimitive.Action;
export const AlertDialogCancel = AlertDialogPrimitive.Cancel;