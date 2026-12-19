import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Clock, Dices, Heart, Layers, PartyPopper, Plus, Search, Sword, Trophy, Users, X } from "lucide-react";
import { Botao } from "../../design-system/ui";
import { api, getUsuarioLogado, salvarUsuarioLogado } from "../../lib/auth";
import { registrarXP } from "../../lib/xp";
import { jogoPorId } from "../../lib/jogos";
import { LIMITES } from "@shared/regras.js";

// Visual de cada categoria do catálogo (/jogos no backend)
const ESTILO_CATEGORIA = {
  rpg: { cor: "#8b5cf6", Icone: Sword },
  estrategia: { cor: "#ff9d42", Icone: Trophy },
  familia: { cor: "#d9f45a", Icone: Heart },
  cartas: { cor: "#6f9ce0", Icone: Layers },
  cooperativo: { cor: "#34d399", Icone: Users },
  festa: { cor: "#ff5ca8", Icone: PartyPopper },
};
const FOTO_FUNDO = { catan: "#ff9d42", dd: "#6f9ce0", ttr: "#d9f45a", war: "#8b5cf6" };

/** Capa do jogo: foto em alta para os 4 originais, capa do catálogo para os demais e, sem imagem, capa ilustrada pela categoria. */
function Capa({ jogo, pequena = false }) {
  const [falhou, setFalhou] = useState(false);
  const local = jogoPorId(jogo.id)?.imagem; // 4 originais, em alta, guardadas no próprio site
  const estilo = ESTILO_CATEGORIA[jogo.categoria] || ESTILO_CATEGORIA.estrategia;
  if (local) {
    return <span className="estante-dp__capa" style={{ "--fundo": FOTO_FUNDO[jogo.id] }}><img src={local} alt="" /></span>;
  }
  if (jogo.imagem && !falhou) {
    // Demais jogos: capa do catálogo (/jogos), servida pelo próprio site em public/jogos/
    return (
      <span className="estante-dp__capa estante-dp__capa--foto" style={{ "--fundo": estilo.cor }}>
        <img src={jogo.imagem} alt="" loading="lazy" onError={() => setFalhou(true)} />
      </span>
    );
  }
  const Icone = estilo.Icone;
  return (
    <span className="estante-dp__capa estante-dp__capa--arte" style={{ "--fundo": estilo.cor }}>
      <Icone size={pequena ? 26 : 44} strokeWidth={1.5} aria-hidden="true" />
      {!pequena && <strong>{jogo.nome}</strong>}
    </span>
  );
}

export default function Estante({ onMudou }) {
  const [catalogo, setCatalogo] = useState([]);
  const [categorias, setCategorias] = useState({});
  const [ids, setIds] = useState(() => getUsuarioLogado()?.favoritos || []);
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [aviso, setAviso] = useState("");
  const [erroCatalogo, setErroCatalogo] = useState("");

  // O catálogo é pequeno (~50 jogos): carrega uma vez e filtra no navegador, sem esperar a cada letra
  useEffect(() => {
    api("/jogos")
      .then((r) => { setCatalogo(r.jogos); setCategorias(r.categorias); })
      .catch(() => setErroCatalogo("Não foi possível carregar o catálogo de jogos."));
  }, []);

  const porId = useMemo(() => new Map(catalogo.map((j) => [j.id, j])), [catalogo]);
  const favoritos = ids.map((id) => porId.get(id) || (jogoPorId(id) && { ...jogoPorId(id), categoria: "estrategia" })).filter(Boolean);

  const resultados = useMemo(() => {
    const termo = busca.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    return catalogo.filter((j) => (!categoria || j.categoria === categoria) &&
      (!termo || j.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(termo)));
  }, [catalogo, busca, categoria]);

  const salvar = async (novos) => {
    const anteriores = ids;
    setIds(novos);
    onMudou?.(novos);
    try {
      const { favoritos: salvos } = await api("/usuarios/favoritos", { method: "PUT", body: { favoritos: novos } });
      salvarUsuarioLogado({ ...getUsuarioLogado(), favoritos: salvos });
      if (salvos.length === 3) registrarXP("favoritos_completos"); // bônus único, validado no servidor
    } catch (err) {
      setIds(anteriores);
      onMudou?.(anteriores);
      setAviso(err.message || "Não foi possível salvar a estante.");
    }
  };

  const alternar = (id) => {
    setAviso("");
    if (ids.includes(id)) salvar(ids.filter((x) => x !== id));
    else if (ids.length < LIMITES.favoritosMax) salvar([...ids, id]);
    else setAviso("Sua estante já tem 3 jogos. Remova um para adicionar outro.");
  };

  const fechar = () => { setAberto(false); setAviso(""); };

  return (
    <section className="dp-vidro painel-dp__bloco estante-dp dp-revelar" data-revelar="zoom">
      <div className="painel-dp__bloco-topo">
        <div>
          <h2 className="dp-subtitulo">Minha estante <span className="dp-pequeno">({ids.length}/3)</span></h2>
          <p className="dp-pequeno">Seus 3 jogos favoritos aparecem no seu perfil.</p>
        </div>
        <Botao pequeno onClick={() => setAberto(true)}><Search size={16} aria-hidden="true" /> Buscar jogos</Botao>
      </div>

      <div className="estante-dp__slots">
        {[0, 1, 2].map((i) => {
          const jogo = favoritos[i];
          return jogo ? (
            <figure key={jogo.id} className="estante-dp__slot">
              <Capa jogo={jogo} />
              <figcaption>
                <strong>{jogo.nome}</strong>
                <small>{jogo.categoriaNome || jogo.tipo}</small>
              </figcaption>
              <button type="button" className="estante-dp__remover" aria-label={`Tirar ${jogo.nome} da estante`} onClick={() => alternar(jogo.id)}><X size={14} /></button>
            </figure>
          ) : (
            <button key={`vago${i}`} type="button" className="estante-dp__vago" onClick={() => setAberto(true)}>
              <Plus size={26} aria-hidden="true" />
              <span>Adicionar jogo</span>
            </button>
          );
        })}
      </div>
      {ids.length < 3 && <p className="dp-pequeno estante-dp__dica"><Dices size={14} aria-hidden="true" /> Complete os três para ganhar +50 XP.</p>}

      {/* Portal: o card tem backdrop-filter, que prenderia o modal (position: fixed) dentro dele */}
      {aberto && createPortal(
        <div className="dp dp-modal estante-dp__fundo" role="dialog" aria-modal="true" aria-labelledby="titulo-busca-jogos" onClick={(e) => e.target === e.currentTarget && fechar()}>
          <div className="dp-modal__caixa estante-dp__modal">
            <div className="painel-dp__bloco-topo">
              <div>
                <h2 id="titulo-busca-jogos" className="dp-subtitulo">Buscar jogos</h2>
                <p className="dp-pequeno">{catalogo.length} jogos no catálogo · {ids.length} de 3 na estante</p>
              </div>
              <button type="button" className="dp-icone-btn" aria-label="Fechar" onClick={fechar}><X size={18} /></button>
            </div>

            <label className="estante-dp__busca">
              <Search size={18} aria-hidden="true" />
              <span className="dp-oculto">Nome do jogo</span>
              <input className="dp-input" type="search" placeholder="Ex.: Catan, Tormenta, Pandemic…" value={busca} onChange={(e) => setBusca(e.target.value)} autoFocus />
            </label>
            <div className="dp-linha estante-dp__filtros" role="group" aria-label="Filtrar por categoria">
              <button type="button" className="dp-filtro" aria-pressed={!categoria} onClick={() => setCategoria("")}>Todos</button>
              {Object.entries(categorias).map(([id, nome]) => (
                <button key={id} type="button" className="dp-filtro" aria-pressed={categoria === id} onClick={() => setCategoria(id)}>{nome}</button>
              ))}
            </div>

            {aviso && <div className="dp-aviso dp-aviso--erro" role="alert">{aviso}</div>}
            {erroCatalogo && <div className="dp-aviso dp-aviso--erro" role="alert">{erroCatalogo}</div>}

            <ul className="estante-dp__resultados">
              {resultados.map((jogo) => {
                const marcado = ids.includes(jogo.id);
                return (
                  <li key={jogo.id}>
                    <button type="button" className={`estante-dp__item ${marcado ? "marcado" : ""}`} aria-pressed={marcado} onClick={() => alternar(jogo.id)}>
                      <Capa jogo={jogo} pequena />
                      <span className="estante-dp__info">
                        <strong>{jogo.nome}</strong>
                        <small>{jogo.categoriaNome}</small>
                        <span className="estante-dp__meta"><Users size={12} aria-hidden="true" /> {jogo.jogadores} <Clock size={12} aria-hidden="true" /> {jogo.minutos} min</span>
                      </span>
                      <span className="estante-dp__acao" aria-hidden="true">{marcado ? <Check size={16} strokeWidth={3} /> : <Plus size={16} />}</span>
                    </button>
                  </li>
                );
              })}
              {!resultados.length && !erroCatalogo && <li className="dp-pequeno estante-dp__nada">Nenhum jogo encontrado com esse nome.</li>}
            </ul>

            <div className="painel-dp__modal-rodape">
              <span className="dp-pequeno">Catálogo do RPGConnect</span>
              <Botao pequeno onClick={fechar}>Pronto</Botao>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
