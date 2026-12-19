/**
 * RPGConnect: envio de e-mails pelo Gmail com Google Apps Script (grátis, ~100 e-mails/dia).
 *
 * Como publicar (logado na conta Gmail que vai enviar os e-mails):
 * 1. script.google.com > Novo projeto > apague o conteúdo e cole este arquivo.
 * 2. Troque COLE_A_SENHA_AQUI por uma senha longa e aleatória (a mesma de APPS_SCRIPT_SEGREDO no Render).
 * 3. Implantar > Nova implantação > tipo "App da Web"
 *      Executar como: Eu   |   Quem pode acessar: Qualquer pessoa
 * 4. Autorize o acesso ao Gmail e copie a URL que termina em /exec (vai em APPS_SCRIPT_URL no Render).
 * Alterou o código? Implantar > Gerenciar implantações > editar > Nova versão (a URL continua a mesma).
 */
const SEGREDO = "COLE_A_SENHA_AQUI";

function doPost(e) {
  try {
    const dados = JSON.parse(e.postData.contents);
    if (!SEGREDO || SEGREDO === "COLE_A_SENHA_AQUI" || dados.segredo !== SEGREDO) return responder({ ok: false, erro: "não autorizado" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.para || "")) return responder({ ok: false, erro: "destinatário inválido" });
    MailApp.sendEmail({
      to: dados.para,
      subject: String(dados.assunto || "RPGConnect").slice(0, 200),
      htmlBody: String(dados.html || ""),
      name: String(dados.nome || "RPGConnect").slice(0, 60),
    });
    return responder({ ok: true });
  } catch (err) {
    return responder({ ok: false, erro: String(err && err.message || err) });
  }
}

// Abrir a URL no navegador só mostra que está no ar (não envia nada)
function doGet() {
  return responder({ ok: true, servico: "rpgconnect-email" });
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
