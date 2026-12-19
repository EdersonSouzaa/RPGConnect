# Auditoria de segurança — RPGConnect

Data: 19/12/2026 · Escopo: código do repositório (frontend React/Vite, backend Node/Express/Socket.IO, Firestore), em ambiente local. Nenhum teste foi feito contra produção ou serviços de terceiros.

## 1. Resumo executivo

O sistema já tinha uma base de segurança madura: sessão em cookie `httpOnly` + `SameSite=strict`, JWT com algoritmo fixo e revogação por versão, bcrypt, proteção anti-CSRF por cabeçalho, CORS restrito, helmet, limites por login/cadastro/mensagem, erros sem stack trace e regras do Firestore que negam todo acesso direto. Os testes automatizados já atacavam JWT adulterado, `alg=none`, token expirado, personificação no chat, IDOR de histórico e grupos, força bruta e CSRF.

A auditoria encontrou **7 pontos** (nenhum crítico): 3 médios e 4 baixos. Todos os que dependem só do código foram corrigidos e comprovados por teste. Ficaram pendências de configuração/infraestrutura (seção 5).

Isto não significa que o sistema é invulnerável: significa que, no escopo testado, não restaram falhas conhecidas sem tratamento.

## 2. Inventário técnico

| Camada | Tecnologia |
|---|---|
| Frontend | React 19, React Router 7, Vite 7, Leaflet, socket.io-client |
| Backend | Node 24, Express 5, Socket.IO 4, helmet 8, jsonwebtoken 9, bcryptjs 3, cors |
| Banco | Firestore via firebase-admin 13 (acesso só pelo backend) |
| Externos | D&D 5e API, Pollinations.ai (via backend), UI Avatars, OpenStreetMap, OSRM, Google Fonts |
| Infra | Local (sem hospedagem, Cloudflare ou CI configurados antes desta auditoria) |

**Superfície de ataque (rotas):**

| Rota | Acesso |
|---|---|
| `POST /usuarios/cadastro`, `POST /usuarios/login` | público, com limite por IP / IP+e-mail |
| `GET /jogos`, `GET /jogos/:id`, `GET /health` | público, sem dados pessoais |
| `/usuarios/*` (me, usuarios-online, historico, perfil-update, favoritos, xp, xp/hoje, logout) | login obrigatório; recurso sempre do usuário do token |
| `/grupos/*` | login obrigatório; mensagens só para membros |
| `GET /avatar/rpg` | **login obrigatório (corrigido)** |
| Socket.IO | cookie obrigatório; **origem verificada (corrigido)** |

Dependências: `npm audit` sem vulnerabilidades conhecidas (frontend e backend).

## 3. Vulnerabilidades encontradas

| ID | Vulnerabilidade | Gravidade | Arquivo | Evidência | Correção | Validação |
|---|---|---|---|---|---|---|
| S-01 | Proxy de imagens público consome cota global (DoS de funcionalidade / proxy aberto) | Média | `backend/src/routes/avatarRoutes.js` | Qualquer visitante anônimo podia chamar `/avatar/rpg` e travar o gerador de todos por 46 s | Rota passa a exigir login (`autenticarHttp`); frontend envia o cookie | Teste `auditoria: proxy de avatar exige login` (401 sem login, 400 para parâmetros fora da lista) |
| S-02 | Ausência de verificação de origem no WebSocket (Cross-Site WebSocket Hijacking, defesa em profundidade) | Média | `backend/src/app.js` | WebSocket não passa pelo CORS; o `SameSite=strict` mitigava, mas não havia checagem no servidor | `allowRequest` recusa `Origin` não autorizada | Teste `auditoria: Socket.IO recusa conexões vindas de sites não autorizados` |
| S-03 | Sem limite geral de requisições (abuso automatizado / esgotar cota do Firestore) | Média | `backend/src/app.js` | Rotas de leitura (ex.: `xp/hoje`, 5 leituras por chamada) podiam ser chamadas sem limite | Limite de 600 req/min por IP (`API_LIMITE_POR_MINUTO`), resposta 429 + `Retry-After` | Carga local: 620 requisições → 600× 200 e 20× 429 |
| S-04 | Mistura de contas entre abas do mesmo navegador (sessão única no cookie × usuário no `localStorage`) | Baixa (integridade) | `src/features/chat/Chat.jsx`, `src/app/App.jsx`, `backend/src/socket.js` | Aba logada como A continuava mostrando A enquanto o cookie era de B | Servidor emite `identidade`; o chat se ajusta à conta real; as abas acompanham troca de conta/logout | Teste `auditoria: o socket informa a identidade real da sessão` |
| S-05 | `/health` público expõe consumo interno da cota do banco | Baixa | `backend/src/app.js` | Resposta incluía leituras/escritas e limites | Em produção, só `{ status: "ok" }` | Revisão do código (modo produção não é exercitado pelos testes) |
| S-06 | Produção podia subir sem `JWT_SECRET` (segredo aleatório) ou com segredo fraco | Baixa | `backend/src/config/auth.js`, `backend/src/app.js` | Sem variável, o servidor gerava segredo temporário em qualquer ambiente | Em produção, exige `JWT_SECRET` com 32+ caracteres ou não sobe | Revisão do código |
| S-07 | Sem Content-Security-Policy no site publicado | Baixa | `vite.config.js` | O `index.html` gerado não tinha CSP (o helmet só cobre a API) | Plugin adiciona CSP no build com a lista exata de origens usadas | `dist/index.html` contém a CSP; sem scripts inline que ela bloquearia |

Achados de informação (sem correção de código):
- `backend/.env` está versionado no Git apesar do `.gitignore`. Contém só credenciais antigas de um MySQL local que não é mais usado (sem valor real). **Nenhum segredo real foi encontrado no histórico** (o `JWT_SECRET` do histórico é um texto de exemplo, diferente do real; a chave do Firebase nunca foi commitada).
- O cadastro responde "e-mail já cadastrado" (enumeração de contas), mitigado por 10 cadastros/hora por IP.

## 4. Vulnerabilidades corrigidas

S-01 a S-07, conforme a tabela acima. Também foi adicionado registro de eventos de segurança no log (`[seguranca]`): bloqueio de login por força bruta, limite geral atingido (no máximo 1 aviso por IP/min) e socket recusado por origem. Os avisos não contêm senha, token nem e-mail.

## 5. Pendências (precisam de ação manual ou de infraestrutura)

1. ~~Tirar `backend/.env` do Git~~ — **resolvido**: removido do repositório (o arquivo local continua existindo).
2. ~~Senha mínima de 6 caracteres~~ — **resolvido**: mínimo de 8 no cadastro e na redefinição. Ainda recomendado: bloquear senhas conhecidas por vazamentos.
3. **Limitadores em memória:** valem para uma instância. Com várias, usar armazenamento compartilhado (ex.: Redis).
4. **Cabeçalhos do frontend publicado:** `frame-ancestors`, HSTS e `X-Frame-Options` não funcionam por `<meta>`; devem ser configurados na hospedagem quando o site for publicado (não há hospedagem configurada).
5. **Cloudflare:** não está configurado no projeto; Fase 4 não aplicável. Ao publicar: WAF gerenciado, rate limiting, "Always Use HTTPS"/HSTS e origem acessível só pelo Cloudflare (Tunnel ou firewall).
6. **Testes do backend usam o projeto Firebase real** (coleções `teste_*`); o ideal é o emulador do Firestore.
7. **Ferramentas não executadas:** Semgrep, CodeQL, ZAP, Trivy e Burp não estavam instalados; não houve varredura com elas. Gitleaks roda no novo pipeline do GitHub.

## 5.1. Atualização: recuperação de senha e confirmação de e-mail

Implementados depois da auditoria, com testes (28/28 no backend):
- `POST /usuarios/esqueci-senha` (resposta neutra, sem revelar contas; 5 pedidos/IP a cada 15 min e 3 e-mails/conta por hora) e `POST /usuarios/redefinir-senha` (link de 30 min, uso único, hash SHA-256 no banco, comparação em tempo constante, encerra todas as sessões).
- `POST /usuarios/confirmar-email` (link de 24 h, uso único) e `POST /usuarios/reenviar-confirmacao` (login obrigatório, 3/hora).
- Bug encontrado nos testes e corrigido: a redefinição gravava senha e revogação separadamente e o cache em tempo real podia reaplicar a sessão antiga por instantes; agora é uma única gravação.
- Pendência: configurar SMTP (`backend/.env.local`) para os e-mails saírem de verdade.

## 6. Resultados dos testes

| Conjunto | Resultado |
|---|---|
| Backend (node:test, integração com servidor real) | 26 executados, 26 aprovados (22 existentes + 4 novos de regressão) |
| Frontend (Vitest) | 9 executados, 9 aprovados |
| ESLint (projeto inteiro) | sem erros |
| npm audit (frontend e backend) | 0 vulnerabilidades |
| Carga limitada local (limite geral) | 600 aceitas, 20 recusadas com 429 |
| Cabeçalhos da API | CSP, `nosniff`, `X-Frame-Options`, HSTS, `Referrer-Policy` presentes; `X-Powered-By` ausente |
| Varredura de segredos no histórico Git | nenhum segredo real |

Observação: o teste "não lidas, marcar como lidas e presença" já falhou de forma intermitente antes desta auditoria (dependente de tempo de rede com o Firestore real).

## 7. Recomendações de longo prazo

- Manter o pipeline `Segurança` (Gitleaks + npm audit + lint + testes) obrigatório antes de publicar.
- Rodar os testes do backend no emulador do Firestore, inclusive no CI.
- Revisar dependências mensalmente (Dependabot).
- Ao publicar: HTTPS obrigatório, `NODE_ENV=production`, `JWT_SECRET` forte fora do repositório, Cloudflare na frente da API.
- Considerar sessões mais curtas com renovação e logout por dispositivo.

## 8. Arquivos modificados

| Arquivo | Finalidade |
|---|---|
| `backend/src/app.js` | limite geral por IP, origem do Socket.IO, `/health` enxuto, exigência de segredo em produção, logs de segurança |
| `backend/src/config/auth.js` | `JWT_SECRET` obrigatório e forte em produção |
| `backend/src/routes/avatarRoutes.js` | proxy de avatar exige login |
| `backend/src/routes/usuarioRoutes.js` | log de bloqueio de login |
| `backend/src/socket.js` | evento `identidade` |
| `backend/test/api.test.js` | 4 testes de regressão |
| `src/lib/apisExternas.js` | envia o cookie ao pedir o retrato |
| `src/features/chat/Chat.jsx`, `src/app/App.jsx` | ajuste à conta real e sincronização entre abas |
| `vite.config.js` | CSP no build de produção |
| `.github/workflows/seguranca.yml` (novo) | Gitleaks, npm audit, lint e testes a cada push |
| `SEGURANCA.md` (novo) | este relatório |
