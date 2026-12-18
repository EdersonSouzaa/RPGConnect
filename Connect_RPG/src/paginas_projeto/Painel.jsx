import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Pencil, Plus, Sparkles, X } from "lucide-react";
import NavApp from "../design_system_projeto/NavApp";
import { Simbolo } from "../design_system_projeto/Marca";
import { Botao, BotaoCirculo, LinkSeta, Progresso, Rotulo, SeloGiratorio } from "../design_system_projeto/ui";
import { useSurgir } from "../design_system_projeto/useSurgir";
import { getLevelInfo, registrarXP } from "../js/xp";
import { api, getUsuarioLogado, salvarUsuarioLogado } from "../js/auth";
import { ATRIBUTOS, CURIOSIDADES_RPG, LISTA_JOGOS, classeDoUsuario } from "../js/classes";
import "../styles/projeto/painel.css";

import imgMontanhas from "../assets/mountains_rpg.png";
import imgLivro from "../assets/book.png";
import imgMago from "../assets/magic_character_photo.png";
import imgMapa from "../assets/adventure.png";
import imgTesouro from "../assets/treasure_chest_photo.png";
import imgEspadas from "../assets/sword_shield.png";

const ATALHOS = [
  { para: "/chat", titulo: "Taberna Digital", sub: "Converse com a sua party", arte: imgMago, fundo: "linear-gradient(170deg, #ff8a3d 0%, #d9482b 45%, #4a1f35 100%)" },
  { para: "/mapa", titulo: "Explorador de Reinos", sub: "Locais e rotas", arte: imgMapa, fundo: "linear-gradient(170deg, #f7a36b 0%, #b8506a 50%, #2b2547 100%)" },
  { para: "/guia", titulo: "Guia do Mestre", sub: "Conduza a sua mesa", arte: imgLivro, fundo: "linear-gradient(170deg, #ffc067 0%, #e2683a 48%, #3b1f2a 100%)" },
];

const FUNDOS_JOGOS = ["#fde6dc", "#ede7fe", "#fdf0cf", "#dff3ea"];
const ARTES_CURIOSIDADES = [imgLivro, imgMago, imgTesouro, imgEspadas];

// Favoritos são guardados por id; a imagem vem sempre da lista atual (sobrevive a novos builds)
const jogosPorIds = (ids = []) => ids.map((id) => LISTA_JOGOS.find((j) => j.id === id)).filter(Boolean);

export default function Painel() {
  const [usuario, setUsuario] = useState(() => getUsuarioLogado() || {});
  const [nivel, setNivel] = useState(getLevelInfo());
  // Classe calculada a partir da identidade do usuário: sempre a mesma, sem depender do navegador
  const [classe] = useState(() => classeDoUsuario(usuario.nome, usuario.email, usuario.id));
  const [favoritos, setFavoritos] = useState(() => jogosPorIds(usuario.favoritos));
  const [modalAberto, setModalAberto] = useState(false);
  const [avisoModal, setAvisoModal] = useState("");
  const [inicioCuriosidade, setInicioCuriosidade] = useState(0);
  useSurgir();

  // Perfil e XP atualizados pelo servidor
  useEffect(() => {
    const atualizar = () => {
      setUsuario(getUsuarioLogado() || {});
      setNivel(getLevelInfo());
    };
    window.addEventListener("xpUpdated", atualizar);
    window.addEventListener("usuarioAtualizado", atualizar);
    return () => {
      window.removeEventListener("xpUpdated", atualizar);
      window.removeEventListener("usuarioAtualizado", atualizar);
    };
  }, []);

  useEffect(() => {
    const atual = getUsuarioLogado();
    if (!atual) return;

    // Favoritos de versões antigas (guardados no navegador) sobem para o servidor uma vez
    const chaveAntiga = `favoritos_${atual.id}`;
    try {
      const antigos = JSON.parse(localStorage.getItem(chaveAntiga) || "[]");
      localStorage.removeItem(chaveAntiga);
      const ids = (Array.isArray(antigos) ? antigos : []).map((j) => j?.id).filter((id) => LISTA_JOGOS.some((l) => l.id === id)).slice(0, 3);
      if (ids.length && !(atual.favoritos || []).length) {
        api("/usuarios/favoritos", { method: "PUT", body: { favoritos: ids } })
          .then(({ favoritos: salvos }) => {
            salvarUsuarioLogado({ ...getUsuarioLogado(), favoritos: salvos });
            setFavoritos(jogosPorIds(salvos));
          })
          .catch(() => {});
      }
    } catch {
      localStorage.removeItem(chaveAntiga);
    }

    // XP da visita diária: o servidor concede no máximo uma vez por dia
    registrarXP("visita_diaria");
  }, []);

  const salvarFavoritos = async (novos) => {
    const anteriores = favoritos;
    setFavoritos(novos);
    try {
      const { favoritos: salvos } = await api("/usuarios/favoritos", { method: "PUT", body: { favoritos: novos.map((j) => j.id) } });
      salvarUsuarioLogado({ ...getUsuarioLogado(), favoritos: salvos });
      // Bônus único por completar os 3 favoritos (validado no servidor)
      if (salvos.length === 3) registrarXP("favoritos_completos");
    } catch (err) {
      setFavoritos(anteriores);
      setAvisoModal(err.message || "Não foi possível salvar os favoritos.");
    }
  };

  const alternarJogo = (jogo) => {
    setAvisoModal("");
    if (favoritos.some((j) => j.id === jogo.id)) salvarFavoritos(favoritos.filter((j) => j.id !== jogo.id));
    else if (favoritos.length < 3) salvarFavoritos([...favoritos, jogo]);
    else setAvisoModal("Máximo de 3 jogos favoritos! Remova um para escolher outro.");
  };

  const fecharModal = () => {
    setModalAberto(false);
    setAvisoModal("");
  };

  const primeiroNome = (usuario.nome || "Aventureiro").split(" ")[0];
  const curiosidades = [0, 1, 2].map((d) => {
    const i = (inicioCuriosidade + d) % CURIOSIDADES_RPG.length;
    return { ...CURIOSIDADES_RPG[i], arte: ARTES_CURIOSIDADES[i % ARTES_CURIOSIDADES.length], fundo: FUNDOS_JOGOS[i % FUNDOS_JOGOS.length] };
  });

  return (
    <div className="cr painel-cr">
      {/* ============ Saudação no céu de pôr do sol ============ */}
      <section className="cr-hero painel-cr__hero">
        <img src={imgMontanhas} alt="" className="cr-hero__foto" />
        <div className="cr-sol painel-cr__sol" aria-hidden="true">
          <Simbolo cor="rgba(255, 255, 255, 0.9)" traco={0.55} tamanho="100%" />
        </div>
        <NavApp />
        <div className="cr-container painel-cr__hero-grade">
          <div className="cr-pilha cr-sobre-foto" style={{ gap: 20 }}>
            <Rotulo className="cr-rotulo--claro">Painel do herói</Rotulo>
            <h1 className="cr-display painel-cr__titulo">Olá, <br />{primeiroNome}<span className="cr-ponto">.</span></h1>
            <p className="painel-cr__sub">{classe.nome} · pronto para a próxima sessão?</p>
          </div>

          <aside className="painel-cr__nivel" aria-label="Seu progresso">
            <div className="cr-espalhar" style={{ alignItems: "flex-start" }}>
              <div>
                <span className="cr-rotulo cr-rotulo--claro">Nível</span>
                <strong className="cr-numero painel-cr__nivel-numero">{String(nivel.level).padStart(2, "0")}</strong>
              </div>
              <span className="cr-etiqueta cr-etiqueta--clara"><Sparkles size={13} aria-hidden="true" /> {nivel.xp} XP</span>
            </div>
            <Progresso valor={nivel.progress} max={nivel.xpToNext} rotulo="Progresso até o próximo nível" />
            <p className="cr-legenda">{nivel.progress} / {nivel.xpToNext} XP para o nível {nivel.level + 1}</p>
          </aside>
        </div>
      </section>

      {/* ============ Atalhos (cards do Aterra) ============ */}
      <section className="cr-escuro painel-cr__atalhos">
        <div className="cr-container">
          <div className="cr-espalhar" style={{ marginBottom: 28, alignItems: "flex-end" }}>
            <div className="cr-pilha" style={{ gap: 12 }}>
              <Rotulo chama>Para onde vamos hoje</Rotulo>
              <h2 className="cr-titulo" style={{ fontSize: "clamp(1.9rem, 3.4vw, 2.6rem)" }}>Escolha o caminho<span className="cr-ponto">.</span></h2>
            </div>
          </div>
          <div className="painel-cr__atalhos-grade">
            {ATALHOS.map((a) => (
              <Link key={a.para} to={a.para} className="cr-cartao-foto painel-cr__atalho" style={{ "--fundo": a.fundo }}>
                <img src={a.arte} alt="" className="cr-cartao-foto__arte" />
                <div className="cr-cartao-foto__rodape">
                  <h3 className="cr-cartao-foto__titulo">{a.titulo}<small>{a.sub}</small></h3>
                  <ArrowRight size={22} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Favoritos (cards de produto do Dahon) ============ */}
      <section className="cr-secao painel-cr__favoritos">
        <div className="cr-container">
          <div className="cr-espalhar cr-surgir" style={{ marginBottom: 32, alignItems: "flex-end" }}>
            <div className="cr-pilha" style={{ gap: 12 }}>
              <Rotulo>Minha estante</Rotulo>
              <h2 className="cr-titulo">Jogos favoritos</h2>
              <p className="cr-mutado">{favoritos.length}/3 escolhidos · completar os 3 rende um bônus único de +50 XP.</p>
            </div>
            <Botao variante="tinta" onClick={() => setModalAberto(true)}>
              {favoritos.length ? <><Pencil size={16} aria-hidden="true" /> Editar favoritos</> : <><Plus size={16} aria-hidden="true" /> Escolher jogos</>}
            </Botao>
          </div>
          <div className="painel-cr__favoritos-grade cr-surgir">
            {favoritos.map((jogo, i) => (
              <article key={jogo.id} className="cr-produto">
                <div className="cr-produto__midia" style={{ "--fundo": FUNDOS_JOGOS[LISTA_JOGOS.indexOf(jogo)] }}>
                  {i === 0 && <span className="cr-etiqueta">Favorito nº 1</span>}
                  <img src={jogo.imagem} alt="" />
                </div>
                <div>
                  <h3 className="cr-produto__nome">{jogo.nome}</h3>
                  <p className="cr-produto__sub">{jogo.tipo}</p>
                </div>
              </article>
            ))}
            {favoritos.length < 3 && (
              <button type="button" className="painel-cr__novo" onClick={() => setModalAberto(true)}>
                <span className="cr-btn-circulo" aria-hidden="true"><Plus size={20} /></span>
                <strong>{favoritos.length === 0 ? "Escolher meus jogos" : "Adicionar jogo"}</strong>
                <span className="cr-legenda">+50 XP ao completar 3</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ============ Classe (destaque editorial do Nomad) ============ */}
      <section className="cr-areia cr-secao">
        <div className="cr-container cr-destaque">
          <div className="cr-pilha cr-surgir" style={{ gap: 20 }}>
            <Rotulo>Sua identidade heroica</Rotulo>
            <h2 className="cr-serifa">{classe.nome}</h2>
            <p className="cr-mutado">{classe.descricao}</p>
            <div className="cr-linha" style={{ gap: 8 }}>
              {classe.skills.map((s) => <span key={s} className="cr-chip">{s}</span>)}
            </div>
          </div>

          <figure className="cr-destaque__midia cr-surgir" style={{ "--cor": classe.cor }}>
            <img src={classe.imagem} alt="" />
            <span className="cr-script cr-destaque__script">a sua lenda <br />começa aqui</span>
          </figure>

          <aside className="cr-destaque__lado painel-cr__atributos" aria-label="Atributos">
            {ATRIBUTOS.map(({ chave, rotulo }) => (
              <div key={chave} className="painel-cr__atributo">
                <span>{rotulo}</span>
                <strong className="cr-numero">{classe.stats[chave]}</strong>
                <Progresso valor={classe.stats[chave]} rotulo={rotulo} />
              </div>
            ))}
          </aside>
        </div>
      </section>

      {/* ============ Curiosidades (seção azul do Nomad) ============ */}
      <section className="cr-noite cr-secao">
        <div className="cr-container">
          <div className="cr-espalhar" style={{ marginBottom: 36, alignItems: "center" }}>
            <div className="cr-linha" style={{ gap: 24 }}>
              <SeloGiratorio texto="Segredos · Histórias · Lendas · "><Simbolo tamanho={30} cor="var(--cr-chama-clara)" /></SeloGiratorio>
              <h2 className="cr-serifa" style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)" }}>Segredos do <em>multiverso</em></h2>
            </div>
            <LinkSeta onClick={() => setInicioCuriosidade((i) => (i + 1) % CURIOSIDADES_RPG.length)}>Outra curiosidade</LinkSeta>
          </div>
          <div className="painel-cr__curiosidades">
            {curiosidades.map((c) => (
              <article key={c.titulo} className="cr-produto">
                <div className="cr-produto__midia" style={{ "--fundo": c.fundo }}><img src={c.arte} alt="" /></div>
                <h3 className="cr-produto__nome">{c.titulo}</h3>
                <p className="cr-produto__sub">{c.fato}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Modal de favoritos ============ */}
      {modalAberto && (
        <div className="cr-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-favoritos" onClick={(e) => e.target === e.currentTarget && fecharModal()}>
          <div className="cr-modal__caixa">
            <div className="cr-espalhar" style={{ alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <h2 id="titulo-favoritos" className="cr-serifa" style={{ fontSize: "2.2rem" }}>Escolha seus <em>favoritos</em></h2>
                <p className="cr-legenda">Selecione até 3 jogos que você mais gosta.</p>
              </div>
              <BotaoCirculo pequeno rotulo="Fechar" onClick={fecharModal}><X size={16} /></BotaoCirculo>
            </div>
            <div className="painel-cr__escolhas">
              {LISTA_JOGOS.map((jogo, i) => {
                const selecionado = favoritos.some((j) => j.id === jogo.id);
                return (
                  <button key={jogo.id} type="button" className={`painel-cr__escolha ${selecionado ? "selecionado" : ""}`} aria-pressed={selecionado} onClick={() => alternarJogo(jogo)} style={{ "--fundo": FUNDOS_JOGOS[i] }}>
                    <span className="painel-cr__escolha-marca" aria-hidden="true">{selecionado && <Check size={14} strokeWidth={3} />}</span>
                    <span className="painel-cr__escolha-arte"><img src={jogo.imagem} alt="" /></span>
                    <strong>{jogo.nome}</strong>
                    <span className="cr-legenda">{jogo.tipo}</span>
                  </button>
                );
              })}
            </div>
            {avisoModal && <div className="cr-aviso cr-aviso--erro" role="alert" style={{ marginTop: 16 }}>{avisoModal}</div>}
            <Botao variante="chama" bloco onClick={fecharModal} style={{ marginTop: 20 }}>Concluir</Botao>
          </div>
        </div>
      )}
    </div>
  );
}
