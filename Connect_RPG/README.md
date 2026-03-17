# ⚔️ RPGConnect — O Portal Definitivo do Aventureiro

**RPGConnect** é uma plataforma completa e profissional desenvolvida para jogadores de RPG de mesa e entusiastas de board games. O sistema conecta jogadores a locais físicos, permite a formação de grupos via chat em tempo real e oferece um sistema de progressão de personagem (XP) integrado.

---

## 🚀 Principais Funcionalidades

### 📍 Mapa do Mestre (Kingdom Explorer)
Uma interface de mapa profissional e temática que permite:
- **Exploração de Locais**: Encontre Guildas, Tavernas, Masmorras e Bibliotecas próximas.
- **Categorização em Tempo Real**: Locais classificados por tipo com status dinâmicos (Portões Abertos, Caminho Bloqueado).
- **Navegação Imersiva**: Sistema de rotas ("Zarpas para cá") com estética de diário de aventura.

### 💬 Taberna Digital (Chat em Tempo Real)
Sistema de comunicação robusto utilizando **Socket.io**:
- **Privacidade Total**: Histórico de mensagens isolado por usuário e contato.
- **Feedback Visual**: Indicadores de "Usuário digitando" e usuários online.
- **Progressão Geográfica**: Ganho de XP por interação social.

### 🛡️ Painel do Herói (Dashboard & XP)
Onde reside a identidade do jogador:
- **Sistema de Nível**: Barra de XP e badges de nível premium integrados diretamente no cabeçalho.
- **Identidade Heroica**: Cartões de perfi customizáveis com classes de RPG e sistemas favoritos.
- **Sincronização Global**: Nível e XP consistentes em todas as telas do sistema.

### 🚪 Portal de Acesso (Auth)
- **Login & Cadastro**: Interface otimizada com layout "breathable", espaçamento equilibrado e validações em tempo real.
- **Proteção de Rotas**: Acesso restrito a recursos da guilda apenas para aventureiros autenticados.

---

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

1. **Instale as dependências**:
   ```bash
   npm install
   ```

2. **Inicie o Ambiente de Desenvolvimento**:
   ```bash
   npm run dev
   ```
   *Nota: O sistema limpa automaticamente as portas em uso antes de iniciar o servidor.*

---

© 2026 RPG Connect — *Criado por aventureiros, para aventureiros.*
