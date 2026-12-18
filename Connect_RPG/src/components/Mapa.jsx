import { useEffect, useMemo, useRef, useState } from "react";
import { LocateFixed, Navigation, Search } from "lucide-react";

import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

import {
  initMapa,
  destruirMapa,
  atualizarStatusMarcadores,
  sincronizarUsuario,
  focarLocal,
  locaisRPG,
  calcularStatusReal,
  criarRota
} from "../js/mapa";
import { formatarHorario } from "../js/locais";
import { categoriaDe } from "../js/categorias";
import { registrarXP } from "../js/xp";
import NavApp from "../design_system_projeto/NavApp";
import { TextoVivo } from "../design_system_projeto/ui";
import { useMovimento } from "../design_system_projeto/movimento";

import "../styles/mapa.css";
import "../styles/mapa-arena.css";

const ATRASO_XP_BUSCA_MS = 800; // XP da busca só depois que o usuário para de digitar
const FILTROS = [
  { id: "todos", rotulo: "Todos" },
  { id: "aberto", rotulo: "Abertos agora" },
  { id: "fechado", rotulo: "Fechados" },
];

export default function Mapa() {
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [selecionado, setSelecionado] = useState(null);
  const [agora, setAgora] = useState(() => new Date()); // atualiza o status aberto/fechado
  const mapaRef = useRef(null);
  useMovimento();

  // Cria o mapa ao entrar na página e o destrói ao sair (permite voltar à página sem tela em branco)
  useEffect(() => {
    initMapa(mapaRef.current);
    const relogio = setInterval(() => {
      setAgora(new Date());
      atualizarStatusMarcadores();
    }, 60_000);
    return () => {
      clearInterval(relogio);
      destruirMapa();
    };
  }, []);

  // Filtro de busca + status
  const locaisFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return locaisRPG.filter((local) => {
      const correspondeBusca =
        local.nome.toLowerCase().includes(termo) ||
        (local.desc && local.desc.toLowerCase().includes(termo));

      const status = calcularStatusReal(local, agora);

      if (filtroStatus === "aberto") return correspondeBusca && status.aberto;
      if (filtroStatus === "fechado") return correspondeBusca && !status.aberto;
      return correspondeBusca;
    });
  }, [busca, filtroStatus, agora]);

  const abertos = useMemo(() => locaisRPG.filter((l) => calcularStatusReal(l, agora).aberto).length, [agora]);

  // XP por busca com resultado (o servidor limita a quantidade por dia)
  useEffect(() => {
    if (busca.trim().length <= 2 || locaisFiltrados.length === 0) return;
    const timer = setTimeout(() => registrarXP("busca_mapa"), ATRASO_XP_BUSCA_MS);
    return () => clearTimeout(timer);
  }, [busca, locaisFiltrados.length]);

  const handleSelecionarLocal = (local) => {
    setSelecionado(local.nome);
    focarLocal(local.coords);
    // XP só quando a rota é realmente traçada
    if (criarRota(local.coords)) registrarXP("rota_mapa");
  };

  return (
    <div className="dp mapa-dp">
      <div className="dp-grade">
        <NavApp />
        <header className="dp-container mapa-dp__topo">
          <TextoVivo as="h1" letras className="dp-display dp-display--lg" linhas={[["Explorar", ["reinos", "dp-degrade"]]]} />
          <div className="mapa-dp__numeros dp-revelar" data-revelar="direita">
            <span className="dp-vidro"><strong className="dp-numero">{abertos}</strong> abertos agora</span>
            <span className="dp-vidro"><strong className="dp-numero">{locaisRPG.length}</strong> locais em Fortaleza</span>
          </div>
        </header>
      </div>

      <main className="dp-container mapa-dp__painel">
        <aside className="dp-vidro mapa-dp__lateral dp-revelar" data-revelar="esquerda">
          <label className="mapa-dp__busca">
            <Search size={18} aria-hidden="true" />
            <span className="dp-oculto">Buscar local</span>
            <input className="dp-input" type="search" placeholder="Buscar taverna, guilda..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>

          <div className="dp-linha mapa-dp__filtros" role="group" aria-label="Filtrar por horário">
            {FILTROS.map((f) => (
              <button key={f.id} type="button" className="dp-filtro" aria-pressed={filtroStatus === f.id} onClick={() => setFiltroStatus(f.id)}>{f.rotulo}</button>
            ))}
          </div>

          <p className="dp-pequeno" aria-live="polite">{locaisFiltrados.length} {locaisFiltrados.length === 1 ? "local" : "locais"} · toque num local para traçar a rota</p>

          <ul className="mapa-dp__lista">
            {locaisFiltrados.length > 0 ? (
              locaisFiltrados.map((local) => {
                const status = calcularStatusReal(local, agora);
                const { Icone, cor, nome } = categoriaDe(local);
                return (
                  <li key={local.nome}>
                    <button
                      type="button"
                      className={`mapa-dp__local ${selecionado === local.nome ? "ativo" : ""}`}
                      onClick={() => handleSelecionarLocal(local)}
                      style={{ "--cor": cor }}
                    >
                      <span className="mapa-dp__icone"><Icone size={18} aria-hidden="true" /></span>
                      <span className="mapa-dp__texto">
                        <strong>{local.nome}</strong>
                        <small>{nome} · {formatarHorario(local)}</small>
                      </span>
                      <span className={status.aberto ? "dp-chip dp-chip--aberto" : "dp-chip"}>{status.aberto ? "Aberto" : "Fechado"}</span>
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="mapa-dp__vazio">Nenhum local com esses filtros.</li>
            )}
          </ul>

          <button type="button" className="dp-btn dp-btn--lima dp-btn--bloco" onClick={sincronizarUsuario}>
            <LocateFixed size={18} aria-hidden="true" /> Usar minha localização
          </button>
          <p className="dp-pequeno mapa-dp__dica"><Navigation size={14} aria-hidden="true" /> A rota sai da sua posição até o local escolhido.</p>
        </aside>

        <div className="mapa-dp__mapa dp-revelar" data-revelar="zoom">
          <div id="map" ref={mapaRef} className="rpg-map-frame" style={{ position: "relative" }}></div>
        </div>
      </main>
    </div>
  );
}
