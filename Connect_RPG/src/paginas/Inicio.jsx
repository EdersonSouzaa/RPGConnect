import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Axe, BookOpen, Castle, Check, Compass, Feather, KeyRound, MapPin, Moon, Sun, Swords, WandSparkles } from "lucide-react";
import { NavPublica } from "../design_system_projeto/Navegacao";
import { Logo } from "../design_system_projeto/Marca";
import Dado from "../design_system_projeto/Dado";
import { Botao, Faixa, LinkSeta, TextoVivo } from "../design_system_projeto/ui";
import { useInclinar, useMouseParallax, useMovimento } from "../design_system_projeto/movimento";
import { getUsuarioLogado } from "../js/auth";
import { CATEGORIAS, calcularStatusReal, formatarHorario, locaisRPG } from "../js/locais";
import { CATEGORIAS_LOCAL, categoriaDe } from "../js/categorias";
import { ATRIBUTOS, CLASSES_RPG } from "../js/classes";
import { JOGOS } from "./jogos";
import { REGRAS_XP } from "./dados";
import "./inicio.css";

const EMBLEMAS = {
  "Paladino": Sun, "Mago Arcano": WandSparkles, "Explorador": Compass, "Mestre de Armas": Swords,
  "Guardião do Tesouro": KeyRound, "Escriba Místico": Feather, "Sombra Carmesim": Moon,
  "Berserker Furioso": Axe, "Arquimago": BookOpen, "Sentinela": Castle,
};
const CORES_CLASSE = ["#8b5cf6", "#ff5ca8", "#6f9ce0", "#ff9d42", "#3ddc84"];
const FUNDOS_JOGO = ["#6f9ce0", "#ff9d42", "#d9f45a", "#8b5cf6"];
const VARIANTES_PASSE = ["ceu", "escuro", "lima", "escuro"];
// Velocidades de parallax variadas: cada elemento anda num ritmo, dando profundidade
const RITMOS = [0.18, 0.42, 0.28, 0.5, 0.22];

export default function Inicio() {
  const usuario = getUsuarioLogado();
  const comecar = usuario ? "/dashboard" : "/signup";
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const [categoria, setCategoria] = useState("todas");
  const [email, setEmail] = useState("");
  useMovimento(categoria);
  useMouseParallax(heroRef);
  useInclinar();

  const status = useMemo(() => new Map(locaisRPG.map((l) => [l.nome, calcularStatusReal(l).aberto])), []);
  const abertos = locaisRPG.filter((l) => status.get(l.nome));
  const vitrine = (categoria === "todas" ? abertos : locaisRPG.filter((l) => l.categoria === categoria)).slice(0, 4);

  const convidar = (e) => {
    e.preventDefault();
    navigate(`/signup${email.trim() ? `?email=${encodeURIComponent(email.trim())}` : ""}`);
  };

  return (
    <div className="dp inicio-dp">
      {/* ================= HERO ================= */}
      <section ref={heroRef} className="dp-grade inicio-dp__hero">
        <NavPublica links={[
          { href: "#locais", rotulo: "Locais" },
          { href: "#classes", rotulo: "Classes" },
          { para: "/guia", rotulo: "Guia do Mestre" },
        ]} />

        <div className="dp-container inicio-dp__palco">
          {/* Caixas de jogo: seguem o mouse (transform) e se afastam girando ao rolar (translate/rotate) */}
          <div className="inicio-dp__objeto inicio-dp__objeto--esq" data-profundidade="-28" data-parallax="-0.9" data-parallax-rot="18">
            <img src={JOGOS[1].imagem} alt="" className="dp-flutuar" style={{ "--duracao": "7s" }} />
          </div>
          <div className="inicio-dp__objeto inicio-dp__objeto--dir" data-profundidade="-22" data-parallax="-0.6" data-parallax-rot="-14">
            <img src={JOGOS[0].imagem} alt="" className="dp-flutuar" style={{ "--duracao": "8s", "--atraso": "-3s" }} />
          </div>
          <span className="inicio-dp__dado inicio-dp__dado--1" data-profundidade="40" data-parallax="-1.6" data-parallax-rot="90"><Dado cor="lima" tamanho={92} numero={20} className="dp-flutuar" style={{ "--duracao": "5s" }} /></span>
          <span className="inicio-dp__dado inicio-dp__dado--2" data-profundidade="56" data-parallax="-2.2" data-parallax-rot="-120"><Dado cor="rosa" tamanho={62} className="dp-flutuar" style={{ "--duracao": "6s", "--atraso": "-2s" }} /></span>
          <span className="inicio-dp__dado inicio-dp__dado--3" data-profundidade="34" data-parallax="-1.2" data-parallax-rot="70"><Dado cor="ceu" tamanho={74} className="dp-flutuar" style={{ "--duracao": "6.5s", "--atraso": "-4s" }} /></span>

          <div className="inicio-dp__centro" data-parallax="0.35">
            <p className="dp-chamada dp-revelar">RPG e jogos de mesa · Fortaleza</p>
            <TextoVivo as="h1" letras className="dp-display dp-display--xl inicio-dp__titulo" atraso={150}
              linhas={[["Encontre"], ["sua", ["party", "dp-degrade"]]]} />
            <p className="inicio-dp__sub dp-revelar" style={{ "--atraso-r": "700ms" }}>Taberna em tempo real · {locaisRPG.length} locais · {CLASSES_RPG.length} classes</p>
            <div className="dp-linha dp-revelar" style={{ gap: 20, justifyContent: "center", "--atraso-r": "850ms" }}>
              <Botao variante="branco" para={comecar}>{usuario ? "Meu painel" : "Começar a jogar"}</Botao>
              <a href="#locais" className="dp-play">
                <span className="dp-play__circulo"><MapPin size={20} aria-hidden="true" /></span>
                Ver locais abertos
              </a>
            </div>
          </div>

          {/* Cards de vidro com números reais */}
          <div className="dp-vidro inicio-dp__stat inicio-dp__stat--1 dp-revelar" data-revelar="esquerda" data-parallax="-0.5" style={{ "--atraso-r": "1000ms" }}>
            <span className="dp-numero" data-contar={String(abertos.length)}>{abertos.length}</span>
            <span className="dp-pequeno">abertos agora</span>
          </div>
          <div className="dp-vidro inicio-dp__stat inicio-dp__stat--2 dp-revelar" data-revelar="direita" data-parallax="-0.8" style={{ "--atraso-r": "1150ms" }}>
            <span className="dp-numero" data-contar="+50">+50</span>
            <span className="dp-pequeno">XP de bônus nos favoritos</span>
          </div>
        </div>

        {/* Palavra vazada desliza de lado conforme a rolagem */}
        <p className="dp-display dp-vazado inicio-dp__vazado" aria-hidden="true" data-parallax-x="-3">Aventureiros</p>
      </section>

      <Faixa itens={["Vamos jogar", "Role os dados", "Monte sua party", "Ache sua mesa"]} velocidade={70} />

      {/* ================= LOCAIS (cards de passe) ================= */}
      <section id="locais" className="dp-secao">
        <div className="dp-container">
          <div className="inicio-dp__locais-topo">
            <div className="dp-linha" style={{ gap: 18, alignItems: "flex-end" }} data-parallax="0.2">
              <TextoVivo className="dp-display dp-display--lg" linhas={[[["Mesas", "dp-vazado"], "abertas"], ["agora"]]} />
              <span className="inicio-dp__asterisco dp-girar-lento" aria-hidden="true">✳</span>
            </div>
            <div className="dp-linha inicio-dp__filtros dp-revelar" data-revelar="direita" role="group" aria-label="Filtrar por tipo de local">
              <button type="button" className="dp-filtro" aria-pressed={categoria === "todas"} onClick={() => setCategoria("todas")}>Abertos agora</button>
              {CATEGORIAS.slice(0, 5).map((c) => (
                <button key={c} type="button" className="dp-filtro" aria-pressed={categoria === c} onClick={() => setCategoria(c)}>{CATEGORIAS_LOCAL[c]?.nome || c}</button>
              ))}
            </div>
          </div>

          {vitrine.length === 0 ? (
            <p className="dp-lead">Nenhum local aberto neste horário. Veja todos no <Link to="/mapa" className="dp-link">mapa</Link>.</p>
          ) : (
            <div className="inicio-dp__passes">
              {vitrine.map((l, i) => {
                const { Icone, nome } = categoriaDe(l);
                const aberto = status.get(l.nome);
                return (
                  <div key={`${categoria}-${l.nome}`} data-parallax={String(RITMOS[i] - 0.1)}>
                    <article className={`dp-passe dp-passe--${VARIANTES_PASSE[i % 4]} dp-inclinavel dp-revelar`} data-revelar="zoom" style={{ "--atraso-r": `${i * 90}ms` }}>
                      <Icone size={150} strokeWidth={1} className="dp-passe__marca" aria-hidden="true" />
                      <span className="dp-passe__tipo">{nome} · {aberto ? "aberto agora" : "fechado"}</span>
                      <h3 className="dp-passe__nome">{l.nome}</h3>
                      <div className="dp-passe__rodape">
                        <span className="dp-passe__hora"><small>Horário</small>{formatarHorario(l)}</span>
                        <Botao para="/mapa" variante="escuro">Rota</Botao>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          )}
          <div className="inicio-dp__ver-todos dp-revelar" data-revelar="esquerda"><LinkSeta para="/mapa">Ver os {locaisRPG.length} locais no mapa</LinkSeta></div>
        </div>
      </section>

      <Faixa inclinada lima sentido={-1} velocidade={55} itens={["Taberna", "Mapa", "Ficha", "XP", "Grupos", "Guia do Mestre"]} />

      {/* ================= TABERNA ================= */}
      <section className="dp-secao">
        <div className="dp-container inicio-dp__servico">
          <div className="dp-pilha" style={{ gap: 20 }} data-parallax="0.15">
            <TextoVivo className="dp-titulo" linhas={[["A Taberna é o chat"], ["da sua", ["campanha.", "dp-degrade"]]]} />
            <p className="dp-lead dp-revelar" data-revelar="esquerda">Converse em privado ou crie um grupo para cada mesa. As mensagens chegam na hora e o sino avisa quando alguém te chamou.</p>
            <ul className="inicio-dp__checks">
              {["Grupos com quantas pessoas a mesa tiver", "Mensagens privadas em tempo real", "Cada mensagem soma XP na sua ficha"].map((t, i) => (
                <li key={t} className="dp-revelar" data-revelar="esquerda" style={{ "--atraso-r": `${150 + i * 110}ms` }}><Check size={16} aria-hidden="true" /> {t}</li>
              ))}
            </ul>
            <div className="dp-revelar" style={{ "--atraso-r": "450ms" }}><Botao variante="contorno" seta para={usuario ? "/chat" : "/signup"}>Entrar na Taberna</Botao></div>
          </div>
          <div className="inicio-dp__pilha-dados" aria-hidden="true">
            <span className="inicio-dp__d-grande" data-parallax="0.6" data-parallax-rot="40" data-parallax-escala="0.12"><Dado cor="violeta" tamanho={220} numero={20} className="dp-flutuar" style={{ "--duracao": "7s" }} /></span>
            <span className="inicio-dp__d-medio" data-parallax="1.4" data-parallax-rot="-90"><Dado cor="laranja" tamanho={120} className="dp-flutuar" style={{ "--duracao": "6s", "--atraso": "-2s" }} /></span>
            <span className="inicio-dp__d-pequeno" data-parallax="2" data-parallax-rot="120"><Dado cor="lima" tamanho={86} className="dp-flutuar" style={{ "--duracao": "5s", "--atraso": "-1s" }} /></span>
          </div>
        </div>
      </section>

      {/* ================= NÚMEROS ================= */}
      <section className="inicio-dp__numeros-secao">
        <div className="dp-container">
          <dl className="dp-vidro inicio-dp__numeros dp-revelar" data-revelar="zoom" data-parallax="0.12">
            <div><dt className="dp-numero" data-contar={String(locaisRPG.length)}>{locaisRPG.length}</dt><dd>locais em Fortaleza</dd></div>
            <div><dt className="dp-numero" data-contar={String(abertos.length)}>{abertos.length}</dt><dd>abertos neste momento</dd></div>
            <div><dt className="dp-numero" data-contar={String(CLASSES_RPG.length)}>{CLASSES_RPG.length}</dt><dd>classes de herói</dd></div>
            <div><dt className="dp-numero" data-contar={String(JOGOS.length)}>{JOGOS.length}</dt><dd>jogos para favoritar</dd></div>
          </dl>
        </div>
      </section>

      {/* ================= JOGOS EM ALTA ================= */}
      <section className="dp-secao">
        <div className="dp-container inicio-dp__alta">
          <div className="inicio-dp__jogos">
            {JOGOS.map((j, i) => (
              <div key={j.id} data-parallax={String([0.1, 0.55, 0.35, 0.8][i])}>
                <figure className="inicio-dp__jogo dp-inclinavel dp-revelar" data-revelar="zoom" style={{ "--fundo": FUNDOS_JOGO[i], "--atraso-r": `${i * 100}ms` }}>
                  <img src={j.imagem} alt={`Caixa do jogo ${j.nome}`} loading="lazy" />
                </figure>
              </div>
            ))}
          </div>
          <div className="dp-pilha" style={{ gap: 18 }} data-parallax="-0.15">
            <p className="dp-chamada dp-revelar" data-revelar="direita">Estante da guilda</p>
            <TextoVivo className="dp-titulo" linhas={[["Escolha seus três"], ["jogos", ["favoritos", "dp-degrade"]]]} />
            <p className="dp-lead dp-revelar" data-revelar="direita">No painel você monta a sua estante. Completar os três rende um bônus único de 50 XP.</p>
            <ul className="inicio-dp__xp">
              {REGRAS_XP.map((r, i) => (
                <li key={r.id} className="dp-revelar" data-revelar="direita" style={{ "--atraso-r": `${i * 80}ms` }}>
                  <span>{r.acao}<small>{r.limite}</small></span><strong>+{r.xp} XP</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ================= CLASSES ================= */}
      <section id="classes" className="dp-secao inicio-dp__classes-secao">
        <div className="dp-container">
          <div className="inicio-dp__classes-topo">
            <div data-parallax="0.2"><TextoVivo className="dp-display dp-display--lg" linhas={[["Escolha", ["sua", "dp-vazado"]], ["classe"]]} /></div>
            <p className="dp-lead dp-revelar" data-revelar="direita" style={{ maxWidth: 380 }}>Toda conta recebe uma das {CLASSES_RPG.length} classes, com atributos e duas habilidades próprias.</p>
          </div>
          <ul className="inicio-dp__classes">
            {CLASSES_RPG.map((c, i) => {
              const Emblema = EMBLEMAS[c.nome] || Swords;
              const cor = CORES_CLASSE[i % CORES_CLASSE.length];
              return (
                <li key={c.nome} data-parallax={String(RITMOS[i % 5] - 0.15)}>
                  <div className="inicio-dp__classe dp-inclinavel dp-revelar" style={{ "--cor": cor, "--atraso-r": `${(i % 5) * 80}ms` }}>
                    <span className="inicio-dp__emblema"><Emblema size={26} aria-hidden="true" /></span>
                    <h3 className="dp-subtitulo">{c.nome}</h3>
                    <p className="dp-pequeno">{c.descricao}</p>
                    <dl className="inicio-dp__stats">
                      {ATRIBUTOS.map(({ chave, rotulo }) => <div key={chave}><dt>{rotulo.slice(0, 3)}</dt><dd>{c.stats[chave]}</dd></div>)}
                    </dl>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ================= CONVITE ================= */}
      <section className="dp-secao">
        <div className="dp-container inicio-dp__convite">
          <TextoVivo className="dp-titulo" linhas={[["Sua próxima sessão"], ["começa com um", ["convite.", "dp-degrade"]]]} />
          <form className="inicio-dp__convite-form dp-revelar" data-revelar="direita" onSubmit={convidar}>
            <label htmlFor="convite-email" className="dp-oculto">Seu e-mail</label>
            <input id="convite-email" className="dp-input" type="email" placeholder="Seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Botao type="submit">Criar conta</Botao>
          </form>
        </div>
      </section>

      <footer className="dp-rodape">
        <div className="dp-container">
          <div className="dp-rodape__grade">
            <div className="dp-pilha dp-revelar" style={{ gap: 14 }}>
              <Logo />
              <p className="dp-pequeno" style={{ maxWidth: 300 }}>A comunidade de RPG e jogos de mesa de Fortaleza.</p>
            </div>
            {[
              ["Jogar", [["/chat", "Taberna"], ["/mapa", "Mapa"], ["/dashboard", "Painel"]]],
              ["Aprender", [["/guia", "Guia do Mestre"], ["#classes", "Classes"], ["#locais", "Locais"]]],
              ["Conta", [["/login", "Entrar"], ["/signup", "Criar conta"], ["/perfil", "Perfil"]]],
            ].map(([titulo, links], i) => (
              <div key={titulo} className="dp-revelar" style={{ "--atraso-r": `${(i + 1) * 90}ms` }}>
                <h4>{titulo}</h4>
                <ul>{links.map(([para, rotulo]) => <li key={rotulo}>{para.startsWith("#") ? <a href={para}>{rotulo}</a> : <Link to={para}>{rotulo}</Link>}</li>)}</ul>
              </div>
            ))}
          </div>
          <div className="dp-rodape__base"><span>© 2026 RPGConnect</span><span>Fortaleza, CE</span></div>
        </div>
      </footer>
    </div>
  );
}
