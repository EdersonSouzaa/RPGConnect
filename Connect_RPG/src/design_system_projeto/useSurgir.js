import { useEffect } from "react";

// Mostra suavemente os elementos .cr-surgir quando o topo deles entra na tela.
// A checagem roda na rolagem (no máximo uma vez por quadro) e considera "já chegou" tudo o que
// está acima da borda inferior. Assim, rolagem rápida ou salto por âncora nunca deixam uma
// seção invisível para trás (com IntersectionObserver, um elemento que pula de "abaixo" para
// "acima" da tela entre dois quadros não gera evento nenhum).
// Com "reduzir movimento" ativado no sistema, o CSS já mostra tudo sem animação.
export function useSurgir(dependencia) {
  useEffect(() => {
    let pendentes = [...document.querySelectorAll(".cr-surgir:not(.visivel)")];
    let quadro = 0;

    const verificar = () => {
      quadro = 0;
      const limite = window.innerHeight - 40;
      pendentes = pendentes.filter((el) => {
        if (el.getBoundingClientRect().top < limite) {
          el.classList.add("visivel");
          return false;
        }
        return true;
      });
      if (!pendentes.length) parar();
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(verificar);
    };
    const parar = () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
    };

    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    verificar();
    return () => {
      cancelAnimationFrame(quadro);
      parar();
    };
  }, [dependencia]);
}
