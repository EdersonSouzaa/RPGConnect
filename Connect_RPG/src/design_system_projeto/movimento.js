import { useEffect } from "react";

// Motor de movimento da Arena. Tudo roda em requestAnimationFrame, mexe só em
// transform/translate/rotate/scale/opacity.

// Decisão do projeto: o site é sempre animado, mesmo quando o sistema pede "movimento reduzido"
// (por exemplo, com os efeitos de animação do Windows desligados). Para voltar a respeitar essa
// preferência, troque o retorno por: window.matchMedia("(prefers-reduced-motion: reduce)").matches
export const semMovimento = () => false;

function porQuadro(fn) {
  let id = 0;
  const agendar = () => {
    if (!id) id = requestAnimationFrame(() => { id = 0; fn(); });
  };
  agendar.cancelar = () => cancelAnimationFrame(id);
  return agendar;
}

// Conta de 0 até o valor final quando o número aparece
function contar(el) {
  const texto = el.dataset.contar;
  const final = Number(texto.replace(/[^\d]/g, ""));
  const prefixo = texto.match(/^[^\d]*/)[0];
  if (!Number.isFinite(final) || semMovimento()) return;
  const inicio = performance.now();
  const passo = (agora) => {
    const t = Math.min(1, (agora - inicio) / 1300);
    el.textContent = prefixo + Math.round(final * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

/**
 * Movimento ligado à rolagem, para a página inteira:
 * - revela .dp-revelar e .dp-texto-anim quando o topo entra na tela (nada fica invisível para trás);
 * - conta os números [data-contar];
 * - parallax: [data-parallax] (vertical), [data-parallax-x] (lateral), [data-parallax-rot] (giro),
 *   [data-parallax-escala] (zoom). Usa as propriedades translate/rotate/scale, que somam com
 *   qualquer transform já existente (mouse, animações de revelar).
 */
export function useMovimento(dependencia) {
  useEffect(() => {
    let pendentes = [...document.querySelectorAll(".dp-revelar:not(.visivel), .dp-texto-anim:not(.visivel), [data-contar]")];
    const camadas = semMovimento() ? [] : [...document.querySelectorAll("[data-parallax], [data-parallax-x], [data-parallax-rot], [data-parallax-escala]")];

    const atualizar = porQuadro(() => {
      const altura = window.innerHeight;
      if (pendentes.length) {
        pendentes = pendentes.filter((el) => {
          if (el.getBoundingClientRect().top > altura * 0.9) return true;
          if (el.dataset.contar != null) contar(el);
          else el.classList.add("visivel");
          return false;
        });
      }
      for (const el of camadas) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -altura || r.top > altura * 2) continue; // longe da tela: não calcula
        // p vai de -1 (acima do centro) a 1 (abaixo do centro), limitado
        const p = Math.max(-1.3, Math.min(1.3, (r.top + r.height / 2 - altura / 2) / altura));
        const y = el.dataset.parallax ? -p * Number(el.dataset.parallax) * 100 : 0;
        const x = el.dataset.parallaxX ? -p * Number(el.dataset.parallaxX) * 100 : 0;
        if (y || x) el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        if (el.dataset.parallaxRot) el.style.rotate = `${(p * Number(el.dataset.parallaxRot)).toFixed(2)}deg`;
        if (el.dataset.parallaxEscala) el.style.scale = `${(1 + (1 - Math.min(1, Math.abs(p))) * Number(el.dataset.parallaxEscala)).toFixed(3)}`;
      }
    });

    window.addEventListener("scroll", atualizar, { passive: true });
    window.addEventListener("resize", atualizar);
    atualizar();
    return () => {
      atualizar.cancelar();
      window.removeEventListener("scroll", atualizar);
      window.removeEventListener("resize", atualizar);
    };
  }, [dependencia]);
}

// Compatibilidade: as páginas antigas chamavam useRevelar
export const useRevelar = useMovimento;

/** Camadas [data-profundidade] dentro do contêiner seguem o mouse de leve. */
export function useMouseParallax(ref) {
  useEffect(() => {
    const caixa = ref.current;
    if (!caixa || semMovimento() || !window.matchMedia("(pointer: fine)").matches) return undefined;
    const camadas = [...caixa.querySelectorAll("[data-profundidade]")];
    let x = 0;
    let y = 0;
    const aplicar = porQuadro(() => {
      camadas.forEach((el) => {
        const p = Number(el.dataset.profundidade);
        el.style.transform = `translate3d(${(x * p).toFixed(1)}px, ${(y * p).toFixed(1)}px, 0)`;
      });
    });
    const mover = (e) => {
      const r = caixa.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      aplicar();
    };
    caixa.addEventListener("pointermove", mover);
    return () => {
      aplicar.cancelar();
      caixa.removeEventListener("pointermove", mover);
    };
  }, [ref]);
}

/** Cards .dp-inclinavel inclinam em 3D seguindo o mouse (delegação: vale para a página toda). */
export function useInclinar() {
  useEffect(() => {
    if (semMovimento() || !window.matchMedia("(pointer: fine)").matches) return undefined;
    let atual = null;
    const mover = (e) => {
      const card = e.target.closest?.(".dp-inclinavel");
      if (atual && atual !== card) {
        atual.style.setProperty("--rx", "0deg");
        atual.style.setProperty("--ry", "0deg");
      }
      atual = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--rx", `${(-py * 10).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(px * 12).toFixed(2)}deg`);
      card.style.setProperty("--brilho-x", `${((px + 0.5) * 100).toFixed(0)}%`);
      card.style.setProperty("--brilho-y", `${((py + 0.5) * 100).toFixed(0)}%`);
    };
    document.addEventListener("pointermove", mover, { passive: true });
    return () => document.removeEventListener("pointermove", mover);
  }, []);
}

/**
 * Faixa corrida ligada à rolagem: anda sozinha e, ao rolar, acelera, inverte junto com
 * a direção da rolagem e inclina de leve conforme a velocidade.
 */
export function useFaixaViva(ref, { velocidade = 60, sentido = 1 } = {}) {
  useEffect(() => {
    const faixa = ref.current;
    const trilho = faixa?.querySelector(".dp-faixa__trilho");
    if (!faixa || !trilho) return undefined;
    if (semMovimento()) return undefined;

    let pos = 0;
    let ultimoY = window.scrollY;
    let impulso = 0;      // velocidade extra vinda da rolagem
    let direcao = 1;      // 1 descendo, -1 subindo
    let anterior = performance.now();
    let id = 0;

    const quadro = (agora) => {
      const dt = Math.min(64, agora - anterior) / 1000;
      anterior = agora;
      const y = window.scrollY;
      const dy = y - ultimoY;
      ultimoY = y;
      if (dy !== 0) direcao = dy > 0 ? 1 : -1;
      impulso += Math.abs(dy) * 6;
      impulso *= 0.9; // desacelera suave
      const metade = trilho.scrollWidth / 2;
      pos -= sentido * direcao * (velocidade + impulso) * dt;
      if (metade > 0) pos = ((pos % metade) + metade) % metade - metade;
      const inclinacao = Math.max(-6, Math.min(6, dy * 0.25));
      trilho.style.transform = `translate3d(${pos.toFixed(1)}px, 0, 0) skewX(${(-inclinacao * sentido).toFixed(2)}deg)`;
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [ref, velocidade, sentido]);
}
