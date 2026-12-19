import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Axe, BookOpen, Check, Compass, KeyRound, Hand, Leaf, MailWarning, Map, MessagesSquare, Moon, Music, Shield, Sparkles, RefreshCw, Sun, Swords, UserRound, WandSparkles } from "lucide-react";
import NavApp from "../../design-system/NavApp";
import { fichaClasseDnd, gerarRetratoRpg } from "../../lib/apisExternas";
import { Barra, Botao, TextoVivo } from "../../design-system/ui";
import { useInclinar, useMovimento } from "../../design-system/movimento";
import { getLevelInfo, registrarXP } from "../../lib/xp";
import { api, getUsuarioLogado } from "../../lib/auth";
import { CURIOSIDADES_RPG, classeDoUsuario } from "../../lib/classes";
import { calcularStatusReal, locaisRPG } from "../../lib/locais";
import { REGRAS_XP } from "../../lib/regrasXp";
import OficinaHeroi from "./OficinaHeroi";
import Estante from "./Estante";
import "./painel.css";

const EMBLEMAS_DND = {
  barbarian: Axe, bard: Music, cleric: Sun, druid: Leaf, fighter: Swords, monk: Hand,
  paladin: Shield, ranger: Compass, rogue: KeyRound, sorcerer: Sparkles, warlock: Moon, wizard: WandSparkles,
};
const FUNDOS_JOGO = { catan: "#ff9d42", dd: "#6f9ce0", ttr: "#d9f45a", war: "#8b5cf6" };

const ESPERA_AVATAR = 46; // limite atual da Pollinations gratuita: 1 imagem a cada 45s
// Regras da lista "Como ganhar XP" -> nome do evento no servidor (GET /usuarios/xp/hoje)
const EVENTO_XP = { visita: "visita_diaria", mensagem: "mensagem", busca: "busca_mapa", rota: "rota_mapa", favoritos: "favoritos_completos" };

export default function Painel() {
  const [usuario, setUsuario] = useState(() => getUsuarioLogado() || {});
  const [nivel, setNivel] = useState(getLevelInfo());
  // Classe calculada a partir da identidade do usuário: sempre a mesma, sem depender do navegador
  const [classe] = useState(() => classeDoUsuario(usuario.nome, usuario.email, usuario.id));
  const [qtdFavoritos, setQtdFavoritos] = useState(() => (usuario.favoritos || []).length);
  const [xpHoje, setXpHoje] = useState(null);
  // Classe de D&D escolhida na Oficina do herói (mesma chave que a Oficina salva)
  const [indiceDnd, setIndiceDnd] = useState(() => localStorage.getItem("rpg_classe_dnd") || "");
  const [ficha, setFicha] = useState(null);
  const [erroFicha, setErroFicha] = useState("");
  const carregandoFicha = Boolean(indiceDnd) && ficha?.index !== indiceDnd && !erroFicha;
  const [naoLidas, setNaoLidas] = useState(0);
  const [avisoEmail, setAvisoEmail] = useState("");
  const [reenviando, setReenviando] = useState(false);
  const reenviarConfirmacao = async () => {
    setReenviando(true);
    try {
      const { message } = await api("/usuarios/reenviar-confirmacao", { method: "POST" });
      setAvisoEmail(`${message} Confira também a caixa de spam.`);
    } catch (err) {
      setAvisoEmail(err.message);
    } finally {
      setReenviando(false);
    }
  };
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

    // XP da visita diária: o servidor concede no máximo uma vez por dia
    registrarXP("visita_diaria");
  }, []);

  // Ficha completa da classe escolhida (D&D 5e API)
  useEffect(() => {
    if (!indiceDnd) return;
    let ativo = true;
    fichaClasseDnd(indiceDnd)
      .then((f) => { if (ativo) { setFicha(f); setErroFicha(""); } })
      .catch(() => ativo && setErroFicha("Não foi possível carregar a ficha."));
    return () => { ativo = false; };
  }, [indiceDnd]);

  // Total de mensagens não lidas, para o selo do atalho da Taberna
  useEffect(() => {
    api("/usuarios/usuarios-online")
      .then((lista) => setNaoLidas((Array.isArray(lista) ? lista : []).reduce((s, u) => s + (Number(u.nao_lidas) || 0), 0)))
      .catch(() => {});
  }, []);

  // Progresso de XP de hoje (servidor); atualiza sempre que algum XP é ganho
  useEffect(() => {
    const carregar = () => api("/usuarios/xp/hoje").then(setXpHoje).catch(() => {});
    carregar();
    window.addEventListener("xpUpdated", carregar);
    return () => window.removeEventListener("xpUpdated", carregar);
  }, []);

  const abertos = useMemo(() => locaisRPG.filter((l) => calcularStatusReal(l).aberto), []);
  const fato = CURIOSIDADES_RPG[curiosidade % CURIOSIDADES_RPG.length];
  const primeiroNome = (usuario.nome || "aventureiro").split(" ")[0];
  const EmblemaDnd = EMBLEMAS_DND[ficha?.index] || Swords;

  return (
    <div className="dp painel-dp">
      <div className="dp-grade">
        <NavApp />

        {/* ============ Aviso: e-mail ainda não confirmado ============ */}
        {usuario.id && usuario.emailVerificado === false && (
          <div className="dp-container">
            <div className="painel-dp__aviso-email" role="status">
              <MailWarning size={20} aria-hidden="true" />
              <span>{avisoEmail || <>Confirme seu e-mail <strong>{usuario.email}</strong> pelo link que enviamos.</>}</span>
              <Botao pequeno variante="contorno" onClick={reenviarConfirmacao} disabled={reenviando}>{reenviando ? "Enviando…" : "Reenviar e-mail"}</Botao>
            </div>
          </div>
        )}

        {/* ============ Saudação + nível ============ */}
        <section className="dp-container painel-dp__topo">
          <div className="dp-pilha" style={{ gap: 18 }}>
            <p className="dp-chamada dp-revelar">{ficha?.nome || classe.nome} · {nivel.xp} XP</p>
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

      {/* ============ Atalhos rápidos ============ */}
      <section className="dp-container painel-dp__secao">
        <div className="painel-dp__cabecalho">
          <TextoVivo className="dp-display dp-display--md" linhas={[["Para onde", ["vamos?", "dp-vazado"]]]} />
        </div>
        <div className="painel-dp__passes">
          {[
            { para: "/chat", variante: "ceu", Icone: MessagesSquare, titulo: "Taberna", texto: "Converse e monte sua party", selo: naoLidas },
            { para: "/mapa", variante: "escuro", Icone: Map, titulo: "Mapa", texto: abertos.length ? `${abertos.length} ${abertos.length === 1 ? "local aberto" : "locais abertos"} agora` : "Veja os locais da cidade" },
            { para: "/guia", variante: "lima", Icone: BookOpen, titulo: "Guia do Mestre", texto: "Aprenda a jogar em 5 minutos" },
            { para: "/perfil", variante: "escuro", Icone: UserRound, titulo: "Meu perfil", texto: "Edite foto, bio e jogos" },
          ].map(({ para, variante, Icone, titulo, texto, selo }, i) => (
            <Link key={para} to={para} className={`dp-passe dp-passe--${variante} painel-dp__atalho dp-inclinavel dp-revelar`} data-revelar="zoom" style={{ "--atraso-r": `${i * 90}ms` }}>
              <Icone size={140} strokeWidth={1} className="dp-passe__marca" aria-hidden="true" />
              {selo > 0 && <span className="painel-dp__selo" aria-label={`${selo} mensagens não lidas`}>{selo > 99 ? "99+" : selo}</span>}
              <h3 className="dp-passe__nome">{titulo}</h3>
              <div className="dp-passe__rodape">
                <span className="painel-dp__atalho-texto">{texto}</span>
                <span className="painel-dp__atalho-seta" aria-hidden="true"><ArrowUpRight size={20} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============ Oficina do herói (D&D 5e API) ============ */}
      <div id="oficina"><OficinaHeroi onEscolher={setIndiceDnd} /></div>

      {/* ============ Estante (catálogo próprio em /jogos) ============ */}
      <div className="dp-container painel-dp__secao">
        <Estante onMudou={setQtdFavoritos} />
      </div>

      {/* ============ Classe + XP: lado a lado, mesma altura ============ */}
      <div className="dp-container painel-dp__grade">
        <section className="dp-vidro painel-dp__bloco painel-dp__classe dp-revelar" data-revelar="esquerda" aria-busy={carregandoFicha}>
          {!ficha ? (
            <div className="painel-dp__classe-vazia">
              <span className="painel-dp__emblema"><Swords size={24} aria-hidden="true" /></span>
              <span className="painel-dp__rotulo">Sua classe</span>
              <h2 className="dp-subtitulo">{carregandoFicha ? "Carregando ficha…" : erroFicha || "Nenhuma classe escolhida"}</h2>
              {!carregandoFicha && <p className="dp-pequeno">Sorteie ou escolha uma classe na <a href="#oficina" className="dp-link">Oficina do herói</a> acima. A ficha completa aparece aqui.</p>}
            </div>
          ) : (
            <div className={`painel-dp__ficha ${carregandoFicha ? "carregando" : ""}`}>
              <div className="painel-dp__classe-topo">
                <span className="painel-dp__emblema"><EmblemaDnd size={24} aria-hidden="true" /></span>
                <div>
                  <span className="painel-dp__rotulo">Sua classe · D&D 5e</span>
                  <h2 className="dp-subtitulo">{ficha.nome} <span className="dp-pequeno">· {ficha.nomeOriginal}</span></h2>
                </div>
              </div>
              <p className="dp-pequeno">{ficha.resumo}</p>

              <dl className="painel-dp__resumo">
                <div><dt>Vida no nível 1</dt><dd>{ficha.vidaNivel1}</dd></div>
                <div><dt>Dado de vida</dt><dd>d{ficha.dadoVida}</dd></div>
                <div><dt>Proficiência</dt><dd>+{ficha.bonusProficiencia}</dd></div>
                <div><dt>Magia</dt><dd>{ficha.conjurador ? `${ficha.truques} truques · ${ficha.espacosMagia} esp.` : "Não usa"}</dd></div>
              </dl>

              <div>
                <span className="painel-dp__rotulo">Atributos sugeridos</span>
                <div className="painel-dp__atributos">
                  {ficha.atributos.map((a) => (
                    <div key={a.sigla}>
                      <div className="painel-dp__linha">
                        <span>
                          {a.nome}
                          {a.principal && <span className="painel-dp__tag painel-dp__tag--principal">principal</span>}
                          {a.resistencia && <span className="painel-dp__tag">resistência</span>}
                        </span>
                        <strong>{a.valor} <small>({a.mod >= 0 ? `+${a.mod}` : a.mod})</small></strong>
                      </div>
                      <Barra valor={a.valor} max={20} rotulo={a.nome} />
                    </div>
                  ))}
                </div>
                <p className="dp-pequeno painel-dp__nota">Distribuição do array padrão de D&D (15, 14, 13, 12, 10, 8) priorizando os atributos da classe.</p>
              </div>

              {ficha.recursosNivel1.length > 0 && (
                <div className="painel-dp__habilidades">
                  <span className="painel-dp__rotulo">Habilidades do nível 1</span>
                  <div className="dp-linha" style={{ gap: 8 }}>{ficha.recursosNivel1.map((s) => <span key={s} className="dp-chip">{s}</span>)}</div>
                </div>
              )}
              {ficha.equipamento.length > 0 && (
                <div className="painel-dp__habilidades">
                  <span className="painel-dp__rotulo">Equipamento inicial</span>
                  <div className="dp-linha" style={{ gap: 8 }}>{ficha.equipamento.map((s) => <span key={s} className="dp-chip">{s}</span>)}</div>
                </div>
              )}
              <small className="painel-dp__nota">Fonte: D&D 5e API</small>
            </div>
          )}
        </section>

        <section className="dp-vidro painel-dp__bloco dp-revelar" data-revelar="direita">
          <div className="painel-dp__bloco-topo">
            <div>
              <span className="painel-dp__rotulo">Progresso de hoje</span>
              <h2 className="dp-subtitulo">Como ganhar XP</h2>
            </div>
            {xpHoje && <strong className="painel-dp__xp-total">{xpHoje.ganhoHoje}<small>/{xpHoje.maximoHoje} XP</small></strong>}
          </div>
          {xpHoje && <Barra valor={xpHoje.ganhoHoje} max={xpHoje.maximoHoje} rotulo="XP ganho hoje" />}
          <ul className="painel-dp__xp">
            {REGRAS_XP.map((r) => {
              const ev = xpHoje?.eventos[EVENTO_XP[r.id]];
              const feito = r.id === "favoritos" ? qtdFavoritos === 3 || ev?.feitos >= 1 : ev ? ev.feitos >= ev.limite : false;
              const contagem = ev && !ev.unico && ev.limite > 1 ? `${ev.feitos}/${ev.limite} hoje` : r.limite;
              return (
                <li key={r.id} className={feito ? "feito" : ""}>
                  <span className="painel-dp__xp-marca" aria-hidden="true">{feito && <Check size={13} strokeWidth={3} />}</span>
                  <span className="painel-dp__xp-texto">{r.acao}<small>{feito ? (ev?.unico ? "concluído" : "concluído hoje") : contagem}</small></span>
                  <strong>+{r.xp}</strong>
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
    </div>
  );
}