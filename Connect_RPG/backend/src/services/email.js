import nodemailer from "nodemailer";
import { config } from "../config/env.js";

// =====================================================
// ENVIO DE E-MAILS (confirmação de conta e recuperação de senha)
// =====================================================
// Em hospedagem que bloqueia SMTP (Render grátis), use APPS_SCRIPT_URL + APPS_SCRIPT_SEGREDO (Google Apps Script).
// Ou configure no backend/.env.local: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_REMETENTE
// e FRONTEND_URL (endereço do site, usado nos links). Qualquer SMTP serve (Gmail com senha de app,
// Brevo, Mailtrap, SendGrid...).
// Sem SMTP em desenvolvimento, o link é mostrado no console do servidor para testes.
// Em produção, sem SMTP, nada é enviado nem registrado (o link é um segredo).

// Só conta como configurado com servidor E senha (se houver usuário): com a senha ainda vazia,
// o desenvolvimento continua mostrando o link no console em vez de falhar no envio
const smtpConfigurado = () => Boolean(process.env.SMTP_HOST) && (!process.env.SMTP_USER || Boolean(process.env.SMTP_PASS));

let transporte = null;
const obterTransporte = () => {
  if (!transporte) {
    const porta = Number(process.env.SMTP_PORT) || 587;
    transporte = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: porta,
      secure: porta === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transporte;
};

export const urlDoSite = (caminho) => `${(process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "")}${caminho}`;

// Escapa texto vindo do usuário (o nome) antes de colocá-lo no HTML do e-mail
const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const modelo = ({ nome, titulo, texto, botao, link, rodape }) => `
<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;background:#0a0a0e;color:#f6f5f8;border-radius:16px">
  <h1 style="font-size:22px;margin:0 0 12px">${escapar(titulo)}</h1>
  <p style="color:#c9c7d1;line-height:1.6">Olá, ${escapar(nome)}! ${escapar(texto)}</p>
  <p style="margin:28px 0"><a href="${link}" style="background:#d9f45a;color:#0a0a0e;padding:14px 26px;border-radius:999px;text-decoration:none;font-weight:bold">${escapar(botao)}</a></p>
  <p style="color:#8f8c99;font-size:13px;line-height:1.5">${escapar(rodape)}</p>
  <p style="color:#8f8c99;font-size:12px">Se o botão não funcionar, copie este endereço no navegador:<br>${link}</p>
</div>`;

// Remetente "Nome <email>" -> { name, email }
const remetente = () => {
  const r = process.env.EMAIL_REMETENTE || process.env.SMTP_USER || "";
  const m = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(r);
  return m ? { name: m[1] || "RPGConnect", email: m[2] } : { name: "RPGConnect", email: r.trim() };
};

// Google Apps Script (HTTPS, porta 443): um script na conta Gmail do projeto envia o e-mail com o
// próprio Gmail (grátis, ~100/dia). Usado quando APPS_SCRIPT_URL existe: hospedagens grátis como o
// Render bloqueiam as portas de SMTP (25/465/587), mas não HTTPS. O segredo impede que outra pessoa
// use o script para mandar e-mails.
async function enviarPorAppsScript({ para, assunto, html }) {
  const resp = await fetch(process.env.APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "content-type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ segredo: process.env.APPS_SCRIPT_SEGREDO, para, assunto, html, nome: remetente().name }),
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
  });
  const corpo = await resp.json().catch(() => null);
  if (!resp.ok || !corpo?.ok) throw new Error(`Apps Script respondeu ${resp.status}: ${corpo?.erro || "resposta inválida"}`);
  return true;
}

async function enviar({ para, assunto, html, link, tipo }) {
  if (process.env.APPS_SCRIPT_URL) return enviarPorAppsScript({ para, assunto, html });
  if (!smtpConfigurado()) {
    if (!config.producao) console.log(`✉️  [dev] SMTP não configurado — link de ${tipo} para ${para}:\n    ${link}`);
    else console.error(`❌ SMTP não configurado: e-mail de ${tipo} não enviado.`);
    return false;
  }
  await obterTransporte().sendMail({
    from: process.env.EMAIL_REMETENTE || process.env.SMTP_USER,
    to: para,
    subject: assunto,
    html,
  });
  return true;
}

export const enviarConfirmacao = (usuario, token) => {
  const link = urlDoSite(`/confirmar-email?token=${encodeURIComponent(token)}`);
  return enviar({
    para: usuario.email, tipo: "confirmação", link,
    assunto: "Confirme seu e-mail no RPGConnect",
    html: modelo({
      nome: usuario.nome, link,
      titulo: "Confirme seu e-mail",
      texto: "Falta só confirmar que este e-mail é seu para liberar sua conta no RPGConnect.",
      botao: "Confirmar e-mail",
      rodape: "O link vale por 24 horas. Se você não criou esta conta, ignore este e-mail.",
    }),
  });
};

export const enviarRecuperacao = (usuario, token) => {
  const link = urlDoSite(`/redefinir-senha?token=${encodeURIComponent(token)}`);
  return enviar({
    para: usuario.email, tipo: "recuperação de senha", link,
    assunto: "Redefinição de senha do RPGConnect",
    html: modelo({
      nome: usuario.nome, link,
      titulo: "Redefinir sua senha",
      texto: "Recebemos um pedido para redefinir a senha da sua conta.",
      botao: "Criar nova senha",
      rodape: "O link vale por 30 minutos e só pode ser usado uma vez. Se não foi você, ignore este e-mail: sua senha continua a mesma.",
    }),
  });
};
