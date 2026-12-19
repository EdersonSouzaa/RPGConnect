import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Axe, BookOpen, Castle, Check, Compass, Feather, KeyRound, Moon, Plus, RefreshCw, Sun, Swords, WandSparkles, X } from "lucide-react";
import NavApp from "../design_system_projeto/NavApp";
import { gerarRetratoRpg } from "../js/apisExternas";
import { Barra, Botao, LinkSeta, TextoVivo } from "../design_system_projeto/ui";
import { useInclinar, useMovimento } from "../design_system_projeto/movimento";
import { getLevelInfo, registrarXP } from "../js/xp";
import { api, getUsuarioLogado, salvarUsuarioLogado } from "../js/auth";
import { ATRIBUTOS, CURIOSIDADES_RPG, LISTA_JOGOS, classeDoUsuario } from "../js/classes";
import { calcularStatusReal, formatarHorario, locaisRPG } from "../js/locais";
import { categoriaDe } from "../js/categorias";
import { JOGOS, jogoPorId } from "./jogos";
import { REGRAS_XP } from "./dados";
import OficinaHeroi from "./OficinaHeroi";
import "./painel.css";

const EMBLEMAS = {
  "Paladino": Sun, "Mago Arcano": WandSparkles, "Explorador": Compass, "Mestre de Armas": Swords,
  "Guardião do Tesouro": KeyRound, "Escriba Místico": Feather, "Sombra Carmesim": Moon,
  "Berserker Furioso": Axe, "Arquimago": BookOpen, "Sentinela": Castle,
};
const FUNDOS_JOGO = { catan: "#ff9d42", dd: "#6f9ce0", ttr: "#d9f45a", war: "#8b5cf6" };
const VARIANTES_PASSE = ["ceu", "escuro", "lima", "escuro"];

// Favoritos são guardados por id; a imagem (em alta) vem sempre da lista atual
const ESPERA_AVATAR = 46; // limite atual da Pollinations gratuita: 1 imagem a cada 45s
const jogosPorIds = (ids = []) => ids.map(jogoPorId).filter(Boolean);

export default function Painel() {
  const [usuario, setUsuario] = useState(() => getUsuarioLogado() || {});
  const [nivel, setNivel] = useState(getLevelInfo());
  // Classe calculada a partir da identidade do usuário: sempre a mesma, sem depender do navegador
  const [classe] = useState(() => classeDoUsuario(usuario.nome, usuario.email, usuario.id));
  const [favoritos, setFavoritos] = useState(() => jogosPorIds(usuario.favoritos));
  const [modalAberto, setModalAberto] = useState(false);
  const [avisoModal, setAvisoModal] = useState("");
  const [curiosidade, setCuriosidade] = useState(0);
  // Retrato de RPG (Pollinations.ai via backend): o último retrato bom fica guardado no navegador,
  // então abrir a página não gasta pedido e nunca mostra a imagem de "limite atingido".
  const [avatar, setAvatar] = useState(() => {
    try {
      const salvo = JSON.parse(localStorage.getItem("rpg_avatar") || "null");
      if (salvo?.imagem?.startsWith("data:image/")) return salvo;
    } catch { /* ignora valor inválido */ }
    return null;
  });
  const [avatarCarregando, setAvatarCarregando] = useState(false);
  const [avatarErro, setAvatarErro] = useState("");
  // Contagem até poder pedir de novo (o plano gratuito aceita 1 imagem a cada 45s)
  const [liberaEm, setLiberaEm] = useState(0);
  const [agora, setAgora] = useState(() => Date.now());
  const espera = Math.max(0, Math.ceil((liberaEm - agora) / 1000));
  useEffect(() => {
    if (espera <= 0) return;
    const id = setInterval(() => setAgora(Date.now()), 500);
    return () => clearInterval(id);
  }, [espera]);
  const gerarAvatar = async () => {
    if (espera > 0 || avatarCarregando) return;
    setAvatarErro("");
    setAvatarCarregando(true);
    try {
      const novo = await gerarRetratoRpg();
      setAvatar(novo);
      try { localStorage.setItem("rpg_avatar", JSON.stringify(novo)); } catch { /* armazenamento cheio */ }
      setLiberaEm(Date.now() + ESPERA_AVATAR * 1000);
    } catch (err) {
      setAvatarErro(err.message);
      setLiberaEm(Date.now() + (err.espera || 5) * 1000);
    } finally {
      setAgora(Date.now());
      setAvatarCarregando(false);
    }
  };
  useMovimento();
  useInclinar();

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
    else setAvisoModal("Máximo de 3 jogos favoritos. Remova um para escolher outro.");
  };

  const fecharModal = () => {
    setModalAberto(false);
    setAvisoModal("");
  };

  const abertos = useMemo(() => locaisRPG.filter((l) => calcularStatusReal(l).aberto), []);
  const fato = CURIOSIDADES_RPG[curiosidade % CURIOSIDADES_RPG.length];
  const primeiroNome = (usuario.nome || "aventureiro").split(" ")[0];
  const Emblema = EMBLEMAS[classe.nome] || Swords;

  return (
    <div className="dp painel-dp">
      <div className="dp-grade">
        <NavApp />

        {/* ============ Saudação + nível ============ */}
        <section className="dp-container painel-dp__topo">
          <div className="dp-pilha" style={{ gap: 18 }}>
            <p className="dp-chamada dp-revelar">{classe.nome} · {nivel.xp} XP</p>
            <TextoVivo as="h1" letras className="dp-display dp-display--lg" linhas={[["Olá,", [primeiroNome, "dp-degrade"]]]} />
            <div className="dp-linha dp-revelar" style={{ gap: 12, "--atraso-r": "500ms" }}>
              <Botao para="/chat">Abrir a Taberna</Botao>
              <Botao variante="contorno" para="/mapa">Ver o mapa</Botao>
            </div>
          </div>
          <aside className="dp-vidro painel-dp__nivel dp-inclinavel dp-revelar" data-revelar="direita" data-parallax="-0.25" aria-label="Seu progresso" style={{ "--atraso-r": "300ms" }}>
            <div className="painel-dp__retrato">
              <div className={`painel-dp__retrato-foto ${avatarCarregando ? "carregando" : ""}`}>
                {avatar
                  ? <img src={avatar.imagem} alt={`Retrato de ${avatar.raca[1]} ${avatar.classe[1]}`} width="120" height="120" />
                  : <span className="painel-dp__retrato-vazio"><Swords size={40} strokeWidth={1.4} aria-hidden="true" /></span>}
                {avatarCarregando && <span className="painel-dp__retrato-aviso">Invocando…</span>}
              </div>
              <span className="dp-pequeno" role="status">
                {avatarErro || (avatar ? `${avatar.raca[1]} · ${avatar.classe[1]}` : "Gere seu retrato de herói")}
              </span>
              <Botao pequeno variante="contorno" onClick={gerarAvatar} disabled={avatarCarregando || espera > 0} aria-live="polite">
                <RefreshCw size={14} aria-hidden="true" /> {avatarCarregando ? "Gerando…" : espera > 0 ? `Novo em ${espera}s` : "Gerar avatar"}
              </Botao>
            </div>
            <div className="dp-pilha" style={{ gap: 10, flex: 1 }}>
              <span className="dp-pequeno">Nível atual</span>
              <span className="dp-display dp-display--md">Nível {nivel.level}</span>
              <Barra valor={nivel.progress} max={nivel.xpToNext} rotulo="Progresso até o próximo nível" />
              <span className="dp-pequeno">{nivel.progress}/{nivel.xpToNext} XP · faltam {nivel.xpToNext - nivel.progress} para o nível {nivel.level + 1}</span>
            </div>
          </aside>
        </section>
      </div>

      {/* ============ Abertos agora (cards de passe) ============ */}
      <section className="dp-container painel-dp__secao">
        <div className="painel-dp__cabecalho">
          <TextoVivo className="dp-display dp-display--md" linhas={[[["Abertos", "dp-vazado"], "agora"]]} />
          <LinkSeta para="/mapa">{abertos.length} de {locaisRPG.length} locais no mapa</LinkSeta>
        </div>
        {abertos.length === 0 ? (
          <p className="dp-lead">Nenhum local aberto neste horário. Dá para combinar uma sessão online na <Link to="/chat" className="dp-link">Taberna</Link>.</p>
        ) : (
          <div className="painel-dp__passes">
            {abertos.slice(0, 4).map((l, i) => {
              const { Icone, nome } = categoriaDe(l);
              return (
                <article key={l.nome} className={`dp-passe dp-passe--${VARIANTES_PASSE[i]} dp-inclinavel dp-revelar`} data-revelar="zoom" style={{ "--atraso-r": `${i * 90}ms` }}>
                  <Icone size={140} strokeWidth={1} className="dp-passe__marca" aria-hidden="true" />
                  <span className="dp-passe__tipo">{nome}</span>
                  <h3 className="dp-passe__nome">{l.nome}</h3>
                  <div className="dp-passe__rodape">
                    <span className="dp-passe__hora"><small>Horário</small>{formatarHorario(l)}</span>
                    <Botao para="/mapa" variante="escuro">Rota</Botao>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ============ Oficina do herói (D&D 5e API) ============ */}
      <OficinaHeroi />

      <div className="dp-container painel-dp__grade">
        {/* ============ Estante ============ */}
        <section className="dp-vidro painel-dp__bloco dp-revelar" data-revelar="esquerda" data-parallax="0.12">
          <div className="painel-dp__bloco-topo">
            <h2 className="dp-subtitulo">Minha estante <span className="dp-pequeno">({favoritos.length}/3)</span></h2>
            <Botao variante="contorno" pequeno onClick={() => setModalAberto(true)}>{favoritos.length ? "Editar" : "Escolher"}</Botao>
          </div>
          <div className="painel-dp__estante">
            {[0, 1, 2].map((i) => {
              const j = favoritos[i];
              return j ? (
                <figure key={j.id} className="painel-dp__jogo" style={{ "--fundo": FUNDOS_JOGO[j.id] }}>
                  <img src={j.imagem} alt={`Caixa do jogo ${j.nome}`} />
                  <figcaption>{j.nome}</figcaption>
                </figure>
              ) : (
                <button key={`v${i}`} type="button" className="painel-dp__vago" onClick={() => setModalAberto(true)}>
                  <Plus size={22} aria-hidden="true" />
                  <span>Adicionar</span>
                </button>
              );
            })}
          </div>
          {favoritos.length < 3 && <p className="dp-pequeno">Complete os três para ganhar +50 XP.</p>}
        </section>

        {/* ============ Ficha da classe ============ */}
        <section className="dp-vidro painel-dp__bloco painel-dp__classe dp-inclinavel dp-revelar" data-revelar="zoom" data-parallax="0.3" style={{ "--atraso-r": "120ms" }}>
          <span className="painel-dp__emblema"><Emblema size={28} aria-hidden="true" /></span>
          <h2 className="dp-subtitulo">{classe.nome}</h2>
          <p className="dp-pequeno">{classe.descricao}</p>
          <div className="painel-dp__atributos">
            {ATRIBUTOS.map(({ chave, rotulo }) => (
              <div key={chave}>
                <div className="painel-dp__linha"><span>{rotulo}</span><strong>{classe.stats[chave]}</strong></div>
                <Barra valor={classe.stats[chave]} rotulo={rotulo} />
              </div>
            ))}
          </div>
          <div className="dp-linha" style={{ gap: 8, justifyContent: "center" }}>
            {classe.skills.map((s) => <span key={s} className="dp-chip">{s}</span>)}
          </div>
        </section>

        {/* ============ XP ============ */}
        <section className="dp-vidro painel-dp__bloco dp-revelar" data-revelar="direita" data-parallax="0.18" style={{ "--atraso-r": "240ms" }}>
          <h2 className="dp-subtitulo">Como ganhar XP</h2>
          <ul className="painel-dp__xp">
            {REGRAS_XP.map((r) => {
              const feito = r.id === "favoritos" && favoritos.length === 3;
              return (
                <li key={r.id} className={feito ? "feito" : ""}>
                  <span>{r.acao}<small>{feito ? "feito" : r.limite}</small></span>
                  <strong>{feito ? <Check size={16} aria-label="feito" /> : `+${r.xp}`}</strong>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ============ Curiosidade ============ */}
        <section className="painel-dp__curiosidade dp-revelar" data-revelar="zoom">
          <p className="dp-chamada">Você sabia?</p>
          <h2 className="dp-titulo" key={fato.titulo}>{fato.titulo}</h2>
          <p className="dp-lead">{fato.fato}</p>
          <div><Botao variante="branco" pequeno onClick={() => setCuriosidade((c) => c + 1)}>Outra curiosidade</Botao></div>
        </section>
      </div>

      {modalAberto && (
        <div className="dp-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-favoritos" onClick={(e) => e.target === e.currentTarget && fecharModal()}>
          <div className="dp-modal__caixa">
            <div className="painel-dp__bloco-topo">
              <h2 id="titulo-favoritos" className="dp-subtitulo">Escolha até 3 jogos</h2>
              <button type="button" className="dp-icone-btn" aria-label="Fechar" onClick={fecharModal}><X size={18} /></button>
            </div>
            <div className="painel-dp__escolhas">
              {JOGOS.map((jogo) => {
                const marcado = favoritos.some((j) => j.id === jogo.id);
                return (
                  <button key={jogo.id} type="button" className={`painel-dp__escolha ${marcado ? "marcado" : ""}`} aria-pressed={marcado} onClick={() => alternarJogo(jogo)} style={{ "--fundo": FUNDOS_JOGO[jogo.id] }}>
                    <span className="painel-dp__escolha-arte"><img src={jogo.imagem} alt="" /></span>
                    <span className="painel-dp__escolha-texto"><strong>{jogo.nome}</strong><small>{jogo.tipo}</small></span>
                    <span className="painel-dp__marca" aria-hidden="true">{marcado && <Check size={14} strokeWidth={3} />}</span>
                  </button>
                );
              })}
            </div>
            {avisoModal && <div className="dp-aviso dp-aviso--erro" role="alert" style={{ marginTop: 14 }}>{avisoModal}</div>}
            <div className="painel-dp__modal-rodape">
              <span className="dp-pequeno">{favoritos.length} de 3 escolhidos</span>
              <Botao pequeno onClick={fecharModal}>Pronto</Botao>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}