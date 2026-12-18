import { Link } from "react-router-dom";

/**
 * Símbolo "D20 da Comunidade": hexágono do icosaedro + triângulo interno com três nós.
 * Usa currentColor por padrão, então herda a cor do texto ao redor.
 */
const V = { topo: [50, 7], supDir: [87.2, 28.5], infDir: [87.2, 71.5], base: [50, 93], infEsq: [12.8, 71.5], supEsq: [12.8, 28.5], a: [30, 41], b: [70, 41], c: [50, 75] };
const ARESTAS = [
  ["a", "b"], ["b", "c"], ["c", "a"], ["topo", "a"], ["topo", "b"], ["supEsq", "a"], ["infEsq", "a"],
  ["supDir", "b"], ["infDir", "b"], ["infEsq", "c"], ["infDir", "c"], ["base", "c"],
].map(([p, q]) => `M${V[p].join(" ")}L${V[q].join(" ")}`).join("");

export function Simbolo({ tamanho = 32, cor = "currentColor", traco = 1, titulo = "" }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 100 100" role={titulo ? "img" : undefined} aria-label={titulo || undefined} aria-hidden={titulo ? undefined : true} style={{ flexShrink: 0 }}>
      <g fill="none" stroke={cor} strokeLinejoin="round" strokeLinecap="round">
        <path d="M50 7 87.2 28.5v43L50 93 12.8 71.5v-43z" strokeWidth={7 * traco} />
        <path d={ARESTAS} strokeWidth={5 * traco} />
      </g>
      {["a", "b", "c"].map((n) => <circle key={n} cx={V[n][0]} cy={V[n][1]} r={7.5 * traco} fill={cor} />)}
    </svg>
  );
}

// Logo no estilo Aterra: nome em caixa alta + subtítulo bem espaçado ("ESTATES" → "GUILDA DE MESA")
export function Logo({ para = "/", corSimbolo = "var(--cr-chama)", sub = "Guilda de mesa" }) {
  return (
    <Link to={para} className="cr-logo" aria-label="RPGConnect, início">
      <Simbolo tamanho={32} cor={corSimbolo} />
      <span className="cr-logo__textos">
        <span className="cr-logo__nome">RPGConnect</span>
        {sub && <span className="cr-logo__sub">{sub}</span>}
      </span>
    </Link>
  );
}
