/* =============================================================
   RZD · synth.js
   Gerador de prévia. Quando um set ainda não tem MP3 em
   assets/audio/, este módulo sintetiza uma batida no BPM e no
   estilo do set — então o player nunca fica mudo e o
   equalizador reage a áudio de verdade.

   Assim que você colocar o MP3 no caminho certo, o player usa o
   arquivo e este módulo nem é acionado.
   ============================================================= */

/* Padrões rítmicos em 16 semicolcheias (1 compasso).
   bumbo / caixa / chimbal fechado / chimbal aberto / baixo        */
const PADROES = {
  funk: {
    bumbo:  [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,1,0,0],
    caixa:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    chim:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
    aberto: [0,0,0,0, 0,0,0,1, 0,0,0,0, 0,0,1,0],
    baixo:  [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,1,0,0],
    notas:  [0, 0, -2, 3],
    corte:  520
  },
  eletronica: {
    bumbo:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
    caixa:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    chim:   [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0],
    aberto: [0,0,0,0, 0,0,1,0, 0,0,0,0, 0,0,1,0],
    baixo:  [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0],
    notas:  [0, 0, 5, 3],
    corte:  780
  },
  pop: {
    bumbo:  [1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0],
    caixa:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    chim:   [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
    aberto: [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,1,0],
    baixo:  [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,1,0],
    notas:  [0, 5, 3, -2],
    corte:  900
  },
  house: {
    bumbo:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
    caixa:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    chim:   [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0],
    aberto: [0,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0],
    baixo:  [1,0,0,0, 0,0,1,0, 0,0,0,0, 1,0,0,0],
    notas:  [0, 3, 5, 7],
    corte:  640
  },
  throwback: {
    bumbo:  [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,1,0],
    caixa:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    chim:   [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
    aberto: [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,1],
    baixo:  [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,1,0],
    notas:  [0, -2, 3, 5],
    corte:  700
  },
  openformat: {
    bumbo:  [1,0,0,0, 1,0,0,1, 1,0,0,0, 1,0,1,0],
    caixa:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    chim:   [1,0,1,1, 1,0,1,0, 1,0,1,1, 1,0,1,0],
    aberto: [0,0,0,0, 0,0,1,0, 0,0,0,0, 0,0,1,0],
    baixo:  [1,0,0,0, 0,0,1,0, 1,0,0,1, 0,0,1,0],
    notas:  [0, 0, 5, 3],
    corte:  820
  }
};

const LOOKAHEAD_MS = 25;    // de quanto em quanto tempo o agendador acorda
const JANELA_S     = 0.12;  // quanto de áudio ele agenda à frente

export class Synth {
  /**
   * @param {AudioContext} ctx
   * @param {AudioNode} destino  nó que leva ao analisador
   */
  constructor(ctx, destino) {
    this.ctx = ctx;
    this.saida = ctx.createGain();
    this.saida.gain.value = 0;
    this.saida.connect(destino);

    this.ruido = this._criarRuido();
    this.timer = null;
    this.passo = 0;
    this.proximoPasso = 0;
    this.padrao = PADROES.openformat;
    this.bpm = 128;
    this.compasso = 0;
  }

  /* Buffer de ruído branco reaproveitado por caixa e chimbal */
  _criarRuido() {
    const n = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) dados[i] = Math.random() * 2 - 1;
    return buffer;
  }

  _fonteRuido() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.ruido;
    src.loop = true;
    return src;
  }

  /* ---------- Instrumentos ---------- */

  _bumbo(t) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    g.gain.setValueAtTime(0.9, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    osc.connect(g).connect(this.saida);
    osc.start(t);
    osc.stop(t + 0.36);
  }

  _caixa(t) {
    const src = this._fonteRuido();
    const filtro = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    filtro.type = 'bandpass';
    filtro.frequency.value = 1900;
    filtro.Q.value = 0.9;
    g.gain.setValueAtTime(0.42, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    src.connect(filtro).connect(g).connect(this.saida);
    src.start(t);
    src.stop(t + 0.19);

    // corpo da caixa
    const osc = this.ctx.createOscillator();
    const g2 = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, t);
    g2.gain.setValueAtTime(0.22, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(g2).connect(this.saida);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  _chimbal(t, aberto) {
    const src = this._fonteRuido();
    const filtro = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    const dur = aberto ? 0.22 : 0.045;
    filtro.type = 'highpass';
    filtro.frequency.value = 8200;
    g.gain.setValueAtTime(aberto ? 0.17 : 0.13, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filtro).connect(g).connect(this.saida);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  _baixo(t, semitom, dur) {
    const freq = 55 * Math.pow(2, semitom / 12);
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filtro = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    sub.type = 'sine';
    sub.frequency.value = freq / 2;

    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(this.padrao.corte, t);
    filtro.frequency.exponentialRampToValueAtTime(140, t + dur);
    filtro.Q.value = 7;

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.3, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(filtro);
    sub.connect(filtro);
    filtro.connect(g).connect(this.saida);
    osc.start(t); sub.start(t);
    osc.stop(t + dur + 0.02); sub.stop(t + dur + 0.02);
  }

  /* Acorde curto a cada 2 compassos, só para dar ar de música */
  _acorde(t, semitom) {
    const base = 220 * Math.pow(2, semitom / 12);
    [0, 3, 7].forEach((intervalo, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const filtro = this.ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 2400;
      osc.type = 'sawtooth';
      osc.frequency.value = base * Math.pow(2, intervalo / 12);
      osc.detune.value = (i - 1) * 7;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(filtro).connect(g).connect(this.saida);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  /* ---------- Agendador ---------- */

  _agendarPasso(passo, t) {
    const p = this.padrao;
    if (p.bumbo[passo])  this._bumbo(t);
    if (p.caixa[passo])  this._caixa(t);
    if (p.aberto[passo]) this._chimbal(t, true);
    else if (p.chim[passo]) this._chimbal(t, false);

    if (p.baixo[passo]) {
      const nota = p.notas[this.compasso % p.notas.length];
      this._baixo(t, nota, (60 / this.bpm) * 0.45);
    }

    // acorde na cabeça de compassos alternados
    if (passo === 0 && this.compasso % 2 === 1) {
      this._acorde(t, p.notas[this.compasso % p.notas.length]);
    }
  }

  _tick = () => {
    const durPasso = (60 / this.bpm) / 4; // semicolcheia
    while (this.proximoPasso < this.ctx.currentTime + JANELA_S) {
      this._agendarPasso(this.passo, this.proximoPasso);
      this.proximoPasso += durPasso;
      this.passo++;
      if (this.passo >= 16) {
        this.passo = 0;
        this.compasso++;
      }
    }
  };

  /* ---------- API ---------- */

  iniciar(bpm, estilo) {
    this.parar();
    this.bpm = bpm || 128;
    this.padrao = PADROES[estilo] || PADROES.openformat;
    this.passo = 0;
    this.compasso = 0;
    this.proximoPasso = this.ctx.currentTime + 0.06;

    const agora = this.ctx.currentTime;
    this.saida.gain.cancelScheduledValues(agora);
    this.saida.gain.setValueAtTime(0, agora);
    this.saida.gain.linearRampToValueAtTime(1, agora + 0.25);

    this._tick();
    this.timer = setInterval(this._tick, LOOKAHEAD_MS);
  }

  parar() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    const agora = this.ctx.currentTime;
    this.saida.gain.cancelScheduledValues(agora);
    this.saida.gain.setValueAtTime(this.saida.gain.value, agora);
    this.saida.gain.linearRampToValueAtTime(0, agora + 0.08);
  }

  get ativo() { return this.timer !== null; }
}
