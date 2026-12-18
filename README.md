# ⚔️ RPGConnect — O Portal Definitivo do Aventureiro

**RPGConnect** é uma plataforma completa e profissional desenvolvida para jogadores de RPG de mesa e entusiastas de board games. O sistema conecta jogadores a locais físicos, permite a formação de grupos via chat em tempo real e oferece um sistema de progressão de personagem (XP) integrado.

<p align="center">
  <img src="Connect_RPG/imagens_projeto/home.png" alt="Mapa RPGConnect" width="100%">
</p>

---

## 🚀 Principais Funcionalidades

### 📍 Sistema de Mapa (Kingdom Explorer)
O **Kingdom Explorer** é um mapa interativo imersivo que transforma a exploração de locais reais em uma aventura épica. Inspirado nos mapas de campanhas de RPG clássicos, ele permite aos jogadores descobrirem e navegarem por guildas, tavernas, masmorras e bibliotecas próximas, como se estivessem em um mundo de fantasia.

**Funcionalidades Principais:**
- **Exploração de Locais**: Encontre pontos de interesse categorizados (Guildas para recrutar aliados, Tavernas para encontros sociais, Masmorras para desafios e Bibliotecas para conhecimento arcano).
- **Status Dinâmicos**: Locais com indicadores visuais em tempo real, como "Portões Abertos" para locais acessíveis ou "Caminho Bloqueado" para áreas restritas.
- **Navegação Imersiva**: Sistema de rotas com descrições narrativas ("Zarpas para cá" ou "Caminho das Sombras"), integrando elementos de RPG para tornar a navegação divertida.
- **Integração com XP**: Ganhe experiência explorando novos locais e completando "missões" como visitar uma taverna ou participar de eventos.
**Curiosidades do Mundo RPG:**
- No RPG de mesa, mapas são essenciais para narrar aventuras. O Kingdom Explorer traz essa essência digital, permitindo que jogadores planejem encontros reais inspirados em campanhas fictícias.
- Dica: Em jogos como Dungeons & Dragons, mapas ajudam a criar tensão – imagine encontrar uma "Masmorra Esquecida" em uma cafeteria local!

<p align="center">
  <img src="Connect_RPG/imagens_projeto/mapa.png" alt="Mapa RPGConnect" width="100%">
</p>

### 💬 Sistema de Chat (Taberna Digital)
A **Taberna Digital** é o coração social do RPGConnect, um chat em tempo real que simula as conversas animadas em uma taverna medieval. Utilizando Socket.io para comunicação instantânea, ele conecta jogadores para formar grupos, planejar campanhas e compartilhar histórias.

**Funcionalidades Principais:**
- **Mensagens Privadas e Grupos**: Histórico isolado por conversa, garantindo privacidade total.
- **Feedback Visual**: Indicadores de "Usuário digitando" e lista de usuários online para uma experiência imersiva.
- **Integração com XP**: Ganhe pontos de experiência por interações sociais, incentivando a comunidade.
- **Notificações em Tempo Real**: Alertas para novas mensagens, mantendo os jogadores engajados.

<p align="center">
  <img src="Connect_RPG/imagens_projeto/chat.png" alt="Mapa RPGConnect" width="100%">
</p>

<p align="center">
  <img src="Connect_RPG/imagens_projeto/chat2.png" alt="Mapa RPGConnect" width="100%">
</p>

### 🛡️ Perfil e Dashboard do Usuário
O **Painel do Herói** é a central de identidade do jogador, onde ele constrói seu personagem digital. Aqui, os usuários personalizam sua presença no mundo RPGConnect, escolhendo jogos favoritos, criando uma classe RPG própria e exibindo atributos e qualidades únicas.

**Funcionalidades Principais:**
- **Escolha de Jogos Favoritos**: Selecione sistemas de RPG preferidos (como D&D, Pathfinder, ou jogos customizados) para filtrar conteúdo e conexões.
- **Classe RPG Própria**: Crie uma classe personalizada com atributos (Força, Inteligência, Carisma) e qualidades especiais (ex: "Mago das Sombras" com bônus em furtividade).
- **Sistema de Nível e XP**: Barra de progresso integrada no cabeçalho, com badges de nível premium.
- **Cartões de Perfil Customizáveis**: Exiba sua identidade heroica com avatares, descrições e conquistas.
- **Sincronização Global**: Nível e XP consistentes em todas as telas, incentivando o engajamento contínuo.
- **Curiosidades do Mundo RPG:**
- Tavernas são locais icônicos em RPGs, onde heróis se encontram para missões. Aqui, elas se tornam digitais, mas com o mesmo espírito de camaradagem.
- Fato interessante: Em campanhas de RPG, chats como este ajudam a manter a imersão, evitando spoilers em conversas presenciais.

<p align="center">
  <img src="Connect_RPG/imagens_projeto/dashboard.png" alt="Mapa RPGConnect" width="100%">
</p>

<p align="center">
  <img src="Connect_RPG/imagens_projeto/dashboard2.png" alt="Mapa RPGConnect" width="100%">
</p>

<p align="center">
  <img src="Connect_RPG/imagens_projeto/dashboard3.png" alt="Mapa RPGConnect" width="100%">
</p>

**Curiosidades do Mundo RPG:**
- Criar uma classe própria é uma tradição em RPGs avançados, permitindo personalização infinita. No RPGConnect, isso se traduz em perfis únicos que refletem a criatividade do jogador.
- Dica: Atributos como Carisma podem influenciar interações reais – um jogador com alta Carisma ganha mais XP em chats sociais!

## 🎨 Design & Experiência (UI/UX)
- **Tema Arcane Dark**: Paleta de cores baseada em Roxos Profundos, Violetas Arcanos e Acentos Dourados.
- **Glassmorphism**: Efeitos de transparência e desfoque aplicados em sidebars e cards para um visual moderno.
- **Consistência Global**: Navegação padronizada com ícones exclusivos (Espada para Dashboard) em todas as telas.

---

## 🛠️ Stack Tecnológica

### Frontend
- **React.js + Vite**: Desenvolvimento rápido e performance otimizada.
- **Leaflet**: Motor para o mapa interativo.
- **Framer Motion**: Animações suaves de interface e notificações.
- **Bootstrap + Vanilla CSS**: Estrutura responsiva aliada a estilização premium customizada.

### Backend
- **Node.js & Express**: API REST rápida e confiável.
- **Socket.io**: Comunicação bi-direcional em tempo real, autenticada.
- **Firebase (Cloud Firestore)**: Persistência de usuários, mensagens, grupos e XP, acessada pelo backend via firebase-admin.
- **JWT (cookie httpOnly) + bcrypt**: Sessões seguras e senhas protegidas.
- **Sistema de Portas Inteligente**: Scripts automatizados para limpeza de portas (`5173`, `8080`) garantindo estabilidade no ambiente de dev.

---

## 🛠️ Como Iniciar

### Pré-requisitos
- **Node.js** 20 ou superior — [Download](https://nodejs.org/)
- Acesso ao projeto Firebase **rpgconnect-f23fe** (banco Firestore em `southamerica-east1`)
- Opcional: [Firebase CLI](https://firebase.google.com/docs/cli) (`npm i -g firebase-tools`) para publicar regras e índices

### 1. Instalação
```bash
git clone <url-do-repositorio>
cd RPGConnect/Connect_RPG
npm install          # instala o frontend e, em seguida, o backend (backend/)
```

### 2. Credenciais do Firebase
1. No [Console do Firebase](https://console.firebase.google.com/project/rpgconnect-f23fe/settings/serviceaccounts/adminsdk), abra **Configurações do projeto > Contas de serviço** e clique em **Gerar nova chave privada**.
2. Salve o arquivo baixado como `backend/serviceAccountKey.json` (ele é ignorado pelo Git — **nunca** compartilhe esta chave).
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
O script preserva ids, senhas (convertidas para bcrypt quando necessário), horários e mensagens não lidas, e pode ser executado mais de uma vez sem duplicar dados.

### Consumo do Firestore (plano gratuito)
O servidor mantém usuários, grupos e resumos de conversa num cache em memória atualizado pelo próprio Firestore, então a lista de conversas, o login e a validação de sessões não gastam leituras. Ele também conta as leituras e escritas do dia e, ao chegar em 90% do plano gratuito, recusa novas mensagens e alterações com um aviso claro, até a cota ser renovada (meia-noite do horário do Pacífico). O consumo do dia aparece em `http://localhost:8080/health`.

### Variáveis de ambiente
| Variável | Onde | Padrão | Descrição |
|---|---|---|---|
| `FIREBASE_PROJECT_ID` | `backend/.env` | `rpgconnect-f23fe` | Projeto Firebase |
| `FIREBASE_SERVICE_ACCOUNT` | `backend/.env` | `backend/serviceAccountKey.json` | Caminho da chave da conta de serviço |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | ambiente da hospedagem | — | Conteúdo da chave (alternativa ao arquivo, útil em servidores) |
| `FIRESTORE_COTA_LEITURAS` | `backend/.env` | `45000` | Leituras por dia antes de o servidor recusar operações (90% do plano gratuito). `0` = sem limite |
| `FIRESTORE_COTA_ESCRITAS` | `backend/.env` | `18000` | Escritas por dia antes de o servidor recusar operações (90% do plano gratuito). `0` = sem limite |
| `JWT_SECRET` | `backend/.env.local` | aleatório por execução | Segredo das sessões (sem ele, todos precisam logar de novo a cada reinício) |
| `JWT_EXPIRES_IN` | `backend/.env.local` | `8h` | Duração da sessão |
| `PORT` | `backend/.env` | `8080` | Porta do backend |
| `CORS_ORIGIN` | `backend/.env` | `http://localhost:5173` | Origens do frontend autorizadas (separadas por vírgula) |
| `COOKIE_SAMESITE` | `backend/.env` | `strict` | Use `none` (com HTTPS) se frontend e backend estiverem em domínios diferentes |
| `VITE_API_URL` | `Connect_RPG/.env.local` | `http://localhost:8080` | Endereço do backend usado pelo frontend |

---

## 🔐 Segurança
- O Firestore é acessado **somente pelo backend** (firebase-admin); as regras do banco negam qualquer acesso direto de navegadores.
- Senhas guardadas com **bcrypt**; login com limite de tentativas.
- Sessão em **JWT dentro de cookie httpOnly** (inacessível ao JavaScript da página), validada nas rotas REST e no handshake do Socket.IO. O logout revoga a sessão em todos os dispositivos.
- O servidor identifica o remetente pelo token: ninguém envia mensagens em nome de outra pessoa nem entra em salas alheias. Históricos de conversas e grupos só são acessíveis aos participantes.
- Mensagens validadas no servidor (até 2.000 caracteres), com limite de frequência e chave de idempotência contra duplicação.
- XP controlado pelo servidor, com limites diários por tipo de ação.

---

## 📜 Scripts Disponíveis (em `Connect_RPG/`)
- `npm run dev`: inicia frontend e backend (libera antes as portas 5173 e 8080, encerrando apenas processos Node)
- `npm run dev:frontend` / `npm run dev:backend`: inicia só uma das partes
- `npm run build`: gera a versão de produção do frontend
- `npm run lint`: verifica o código com ESLint
- `npm test`: testes do frontend (Vitest) e do backend (integração com o Firestore, em coleções `teste_*` isoladas)
- `npm run migrar:firestore`: copia os dados do PostgreSQL antigo para o Firestore
- `npm run firebase:deploy`: publica as regras e os índices do Firestore

---

© 2026 RPG Connect — *Criado por aventureiros, para aventureiros.*
