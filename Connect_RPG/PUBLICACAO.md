# Publicação do RPGConnect

```
Navegador ──► Vercel (site)  ──/api──►  Render (servidor Node.js + Socket.IO)  ──►  Firebase Firestore
              rpgconnect.vercel.app        rpgconnect-api.onrender.com              projeto rpgconnect-f23fe
                    └──────── chat em tempo real: direto no Render, com passe de 2 min ────────┘
```

- **Site (Vercel):** só os arquivos estáticos do React. O Vercel repassa `/api/*` ao Render, então o cookie de sessão é do próprio site (cookies "de terceiros" são bloqueados por vários navegadores).
- **Chat:** conecta direto no Render (o repasse do Vercel não mantém conexões abertas) usando um passe de 2 minutos pedido em `/api/usuarios/socket-token`.
- **Servidor (Render):** criado pelo Blueprint `render.yaml` (raiz do repositório).
- **Banco (Firebase):** o servidor acessa o Firestore com a chave da conta de serviço, enviada ao Render como arquivo secreto.

## Publicar o site (Vercel)

```bash
cd Connect_RPG
npm run deploy:vercel
```

Gera o build, monta o pacote em `.vercel/output` (`scripts/vercel-output.mjs`: rotas, repasse de `/api` e cabeçalhos de segurança) e publica com `vercel deploy --prebuilt --prod`. O backend e os segredos nunca são enviados ao Vercel.

Se o endereço do servidor no Render for outro, defina antes: `RENDER_URL=https://seu-servico.onrender.com` e `VITE_SOCKET_URL` (mesmo valor).

## Criar o servidor (Render) — uma vez

1. Em [render.com](https://render.com) → **New → Blueprint** → conecte o repositório do GitHub. O Render lê o `render.yaml` e cria o serviço `rpgconnect-api`.
2. Preencha as variáveis marcadas como secretas:
   - `CORS_ORIGIN` e `FRONTEND_URL` = `https://rpgconnect.vercel.app`
   - `SMTP_USER` e `EMAIL_REMETENTE` = conta do Gmail; `SMTP_PASS` = senha de app
3. Em **Environment → Secret Files**, adicione `serviceAccountKey.json` com o conteúdo de `backend/serviceAccountKey.json`.
4. Aguarde o deploy e confira `https://rpgconnect-api.onrender.com/health` → `{"status":"ok"}`.

O `JWT_SECRET` é gerado pelo próprio Render. O workflow `manter-servidor-acordado.yml` visita `/health` a cada 10 min para o plano gratuito não "dormir".
