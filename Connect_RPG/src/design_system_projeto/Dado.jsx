import { useId } from "react";

/**
 * d20 "quase 3D": facetas com degradês e um brilho especular, em vetor (nítido em qualquer tamanho).
 * cores: [claro, médio, escuro] da faceta. numero: opcional, na face da frente.
 */
const PALETAS = {
  lima: ["#f2ff9c", "#d9f45a", "#7f9a1c"],
  violeta: ["#c4a8ff", "#8b5cf6", "#3f1f8c"],
  rosa: ["#ffb3d6", "#ff5ca8", "#99205c"],
  ceu: ["#c3d8ff", "#6f9ce0", "#29497f"],
  laranja: ["#ffd29e", "#ff9d42", "#a64c0a"],
};

export default function Dado({ cor = "violeta", tamanho = 140, numero, className = "", style }) {
  const id = useId().replace(/:/g, "");
  const [c, m, e] = PALETAS[cor] || PALETAS.violeta;
  const g = (n) => `url(#${id}${n})`;
  return (
    <svg viewBox="0 0 100 100" width={tamanho} height={tamanho} className={className} style={{ overflow: "visible", ...style }} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c} /><stop offset="1" stopColor={m} /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={m} /><stop offset="1" stopColor={e} /></linearGradient>
        <linearGradient id={`${id}c`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor={m} /><stop offset="1" stopColor={e} /></linearGradient>
        <radialGradient id={`${id}d`} cx="0.35" cy="0.3" r="0.5"><stop offset="0" stopColor="#fff" stopOpacity="0.75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <filter id={`${id}s`} x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="8" floodColor={e} floodOpacity="0.55" /></filter>
      </defs>
      <g filter={g("s")} stroke="rgba(255,255,255,0.35)" strokeWidth="0.6" strokeLinejoin="round">
        <path d="M50 6 L12 28 L30 40 Z" fill={g("b")} />
        <path d="M50 6 L88 28 L70 40 Z" fill={g("a")} />
        <path d="M12 28 L12 72 L30 40 Z" fill={g("c")} />
        <path d="M88 28 L88 72 L70 40 Z" fill={g("b")} />
        <path d="M12 72 L30 40 L50 76 Z" fill={g("b")} />
        <path d="M88 72 L70 40 L50 76 Z" fill={g("c")} />
        <path d="M12 72 L50 76 L50 94 Z" fill={g("c")} />
        <path d="M88 72 L50 76 L50 94 Z" fill={g("b")} />
        <path d="M50 6 L70 40 L30 40 Z" fill={g("a")} />
        <path d="M30 40 L70 40 L50 76 Z" fill={g("a")} />
      </g>
      <path d="M50 6 L70 40 L30 40 Z" fill={g("d")} />
      {numero != null && (
        <text x="50" y="62" textAnchor="middle" fontFamily="Anton, Impact, sans-serif" fontSize={String(numero).length > 1 ? 18 : 22} fill={e}>{numero}</text>
      )}
    </svg>
  );
}
