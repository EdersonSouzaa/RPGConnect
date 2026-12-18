# Design system "Crepúsculo" (RPGConnect)

Mistura de três referências, adaptada para comunidades de RPG e jogos de mesa. O nome vem do caminho de cores: do **pôr do sol** (laranja) ao **anoitecer** (azul), a hora em que a party se reúne em volta da mesa.

| Referência | O que foi extraído | Onde está aqui |
|---|---|---|
| **ATERRA** (pôr do sol laranja, imóveis) | Título geométrico pesado em caixa alta terminando com ponto laranja, pílula laranja com seta num círculo branco, link sublinhado, busca escura translúcida com divisórias, rótulo laranja "CURATED FOR…", cards altos com barra laranja à esquerda do título | `.cr-display`, `.cr-ponto`, `.cr-btn--chama` + `.cr-btn__circulo`, `.cr-link`, `.cr-busca`, `.cr-rotulo--chama`, `.cr-cartao-foto` |
| **NOMAD** (anoitecer azul, viagem lenta) | Serifa elegante com palavra em itálico, rótulos pequenos e bem espaçados, contador `01 / 03` com lista de palavras, texto lateral em caixa alta, seção bege em destaque com manuscrito sobre a imagem e coluna lateral, seção azul com selo circular girando, rodapé editorial | `.cr-serifa` + `em`, `.cr-rotulo`, `.cr-contador`, `.cr-lateral`, `.cr-destaque` + `.cr-script`, `.cr-selo` (`SeloGiratorio`), `.cr-rodape` |
| **DAHON** (branco e preto, loja de móveis) | Navegação branca em pílula flutuante, faixa preta com 4 recursos e ícones, carrossel horizontal de categorias com contagem, cards de produto com fundo claro e etiquetas (`-11%`, `Out of stock`), seção dividida texto + imagem arredondada, seção "Bestseller" preta | `.cr-nav__pilula`, `.cr-faixa`, `.cr-carrossel` + `.cr-categoria`, `.cr-produto` + `.cr-etiqueta`, `.inicio-cr__bonus`, `.cr-escuro` |

**O toque de RPG:** o sol do pôr do sol é um **d20 brilhando** (`.cr-sol` com `Simbolo`). Os locais viram "reinos", os recursos viram "caminhos", os "produtos" são jogos e curiosidades, e os manuscritos falam a língua da mesa ("Menos regras, mais história", "role a iniciativa").

## Uso

```js
import "./design_system_projeto/index.css"; // tokens + componentes
```

- Envolva a página em `.cr`.
- Seções: `.cr-escuro` (carvão), `.cr-noite` (azul do anoitecer), `.cr-areia` (bege), `.cr-branco`.
- Todas as classes usam o prefixo `cr-`.
- O reset usa `:where(.cr)`, que tem especificidade zero e por isso nunca vence uma classe de componente.

As fontes são carregadas no `index.html`: Outfit, Instrument Serif, Caveat e Plus Jakarta Sans.

## Tokens (`tokens.css`)

| Grupo | Tokens |
|---|---|
| Noite | `--cr-carvao #0e0e11`, `--cr-carvao-2/3`, `--cr-noite #16213a`, `--cr-noite-2/3` |
| Dia | `--cr-papel #faf8f4`, `--cr-branco`, `--cr-areia #efe9df`, `--cr-cinza #f1efeb`, `--cr-linha` |
| Texto | `--cr-tinta`, `--cr-texto-2`, `--cr-texto-3` (fundo claro); `--cr-luz`, `--cr-nevoa` (fundo escuro) |
| Chama (acento) | `--cr-chama #ff6b1a` (detalhes), `--cr-chama-forte #c94a0c` (botões), `--cr-chama-escura` (hover), `--cr-chama-clara #ff9a5a` (texto no escuro), `--cr-chama-suave`, `--cr-rosa`, `--cr-ambar` |
| Degradês | `--cr-por-do-sol`, `--cr-anoitecer`, `--cr-brilho` (brilho do sol-d20) |
| Fontes | `--cr-fonte-display` Outfit · `--cr-fonte-serifa` Instrument Serif · `--cr-fonte-script` Caveat · `--cr-fonte-texto` Plus Jakarta Sans |
| Raios | `xs 6`, `sm 12`, `md 20`, `lg 28`, `pilula 999` |

### Contraste (WCAG AA)
- Branco sobre `--cr-chama` daria só 3:1. Por isso os botões usam `--cr-chama-forte`, com **4.7:1**.
- O `--cr-chama` puro fica só em barras, pontos, ícones e no brilho.
- Texto laranja em fundo escuro usa `--cr-chama-clara` (7.9:1 no carvão).
- `--cr-texto-3` no papel dá 5.6:1. `--cr-nevoa` no carvão dá 9.6:1.
- Texto sobre foto ganha `.cr-sobre-foto`, que aplica uma sombra suave.
- As animações (sol flutuando, selo girando e a entrada com `.cr-surgir`) são desligadas com `prefers-reduced-motion`.

## Componentes React

| Arquivo | Exporta |
|---|---|
| `Marca.jsx` | `Simbolo` (d20, `currentColor`; `traco` ajusta a espessura) e `Logo` (nome + subtítulo espaçado "GUILDA DE MESA") |
| `ui.jsx` | `Botao` (variantes `chama`, `tinta`, `branco`, `contorno`, `contorno-claro`; `seta` vira o círculo branco no botão laranja), `LinkSeta`, `BotaoCirculo`, `Rotulo`, `Progresso`, `Campo`, `SeloGiratorio` |
| `Navegacao.jsx` | `NavPublica` (pílula branca sobre o hero; no celular, os links de conta vão para o menu) e `BotaoMenu` |
| `NavApp.jsx` | Pílula da área logada, com notificações, avatar com nível e saída. Fica num arquivo próprio para que o sino (socket e animações) só carregue nas páginas logadas. |
| `useSurgir.js` | Faz aparecer o `.cr-surgir` quando ele entra na tela |

## Páginas que usam (`src/paginas_projeto/`)

| Rota | Página |
|---|---|
| `/` | `Inicio.jsx`: hero de pôr do sol com o sol-d20, busca escura, faixa preta, caminhos (Aterra), carrossel de reinos + mesas (Dahon), classe em destaque (Nomad), bônus de +50 XP, segredos do multiverso, "Colecione momentos" e rodapé |
| `/login`, `/signup` | `LayoutAcesso.jsx` + `Entrar.jsx` / `Cadastro.jsx` |
| `/dashboard` | `Painel.jsx`: hero com cartão de nível, caminhos, favoritos como cards de produto, classe com atributos e curiosidades |

Chat, Mapa, Perfil e Guia ainda estão no visual antigo.
