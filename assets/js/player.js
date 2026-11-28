/* =============================================================
   RZD · player.js
   Motor de áudio. Mantém um único AudioContext e um único
   analisador — é dele que saem os dados que animam o
   equalizador do logo, o palco e a capa no player.

   Se o MP3 de um set não existir, cai automaticamente no
   sintetizador (synth.js) sem o visitante perceber.
   ============================================================= */

import { Synth } from './synth.js';

class Player {
  constructor() {
    this.lista = [];        // faixas visíveis (respeita o filtro)
    this.todas = [];        // catálogo completo
    this.indice = -1;

    this.ctx = null;
    this.analisador = null;
    this.ganho = null;
    this.synth = null;
    this.fonteAudio = null;

    this.audio = new Audio();
    this.audio.preload = 'metadata';
    this.audio.crossOrigin = 'anonymous';

    this.tocando = false;
    this.modo = null;        // 'arquivo' | 'sintetizado'
    this.carregando = false;
    this.volume = 0.8;

    this.synthInicio = 0;    // marca do ctx.currentTime em que a prévia começou
    this.synthPos = 0;       // posição congelada enquanto pausado

    this.token = 0;          // invalida carregamentos antigos
    this.raf = null;

    this._ouvintesMudou = new Set();
    this._ouvintesTempo = new Set();

    this.audio.addEventListener('ended', () => this.proxima());
  }

  /* ---------- Grafo de áudio ---------- */

  /** Cria o AudioContext na primeira interação (política de autoplay). */
  _garantirContexto() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }

    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();

    // Dentro de um iframe sem allow="autoplay", o contexto pode NASCER
    // suspenso mesmo havendo gesto do usuário. Sem este resume o relógio do
    // contexto fica congelado: o cronômetro trava em 0:00, a barra não anda
    // e o analisador devolve só zeros — os equalizadores ficam chapados.
    if (this.ctx.state === 'suspended') this.ctx.resume();

    this.ganho = this.ctx.createGain();
    this.ganho.gain.value = this.volume;

    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.ratio.value = 4;

    this.analisador = this.ctx.createAnalyser();
    this.analisador.fftSize = 512;
    this.analisador.smoothingTimeConstant = 0.76;
    this.analisador.minDecibels = -78;
    this.analisador.maxDecibels = -12;

    this.ganho.connect(compressor);
    compressor.connect(this.analisador);
    this.analisador.connect(this.ctx.destination);

    // O <audio> só pode virar fonte uma vez na vida do elemento.
    try {
      this.fonteAudio = this.ctx.createMediaElementSource(this.audio);
      this.fonteAudio.connect(this.ganho);
    } catch (e) {
      // Se falhar (origem file://, por ex.), o áudio ainda toca,
      // mas sem passar pelo analisador.
      console.warn('[RZD] Analisador indisponível para arquivos locais:', e.message);
    }

    this.synth = new Synth(this.ctx, this.ganho);
  }

  /* ---------- Catálogo ---------- */

  definirCatalogo(faixas) {
    this.todas = faixas.slice();
    this.lista = faixas.slice();
  }

  /** Troca a lista de reprodução (usado pelos filtros de estilo). */
  definirLista(faixas) {
    const atual = this.faixa;
    this.lista = faixas.slice();
    // mantém o índice apontando para a faixa que já estava tocando
    this.indice = atual ? this.lista.findIndex(f => f.id === atual.id) : -1;
  }

  get faixa() {
    return this.indice >= 0 ? this.lista[this.indice] : null;
  }

  /* ---------- Reprodução ---------- */

  async tocarId(id) {
    let i = this.lista.findIndex(f => f.id === id);
    if (i === -1) {
      // a faixa está fora do filtro atual: volta ao catálogo inteiro
      this.lista = this.todas.slice();
      i = this.lista.findIndex(f => f.id === id);
    }
    if (i === -1) return;

    if (i === this.indice) { this.alternar(); return; }
    await this.tocarIndice(i);
  }

  async tocarIndice(i) {
    if (!this.lista.length) return;
    this.indice = (i + this.lista.length) % this.lista.length;

    const faixa = this.faixa;
    const meuToken = ++this.token;

    this._garantirContexto();
    this._pararTudo();

    this.carregando = true;
    this.synthPos = 0;
    this._emitirMudou();

    const temArquivo = await this._carregarArquivo(faixa.arquivo, meuToken);
    if (meuToken !== this.token) return;   // o usuário já trocou de faixa

    this.carregando = false;

    if (temArquivo) {
      this.modo = 'arquivo';
      try {
        await this.audio.play();
        this.tocando = true;
      } catch (e) {
        this.tocando = false;
      }
    } else {
      this.modo = 'sintetizado';
      this.synthInicio = this.ctx.currentTime;
      this.synth.iniciar(faixa.bpm, faixa.estilo);
      this.tocando = true;
    }

    this._emitirMudou();
    this._iniciarLoop();
  }

  /**
   * Tenta carregar o MP3. Resolve true se deu certo, false se o
   * arquivo não existe / não é legível — aí entra o sintetizador.
   */
  _carregarArquivo(url, meuToken) {
    return new Promise(resolve => {
      if (!url) { resolve(false); return; }

      let resolvido = false;
      const encerrar = (valor) => {
        if (resolvido) return;
        resolvido = true;
        clearTimeout(limite);
        this.audio.removeEventListener('loadedmetadata', aoCarregar);
        this.audio.removeEventListener('error', aoFalhar);
        resolve(valor);
      };

      const aoCarregar = () => encerrar(true);
      const aoFalhar = () => encerrar(false);

      // Se demorar demais, assume que não vai vir e já toca a prévia.
      const limite = setTimeout(() => encerrar(false), 3500);

      this.audio.addEventListener('loadedmetadata', aoCarregar, { once: true });
      this.audio.addEventListener('error', aoFalhar, { once: true });

      this.audio.src = url;
      this.audio.load();

      // se o usuário trocou de faixa nesse meio tempo, descarta
      if (meuToken !== this.token) encerrar(false);
    });
  }

  alternar() {
    if (!this.faixa) {
      if (this.lista.length) this.tocarIndice(0);
      return;
    }
    this.tocando ? this.pausar() : this.retomar();
  }

  pausar() {
    if (!this.tocando) return;
    this.tocando = false;

    if (this.modo === 'arquivo') {
      this.audio.pause();
    } else if (this.modo === 'sintetizado') {
      this.synthPos = this.posicao;
      this.synth.parar();
    }

    this._pararLoop();
    this._emitirMudou();
  }

  retomar() {
    if (this.tocando || !this.faixa) return;
    this._garantirContexto();
    this.tocando = true;

    if (this.modo === 'arquivo') {
      this.audio.play().catch(() => { this.tocando = false; this._emitirMudou(); });
    } else {
      this.synthInicio = this.ctx.currentTime - this.synthPos;
      this.synth.iniciar(this.faixa.bpm, this.faixa.estilo);
    }

    this._iniciarLoop();
    this._emitirMudou();
  }

  proxima() { this.tocarIndice(this.indice + 1); }
  anterior() {
    // antes de 4 s, "anterior" volta ao início da faixa atual
    if (this.posicao > 4) { this.buscar(0); return; }
    this.tocarIndice(this.indice - 1);
  }

  buscar(fracao) {
    const f = Math.min(1, Math.max(0, fracao));
    if (this.modo === 'arquivo' && isFinite(this.audio.duration)) {
      this.audio.currentTime = f * this.audio.duration;
    } else if (this.modo === 'sintetizado') {
      this.synthPos = f * this.duracao;
      if (this.tocando) this.synthInicio = this.ctx.currentTime - this.synthPos;
    }
    this._emitirTempo();
  }

  definirVolume(v) {
    this.volume = Math.min(1, Math.max(0, v));
    if (this.ganho) {
      this.ganho.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  _pararTudo() {
    this.audio.pause();
    if (this.synth && this.synth.ativo) this.synth.parar();
    this.tocando = false;
    this._pararLoop();
  }

  /* ---------- Tempo ---------- */

  get posicao() {
    if (this.modo === 'arquivo') return this.audio.currentTime || 0;
    if (this.modo === 'sintetizado') {
      const p = this.tocando
        ? this.ctx.currentTime - this.synthInicio
        : this.synthPos;
      return Math.min(p, this.duracao);
    }
    return 0;
  }

  get duracao() {
    if (this.modo === 'arquivo' && isFinite(this.audio.duration) && this.audio.duration > 0) {
      return this.audio.duration;
    }
    return this.faixa ? this.faixa.duracao : 0;
  }

  get progresso() {
    const d = this.duracao;
    return d > 0 ? Math.min(1, this.posicao / d) : 0;
  }

  /* ---------- Dados para o visualizador ---------- */

  /** Uint8Array com o espectro, ou null se ainda não há contexto. */
  dadosFrequencia() {
    if (!this.analisador) return null;
    if (!this._buffer) this._buffer = new Uint8Array(this.analisador.frequencyBinCount);
    this.analisador.getByteFrequencyData(this._buffer);
    return this._buffer;
  }

  /**
   * Nível médio (0–1) da banda `i` de `total`, com peso logarítmico
   * para que graves e agudos tenham presença parecida no desenho.
   */
  nivelBanda(i, total) {
    const dados = this.dadosFrequencia();
    if (!dados) return 0;

    const n = dados.length;
    const ini = Math.floor(Math.pow(i / total, 1.7) * n);
    const fim = Math.max(ini + 1, Math.floor(Math.pow((i + 1) / total, 1.7) * n));

    let soma = 0;
    for (let k = ini; k < fim && k < n; k++) soma += dados[k];

    const media = soma / (fim - ini) / 255;
    // agudos chegam fracos: compensa conforme sobe a banda
    const ganho = 1 + (i / total) * 1.5;
    return Math.min(1, media * ganho);
  }

  /* ---------- Loop de atualização ---------- */

  _iniciarLoop() {
    if (this.raf) return;
    const passo = () => {
      this._emitirTempo();
      if (this.tocando) {
        this.raf = requestAnimationFrame(passo);
      } else {
        this.raf = null;
      }
    };
    this.raf = requestAnimationFrame(passo);
  }

  _pararLoop() {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
  }

  /* ---------- Eventos ---------- */

  aoMudar(cb) { this._ouvintesMudou.add(cb); return () => this._ouvintesMudou.delete(cb); }
  aoTempo(cb) { this._ouvintesTempo.add(cb); return () => this._ouvintesTempo.delete(cb); }

  _emitirMudou() { this._ouvintesMudou.forEach(cb => cb(this)); }
  _emitirTempo() { this._ouvintesTempo.forEach(cb => cb(this)); }
}

export const player = new Player();

/** 212 → "3:32" */
export function formatarTempo(segundos) {
  if (!isFinite(segundos) || segundos < 0) segundos = 0;
  const m = Math.floor(segundos / 60);
  const s = Math.floor(segundos % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
