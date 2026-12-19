/**
 * d20 em estilo ilustrado: geometria correta de icosaedro visto de frente,
 * faces em cores chapadas (luz vindo de cima à esquerda) e contorno de tinta.
 * Sem degradês nem brilho difuso. numero: opcional, gravado na face da frente.
 */
const PALETAS = {
  // [luz, base, meia-sombra, sombra, tinta]
  lima: ["#eef7a8", "#cfe25a", "#a9bd3a", "#7d8f24", "#2b3310"],
  violeta: ["#bfa9f5", "#9171e6", "#7353c9", "#523799", "#1f1340"],
  rosa: ["#ffc2dc", "#f27bae", "#d4588f", "#a23a6a", "#3d1226"],
  ceu: ["#c9dbf7", "#86a9e3", "#6488c7", "#46659c", "#16233d"],
  laranja: ["#ffd9ad", "#f5a35a", "#d9823a", "#a85d22", "#3a1e08"],
};

// Vértices: contorno hexagonal + triângulo da face frontal
const T = [50, 4], TL = [10, 27], TR = [90, 27], BL = [10, 73], BR = [90, 73], B = [50, 96];
const A = [50, 24], E = [25, 66], D = [75, 66];
const p = (...pts) => pts.map((v) => v.join(",")).join(" ");

export default function Dado({ cor = "violeta", tamanho = 140, numero, className = "", style }) {
  const [luz, base, meia, sombra, tinta] = PALETAS[cor] || PALETAS.violeta;
  const faces = [
    [p(T, TL, A), luz],
    [p(T, TR, A), base],
    [p(TL, A, E), base],
    [p(TR, A, D), meia],
    [p(TL, BL, E), meia],
    [p(TR, BR, D), sombra],
    [p(BL, E, B), sombra],
    [p(BR, D, B), sombra],
    [p(E, D, B), meia],
    [p(A, E, D), luz],
  ];
  const digitos = numero != null ? String(numero).length : 0;
  return (
    <svg viewBox="0 0 100 108" width={tamanho} height={tamanho * 1.08} className={className} style={{ overflow: "visible", ...style }} aria-hidden="true">
      <ellipse cx="50" cy="103" rx="30" ry="4" fill="#000" opacity="0.28" />
      <g stroke={tinta} strokeWidth="1.6" strokeLinejoin="round">
        {faces.map(([pts, fill]) => <polygon key={pts} points={pts} fill={fill} />)}
      </g>
      {/* realce fino na aresta superior, como tinta branca de ilustração */}
      <polyline points={p([16, 27.5], [48, 9])} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
      {numero != null && (
        <text x="50" y="58" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={digitos > 1 ? 17 : 21} fill={tinta} letterSpacing="0.5">{numero}</text>
      )}
    </svg>
  );
}
