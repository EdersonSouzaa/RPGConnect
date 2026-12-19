<p align="center">
  <img src="Connect_RPG/imagens_projeto/logo.svg" alt="Ícone do RPGConnect: um d20 dentro de um selo branco" width="112">
</p>

<h1 align="center">RPGConnect</h1>

<p align="center">
  <strong>Encontre sua party.</strong> A comunidade de RPG e jogos de mesa de Fortaleza:<br>
  locais para jogar, chat em tempo real e uma ficha de personagem que evolui com você.
</p>

<p align="center">
  <a href="https://rpgconnect.vercel.app"><strong>🎲 Acessar o site</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" alt="Vite 7">
  <img src="https://img.shields.io/badge/Node.js-Express_5-339933?logo=node.js&logoColor=white" alt="Node.js com Express 5">
  <img src="https://img.shields.io/badge/Socket.IO-4-010101?logo=socket.io&logoColor=white" alt="Socket.IO 4">
  <img src="https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black" alt="Firebase Firestore">
  <img src="https://img.shields.io/badge/Vercel-site-000000?logo=vercel&logoColor=white" alt="Site na Vercel">
  <img src="https://img.shields.io/badge/Render-servidor-46E3B7?logo=render&logoColor=black" alt="Servidor no Render">
</p>

<p align="center">
  <img src="Connect_RPG/imagens_projeto/01-inicio.jpg" alt="Página inicial do RPGConnect: título ENCONTRE SUA PARTY, caixas de D&D e Catan nos lados e dados flutuando" width="100%">
</p>

---

## Sumário

- [Sobre o projeto](#-sobre-o-projeto)
- [Funcionalidades](#-funcionalidades)
- [Sistema de XP](#-sistema-de-xp)
- [Telas](#-telas)
- [Arquitetura](#-arquitetura)
- [Segurança](#-segurança)
- [Stack](#-stack)
- [Como rodar](#-como-rodar)
- [Testes e qualidade](#-testes-e-qualidade)
- [Status e próximos passos](#-status-e-próximos-passos)

---

## 📖 Sobre o projeto

Quem joga RPG ou board games sabe que o difícil não é o jogo: é achar gente e lugar para jogar. O RPGConnect junta as duas coisas num só site:

- um **mapa** com locais de Fortaleza para jogar;
- uma **taberna** (chat em tempo real) para combinar a sessão e montar grupos;
- um **painel do herói** com nível, classe de D&D, retrato gerado por IA e uma estante de jogos favoritos.

Tudo com um visual próprio, o design system **"Arena"**, pensado para computador e celular.

---

## 🎲 Funcionalidades

### 📍 Explorar reinos (mapa)
- Mapa interativo (Leaflet) com **20 locais de Fortaleza**: guildas, tavernas, mercados, bibliotecas e outros.
- Status **aberto ou fechado** calculado pelo horário de Fortaleza.
- Filtros por tipo de local, busca pelo nome e **rota** da sua posição até a mesa (OSRM).

### 💬 Taberna (chat em tempo real)
- **Mensagens privadas e grupos** (3 a 50 pessoas) com Socket.IO.
- Indicador de **"digitando"**, **quem está online** e **mensagens não lidas**.
- Mensagens confirmadas pelo servidor, sem duplicar quando a conexão oscila.
- No celular, a lista e a conversa ocupam a tela inteira, com botão de voltar.

### 🛡️ Painel do herói
- **Nível e XP** com barra de progresso e o que já foi ganho no dia.
- **Oficina do herói:** escolha uma das 12 classes de D&D 5e ([D&D 5e API](https://www.dnd5eapi.co)) e veja dado de vida, salvaguardas, perícias e equipamento.
- **Retrato de RPG gerado por IA** ([Pollinations.ai](https://pollinations.ai)), com raça e classe sorteadas.
- **Estante:** busca num catálogo de quase 50 jogos (API própria, com capas) para escolher seus 3 favoritos.
- **Atalhos rápidos** para chat, mapa, perfil e guia.

### 📚 Guia do Mestre
Conteúdo para quem quer aprender a conduzir uma mesa de RPG.

---

## ⭐ Sistema de XP

Todo o XP é **calculado e conferido pelo servidor**: o navegador só pede, e o servidor decide quanto vale e se o limite permite.

**Níveis:** cada nível pede mais XP que o anterior (`100 × nível^1,5`).

| Nível | XP para subir |
|---|---:|
| 1 → 2 | 100 |
| 2 → 3 | 283 |
| 5 → 6 | 1.118 |
| 10 → 11 | 3.162 |

**Como ganhar:**

| Ação | XP | Limite |
|---|---:|---|
| Entrar no dia (sequência) | +20 a +50 | 1 vez por dia; +5 por dia seguido, até 50 |
| Responder alguém na Taberna | +5 | até 20 por dia |
| Conversa nova que foi respondida | +25 (para os dois) | 1 vez por pessoa |
| Criar um grupo com 3+ pessoas | +40 | até 2 por dia |
| Entrar em um grupo | +15 | 1 vez por grupo |
| Buscar um local no mapa | +10 | até 5 por dia |
| Traçar a rota até um local | +15 | até 5 por dia |
| Escolher seus 3 jogos favoritos | +50 | uma única vez |

Mensagens seguidas sem resposta **não rendem XP**: só conta quem responde outra pessoa. Isso evita farmar XP com spam.

---

## 🖼️ Telas

| | |
|:---:|:---:|
| <img src="Connect_RPG/imagens_projeto/07-entrar.jpg" alt="Tela de login"> | <img src="Connect_RPG/imagens_projeto/08-cadastro.jpg" alt="Tela de cadastro"> |
| **Entrar** | **Criar conta** |
| <img src="Connect_RPG/imagens_projeto/09-painel.jpg" alt="Painel do usuário com saudação e nível"> | <img src="Connect_RPG/imagens_projeto/10-painel-ficha.jpg" alt="Estante de favoritos, ficha da classe e como ganhar XP"> |
| **Painel do herói** | **Estante, ficha da classe e XP** |
| <img src="Connect_RPG/imagens_projeto/12-taberna.jpg" alt="Conversa privada na Taberna"> | <img src="Connect_RPG/imagens_projeto/14-mapa.jpg" alt="Mapa com locais e rota traçada"> |
| **Taberna** | **Explorar reinos** |

<p align="center">
  <img src="Connect_RPG/imagens_projeto/11-celular.jpg" alt="Telas do RPGConnect no celular" width="100%">
  <br><sub>No celular</sub>
</p>

---

## 🏗️ Arquitetura

```
Navegador ──► Vercel (site React)
               │  /api/*  → repassado ao Render (o cookie de sessão fica no mesmo domínio do site)
               ▼
            Render (Node + Express + Socket.IO) ──► Firebase Cloud Firestore
               ▲
Navegador ─────┘  chat em tempo real (WebSocket direto, com um passe temporário de 2 minutos)
```

| Parte | Onde roda | Papel |
|---|---|---|
| **Site** | Vercel | React + Vite, publicado como arquivos estáticos com cabeçalhos de segurança e CSP |
| **Servidor** | Render | API REST, chat em tempo real, regras de XP e envio de e-mails |
| **Banco** | Firebase Firestore | Usuários, mensagens, grupos e XP, acessado **só pelo servidor** |

- **Regras compartilhadas** (`Connect_RPG/shared/`): limites de campos, validações e regras de XP ficam num só lugar, usados pelo site e pelo servidor.
- **Cache em memória**: usuários, grupos e resumos de conversa ficam no servidor, atualizados pelo próprio Firestore. Login, lista de conversas e validação de sessão não gastam leituras.
- **Cota do plano gratuito**: o servidor conta leituras e escritas do dia e recusa novas operações com um aviso claro antes de estourar o limite.

---

## 🔐 Segurança

Foi feita uma auditoria (red team e blue team), com as correções aplicadas e testadas. Resumo do que o projeto usa:

- **Sessão em JWT dentro de cookie httpOnly** (`SameSite=strict`, `Secure` em produção), inacessível ao JavaScript da página. Logout e troca de senha encerram a sessão em todos os dispositivos.
- **Senhas com bcrypt**, mínimo de 8 caracteres, e **bloqueio temporário** após várias tentativas de login erradas.
- **Proteção contra CSRF** com cabeçalho obrigatório nas requisições que alteram dados.
- **Limite de requisições** por IP em toda a API, além de limites próprios para login, cadastro e mensagens.
- **Socket.IO autenticado**: só aceita conexões do próprio site, e ninguém envia mensagens em nome de outra pessoa nem entra em salas alheias.
- **Cabeçalhos de segurança** (HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) com Helmet e na Vercel.
- **Firestore fechado**: as regras do banco negam qualquer acesso direto de navegadores.
- **Segredos fora do código**: chaves e senhas ficam em variáveis de ambiente e arquivos ignorados pelo Git.
- **CI no GitHub Actions**: varredura de segredos (Gitleaks), `npm audit`, lint e testes a cada push.

Detalhes em [`Connect_RPG/SEGURANCA.md`](Connect_RPG/SEGURANCA.md).

---

## 🛠️ Stack

**Frontend:** React 19, Vite 7, React Router 7, Leaflet (mapa e rotas), Socket.IO client, Lucide (ícones), design system próprio em CSS puro (prefixo `dp-`).

**Backend:** Node.js, Express 5, Socket.IO 4, firebase-admin (Firestore), jsonwebtoken, bcryptjs, Helmet.

**APIs externas (gratuitas):** D&D 5e API, Pollinations.ai, OSRM (rotas) e OpenStreetMap (mapa).

**Infra:** Vercel (site), Render (servidor), Firebase (banco), GitHub Actions (CI e um robô que mantém o servidor acordado).

---

## 🚀 Como rodar

### Pré-requisitos
- **Node.js 20** ou superior.
- Um projeto no Firebase com o Firestore ativado.

### 1. Instalação
```bash
git clone https://github.com/EdersonSouzaa/RPGConnect.git
cd RPGConnect/Connect_RPG
npm install          # instala o site e, em seguida, o servidor (backend/)
```

### 2. Credenciais
1. No Console do Firebase, em **Configurações do projeto > Contas de serviço**, gere uma chave privada e salve como `backend/serviceAccountKey.json`. Ela é ignorada pelo Git: **nunca** compartilhe.
2. Crie `backend/.env.local` (também ignorado pelo Git) com o segredo das sessões:
   ```
   JWT_SECRET=uma_frase_longa_e_aleatoria
   ```
   Para gerar um valor: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Veja `backend/.env.example` para as demais variáveis.

### 3. Execução
```bash
npm run dev
```
- Site: `http://localhost:5173`
- Servidor: `http://localhost:8080`

A publicação (Vercel + Render) está descrita em [`Connect_RPG/PUBLICACAO.md`](Connect_RPG/PUBLICACAO.md).

---

## ✅ Testes e qualidade

| Comando (em `Connect_RPG/`) | O que faz |
|---|---|
| `npm test` | Testes do site (Vitest) e testes de integração do servidor, que rodam contra o Firestore em coleções `teste_*` isoladas |
| `npm run lint` | ESLint |
| `npm run build` | Versão de produção do site |

Os testes do servidor cobrem cadastro e login, bloqueio por força bruta, CSRF, sessões e logout, chat privado e em grupo, limites de envio, regras de XP e proteção contra acesso a dados de outras pessoas.

---

## 🧭 Status e próximos passos

- **Redefinição de senha:** a função passou por ajustes e **ainda está em desenvolvimento**. O envio de e-mails pela hospedagem gratuita exigiu mudanças, e por enquanto a tela "Esqueci minha senha" mostra um aviso. A parte do servidor (links de uso único que valem 30 minutos) já está pronta e testada.
- **Próximas ideias:** conquistas com selos no perfil, missões da semana e bônus de XP por classe.
- **Plano gratuito:** o servidor no Render "dorme" sem uso, então o primeiro acesso pode levar alguns segundos.

---

<p align="center">
  <img src="Connect_RPG/imagens_projeto/logo.svg" alt="" width="40"><br>
  <sub>© 2026 RPGConnect · Fortaleza, CE · <em>Criado por aventureiros, para aventureiros.</em></sub>
</p>
