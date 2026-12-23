/* =============================================================
   RZD · topo.js
   Vídeo mudo do topo: carrega leve, pausa fora da tela e some
   conforme a página desce.
   ============================================================= */

/** Fração da altura do topo em que o vídeo termina de sumir. */
const FIM_DO_SUMICO = 0.7;

export function iniciarTopo() {
  const hero = document.querySelector('.hero');
  const caixa = document.querySelector('[data-topo-video]');
  if (!hero || !caixa) return;

  const video = caixa.querySelector('video');
  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const economia = Boolean(navigator.connection && navigator.connection.saveData);
  let visivel = true;

  const tocarOuPausar = () => {
    if (!video.src) return;
    if (visivel && !document.hidden) {
      // play() é recusado no modo de pouca energia do iPhone: fica a foto
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  // A foto fica por baixo; o vídeo só aparece quando está rodando de fato.
  // Quem pediu menos movimento ou economia de dados fica só com a foto.
  if (!semMovimento && !economia) {
    video.muted = true;
    video.addEventListener('playing', () => caixa.classList.add('rodando'), { once: true });

    const carregar = () => {
      const celular = window.matchMedia('(max-width: 899px)').matches;
      video.src = celular ? video.dataset.celular : video.dataset.computador;
      tocarOuPausar();
    };
    // depois do load, para não atrasar a abertura do site
    if (document.readyState === 'complete') carregar();
    else window.addEventListener('load', carregar, { once: true });

    document.addEventListener('visibilitychange', tocarOuPausar);
  }

  let agendado = false;
  const atualizar = () => {
    agendado = false;
    const andou = Math.max(0, window.scrollY) / (hero.offsetHeight * FIM_DO_SUMICO);
    const p = Math.min(1, andou);
    caixa.style.opacity = (1 - p).toFixed(3);
    if (!semMovimento) {
      caixa.style.transform = `translate3d(0, ${(p * 12).toFixed(2)}%, 0) scale(${(1 + p * 0.06).toFixed(4)})`;
    }
    const agora = p < 1;
    if (agora !== visivel) {
      visivel = agora;
      tocarOuPausar();
    }
  };
  const agendar = () => {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(atualizar);
  };
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  atualizar();
}
