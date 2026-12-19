import { Link } from "react-router-dom";

// Símbolo: contorno de um d20 (usa a cor do texto ao redor)
export function Simbolo({ tamanho = 22 }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M12 2 21 7v10l-9 5-9-5V7z" />
      <path d="M12 2 7.5 9.5h9zM7.5 9.5 12 17l4.5-7.5M3 7l4.5 2.5M21 7l-4.5 2.5M3 17h18M12 17v5" />
    </svg>
  );
}

// Logo: selo branco redondo com o d20 (como o logo central do evento de games) + nome
export function Logo({ para = "/", nome = true }) {
  return (
    <Link to={para} className="dp-logo" aria-label="RPGConnect, início">
      <span className="dp-logo__selo"><Simbolo /></span>
      {nome && <span>RPGConnect</span>}
    </Link>
  );
}
