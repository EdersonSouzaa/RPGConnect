import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/**
 * Botão do Crepúsculo. Renderiza <Link> (para), <a> (href) ou <button>.
 * variante: chama | tinta | branco | contorno | contorno-claro
 * seta: na variante "chama" vira o círculo branco do Aterra; nas outras, uma seta que desliza.
 */
export function Botao({ variante = "tinta", seta = false, pequeno = false, bloco = false, para, href, className = "", children, type = "button", ...resto }) {
  const classes = ["cr-btn", `cr-btn--${variante}`, pequeno && "cr-btn--sm", bloco && "cr-btn--bloco", className].filter(Boolean).join(" ");
  const conteudo = (
    <>
      {children}
      {seta && variante === "chama" && <span className="cr-btn__circulo" aria-hidden="true"><ArrowUpRight size={18} /></span>}
      {seta && variante !== "chama" && <ArrowRight size={18} className="cr-seta" aria-hidden="true" />}
    </>
  );
  if (para) return <Link to={para} className={classes} {...resto}>{conteudo}</Link>;
  if (href) return <a href={href} className={classes} {...resto}>{conteudo}</a>;
  return <button type={type} className={classes} {...resto}>{conteudo}</button>;
}

// Link "Our Philosophy →" do Nomad
export function LinkSeta({ para, href, onClick, className = "", children }) {
  const classes = `cr-link-seta ${className}`;
  const conteudo = <>{children} <ArrowRight size={17} className="cr-seta" aria-hidden="true" /></>;
  if (para) return <Link to={para} className={classes}>{conteudo}</Link>;
  if (href) return <a href={href} className={classes}>{conteudo}</a>;
  return <button type="button" className={classes} onClick={onClick}>{conteudo}</button>;
}

export function BotaoCirculo({ rotulo, escuro = false, pequeno = false, className = "", children, ...resto }) {
  const classes = ["cr-btn-circulo", escuro && "cr-btn-circulo--escuro", pequeno && "cr-btn-circulo--sm", className].filter(Boolean).join(" ");
  return <button type="button" className={classes} aria-label={rotulo} title={rotulo} {...resto}>{children}</button>;
}

// Rótulo pequeno e espaçado (Nomad) ou laranja (Aterra, chama)
export function Rotulo({ chama = false, as: Tag = "span", className = "", children }) {
  return <Tag className={`cr-rotulo ${chama ? "cr-rotulo--chama" : ""} ${className}`}>{children}</Tag>;
}

export function Progresso({ valor, max = 100, rotulo }) {
  const pct = Math.max(0, Math.min(100, (valor / (max || 1)) * 100));
  return (
    <div className="cr-progresso" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor} aria-label={rotulo}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Campo({ rotulo, id, ajuda, children }) {
  return (
    <div className="cr-campo">
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {ajuda && <span className="cr-campo__ajuda">{ajuda}</span>}
    </div>
  );
}

// Selo circular girando (Nomad: "PEACE · WANDER · BREATHE")
export function SeloGiratorio({ texto = "Role · Conecte · Jogue · Conte histórias · ", children, className = "" }) {
  return (
    <div className={`cr-selo-caixa ${className}`} style={{ position: "relative", width: 112, height: 112, display: "grid", placeItems: "center" }} aria-hidden="true">
      <svg viewBox="0 0 112 112" className="cr-selo" style={{ position: "absolute", inset: 0 }}>
        <defs><path id="cr-selo-circulo" d="M56 56m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" /></defs>
        <text><textPath href="#cr-selo-circulo">{texto}</textPath></text>
      </svg>
      {children}
    </div>
  );
}
