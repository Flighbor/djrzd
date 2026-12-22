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
    this.indice = -1;       // posição da faixa atual em `lista` (-1 = fora do filtro)
    this.atual = null;      // a faixa carregada, esteja ou não à vista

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

  /**
   * Troca a lista de reprodução (usado pelos filtros de estilo).
   *
   * A faixa que está tocando NÃO depende da lista: se o filtro novo deixa
   * ela de fora, ela continua tocando (e o player continua mostrando ela).
   * Antes, a faixa atual era lida de lista[indice]; filtrar para outro
   * estilo zerava o índice, o player "esquecia" o que estava tocando e o
   * botão de pausa passava a disparar a 1ª faixa do filtro por cima.
   */
  definirLista(faixas) {
    this.lista = faixas.slice();
    this.indice = this.atual ? this.lista.findIndex(f => f.id === this.atual.id) : -1;
  }

  get faixa() {
    return this.atual;
  }

  /* ---------- Reprodução ---------- */

  async tocarId(id) {
    if (this.atual && this.atual.id === id) { this.alternar(); return; }

    const i = this.lista.findIndex(f => f.id === id);
    if (i !== -1) { await this.tocarIndice(i); return; }

    // fora do filtro atual: toca assim mesmo, sem mexer na lista
    const faixa = this.todas.find(f => f.id === id);
    if (faixa) await this._tocar(faixa, -1);
  }

  async tocarIndice(i) {
    if (!this.lista.length) return;
    const n = this.lista.length;
    const indice = (i % n + n) % n;
    await this._tocar(this.lista[indice], indice);
  }

  async _tocar(faixa, indice) {
    this.atual = faixa;
    this.indice = indice;
    const meuToken = ++this.token;

    this._garantirContexto();
    this._pararTudo();

    this.carregando = true;
    this.synthPos = 0;
    this._emitirMudou();

    let temArquivo = await this._carregarArquivo(faixa.arquivo, meuToken);
    if (meuToken !== this.token) return;   // o usuário já trocou de faixa

    // Prévia da Apple que não abriu: o endereço pode ter mudado.
    if (!temArquivo && faixa.apple) {
      const nova = await this._buscarPrevia(faixa.apple);
      if (meuToken !== this.token) return;
      if (nova) {
        temArquivo = await this._carregarArquivo(nova, meuToken, 8000);
        if (meuToken !== this.token) return;
      }
    }

    // Rede de segurança: entre o _pararTudo() lá de cima e esta linha passou
    // um await inteiro, e o token sozinho não cobre tudo — ele detecta troca
    // de faixa, não alguém tendo dado play no meio do carregamento. Parar de
    // novo é idempotente e garante que nada de som vem herdado daqui pra
    // frente, em especial o sintetizador tocando por baixo de um MP3.
    this._pararTudo();
    this.carregando = false;

    if (temArquivo) {
      this.modo = 'arquivo';
      try {
        await this.audio.play();
        this.tocando = true;
      } catch (e) {
        this.tocando = false;
      }
    } else if (faixa.apple) {
      // Batida sintetizada com o nome de uma música famosa enganaria quem
      // ouve: aqui é melhor avisar do que inventar som.
      this.modo = 'indisponivel';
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
  _carregarArquivo(url, meuToken, prazo = 3500) {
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
      const limite = setTimeout(() => encerrar(false), prazo);

      this.audio.addEventListener('loadedmetadata', aoCarregar, { once: true });
      this.audio.addEventListener('error', aoFalhar, { once: true });

      this.audio.src = url;
      this.audio.load();

      // se o usuário trocou de faixa nesse meio tempo, descarta
      if (meuToken !== this.token) encerrar(false);
    });
  }

  /** Pergunta à Apple o endereço atual da prévia. Null se não conseguir. */
  async _buscarPrevia(id) {
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), 5000);
    try {
      const r = await fetch(`https://itunes.apple.com/lookup?country=br&id=${id}`,
        { signal: controle.signal });
      const dados = await r.json();
      return dados.results?.[0]?.previewUrl || null;
    } catch (e) {
      return null;
    } finally {
      clearTimeout(limite);
    }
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

    // Lê a posição ANTES de marcar como parado: com tocando=false o getter
    // `posicao` devolve o synthPos congelado (0), e a prévia voltava do zero.
    if (this.modo === 'sintetizado') this.synthPos = this.posicao;
    this.tocando = false;

    if (this.modo === 'arquivo') {
      this.audio.pause();
    } else if (this.modo === 'sintetizado') {
      this.synth.parar();
    }

    this._pararLoop();
    this._emitirMudou();
  }

  retomar() {
    // `carregando` entra na guarda porque, durante o await de _tocar(), o
    // `tocando` JÁ É false — o _pararTudo() zerou ele antes do await. Sem
    // isto, um clique no play nessa janela caía aqui (em vez de pausar) e
    // ligava o sintetizador por baixo da faixa que ainda estava carregando.
    // Hoje a janela é de ~30 ms porque o 404 responde na hora; com MP3 de
    // verdade ela dura o download inteiro, que é justo quando alguém
    // impaciente cutuca o botão.
    if (this.tocando || this.carregando || !this.faixa) return;
    // a prévia falhou antes: o play tenta carregar de novo
    if (this.modo === 'indisponivel') { this._tocar(this.atual, this.indice); return; }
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

  // Faixa fora do filtro (indice -1): "próxima" entra pela 1ª da lista
  // visível e "anterior" pela última.
  proxima() { this.tocarIndice(this.indice + 1); }
  anterior() {
    // depois de 4 s, "anterior" volta ao início da faixa atual
    if (this.posicao > 4) { this.buscar(0); return; }
    this.tocarIndice(this.indice === -1 ? -1 : this.indice - 1);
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

      // A prévia sintetizada não tem evento 'ended' como o <audio>: sem
      // isto ela tocava para sempre com o cronômetro parado no fim.
      if (this.tocando && this.modo === 'sintetizado' &&
          this.duracao > 0 && this.posicao >= this.duracao) {
        this.raf = null;
        this.proxima();
        return;
      }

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
