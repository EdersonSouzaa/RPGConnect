import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkle } from "lucide-react";
import { useFaixaViva } from "./movimento";

/** Botão em pílula. variante: lima | branco | contorno | escuro */
export function Botao({ variante = "lima", pequeno = false, bloco = false, seta = false, para, href, className = "", children, type = "button", ...resto }) {
  const classes = ["dp-btn", `dp-btn--${variante}`, pequeno && "dp-btn--sm", bloco && "dp-btn--bloco", className].filter(Boolean).join(" ");
  const conteudo = <>{children}{seta && <ArrowUpRight size={18} aria-hidden="true" />}</>;
  if (para) return <Link to={para} className={classes} {...resto}>{conteudo}</Link>;
  if (href) return <a href={href} className={classes} {...resto}>{conteudo}</a>;
  return <button type={type} className={classes} {...resto}>{conteudo}</button>;
}

export function LinkSeta({ para, href, onClick, children }) {
  const conteudo = <>{children} <ArrowUpRight size={18} aria-hidden="true" /></>;
  if (para) return <Link to={para} className="dp-link">{conteudo}</Link>;
  if (href) return <a href={href} className="dp-link">{conteudo}</a>;
  return <button type="button" className="dp-link" onClick={onClick}>{conteudo}</button>;
}

export function Campo({ rotulo, id, ajuda, children }) {
  return (
    <div className="dp-campo">
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {ajuda && <span className="dp-campo__ajuda">{ajuda}</span>}
    </div>
  );
}

export function Barra({ valor, max = 100, cor, rotulo }) {
  const pct = Math.max(0, Math.min(100, (valor / (max || 1)) * 100));
  return (
    <div className="dp-barra" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor} aria-label={rotulo} style={cor ? { "--cor": cor } : undefined}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

/**
 * Faixa corrida ("LET'S PLAY" / faixa inclinada com ✦) que reage à rolagem:
 * anda sozinha, acelera e inverte com a rolagem. sentido: 1 (para a esquerda) ou -1.
 */
export function Faixa({ itens, inclinada = false, lima = false, sentido = 1, velocidade = 60 }) {
  const ref = useRef(null);
  useFaixaViva(ref, { velocidade, sentido });
  const classes = ["dp-faixa", inclinada && "dp-faixa--inclinada", lima && "dp-faixa--lima"].filter(Boolean).join(" ");
  return (
    <div ref={ref} className={classes} aria-hidden="true">
      <div className="dp-faixa__trilho">
        {[0, 1].map((g) => (
          <div key={g} className="dp-faixa__grupo">
            {itens.map((t) => <span key={t} className="dp-linha" style={{ gap: 34 }}>{t} <Sparkle size={22} fill="currentColor" className="dp-faixa__estrela" /></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Texto em movimento: cada palavra sobe de dentro de uma máscara, em sequência, quando o
 * texto entra na tela. Com letras=true, as letras caem uma a uma.
 * linhas: array de linhas; cada linha é um array de trechos: "texto" ou ["texto", "classe"].
 * Trechos com classe (ex.: degradê) animam a palavra inteira, para o degradê não quebrar.
 */
export function TextoVivo({ as: Tag = "h2", linhas, className = "", letras = false, atraso = 0, ...resto }) {
  let n = 0;
  const textoPlano = linhas.map((l) => l.map((t) => (Array.isArray(t) ? t[0] : t)).join(" ")).join(" ");
  return (
    <Tag className={`dp-texto-anim ${className}`} style={{ "--atraso-t": `${atraso}ms` }} aria-label={textoPlano} {...resto}>
      {linhas.map((linha, li) => (
        <span key={li} className="dp-tx-linha" aria-hidden="true">
          {linha.flatMap((trecho, ti) => {
            const [texto, classe] = Array.isArray(trecho) ? trecho : [trecho, ""];
            return texto.split(" ").filter(Boolean).map((palavra, pi) => {
              const i = n++;
              if (letras && !classe) {
                return (
                  <span key={`${ti}-${pi}`} className="dp-tx-palavra dp-tx-palavra--letras">
                    {[...palavra].map((c, ci) => <span key={ci} className="dp-tx-letra" style={{ "--i": i * 4 + ci }}>{c}</span>)}
                  </span>
                );
              }
              return (
                <span key={`${ti}-${pi}`} className="dp-tx-palavra">
                  <span className={`dp-tx-dentro ${classe}`} style={{ "--i": letras ? i * 4 : i }}>{palavra}</span>
                </span>
              );
            });
          })}
        </span>
      ))}
    </Tag>
  );
}
