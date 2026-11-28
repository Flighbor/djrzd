/* =============================================================
   RZD · viz.js
   Visualizadores desenhados a partir do "degrau" da marca:
   blocos retos, nunca curvas. Um único requestAnimationFrame
   alimenta todos os canvases da página.
   ============================================================= */

const VIOLETA = '#9B6BFF';
const PRETO   = '#0B0B0E';
const LINHA   = '#2A2A31';

/** Ajusta o canvas à densidade de pixels da tela. */
function dimensionar(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const l = canvas.clientWidth;
  const a = canvas.clientHeight;
  if (!l || !a) return false;
  if (canvas.width !== l * dpr || canvas.height !== a * dpr) {
    canvas.width = l * dpr;
    canvas.height = a * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return true;
}

/* Níveis "de mentira" para quando nada está tocando:
   uma onda lenta, só para o site não parecer morto. */
function nivelOcioso(i, total, t) {
  const fase = (i / total) * Math.PI * 2;
  const onda = Math.sin(t * 0.0013 + fase) * 0.5 + 0.5;
  const onda2 = Math.sin(t * 0.0029 - fase * 1.7) * 0.5 + 0.5;
  const queda = 1 - (i / total) * 0.45;   // agudos mais baixos
  return (onda * 0.6 + onda2 * 0.4) * 0.42 * queda;
}

/* =============================================================
   1. PALCO — equalizador grande, em segmentos
   ============================================================= */
class Palco {
  constructor(canvas, opcoes = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.barras = opcoes.barras || 44;
    this.segmentos = opcoes.segmentos || 16;
    this.espelhado = opcoes.espelhado !== false;
    this.opacidadeBase = opcoes.opacidadeBase ?? 1;
    this.suaves = new Float32Array(this.barras);
  }

  desenhar(player, t) {
    if (!dimensionar(this.canvas)) return;
    const { ctx } = this;
    const L = this.canvas.clientWidth;
    const A = this.canvas.clientHeight;
    ctx.clearRect(0, 0, L, A);

    // quantas barras cabem sem ficar fino demais
    const barras = Math.max(12, Math.min(this.barras, Math.floor(L / 13)));
    const vao = L / barras;
    const larg = Math.max(2, vao * 0.56);
    const altSeg = A / this.segmentos;
    const alturaBloco = Math.max(1.5, altSeg * 0.62);

    const ativo = player.tocando;

    for (let i = 0; i < barras; i++) {
      const bruto = ativo
        ? player.nivelBanda(i, barras)
        : nivelOcioso(i, barras, t);

      // suavização: sobe rápido, desce devagar (comportamento de VU)
      const anterior = this.suaves[i] || 0;
      this.suaves[i] = bruto > anterior
        ? anterior + (bruto - anterior) * 0.55
        : anterior + (bruto - anterior) * 0.12;

      const nivel = this.suaves[i];
      const acesos = Math.round(nivel * this.segmentos);
      const x = i * vao + (vao - larg) / 2;

      for (let s = 0; s < this.segmentos; s++) {
        const y = A - (s + 1) * altSeg;
        const ligado = s < acesos;

        if (ligado) {
          // o topo da barra brilha mais
          const proximidade = 1 - (acesos - s) / this.segmentos;
          ctx.globalAlpha = (0.45 + proximidade * 0.55) * this.opacidadeBase;
          ctx.fillStyle = VIOLETA;
        } else {
          ctx.globalAlpha = 0.5 * this.opacidadeBase;
          ctx.fillStyle = LINHA;
        }

        ctx.fillRect(x, y, larg, alturaBloco);
      }

      // reflexo invertido, bem fraco
      if (this.espelhado && acesos > 0) {
        ctx.globalAlpha = 0.09 * this.opacidadeBase;
        ctx.fillStyle = VIOLETA;
        const alt = acesos * altSeg;
        ctx.fillRect(x, A, larg, Math.min(alt * 0.4, A * 0.2));
      }
    }

    ctx.globalAlpha = 1;
  }
}

/* =============================================================
   2. MINI — barrinhas do player
   ============================================================= */
class Mini {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.suaves = new Float32Array(32);
  }

  desenhar(player, t) {
    if (!dimensionar(this.canvas)) return;
    const { ctx } = this;
    const L = this.canvas.clientWidth;
    const A = this.canvas.clientHeight;
    ctx.clearRect(0, 0, L, A);

    const barras = Math.max(8, Math.min(26, Math.floor(L / 6)));
    const vao = L / barras;
    const larg = Math.max(1.5, vao * 0.5);
    const ativo = player.tocando;

    for (let i = 0; i < barras; i++) {
      const bruto = ativo ? player.nivelBanda(i, barras) : nivelOcioso(i, barras, t) * 0.5;
      const anterior = this.suaves[i] || 0;
      this.suaves[i] = bruto > anterior
        ? anterior + (bruto - anterior) * 0.6
        : anterior + (bruto - anterior) * 0.15;

      const alt = Math.max(2, this.suaves[i] * A);
      ctx.globalAlpha = 0.35 + this.suaves[i] * 0.65;
      ctx.fillStyle = VIOLETA;
      ctx.fillRect(i * vao + (vao - larg) / 2, A - alt, larg, alt);
    }
    ctx.globalAlpha = 1;
  }
}

/* =============================================================
   3. CAPA — arte procedural por set (desenhada uma vez)
   Sem foto nenhuma: só o degrau, a malha e a assinatura do BPM.
   ============================================================= */
export function desenharCapa(canvas, faixa, tentativa = 0) {
  if (!dimensionar(canvas)) {
    // O card pode estar oculto pelo filtro. Antes isto se reagendava para
    // sempre e, como o handler de resize chamava de novo em TODOS os canvas
    // (inclusive os ocultos), cada resize deixava mais um laço de rAF vivo
    // para nunca mais morrer. O Chrome do Android dispara resize toda vez
    // que a barra de endereço recolhe durante a rolagem — ou seja, o celular
    // ia acumulando laços e esquentando à toa no meio da demonstração.
    // Agora: no máximo um laço de espera por canvas, e com prazo pra desistir.
    if (tentativa === 0 && canvas._esperando) return;
    if (tentativa > 90) { canvas._esperando = false; return; }
    canvas._esperando = true;
    requestAnimationFrame(() => desenharCapa(canvas, faixa, tentativa + 1));
    return;
  }
  canvas._esperando = false;

  const ctx = canvas.getContext('2d');
  const L = canvas.clientWidth;
  const A = canvas.clientHeight;
  ctx.clearRect(0, 0, L, A);

  // semente estável a partir do id, para a arte nunca mudar
  let semente = 0;
  for (const c of faixa.id) semente = (semente * 31 + c.charCodeAt(0)) >>> 0;
  const aleatorio = () => {
    semente = (semente * 1664525 + 1013904223) >>> 0;
    return semente / 4294967296;
  };

  // malha técnica
  ctx.strokeStyle = 'rgba(155,107,255,.07)';
  ctx.lineWidth = 1;
  const passo = L / 9;
  for (let i = 1; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(i * passo, 0); ctx.lineTo(i * passo, A);
    ctx.moveTo(0, i * passo); ctx.lineTo(L, i * passo);
    ctx.stroke();
  }

  // o degrau: 4 barras deslocadas, em escada
  const margem = L * 0.17;
  const util = L - margem * 2;
  const altBarra = util * 0.125;
  const vao = altBarra * 1.34;
  const base = A / 2 - (vao * 3 + altBarra) / 2;

  for (let i = 0; i < 4; i++) {
    const larg = util * 0.46;
    const x = margem + (util - larg) * (1 - i / 3);
    const y = base + i * vao;
    ctx.globalAlpha = 0.95 - i * 0.1;
    ctx.fillStyle = VIOLETA;
    ctx.fillRect(x, y, larg, altBarra);
  }
  ctx.globalAlpha = 1;

  // assinatura: colunas finas embaixo, derivadas do BPM
  const colunas = 30;
  const vaoCol = L / colunas;
  for (let i = 0; i < colunas; i++) {
    const h = (aleatorio() * 0.55 + 0.12) * (A * 0.17);
    ctx.globalAlpha = 0.14 + aleatorio() * 0.3;
    ctx.fillStyle = VIOLETA;
    ctx.fillRect(i * vaoCol + vaoCol * 0.22, A - h, vaoCol * 0.5, h);
  }

  // vinheta para o texto do card respirar
  const grad = ctx.createLinearGradient(0, A * 0.45, 0, A);
  grad.addColorStop(0, 'rgba(11,11,14,0)');
  grad.addColorStop(1, 'rgba(11,11,14,.75)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = grad;
  ctx.fillRect(0, A * 0.45, L, A * 0.55);
}

/* Capa reduzida para o player (só o degrau) */
export function desenharCapaMini(canvas, faixa) {
  if (!dimensionar(canvas)) return;
  const ctx = canvas.getContext('2d');
  const L = canvas.clientWidth;
  const A = canvas.clientHeight;

  ctx.clearRect(0, 0, L, A);
  ctx.fillStyle = PRETO;
  ctx.fillRect(0, 0, L, A);

  const margem = L * 0.2;
  const util = L - margem * 2;
  const altBarra = util * 0.16;
  const vao = altBarra * 1.45;
  const base = A / 2 - (vao * 3 + altBarra) / 2;

  for (let i = 0; i < 4; i++) {
    const larg = util * 0.5;
    const x = margem + (util - larg) * (1 - i / 3);
    ctx.globalAlpha = 0.95 - i * 0.12;
    ctx.fillStyle = VIOLETA;
    ctx.fillRect(x, base + i * vao, larg, altBarra);
  }
  ctx.globalAlpha = 1;
}

/* =============================================================
   4. ORQUESTRADOR — um RAF para a página inteira
   ============================================================= */
export function iniciarVisualizadores(player) {
  const alvos = [];

  const elPalco = document.querySelector('[data-viz="palco"]');
  if (elPalco) alvos.push(new Palco(elPalco, { barras: 48, segmentos: 18 }));

  const elHero = document.querySelector('[data-viz="hero"]');
  if (elHero) {
    alvos.push(new Palco(elHero, {
      barras: 64, segmentos: 22, espelhado: false, opacidadeBase: 0.75
    }));
  }

  const elMini = document.querySelector('[data-viz="mini"]');
  if (elMini) alvos.push(new Mini(elMini));

  // as 4 barras do Z do logo recebem o nível direto via CSS
  const barrasZ = Array.from(document.querySelectorAll('.z-barra'));

  let pausado = document.hidden;
  document.addEventListener('visibilitychange', () => { pausado = document.hidden; });

  function quadro(t) {
    requestAnimationFrame(quadro);
    if (pausado) return;

    for (const alvo of alvos) alvo.desenhar(player, t);

    if (barrasZ.length) {
      for (let i = 0; i < barrasZ.length; i++) {
        if (player.tocando) {
          // barra 0 é a de cima (agudo), barra 3 a de baixo (grave)
          const banda = 3 - i;
          const n = player.nivelBanda(banda * 2 + 1, 9);
          // faixa curta de propósito: o Z pulsa mas continua legível como letra
          barrasZ[i].style.setProperty('--nivel', (0.76 + n * 0.24).toFixed(3));
        } else {
          // parado, o logo volta a ser o logo: escada limpa
          barrasZ[i].style.setProperty('--nivel', '1');
        }
      }
    }
  }

  requestAnimationFrame(quadro);

  // útil para depurar com o painel fechado: window.rzdViz[0].desenhar(rzd, 0)
  window.rzdViz = alvos;

  // redesenha as capas quando o layout muda de largura
  let tempo;
  window.addEventListener('resize', () => {
    clearTimeout(tempo);
    tempo = setTimeout(() => {
      document.querySelectorAll('canvas[data-capa]').forEach(c => {
        if (!c.offsetParent) return;  // card escondido pelo filtro: nada a redesenhar
        const faixa = JSON.parse(c.dataset.capa);
        desenharCapa(c, faixa);
      });
      const mini = document.querySelector('[data-capa-mini]');
      if (mini && mini.dataset.faixa) {
        desenharCapaMini(mini, JSON.parse(mini.dataset.faixa));
      }
    }, 180);
  });
}
