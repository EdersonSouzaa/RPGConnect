# Design system "Arena" (RPGConnect)

Mistura de três referências, adaptada para comunidades de RPG e jogos de mesa: chamativa, aventureira e amigável.

| Referência | O que foi extraído | Onde está |
|---|---|---|
| **Evento de games** ("Travis Scott a War Tour") | Títulos condensados gigantes em caixa alta, palavra vazada ao fundo ("WARRIORS" → "AVENTUREIROS"), objetos nos dois lados do título, faixa branca "LET'S PLAY", título misto vazado/cheio com ✳, cards de passe azul e preto com botão, logo central em círculo branco, grade fina no fundo, botão branco + botão circular "Watch trailer" | `.dp-display`, `.dp-vazado`, `.dp-faixa`, `.dp-passe--ceu/escuro`, `.dp-logo__selo`, `.dp-grade`, `.dp-play` |
| **Agência web3** ("Web3 Design Agency") | Fundo escuro com manchas de cor desfocadas (violeta e laranja), palavra em degradê rosa→laranja, cards de vidro com números, faixa inclinada com ✦, objeto central chamativo, lista com checks, botões em pílula, barra de números | `.dp::before` (manchas), `.dp-degrade`, `.dp-vidro`, `.dp-numero`, `.dp-faixa--inclinada`, `Dado.jsx` |
| **Marketplace NFT** ("Discover Digital Art") | Brilho verde no fundo, botão lima, barra de estatísticas, grade de imagens arredondadas com fundos de cor, cards com avatar sobreposto no topo, newsletter com campo + botão, rodapé em colunas | `.dp-btn--lima`, `.inicio-dp__jogos`, `.inicio-dp__classe` + `__emblema`, `.inicio-dp__convite`, `.dp-rodape` |

## Uso

```js
import "./design-system/index.css";
```

Envolva a página em `.dp`. As manchas de luz ficam fixas atrás de tudo e a grade aparece com `.dp-grade`. Todas as classes usam o prefixo `dp-`. As fontes (Anton e Space Grotesk) estão no `index.html`.

## Tokens (`tokens.css`)

| Grupo | Tokens |
|---|---|
| Fundo | `--dp-noite #0a0a0e`, `--dp-noite-2/3`, `--dp-vidro`, `--dp-vidro-borda`, `--dp-grade` |
| Texto | `--dp-branco` (18.6:1), `--dp-texto` (11.4:1), `--dp-texto-2` (6.6:1) |
| Destaques | `--dp-lima #d9f45a` (botão principal, texto escuro 15:1), `--dp-ceu #6f9ce0` (card de passe), `--dp-rosa`, `--dp-laranja`, `--dp-violeta`, `--dp-verde` (aberto agora), `--dp-degrade` |
| Manchas | `--dp-mancha-violeta`, `--dp-mancha-laranja`, `--dp-mancha-verde` |
| Fontes | `--dp-display` Anton · `--dp-fonte` Space Grotesk |
| Forma | raios `12 / 20 / 28px`, `--dp-pilula` |

## Componentes

| Arquivo | Exporta |
|---|---|
| `Marca.jsx` | `Simbolo` (d20 em contorno) e `Logo` (selo branco redondo + nome) |
| `Dado.jsx` | d20 "quase 3D" com facetas em degradê, brilho e sombra colorida. Paletas: `lima`, `violeta`, `rosa`, `ceu`, `laranja`. É vetor, então fica nítido em qualquer tamanho. |
| `ui.jsx` | `Botao` (`lima`, `branco`, `contorno`, `escuro`), `LinkSeta`, `Campo`, `Barra`, `Faixa` (faixa corrida que reage à rolagem) e `TextoVivo` (palavras sobem de uma máscara; com `letras`, as letras caem uma a uma) |
| `Navegacao.jsx` | `NavPublica` (links à esquerda, logo no centro, conta à direita), `LinksNav`, `BotaoMenu` |
| `NavApp.jsx` | Navegação logada, com sino, nível e saída. Fica num arquivo separado para o sino só carregar nas páginas logadas. |
| `movimento.js` | `useMovimento()` (revelar ao rolar, contadores e parallax), `useMouseParallax(ref)`, `useInclinar()` (cards em 3D seguindo o mouse) e `useFaixaViva(ref)` |

## Movimento

| Recurso | Como usar |
|---|---|
| Parallax vertical, lateral, giro e zoom | `data-parallax="0.3"`, `data-parallax-x="-3"`, `data-parallax-rot="20"`, `data-parallax-escala="0.1"`. Usa as propriedades `translate`, `rotate` e `scale`, que se somam a qualquer `transform` já existente. Não coloque no mesmo elemento que tem `.dp-flutuar`: use um invólucro. |
| Revelar | `.dp-revelar`, com `data-revelar="esquerda"`, `"direita"` ou `"zoom"` e `--atraso-r` para escalonar |
| Texto vivo | `<TextoVivo linhas={[["Mesas", ["abertas", "dp-degrade"]]]} letras />` |
| Contadores | `data-contar="20"` (aceita prefixo, como `"+50"`) |
| Cards 3D | classe `.dp-inclinavel` + `useInclinar()` na página. O brilho segue o cursor. |
| Faixas | `<Faixa itens={[...]} sentido={-1} />`: andam sozinhas, aceleram e invertem com a rolagem e inclinam conforme a velocidade |

Tudo roda em `requestAnimationFrame`, ignora elementos longe da tela e fica sempre ligado, mesmo com "movimento reduzido" no sistema.

Classes de apoio: `dp-chip` (com `--aberto` pulsando), `dp-filtro`, `dp-input`, `dp-aviso`, `dp-modal`, `dp-flutuar`. O site é sempre animado, mesmo com "movimento reduzido" ligado no sistema (decisão do projeto; ver `semMovimento` em `movimento.js`).

## Páginas (`src/features/<funcionalidade>/`)

| Rota | Página |
|---|---|
| `/` | Hero com caixas de jogo nos lados, dados flutuando, título gigante, "AVENTUREIROS" vazado e cards de vidro com números reais. Depois: faixa "Vamos jogar", locais abertos em cards de passe (com filtro), faixa inclinada, bloco da Taberna, barra de números, estante de jogos + regras de XP, classes com emblema no topo, convite por e-mail (leva ao cadastro já preenchido) e rodapé em colunas. |
| `/login`, `/signup` | Palco com título gigante, dados e caixa de jogo + formulário de vidro |
| `/dashboard` | Saudação com nome em degradê, nível dentro de um d20, locais abertos como cards de passe, estante, ficha da classe, como ganhar XP e curiosidade |

Todos os números vêm dos dados reais (locais, horário de Fortaleza, classes e regras de XP do servidor). `/guia` também usa o Arena (pilares, sistemas em cards de passe, primeira sessão, dica e download do PDF). Chat, Mapa e Perfil ainda estão no visual antigo.
