<p align="center">
  <img src="Connect_RPG/imagens_projeto/logo.svg" alt="Ícone do RPGConnect: um d20 dentro de um selo branco" width="112">
</p>

<h1 align="center">RPGConnect</h1>

<p align="center">
  <strong>Encontre sua party.</strong> A comunidade de RPG e jogos de mesa de Fortaleza:<br>
  locais abertos para jogar, chat em tempo real e uma ficha de personagem que evolui com você.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" alt="Vite 7">
  <img src="https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white" alt="Node.js 20+">
  <img src="https://img.shields.io/badge/Socket.IO-4-010101?logo=socket.io&logoColor=white" alt="Socket.IO 4">
  <img src="https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black" alt="Firebase Firestore">
</p>

<p align="center">
  <img src="Connect_RPG/imagens_projeto/01-inicio.jpg" alt="Página inicial do RPGConnect: título ENCONTRE SUA PARTY, caixas de D&D e Catan nos lados e dados flutuando" width="100%">
</p>

---

## Sumário

- [O novo visual](#-o-novo-visual)
- [Funcionalidades](#-funcionalidades)
- [Design system "Arena"](#-design-system-arena)
- [Stack](#-stack)
- [Como rodar](#-como-rodar)
- [Segurança](#-segurança)
- [Scripts](#-scripts)

---

## ✨ O novo visual

O site foi repaginado com o design system **"Arena"**: fundo escuro com manchas de luz, títulos condensados gigantes, botão lima, cards coloridos e dados d20 em vetor. Tudo se mexe com a rolagem: parallax, faixas que aceleram, títulos que entram letra por letra e cards que inclinam em 3D com o mouse.

### Página inicial

| | |
|:---:|:---:|
| <img src="Connect_RPG/imagens_projeto/02-locais.jpg" alt="Seção Mesas abertas agora com cards de locais coloridos"> | <img src="Connect_RPG/imagens_projeto/03-taberna.jpg" alt="Seção da Taberna com dados d20 e barra de números"> |
| **Mesas abertas agora:** locais reais, com o status calculado pelo horário de Fortaleza | **Taberna e números:** o chat da comunidade e os números do site, que contam ao aparecer |
| <img src="Connect_RPG/imagens_projeto/04-estante.jpg" alt="Estante de jogos favoritos e regras de XP"> | <img src="Connect_RPG/imagens_projeto/05-classes.jpg" alt="Cards das 10 classes de herói com atributos"> |
| **Estante da guilda:** os jogos para favoritar e as regras reais de XP | **Classes de herói:** as 10 classes com atributos e emblema |

<p align="center">
  <img src="Connect_RPG/imagens_projeto/06-convite.jpg" alt="Convite por e-mail e rodapé em colunas" width="100%">
  <br><sub>Convite por e-mail (o endereço chega preenchido no cadastro) e rodapé</sub>
</p>

### Entrar e criar conta

| | |
|:---:|:---:|
| <img src="Connect_RPG/imagens_projeto/07-entrar.jpg" alt="Tela de login"> | <img src="Connect_RPG/imagens_projeto/08-cadastro.jpg" alt="Tela de cadastro"> |
| **Entrar** | **Criar conta** |

### Painel do herói

<p align="center">
  <img src="Connect_RPG/imagens_projeto/09-painel.jpg" alt="Painel do usuário com saudação, nível dentro de um d20 e locais abertos" width="100%">
</p>
<p align="center">
  <img src="Connect_RPG/imagens_projeto/10-painel-ficha.jpg" alt="Estante de favoritos, ficha da classe com atributos e como ganhar XP" width="100%">
  <br><sub>Saudação, nível, locais abertos agora, estante de favoritos, ficha da classe, regras de XP e uma curiosidade do mundo do RPG</sub>
</p>

### No celular

<p align="center">
  <img src="Connect_RPG/imagens_projeto/11-celular.jpg" alt="Três telas do RPGConnect no celular: início, locais e painel" width="100%">
</p>

---

## 🎲 Funcionalidades

### 📍 Explorar reinos (mapa)
Mapa interativo (Leaflet) com **20 locais de Fortaleza**: guildas, tavernas, mercados, bibliotecas, templos, arenas e outros.
- Status **aberto ou fechado** calculado pelo horário de Fortaleza.
- Filtros por tipo de local e busca pelo nome.
- **Rota** da sua posição até a mesa.
- Buscar locais e traçar rotas soma XP.

<p align="center">
  <img src="Connect_RPG/imagens_projeto/14-mapa.jpg" alt="Tela Explorar reinos: lista de locais, mapa escuro com pinos e rota traçada" width="100%">
</p>

### 💬 Taberna Digital (chat em tempo real)
Chat com Socket.IO para combinar sessões e montar grupos.
- **Mensagens privadas e grupos**, com histórico separado por conversa.
- Indicador de **"digitando"** e de **quem está online**.
- **Notificações** de mensagens novas no sino do cabeçalho.
- Cada mensagem soma XP, com limite diário.

<p align="center">
  <img src="Connect_RPG/imagens_projeto/12-taberna.jpg" alt="Conversa privada na Taberna com indicador de digitando" width="100%">
</p>
<p align="center">
  <img src="Connect_RPG/imagens_projeto/13-taberna-grupo.jpg" alt="Grupo Mesa de sábado na Taberna" width="100%">
  <br><sub>Conversa privada e grupo da mesa</sub>
</p>

### 🛡️ Classe, nível e XP
- Toda conta recebe **uma das 10 classes** (Paladino, Mago Arcano, Explorador e outras), com quatro atributos (Força, Inteligência, Agilidade e Vitalidade) e duas habilidades.
- **Cada 100 XP é um nível.** O XP é conferido e somado pelo servidor:

| Ação | XP | Limite |
|---|---:|---|
| Abrir o seu painel | +20 | 1 vez por dia |
| Mandar mensagem na Taberna | +5 | até 20 por dia |
| Buscar um local no mapa | +10 | até 5 por dia |
| Traçar a rota até um local | +15 | até 5 por dia |
| Escolher seus 3 jogos favoritos | +50 | uma única vez |

### 📚 Guia do Mestre
Conteúdo para quem quer aprender a conduzir uma mesa de RPG.

---

## 🎨 Design system "Arena"

Fica em [`Connect_RPG/src/design_system_projeto/`](Connect_RPG/src/design_system_projeto/README.md). O README da pasta tem a documentação completa de tokens, componentes e movimento.

| Elemento | Como é |
|---|---|
| **Cores** | Fundo `#0a0a0e` com manchas violeta, laranja e verde · botão lima `#d9f45a` · azul `#6f9ce0` · degradê rosa→laranja (`#ff5ca8` → `#ffb347`) |
| **Tipografia** | **Anton** nos títulos condensados em caixa alta · **Space Grotesk** no texto |
| **Componentes** | Botões em pílula, cards de "passe" coloridos, cards de vidro, faixas corridas, d20 em degradê (`Dado.jsx`), títulos animados (`TextoVivo`) |
| **Movimento** | Parallax na rolagem e no mouse, faixas que aceleram e invertem com a rolagem, letras e palavras animadas, contadores e cards que inclinam em 3D |

O visual misturou três referências: o pôster de um evento de games (títulos gigantes e palavra vazada), uma agência web3 (manchas de cor, degradê e vidro) e um marketplace de arte digital (botão lima, grade de imagens e cards com avatar).

---

## 🛠️ Stack

**Frontend**
- **React 19 + Vite 7**, com React Router.
- **Leaflet** para o mapa e **Framer Motion** nas notificações.
- Design system próprio em CSS puro (prefixo `dp-`), com ícones **Lucide**.

**Backend**
- **Node.js + Express 5**: API REST.
- **Socket.IO 4**: chat em tempo real, autenticado.
- **Firebase Cloud Firestore**: usuários, mensagens, grupos e XP, acessados só pelo backend via `firebase-admin`.
- **JWT em cookie httpOnly + bcrypt**: sessões e senhas protegidas.

---

## 🚀 Como rodar

### Pré-requisitos
- **Node.js 20** ou superior ([download](https://nodejs.org/)).
- Acesso ao projeto Firebase **rpgconnect-f23fe** (Firestore em `southamerica-east1`).
- Opcional: [Firebase CLI](https://firebase.google.com/docs/cli) (`npm i -g firebase-tools`), para publicar regras e índices.

### 1. Instalação
```bash
git clone <url-do-repositorio>
cd RPGConnect/Connect_RPG
npm install          # instala o frontend e, em seguida, o backend (backend/)
```

### 2. Credenciais do Firebase
1. No [Console do Firebase](https://console.firebase.google.com/project/rpgconnect-f23fe/settings/serviceaccounts/adminsdk), abra **Configurações do projeto > Contas de serviço** e clique em **Gerar nova chave privada**.
2. Salve o arquivo como `backend/serviceAccountKey.json`. Ele é ignorado pelo Git. **Nunca** compartilhe essa chave.
3. Crie `backend/.env.local` com o segredo das sessões (também ignorado pelo Git):
   ```
   JWT_SECRET=uma_frase_longa_e_aleatoria
   ```
   Para gerar um valor: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

As regras de segurança (`firestore.rules`) e os índices (`firestore.indexes.json`) já estão publicados. Se alterá-los, publique com `npm run firebase:deploy`.

### 3. Execução
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080` (o log mostra `🔥 Conectado ao Firestore`)

### Migrar os dados do PostgreSQL antigo (uma vez)
Com as variáveis `DB_*` do PostgreSQL preenchidas em `backend/.env` (veja `backend/.env.example`):
```bash
npm run migrar:firestore -- --simular   # mostra o que seria copiado
npm run migrar:firestore                # copia usuários, mensagens, grupos e XP
```
O script preserva ids, senhas (convertidas para bcrypt quando necessário), horários e mensagens não lidas. Pode ser executado mais de uma vez sem duplicar dados.

### Consumo do Firestore (plano gratuito)
O servidor mantém usuários, grupos e resumos de conversa num cache em memória, atualizado pelo próprio Firestore. Assim, a lista de conversas, o login e a validação de sessões não gastam leituras.

Ele também conta as leituras e escritas do dia. Ao chegar em 90% do plano gratuito, recusa novas mensagens e alterações com um aviso claro, até a cota renovar (meia-noite no horário do Pacífico). O consumo do dia aparece em `http://localhost:8080/health`.

### Variáveis de ambiente
| Variável | Onde | Padrão | Descrição |
|---|---|---|---|
| `FIREBASE_PROJECT_ID` | `backend/.env` | `rpgconnect-f23fe` | Projeto Firebase |
| `FIREBASE_SERVICE_ACCOUNT` | `backend/.env` | `backend/serviceAccountKey.json` | Caminho da chave da conta de serviço |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | ambiente da hospedagem | — | Conteúdo da chave (alternativa ao arquivo, útil em servidores) |
| `FIRESTORE_COTA_LEITURAS` | `backend/.env` | `45000` | Leituras por dia antes de o servidor recusar operações (90% do plano gratuito). `0` = sem limite |
| `FIRESTORE_COTA_ESCRITAS` | `backend/.env` | `18000` | Escritas por dia antes de o servidor recusar operações (90% do plano gratuito). `0` = sem limite |
| `JWT_SECRET` | `backend/.env.local` | aleatório por execução | Segredo das sessões. Sem ele, todos precisam entrar de novo a cada reinício |
| `JWT_EXPIRES_IN` | `backend/.env.local` | `8h` | Duração da sessão |
| `PORT` | `backend/.env` | `8080` | Porta do backend |
| `CORS_ORIGIN` | `backend/.env` | `http://localhost:5173` | Origens do frontend autorizadas (separadas por vírgula) |
| `COOKIE_SAMESITE` | `backend/.env` | `strict` | Use `none` (com HTTPS) se frontend e backend estiverem em domínios diferentes |
| `VITE_API_URL` | `Connect_RPG/.env.local` | `http://localhost:8080` | Endereço do backend usado pelo frontend |

---

## 🔐 Segurança
- O Firestore é acessado **somente pelo backend** (`firebase-admin`). As regras do banco negam qualquer acesso direto de navegadores.
- Senhas guardadas com **bcrypt**, e o login tem limite de tentativas.
- Sessão em **JWT dentro de cookie httpOnly** (inacessível ao JavaScript da página), validada nas rotas REST e na conexão do Socket.IO. O logout encerra a sessão em todos os dispositivos.
- O servidor identifica quem envia cada mensagem pelo token: ninguém escreve em nome de outra pessoa nem entra em salas alheias. Os históricos só são acessíveis aos participantes.
- Mensagens validadas no servidor (até 2.000 caracteres), com limite de frequência e chave contra duplicação.
- XP controlado pelo servidor, com limites diários por tipo de ação.

---

## 📜 Scripts
Rode dentro de `Connect_RPG/`:

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia frontend e backend. Antes, libera as portas 5173 e 8080, encerrando apenas processos Node |
| `npm run dev:frontend` / `npm run dev:backend` | Inicia só uma das partes |
| `npm run build` | Gera a versão de produção do frontend |
| `npm run lint` | Verifica o código com ESLint |
| `npm test` | Testes do frontend (Vitest) e do backend (integração com o Firestore, em coleções `teste_*` isoladas) |
| `npm run migrar:firestore` | Copia os dados do PostgreSQL antigo para o Firestore |
| `npm run firebase:deploy` | Publica as regras e os índices do Firestore |

---

<p align="center">
  <img src="Connect_RPG/imagens_projeto/logo.svg" alt="" width="40"><br>
  <sub>© 2026 RPGConnect · Fortaleza, CE · <em>Criado por aventureiros, para aventureiros.</em></sub>
</p>
