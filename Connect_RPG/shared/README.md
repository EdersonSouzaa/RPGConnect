# shared/ — regras usadas pelo frontend e pelo backend

Fonte única das regras de dados do RPGConnect. Mudar um valor aqui muda nas telas e no servidor ao mesmo tempo.

| Arquivo | Conteúdo |
|---|---|
| `regras.js` | `LIMITES` (nome, e-mail, senha 8–72, bio, grimório, mensagem do chat, grupos, favoritos), `EMAIL_REGEX`, `normalizarEmail` e as funções `validar*` (devolvem a mensagem de erro ou `null`) |
| `xp.js` | `XP_REGRAS` (valor, limite diário, se é único/por pessoa/por grupo e o texto da ação), curva de níveis (`xpParaProximo`, `infoNivel`, `nivelDe`), sequência de dias (`xpDaSequencia`), `textoLimite`, `XP_IMPORTACAO_MAXIMA` |
| `regras.test.js` | testes das regras (rodam com `npm run test:frontend`) |

**Como importar**

- Frontend (Vite): `import { LIMITES, validarSenha } from "@shared/regras.js";` (atalho definido no `vite.config.js`)
- Backend (Node): caminho relativo, por exemplo `import { validarSenha } from "../../../shared/regras.js";`

**Regras da pasta**

- JavaScript puro, sem dependências e sem acesso a navegador, banco ou rede: precisa rodar nos dois ambientes.
- O servidor continua sendo quem decide. O frontend usa as mesmas regras só para avisar o usuário antes de enviar.
- Ao publicar o backend, publique a partir de `Connect_RPG/` (o servidor importa esta pasta).
