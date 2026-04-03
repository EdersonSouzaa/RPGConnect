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
- **Socket.io**: Comunicação bi-direcional em tempo real.
- **Sistema de Portas Inteligente**: Scripts automatizados para limpeza de portas (`5173`, `8080`) garantindo estabilidade no ambiente de dev.

---

## 🛠️ Como Iniciar

### Pré-requisitos
- **Node.js** (versão 16 ou superior) - [Download aqui](https://nodejs.org/)
- **PostgreSQL** (versão 12 ou superior) - [Download aqui](https://www.postgresql.org/download/)
- **Git** (opcional, para clonar o repositório)

### 1. Clonagem e Instalação
Clone o repositório e instale as dependências:
```bash
git clone <url-do-repositorio>
cd Connect_RPG
npm install
```

### 2. Configuração do Banco de Dados
1. Instale e inicie o PostgreSQL.
2. Crie um banco de dados chamado `RPG`:
   ```sql
   CREATE DATABASE RPG;
   ```
3. Verifique se as credenciais no arquivo `backend/src/config/db.js` estão corretas (usuário: postgres, senha: Eder12345678!@, host: localhost, porta: 5432).

### 3. Migração do Banco de Dados
Execute a migração para criar as tabelas necessárias:
```bash
node backend/migrate.js
```

### 4. Execução do Sistema
Inicie o ambiente de desenvolvimento (frontend e backend simultaneamente):
```bash
npm run dev
```
- O frontend estará disponível em: `http://localhost:5173`
- O backend estará rodando em: `http://localhost:8080`

### 5. Acesso ao Sistema
Abra seu navegador e acesse `http://localhost:5173` para começar sua jornada no RPGConnect!

---

## 📜 Scripts Disponíveis
- `npm run dev`: Inicia frontend e backend em modo desenvolvimento
- `npm run dev:frontend`: Inicia apenas o frontend (Vite)
- `npm run dev:backend`: Inicia apenas o backend (Node.js)
- `npm run predev`: Limpa portas em uso antes de iniciar

---

© 2026 RPG Connect — *Criado por aventureiros, para aventureiros.*
