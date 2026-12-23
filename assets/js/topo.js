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
  let visivel = true;

  // O iPhone em economia de bateria (e alguns navegadores de dentro de
  // aplicativo) recusa vídeo automático, mesmo mudo. Imagem animada ele não
  // recusa: então a foto dá lugar a ela, e o topo se mexe do mesmo jeito.
  const usarAnimada = () => {
    if (caixa.classList.contains('rodando') || caixa.dataset.animada) return;
    caixa.dataset.animada = 'sim';
    const img = caixa.querySelector('img');
    const nova = new Image();
    nova.onload = () => {
      if (caixa.classList.contains('rodando')) return;
      caixa.querySelectorAll('source').forEach(s => s.remove());
      img.src = nova.src;
    };
    nova.src = video.dataset.animada;
  };

  const tocarOuPausar = () => {
    if (!video.src) return;
    if (visivel && !document.hidden) {
      const tentativa = video.play();
      if (tentativa) {
        tentativa.catch(erro => { if (erro.name !== 'AbortError') usarAnimada(); });
      }
    } else {
      video.pause();
    }
  };

  // A foto fica por baixo; o vídeo só aparece quando está rodando de fato.
  // Quem pediu menos movimento no aparelho fica só com a foto.
  if (!semMovimento) {
    video.muted = true;
    video.addEventListener('playing', () => caixa.classList.add('rodando'), { once: true });

    let carregou = false;
    const carregar = () => {
      if (carregou) return;
      carregou = true;
      const celular = window.matchMedia('(max-width: 899px)').matches;
      video.src = celular ? video.dataset.celular : video.dataset.computador;
      tocarOuPausar();
    };
    // depois do load, para não atrasar a abertura do site
    if (document.readyState === 'complete') carregar();
    else {
      window.addEventListener('load', carregar, { once: true });
      // internet lenta: um arquivo travado não pode segurar o vídeo para sempre
      setTimeout(carregar, 3000);
    }

    // Um toque na tela libera o vídeo onde o automático foi recusado
    const noToque = () => {
      if (caixa.classList.contains('rodando')) {
        document.removeEventListener('click', noToque);
      } else {
        tocarOuPausar();
      }
    };
    document.addEventListener('click', noToque);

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
