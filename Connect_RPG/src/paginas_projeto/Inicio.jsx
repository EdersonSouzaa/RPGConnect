import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Clock, LayoutGrid, MapPin, MessagesSquare, Search, ShieldCheck, Sparkles, Sun,
} from "lucide-react";
import { NavPublica } from "../design_system_projeto/Navegacao";
import { Logo, Simbolo } from "../design_system_projeto/Marca";
import { Botao, BotaoCirculo, LinkSeta, Rotulo, SeloGiratorio } from "../design_system_projeto/ui";
import { useSurgir } from "../design_system_projeto/useSurgir";
import { getUsuarioLogado } from "../js/auth";
import { CATEGORIAS, calcularStatusReal, formatarHorario, locaisRPG } from "../js/locais";
import { CATEGORIAS_LOCAL, categoriaDe } from "../js/categorias";
import { ATRIBUTOS, CLASSES_RPG, CURIOSIDADES_RPG, LISTA_JOGOS } from "../js/classes";
import "../styles/projeto/inicio.css";

import imgMontanhas from "../assets/mountains_rpg.png";
import imgLivro from "../assets/book.png";
import imgMago from "../assets/magic_character_photo.png";
import imgMapa from "../assets/adventure.png";
import imgTesouro from "../assets/treasure_chest_photo.png";
import imgEspadas from "../assets/sword_shield.png";

const RECURSOS = [
  { Icone: MessagesSquare, titulo: "Chat em tempo real", texto: "Privado e em grupo" },
  { Icone: Clock, titulo: "Horários de verdade", texto: "Veja o que está aberto agora" },
  { Icone: Sparkles, titulo: "XP e níveis", texto: "Conferidos pelo servidor" },
  { Icone: ShieldCheck, titulo: "Sessão segura", texto: "Seus dados protegidos" },
];

// Cards "Modern Villas / City Residences / Coastal Homes" do Aterra
const CAMINHOS = [
  { para: "/chat", titulo: "Taberna Digital", sub: "Chat e grupos em tempo real", arte: imgMago, fundo: "linear-gradient(170deg, #ff8a3d 0%, #d9482b 45%, #4a1f35 100%)" },
  { para: "/mapa", titulo: "Explorador de Reinos", sub: "Locais para jogar e rotas", arte: imgMapa, fundo: "linear-gradient(170deg, #f7a36b 0%, #b8506a 50%, #2b2547 100%)" },
  { para: "/guia", titulo: "Guia do Mestre", sub: "Técnicas para conduzir a mesa", arte: imgLivro, fundo: "linear-gradient(170deg, #ffc067 0%, #e2683a 48%, #3b1f2a 100%)" },
];

const FUNDOS_PASTEL = ["#fde6dc", "#ede7fe", "#fdf0cf", "#dff3ea"];
const ARTES_CURIOSIDADES = [imgLivro, imgMago, imgTesouro, imgEspadas];
const PALAVRAS = ["Mesas", "Pessoas", "Histórias"];
const POR_PAGINA = 4;

export default function Inicio() {
  const usuario = getUsuarioLogado();
  const comecar = usuario ? "/dashboard" : "/signup";
  const [categoria, setCategoria] = useState("todas");
  const [funcionamento, setFuncionamento] = useState("todos");
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(0);
  const [indiceClasse, setIndiceClasse] = useState(1);
  const secaoLocais = useRef(null);
  useSurgir();

  const contagem = useMemo(() => {
    const porCategoria = {};
    locaisRPG.forEach((l) => { porCategoria[l.categoria] = (porCategoria[l.categoria] || 0) + 1; });
    return porCategoria;
  }, []);

  const locais = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return locaisRPG.filter((local) => {
      if (categoria !== "todas" && local.categoria !== categoria) return false;
      const { aberto } = calcularStatusReal(local);
      if (funcionamento === "abertos" && !aberto) return false;
      if (funcionamento === "fechados" && aberto) return false;
      return !termo || local.nome.toLowerCase().includes(termo);
    });
  }, [busca, categoria, funcionamento]);

  const totalPaginas = Math.max(1, Math.ceil(locais.length / POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas - 1);
  const locaisVisiveis = locais.slice(paginaAtual * POR_PAGINA, paginaAtual * POR_PAGINA + POR_PAGINA);
  const classe = CLASSES_RPG[indiceClasse];

  const escolherCategoria = (valor) => {
    setCategoria(valor);
    setPagina(0);
  };
  const filtrar = (atualizar) => (e) => {
    atualizar(e.target.value);
    setPagina(0);
  };
  const irParaLocais = (e) => {
    e.preventDefault();
    secaoLocais.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const trocarClasse = (passo) => setIndiceClasse((i) => (i + passo + CLASSES_RPG.length) % CLASSES_RPG.length);

  return (
    <div className="cr inicio-cr">
      {/* ================= HERO: céu de pôr do sol (Aterra) + contador e texto lateral (Nomad) ================= */}
      <section className="cr-hero inicio-cr__hero">
        <img src={imgMontanhas} alt="" className="cr-hero__foto" />
        <div className="cr-sol inicio-cr__sol" aria-hidden="true">
          <Simbolo cor="rgba(255, 255, 255, 0.9)" traco={0.55} tamanho="100%" />
        </div>
        <NavPublica
          links={[
            { href: "#locais", rotulo: "Locais", selo: locaisRPG.length, ativo: true },
            { href: "#caminhos", rotulo: "Recursos" },
            { href: "#classes", rotulo: "Classes" },
            { para: "/guia", rotulo: "Guia" },
          ]}
        />

        <div className="cr-container inicio-cr__hero-grade">
          <div className="inicio-cr__hero-texto cr-sobre-foto">
            <Rotulo className="cr-rotulo--claro inicio-cr__rotulo-hero">Role o dado <br />ache a sua mesa</Rotulo>
            <h1 className="cr-display">Encontre <br />sua party<span className="cr-ponto">.</span></h1>
            <p className="inicio-cr__hero-sub">Jogadores, mesas e lugares <br />para a sua próxima aventura.</p>
            <div className="cr-linha" style={{ gap: 22 }}>
              <Botao variante="chama" seta para={comecar}>{usuario ? "Continuar a jornada" : "Começar a jornada"}</Botao>
              <a href="#caminhos" className="cr-link">Como funciona</a>
            </div>
          </div>
        </div>

        <div className="cr-container inicio-cr__hero-base">
          <div className="cr-contador">
            <span className="cr-contador__numeros"><strong>01</strong> / 0{PALAVRAS.length}</span>
            <ul className="cr-contador__lista">{PALAVRAS.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <p className="cr-lateral">Um jeito mais <br />humano de <br />jogar junto</p>
        </div>

        {/* Busca escura com divisórias (Aterra) */}
        <div className="cr-container inicio-cr__busca-caixa">
          <form className="cr-busca" style={{ "--colunas": 3 }} onSubmit={irParaLocais} role="search">
            <label className="cr-busca__item">
              <LayoutGrid size={19} className="cr-busca__icone" aria-hidden="true" />
              <span className="cr-busca__textos">
                <span className="cr-busca__rotulo">Categoria</span>
                <select value={categoria} onChange={(e) => escolherCategoria(e.target.value)}>
                  <option value="todas">Todas</option>
                  {CATEGORIAS.map((c) => <option key={c} value={c}>{CATEGORIAS_LOCAL[c]?.nome || c}</option>)}
                </select>
              </span>
            </label>
            <label className="cr-busca__item">
              <Sun size={19} className="cr-busca__icone" aria-hidden="true" />
              <span className="cr-busca__textos">
                <span className="cr-busca__rotulo">Funcionamento</span>
                <select value={funcionamento} onChange={filtrar(setFuncionamento)}>
                  <option value="todos">Qualquer horário</option>
                  <option value="abertos">Abertos agora</option>
                  <option value="fechados">Fechados agora</option>
                </select>
              </span>
            </label>
            <label className="cr-busca__item">
              <Search size={19} className="cr-busca__icone" aria-hidden="true" />
              <span className="cr-busca__textos">
                <span className="cr-busca__rotulo">Local</span>
                <input type="search" placeholder="Nome do local" value={busca} onChange={filtrar(setBusca)} />
              </span>
            </label>
            <button type="submit" className="cr-btn cr-btn--chama" style={{ paddingRight: 24 }}>Buscar</button>
          </form>
        </div>
      </section>

      {/* ================= FAIXA PRETA DE RECURSOS (Dahon) ================= */}
      <div className="cr-faixa">
        <div className="cr-container cr-faixa__grade">
          {RECURSOS.map(({ Icone, titulo, texto }) => (
            <div key={titulo} className="cr-faixa__item">
              <Icone size={26} strokeWidth={1.6} aria-hidden="true" />
              <div>{titulo}<span>{texto}</span></div>
            </div>
          ))}
        </div>
      </div>

      {/* ================= CAMINHOS (Aterra: "Architecture worth coming home to.") ================= */}
      <section id="caminhos" className="cr-escuro cr-secao inicio-cr__caminhos">
        <div className="cr-container">
          <div className="inicio-cr__caminhos-topo cr-surgir">
            <div className="cr-pilha" style={{ gap: 18 }}>
              <Rotulo chama>Feito para a sua mesa</Rotulo>
              <h2 className="cr-titulo">Aventuras que <br />valem a rolagem<span className="cr-ponto">.</span></h2>
            </div>
            <p className="cr-lead inicio-cr__caminhos-texto">Tudo o que a sua party precisa, do primeiro convite ao último dado da campanha.</p>
          </div>
          <div className="inicio-cr__caminhos-grade">
            {CAMINHOS.map((c) => (
              <Link key={c.para} to={c.para} className="cr-cartao-foto cr-surgir" style={{ "--fundo": c.fundo }}>
                <img src={c.arte} alt="" className="cr-cartao-foto__arte" />
                <div className="cr-cartao-foto__rodape">
                  <h3 className="cr-cartao-foto__titulo">{c.titulo}<small>{c.sub}</small></h3>
                  <ArrowRight size={22} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= LOCAIS: carrossel de categorias + cards de produto (Dahon) ================= */}
      <section id="locais" ref={secaoLocais} className="cr-secao inicio-cr__locais">
        <div className="cr-container">
          <div className="cr-espalhar inicio-cr__locais-topo cr-surgir">
            <div className="cr-pilha" style={{ gap: 12 }}>
              <Rotulo>Explorador de reinos</Rotulo>
              <h2 className="cr-titulo">Escolha o seu reino</h2>
            </div>
            <p className="cr-legenda" aria-live="polite">
              {locais.length === 1 ? "1 local encontrado" : `${locais.length} locais encontrados`} em Fortaleza
            </p>
          </div>

          <div className="cr-carrossel inicio-cr__categorias" role="group" aria-label="Filtrar por tipo de local">
            <button type="button" className={`cr-categoria ${categoria === "todas" ? "ativo" : ""}`} style={{ "--cor": "#c94a0c" }} aria-pressed={categoria === "todas"} onClick={() => escolherCategoria("todas")}>
              <span className="cr-categoria__icone" aria-hidden="true"><Simbolo tamanho={84} cor="#fff" traco={0.7} /></span>
              <strong>Todos os reinos</strong>
              <span>{locaisRPG.length} locais</span>
            </button>
            {CATEGORIAS.map((c) => {
              const { Icone, cor, nome } = CATEGORIAS_LOCAL[c] || CATEGORIAS_LOCAL.Guilda;
              return (
                <button key={c} type="button" className={`cr-categoria ${categoria === c ? "ativo" : ""}`} style={{ "--cor": cor }} aria-pressed={categoria === c} onClick={() => escolherCategoria(c)}>
                  <span className="cr-categoria__icone" aria-hidden="true"><Icone size={84} strokeWidth={1.2} /></span>
                  <strong>{nome}</strong>
                  <span>{contagem[c] || 0} {contagem[c] === 1 ? "local" : "locais"}</span>
                </button>
              );
            })}
          </div>

          <div className="cr-espalhar inicio-cr__lista-topo">
            <div>
              <h3 className="cr-titulo-sm">Mesas em destaque</h3>
              <p className="cr-legenda">Status calculado pelo horário de agora.</p>
            </div>
            <div className="cr-linha" style={{ gap: 10 }}>
              <BotaoCirculo pequeno rotulo="Página anterior" disabled={paginaAtual === 0} onClick={() => setPagina(paginaAtual - 1)}><ArrowLeft size={16} /></BotaoCirculo>
              <span className="cr-legenda cr-numero">{paginaAtual + 1} / {totalPaginas}</span>
              <BotaoCirculo pequeno rotulo="Próxima página" disabled={paginaAtual >= totalPaginas - 1} onClick={() => setPagina(paginaAtual + 1)}><ArrowRight size={16} /></BotaoCirculo>
              <Botao variante="contorno" pequeno para="/mapa">Ver no mapa</Botao>
            </div>
          </div>

          {locais.length === 0 ? (
            <div className="inicio-cr__vazio">
              <p className="cr-titulo-sm">Nenhum local nesse caminho</p>
              <p className="cr-mutado">Troque a categoria ou a busca.</p>
            </div>
          ) : (
            <div className="inicio-cr__produtos">
              {locaisVisiveis.map((local) => {
                const { Icone, cor, nome } = categoriaDe(local);
                const { aberto } = calcularStatusReal(local);
                return (
                  <Link key={local.nome} to="/mapa" className="cr-produto">
                    <div className="cr-produto__midia inicio-cr__local-midia" style={{ "--cor": cor }}>
                      <span className={`cr-etiqueta ${aberto ? "cr-etiqueta--sucesso" : ""}`}>{aberto ? "Aberto agora" : "Fechado"}</span>
                      <Icone size={72} strokeWidth={1.2} aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="cr-produto__nome">{local.nome}</h4>
                      <p className="cr-produto__sub">{nome} · {formatarHorario(local)}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================= CLASSE EM DESTAQUE (Nomad: "Islands for Dreamers") ================= */}
      <section id="classes" className="cr-areia cr-secao">
        <div className="cr-container cr-destaque">
          <div className="cr-pilha cr-surgir" style={{ gap: 22 }}>
            <Rotulo className="inicio-cr__rotulo-traco">Classe em destaque</Rotulo>
            <h2 className="cr-serifa">Heróis para <br /><em>sonhadores</em></h2>
            <p className="cr-mutado" style={{ maxWidth: 340 }}>
              Ao entrar na guilda você recebe uma das {CLASSES_RPG.length} classes, com atributos e habilidades próprias.
            </p>
            <div className="cr-linha" style={{ gap: 12 }}>
              <Botao variante="contorno" seta para={comecar}>{usuario ? "Ver a minha classe" : "Descobrir a minha"}</Botao>
            </div>
          </div>

          <figure className="cr-destaque__midia cr-surgir" style={{ "--cor": classe.cor }}>
            <img key={classe.nome} src={classe.imagem} alt="" className="inicio-cr__classe-arte" />
            <span className="cr-script cr-destaque__script">Menos regras, <br />mais história</span>
            <figcaption className="inicio-cr__classe-legenda">
              <strong>{classe.nome}</strong>
              <span>{classe.descricao}</span>
            </figcaption>
          </figure>

          <aside className="cr-destaque__lado" aria-label="Atributos da classe">
            <strong className="cr-numero">{String(indiceClasse + 1).padStart(2, "0")}</strong>
            <i />
            {ATRIBUTOS.map(({ chave, rotulo }) => <span key={chave}>{rotulo} {classe.stats[chave]}</span>)}
            <div className="cr-linha" style={{ gap: 8, marginTop: 6 }}>
              <BotaoCirculo pequeno rotulo="Classe anterior" onClick={() => trocarClasse(-1)}><ArrowLeft size={16} /></BotaoCirculo>
              <BotaoCirculo pequeno rotulo="Próxima classe" onClick={() => trocarClasse(1)}><ArrowRight size={16} /></BotaoCirculo>
            </div>
          </aside>
        </div>
      </section>

      {/* ================= BÔNUS (Dahon: "Luminous Living") ================= */}
      <section className="cr-secao inicio-cr__bonus">
        <div className="cr-container inicio-cr__bonus-grade">
          <div className="cr-pilha cr-surgir" style={{ gap: 18 }}>
            <Rotulo>Bônus da guilda</Rotulo>
            <h2 className="cr-titulo">Ganhe +50 XP: <br />escolha seus favoritos</h2>
            <p className="cr-mutado" style={{ maxWidth: 420 }}>
              Marque os 3 jogos que você mais gosta no seu painel. O bônus é único e conferido pelo servidor.
            </p>
            <div><Botao variante="tinta" seta para={usuario ? "/dashboard" : "/signup"}>Escolher meus jogos</Botao></div>
          </div>
          <div className="inicio-cr__bonus-midia cr-surgir" aria-hidden="true">
            <span className="cr-etiqueta cr-etiqueta--chama inicio-cr__bonus-selo">+50 XP</span>
            <div className="inicio-cr__bonus-jogos">
              {LISTA_JOGOS.slice(0, 3).map((j) => <img key={j.id} src={j.imagem} alt="" />)}
            </div>
          </div>
        </div>
      </section>

      {/* ================= SEGREDOS (Dahon "Bestseller", fundo preto) ================= */}
      <section className="cr-escuro cr-secao">
        <div className="cr-container">
          <div className="cr-espalhar cr-surgir" style={{ marginBottom: 32, alignItems: "flex-end" }}>
            <div className="cr-pilha" style={{ gap: 6 }}>
              <h2 className="cr-titulo-sm" style={{ fontSize: "1.6rem" }}>Segredos do multiverso</h2>
              <p className="cr-legenda">Curiosidades e histórias do mundo do RPG.</p>
            </div>
            <Botao variante="contorno-claro" pequeno para="/guia">Ver tudo</Botao>
          </div>
          <div className="inicio-cr__segredos">
            {CURIOSIDADES_RPG.slice(0, 4).map((c, i) => (
              <article key={c.titulo} className="cr-produto cr-surgir">
                <div className="cr-produto__midia" style={{ "--fundo": FUNDOS_PASTEL[i] }}>
                  {i === 0 && <span className="cr-etiqueta">Clássico</span>}
                  <img src={ARTES_CURIOSIDADES[i]} alt="" />
                </div>
                <h3 className="cr-produto__nome">{c.titulo}</h3>
                <p className="cr-produto__sub">{c.fato}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= MOMENTOS (Nomad: "Collect Different Moments") ================= */}
      <section className="cr-noite cr-secao inicio-cr__momentos">
        <div className="cr-container inicio-cr__momentos-grade">
          <figure className="inicio-cr__momentos-foto cr-surgir">
            <img src={imgMontanhas} alt="" />
          </figure>
          <div className="cr-pilha cr-surgir" style={{ gap: 16 }}>
            <Rotulo>Mais que <br />um jogo</Rotulo>
            <h2 className="cr-serifa">Colecione <br />momentos <br /><em>diferentes</em></h2>
          </div>
          <div className="cr-pilha cr-surgir" style={{ gap: 22 }}>
            <p className="cr-lead">Da sessão zero à última batalha da campanha: conheça gente nova, aprenda a mestrar e leve a mesa para o mundo real.</p>
            <LinkSeta para="/guia">Ler o Guia do Mestre</LinkSeta>
          </div>
          <div className="inicio-cr__momentos-lado">
            <SeloGiratorio><Simbolo tamanho={34} cor="var(--cr-chama-clara)" /></SeloGiratorio>
            <div className="inicio-cr__momentos-mini"><img src={LISTA_JOGOS[1].imagem} alt="" /></div>
          </div>
        </div>
      </section>

      {/* ================= RODAPÉ (Nomad) ================= */}
      <footer className="cr-rodape">
        <div className="cr-container">
          <div className="cr-rodape__topo">
            <div className="cr-pilha" style={{ gap: 14, maxWidth: 320 }}>
              <Logo />
              <p className="cr-legenda" style={{ color: "var(--cr-nevoa)" }}>A guilda de quem joga RPG e jogos de mesa em Fortaleza.</p>
            </div>
            <nav className="cr-rodape__links" aria-label="Rodapé">
              <Link to="/chat">Taberna</Link>
              <Link to="/mapa">Explorar</Link>
              <Link to="/guia">Guia do Mestre</Link>
            </nav>
            <Botao variante="chama" seta para={comecar}>{usuario ? "Meu painel" : "Criar conta"}</Botao>
          </div>
          <div className="cr-rodape__base">
            <span className="cr-linha" style={{ gap: 8 }}><MapPin size={13} aria-hidden="true" /> Fortaleza, CE · 2026</span>
            <span>RPGConnect <ArrowUpRight size={12} aria-hidden="true" style={{ verticalAlign: "-1px" }} /> jogar muda perspectiva</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
