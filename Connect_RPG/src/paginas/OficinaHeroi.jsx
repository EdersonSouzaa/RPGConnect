import { useEffect, useState } from "react";
import { Dices, Heart, ShieldCheck, Sparkles, Swords, Users, Wand } from "lucide-react";
import { Botao, TextoVivo } from "../design_system_projeto/ui";
import { classeDndAleatoria, detalhesClasseDnd, listarClassesDnd } from "../js/apisExternas";

const CHAVE_CLASSE = "rpg_classe_dnd";

/** Seção do painel com as classes de D&D 5ª edição (D&D 5e API). */
export default function OficinaHeroi({ onEscolher }) {
  /* ---- Classe D&D ---- */
  const [lista, setLista] = useState([]);
  const [indice, setIndice] = useState(() => localStorage.getItem(CHAVE_CLASSE) || "");
  const [classe, setClasse] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    listarClassesDnd().then(setLista).catch(() => setErro("Não foi possível falar com a D&D 5e API agora."));
  }, []);

  useEffect(() => {
    if (!indice) return;
    let ativo = true;
    detalhesClasseDnd(indice)
      .then((c) => ativo && setClasse(c))
      .catch(() => ativo && setErro("Não foi possível carregar essa classe. Tente de novo."));
    localStorage.setItem(CHAVE_CLASSE, indice);
    return () => { ativo = false; };
  }, [indice]);

  const carregando = Boolean(indice) && classe?.index !== indice && !erro;
  const escolher = (novo) => {
    setErro("");
    setIndice(novo);
    localStorage.setItem(CHAVE_CLASSE, novo);
    onEscolher?.(novo); // sincroniza com o card "Sua classe" do painel
  };

  const sortear = async () => {
    try {
      escolher(await classeDndAleatoria(indice));
    } catch {
      setErro("Não foi possível sortear agora. Verifique sua conexão.");
    }
  };

  return (
    <section className="dp-container painel-dp__secao">
      <div className="painel-dp__cabecalho">
        <TextoVivo className="dp-display dp-display--md" linhas={[["Oficina do", ["herói", "dp-vazado"]]]} />
        <p className="dp-pequeno" style={{ maxWidth: 420, color: "rgba(255, 255, 255, 0.85)" }}>Descubra uma classe de D&D 5ª edição para o seu próximo personagem.</p>
      </div>

      <div className="oficina-dp">
        {/* ============ Classe ============ */}
        <article className="dp-vidro painel-dp__bloco oficina-dp__classe dp-revelar" data-revelar="direita" aria-busy={carregando}>
          <span className="oficina-dp__passo">Sua classe de D&D</span>
          <div className="oficina-dp__controles">
            <Botao pequeno onClick={sortear} disabled={!lista.length}><Dices size={16} aria-hidden="true" /> Sortear classe</Botao>
            <label className="dp-oculto" htmlFor="classe-dnd">Escolher classe</label>
            <select id="classe-dnd" className="dp-input oficina-dp__select" value={indice} onChange={(e) => escolher(e.target.value)} disabled={!lista.length}>
              <option value="" disabled>Ou escolha da lista…</option>
              {lista.map((c) => <option key={c.index} value={c.index}>{c.nome} ({c.nomeOriginal})</option>)}
            </select>
          </div>

          {erro && <div className="dp-aviso dp-aviso--erro" role="alert">{erro}</div>}

          {!classe && !erro && (
            <p className="dp-pequeno oficina-dp__vazio">{lista.length ? "Clique em “Sortear classe” para começar." : "Carregando classes…"}</p>
          )}

          {classe && (
            <div className={`oficina-dp__ficha ${carregando ? "carregando" : ""}`}>
              <div>
                <h3 className="dp-subtitulo">{classe.nome} <span className="dp-pequeno">· {classe.nomeOriginal}</span></h3>
                <p className="dp-pequeno">{classe.resumo}</p>
              </div>
              <dl className="oficina-dp__dados">
                <div><dt><Heart size={15} aria-hidden="true" /> Dado de vida</dt><dd>d{classe.dadoVida}</dd></div>
                <div><dt><ShieldCheck size={15} aria-hidden="true" /> Resistências</dt><dd>{classe.resistencias.join(" e ")}</dd></div>
                <div><dt><Wand size={15} aria-hidden="true" /> Usa magia?</dt><dd>{classe.conjurador ? `Sim${classe.atributoMagia ? ` (${classe.atributoMagia})` : ""}` : "Não"}</dd></div>
                {classe.pericias && <div><dt><Sparkles size={15} aria-hidden="true" /> Perícias</dt><dd>Escolhe {classe.pericias.quantas} de {classe.pericias.total}</dd></div>}
              </dl>
              {classe.proficiencias.length > 0 && (
                <div className="oficina-dp__grupo">
                  <span className="dp-pequeno"><Swords size={14} aria-hidden="true" /> Armas e armaduras</span>
                  <div className="dp-linha" style={{ gap: 6 }}>{classe.proficiencias.map((p) => <span key={p} className="dp-chip">{p}</span>)}</div>
                </div>
              )}
              {classe.subclasses.length > 0 && (
                <div className="oficina-dp__grupo">
                  <span className="dp-pequeno"><Users size={14} aria-hidden="true" /> Subclasse disponível</span>
                  <div className="dp-linha" style={{ gap: 6 }}>{classe.subclasses.map((s) => <span key={s} className="dp-chip">{s}</span>)}</div>
                </div>
              )}
            </div>
          )}
          <small className="oficina-dp__fonte">Fonte: D&D 5e API (SRD oficial, termos técnicos em inglês)</small>
        </article>
      </div>
    </section>
  );
}