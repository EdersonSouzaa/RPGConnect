import { Check, Compass, Download, Drama, Swords } from "lucide-react";
import NavApp from "../design_system_projeto/NavApp";
import { NavPublica } from "../design_system_projeto/Navegacao";
import { Botao, TextoVivo } from "../design_system_projeto/ui";
import { useInclinar, useMovimento } from "../design_system_projeto/movimento";
import { getUsuarioLogado } from "../js/auth";
import guiaPdf from "../assets/Guia_RPG_Content.pdf";
import "./guia.css";

const PILARES = [
  { Icone: Drama, titulo: "Interpretação", texto: "Dê vida a personagens com medos, desejos e personalidade própria. No RPG você não só joga: você vira o herói." },
  { Icone: Compass, titulo: "Exploração", texto: "Viaje por mapas enormes, investigue ruínas antigas e descubra os mistérios guardados em cada masmorra." },
  { Icone: Swords, titulo: "Combate", texto: "Estratégia e sorte se encontram nos dados. Enfrente criaturas lendárias e use suas habilidades para proteger o grupo." },
];

const SISTEMAS = [
  { nome: "Dungeons & Dragons 5e", tag: "Alta fantasia", variante: "ceu", texto: "O precursor de todos. Fantasia heroica, dragões, magia e o lendário sistema d20." },
  { nome: "Tormenta20", tag: "Nacional", variante: "lima", texto: "O maior RPG brasileiro. Aventura desenfreada, um panteão complexo e ameaças colossais." },
  { nome: "Call of Cthulhu", tag: "Horror cósmico", variante: "escuro", texto: "Mistério e horror. Encare o desconhecido e tente manter sua sanidade intacta." },
];

const PRIMEIRA_SESSAO = [
  "Escolha um sistema e leia só as regras básicas",
  "Monte a ficha com o grupo, não sozinho",
  "Combine horário e local, online ou numa mesa do mapa",
  "Tenha seus dados à mão: um d20 já resolve muita coisa",
];

const LINKS_PUBLICOS = [
  { para: "/", rotulo: "Início" },
  { para: "/guia", rotulo: "Guia" },
];

export default function Guia() {
  const logado = Boolean(getUsuarioLogado());
  useMovimento();
  useInclinar();

  return (
    <div className="dp guia-dp">
      <div className="dp-grade">
        {logado ? <NavApp /> : <NavPublica links={LINKS_PUBLICOS} />}

        {/* ============ Topo ============ */}
        <section className="dp-container guia-dp__topo">
          <div className="dp-pilha" style={{ gap: 20 }}>
            <p className="dp-chamada dp-revelar">Guia do Mestre · para iniciantes</p>
            <TextoVivo as="h1" letras className="dp-display dp-display--lg" linhas={[["Guia dos"], [["Reinos", "dp-degrade"]]]} />
            <p className="dp-lead dp-revelar" style={{ maxWidth: 560, margin: "0 auto", "--atraso-r": "400ms" }}>
              Você está prestes a entrar no multiverso do RPG de mesa. Aqui está o essencial para transformar imaginação em histórias que o grupo vai lembrar.
            </p>
            <div className="dp-linha dp-revelar" style={{ gap: 12, "--atraso-r": "550ms" }}>
              <Botao href={guiaPdf} download="Guia_Supremo_Aventureiro_2026.pdf">Baixar o manual</Botao>
              <Botao variante="contorno" para={logado ? "/mapa" : "/signup"}>{logado ? "Achar uma mesa" : "Criar conta"}</Botao>
            </div>
          </div>
        </section>
      </div>

      {/* ============ Três pilares ============ */}
      <section className="dp-secao">
        <div className="dp-container">
          <div className="guia-dp__cabecalho">
            <TextoVivo className="dp-display dp-display--md" linhas={[[["Os três", "dp-vazado"], "pilares"]]} />
          </div>
          <div className="guia-dp__pilares">
            {PILARES.map(({ Icone, titulo, texto }, i) => (
              <article key={titulo} className="dp-vidro guia-dp__pilar dp-inclinavel dp-revelar" data-revelar="zoom" style={{ "--atraso-r": `${i * 100}ms` }}>
                <span className="guia-dp__icone"><Icone size={26} aria-hidden="true" /></span>
                <span className="dp-numero">0{i + 1}</span>
                <h3 className="dp-subtitulo">{titulo}</h3>
                <p className="dp-pequeno">{texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Sistemas ============ */}
      <section className="dp-secao">
        <div className="dp-container">
          <div className="guia-dp__cabecalho">
            <TextoVivo className="dp-display dp-display--md" linhas={[["Sistemas", ["lendários", "dp-vazado"]]]} />
            <p className="dp-lead dp-revelar" data-revelar="direita" style={{ maxWidth: 360 }}>Três portas de entrada populares nas mesas de Fortaleza.</p>
          </div>
          <div className="guia-dp__sistemas">
            {SISTEMAS.map((s, i) => (
              <article key={s.nome} className={`dp-passe dp-passe--${s.variante} dp-inclinavel dp-revelar`} data-revelar="zoom" style={{ "--atraso-r": `${i * 90}ms` }}>
                <span className="dp-passe__tipo">{s.tag}</span>
                <h3 className="dp-passe__nome">{s.nome}</h3>
                <p className="guia-dp__sistema-texto">{s.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Primeira sessão + dica ============ */}
      <section className="dp-secao">
        <div className="dp-container guia-dp__dupla">
          <div className="dp-pilha" style={{ gap: 18 }}>
            <TextoVivo className="dp-titulo" linhas={[["Sua primeira"], [["sessão", "dp-degrade"]]]} />
            <ul className="guia-dp__checks">
              {PRIMEIRA_SESSAO.map((t, i) => (
                <li key={t} className="dp-revelar" data-revelar="esquerda" style={{ "--atraso-r": `${i * 110}ms` }}><Check size={16} aria-hidden="true" /> {t}</li>
              ))}
            </ul>
          </div>
          <blockquote className="guia-dp__dica dp-revelar" data-revelar="zoom">
            <p className="dp-chamada">Dica de mestre</p>
            <p className="dp-titulo">“A regra de ouro é se divertir.”</p>
            <p className="dp-lead">O Mestre não joga contra os jogadores, e sim com eles. Deixe os dados rolarem e aceite o destino que eles traçarem.</p>
          </blockquote>
        </div>
      </section>

      {/* ============ Download ============ */}
      <section className="dp-container guia-dp__download dp-revelar" data-revelar="zoom">
        <div className="dp-pilha" style={{ gap: 12 }}>
          <h2 className="dp-display dp-display--md">Pronto para virar lenda?</h2>
          <p className="dp-lead">Material completo em PDF com fichas, regras básicas e um guia de criação de mundo.</p>
        </div>
        <Botao variante="escuro" href={guiaPdf} download="Guia_Supremo_Aventureiro_2026.pdf"><Download size={18} aria-hidden="true" /> Baixar PDF</Botao>
      </section>
    </div>
  );
}
