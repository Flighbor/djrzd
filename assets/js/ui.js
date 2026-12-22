/* =============================================================
   RZD · ui.js
   Monta as seções a partir do config, liga o player à interface
   e cuida de nav, revelação no scroll e formulário.
   ============================================================= */

import { PERFIL, ESTILOS, SETS, SERVICOS, INCLUI, NUMEROS, SOBRE, TICKER, EXEMPLOS } from './config.js';
import { player, formatarTempo } from './player.js';
import { desenharCapa, desenharCapaMini } from './viz.js';

/** O campo ainda está com o valor de exemplo do config.js?
 *
 *  Compara por CAMPO, não contra uma lista solta: 'djrzd' é exemplo tanto de
 *  instagram quanto de soundcloud, e trocar um não pode destravar o outro.
 *
 *  Campo ausente de EXEMPLOS nunca conta como exemplo — é exatamente assim
 *  que o dono escapa caso o contato real dele seja igual ao valor de exemplo,
 *  o que é bem possível, já que 'djrzd' é a alça da própria marca. */
const ehExemplo = (campo, valor) =>
  Object.prototype.hasOwnProperty.call(EXEMPLOS, campo) &&
  String(valor) === EXEMPLOS[campo];

/* ---------- Ícones ---------- */
const ICONES = {
  play:     '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause:    '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  anterior: '<svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6L18 6v12z"/></svg>',
  proxima:  '<svg viewBox="0 0 24 24"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/></svg>',
  som:      '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 00-2.5-4v8a4.5 4.5 0 002.5-4z"/></svg>',
  seta:     '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg>',
  check:    '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24"><path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-1.7-.9-2.9-1.6-4-3.5-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5s-.7-1.6-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.5.7.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.5-.3zM12 2a10 10 0 00-8.6 15L2 22l5.1-1.3A10 10 0 1012 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-3-.2-.3A8.2 8.2 0 1112 20.2z"/></svg>',
  instagram:'<svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-3.2-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-3.2 1.7-4.8 4.9-4.9C8.4 2.2 8.8 2.2 12 2.2zm0 3.4a6.4 6.4 0 100 12.8 6.4 6.4 0 000-12.8zm0 10.6a4.2 4.2 0 110-8.4 4.2 4.2 0 010 8.4zm6.6-10.9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"/></svg>',
  email:    '<svg viewBox="0 0 24 24"><path d="M3 5h18a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V6a1 1 0 011-1zm9 8L4.4 7h15.2L12 13zm-8 4.6l5.2-4.4L12 15.4l1.8-1.2 5.2 4.4H4z"/></svg>',
  soundcloud:'<svg viewBox="0 0 24 24"><path d="M1 14.2c0-.2.1-.3.3-.3s.3.1.3.3l.2 1.6-.2 1.6c0 .2-.1.3-.3.3s-.3-.1-.3-.3L.8 15.8 1 14.2zm1.8-1.4c0-.2.1-.3.3-.3s.3.1.3.3l.2 3-.2 2.9c0 .2-.1.3-.3.3s-.3-.1-.3-.3l-.2-2.9.2-3zm1.9-1c0-.2.2-.4.4-.4s.4.2.4.4l.2 4-.2 2.9c0 .2-.2.4-.4.4s-.4-.2-.4-.4l-.2-2.9.2-4zm1.9-.5c0-.2.2-.4.4-.4s.4.2.4.4l.2 4.5-.2 2.8c0 .2-.2.4-.4.4s-.4-.2-.4-.4l-.2-2.8.2-4.5zm2-.8c0-.3.2-.5.5-.5s.5.2.5.5l.2 5.3-.2 2.8c0 .3-.2.5-.5.5s-.5-.2-.5-.5l-.2-2.8.2-5.3zM12.5 8c0-.3.2-.5.5-.5s.5.2.5.5l.1 7.5-.1 2.7c0 .3-.2.5-.5.5s-.5-.2-.5-.5l-.1-2.7.1-7.5zm2-1.3c.3 0 .5.3.5.6l.1 8.2-.1 2.6c0 .3-.2.6-.5.6s-.5-.3-.5-.6l-.1-2.6.1-8.2c0-.3.2-.6.5-.6zm2.2-.5c.3 0 .6.3.6.6l.1 8.7-.1 2.5c0 .3-.3.6-.6.6s-.6-.3-.6-.6l-.1-2.5.1-8.7c0-.3.3-.6.6-.6zM19 7c2.2 0 4 1.8 4 4s-1.8 4-4 4h-.5c-.3 0-.6-.3-.6-.6V7.8c0-.3.2-.6.5-.7.2 0 .4-.1.6-.1z"/></svg>',
  youtube:  '<svg viewBox="0 0 24 24"><path d="M23 12s0-3.7-.5-5.4a2.8 2.8 0 00-2-2C18.8 4 12 4 12 4s-6.8 0-8.5.6a2.8 2.8 0 00-2 2C1 8.3 1 12 1 12s0 3.7.5 5.4c.3 1 1 1.7 2 2C5.2 20 12 20 12 20s6.8 0 8.5-.6a2.8 2.8 0 002-2C23 15.7 23 12 23 12zM9.8 15.3V8.7l5.7 3.3-5.7 3.3z"/></svg>'
};

/* O "degrau" em SVG, reaproveitado em vários pontos */
const DEGRAU_SVG = `<svg viewBox="0 0 100 64" aria-hidden="true"><g fill="#9B6BFF">
  <path d="M60 0H100V13H60Z"/><path d="M40 17H80V30H40Z"/>
  <path d="M20 34H60V47H20Z"/><path d="M0 51H40V64H0Z"/></g></svg>`;

const $  = (s, raiz = document) => raiz.querySelector(s);
const $$ = (s, raiz = document) => Array.from(raiz.querySelectorAll(s));

const estiloPorId = id => ESTILOS.find(e => e.id === id);
const nomeEstilo  = id => (estiloPorId(id) || {}).nome || id;

/* =============================================================
   TICKER
   ============================================================= */
function montarTicker() {
  const trilha = $('[data-ticker]');
  if (!trilha) return;

  const itens = TICKER.map(t => `<span class="ticker-item mono"><b>${t}</b></span>`).join('');
  // duas cópias para o loop não mostrar emenda
  trilha.innerHTML = itens;
  const clone = trilha.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  trilha.parentElement.appendChild(clone);
}

/* =============================================================
   SETS
   ============================================================= */
function montarSets() {
  const grade = $('[data-sets]');
  if (!grade) return;

  grade.innerHTML = SETS.map((faixa, i) => `
    <article class="set-card${faixa.apple ? ' set-card--musica' : ''}" data-id="${faixa.id}" data-estilo="${faixa.estilo}"
             data-revela style="--atraso:${i * 0.06}s">
      <div class="set-capa">
        <canvas data-capa='${JSON.stringify({ id: faixa.id })}' aria-hidden="true"></canvas>
        <span class="set-capa-num mono">${String(i + 1).padStart(2, '0')}</span>
        <span class="set-capa-bpm mono">${faixa.bpm} BPM</span>
        <button class="set-play" data-tocar="${faixa.id}"
                aria-label="Tocar ${faixa.titulo}">${ICONES.play}</button>
      </div>
      <div class="set-info">
        <h3 class="set-titulo">${faixa.titulo}</h3>
        <p class="apagado" style="font-size:.88rem;line-height:1.5">${faixa.descricao}</p>
        <div class="set-meta mono">
          <span class="set-genero">${nomeEstilo(faixa.estilo)}</span>
          <i class="sep"></i>
          <span>${formatarTempo(faixa.duracao)}</span>
          ${faixa.link ? `<a class="set-link" href="${faixa.link}" target="_blank" rel="noopener"
             aria-label="Ouvir ${faixa.titulo} completa na Apple Music">Ouvir completa</a>` : ''}
          <span class="set-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        </div>
      </div>
    </article>
  `).join('');

  // arte de capa de cada card
  $$('canvas[data-capa]', grade).forEach((c, i) => desenharCapa(c, SETS[i]));

  // clique em qualquer lugar do card toca a faixa
  grade.addEventListener('click', e => {
    if (e.target.closest('.set-link')) return;   // o link abre a Apple Music
    const card = e.target.closest('.set-card');
    if (card) player.tocarId(card.dataset.id);
  });
}

/* =============================================================
   FILTROS DE ESTILO
   ============================================================= */
function montarFiltros() {
  const caixa = $('[data-filtros]');
  if (!caixa) return;

  const usados = ESTILOS.filter(e => SETS.some(s => s.estilo === e.id));

  const botoes = [
    { id: 'todos', nome: 'Todos', n: SETS.length },
    ...usados.map(e => ({
      id: e.id,
      nome: e.nome,
      n: SETS.filter(s => s.estilo === e.id).length
    }))
  ];

  caixa.innerHTML = botoes.map((b, i) => `
    <button class="chip" data-filtro="${b.id}" aria-pressed="${i === 0}">
      ${b.nome}<span class="chip-n">${b.n}</span>
    </button>
  `).join('');

  caixa.addEventListener('click', e => {
    const btn = e.target.closest('[data-filtro]');
    if (!btn) return;

    $$('[data-filtro]', caixa).forEach(b =>
      b.setAttribute('aria-pressed', b === btn));

    const filtro = btn.dataset.filtro;
    const visiveis = filtro === 'todos'
      ? SETS
      : SETS.filter(s => s.estilo === filtro);

    $$('.set-card').forEach(card => {
      const esconder = !visiveis.some(v => v.id === card.dataset.id);
      const estavaOculto = card.classList.contains('oculto');
      card.classList.toggle('oculto', esconder);

      // Reapareceu agora: o canvas pode estar com o bitmap de um tamanho
      // antigo, porque o handler de resize do viz.js pula card oculto de
      // propósito (senão vaza laço de rAF a cada rolagem no celular). Sem
      // redesenhar aqui, a capa volta escalada e borrada.
      if (estavaOculto && !esconder) {
        const cv = card.querySelector('canvas[data-capa]');
        if (cv && cv.dataset.capa) desenharCapa(cv, JSON.parse(cv.dataset.capa));
      }
    });

    const vazio = $('[data-sets-vazio]');
    if (vazio) vazio.hidden = visiveis.length > 0;

    // o "próxima/anterior" passa a andar só pelo que está à vista
    player.definirLista(visiveis);
  });
}

/* =============================================================
   ESTILOS
   ============================================================= */
function montarEstilos() {
  const lista = $('[data-estilos]');
  const painel = $('[data-estilo-painel]');
  if (!lista || !painel) return;

  lista.innerHTML = ESTILOS.map((e, i) => `
    <button class="estilo-item" data-estilo="${e.id}" ${i === 0 ? 'aria-current="true"' : ''}>
      <span class="estilo-n mono">${String(i + 1).padStart(2, '0')}</span>
      <span class="estilo-nome">${e.nome}</span>
      <span class="estilo-bpm mono">${e.bpm[0]}–${e.bpm[1]} BPM</span>
    </button>
  `).join('');

  function focar(id) {
    const e = estiloPorId(id);
    if (!e) return;

    $$('.estilo-item', lista).forEach(b =>
      b.classList.toggle('ativo', b.dataset.estilo === id));

    const nSets = SETS.filter(s => s.estilo === id).length;
    painel.innerHTML = `
      <span class="mono acento">Em foco</span>
      <h3 class="estilo-painel-nome">${e.nome}</h3>
      <p class="estilo-painel-texto">${e.texto}</p>
      <div class="estilo-painel-dados">
        <div>
          <span class="dado-rotulo mono">Faixa de BPM</span>
          <span class="dado-valor">${e.bpm[0]}–${e.bpm[1]}</span>
        </div>
        <div>
          <span class="dado-rotulo mono">Energia</span>
          <span class="dado-valor">${e.energia}%</span>
        </div>
        <div>
          <span class="dado-rotulo mono">Faixas no site</span>
          <span class="dado-valor">${String(nSets).padStart(2, '0')}</span>
        </div>
      </div>
      <div class="estilo-painel-fundo">${DEGRAU_SVG}</div>
    `;
  }

  // No celular não existe hover: o pointerover dispara junto com o toque e o
  // click que vinha logo atrás jogava a página para os Sets antes de o
  // visitante conseguir ler o painel do estilo que ele acabou de escolher.
  // Em ponteiro grosseiro: 1º toque mostra o estilo, 2º leva aos sets dele.
  const ponteiroGrosso = window.matchMedia('(pointer: coarse)');
  let tocado = null;

  lista.addEventListener('pointerover', e => {
    if (ponteiroGrosso.matches) return;   // no toque quem manda é o click
    const btn = e.target.closest('[data-estilo]');
    if (btn) focar(btn.dataset.estilo);
  });
  lista.addEventListener('focusin', e => {
    const btn = e.target.closest('[data-estilo]');
    if (btn) focar(btn.dataset.estilo);
  });
  lista.addEventListener('click', e => {
    const btn = e.target.closest('[data-estilo]');
    if (!btn) return;
    const id = btn.dataset.estilo;

    if (ponteiroGrosso.matches && tocado !== id) {
      focar(id);
      tocado = id;
      painel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // leva para os sets daquele estilo
    const chip = $(`[data-filtro="${id}"]`);
    if (chip) {
      chip.click();
      $('#sets').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  focar(ESTILOS[0].id);
}

/* =============================================================
   SERVIÇOS
   ============================================================= */
function montarServicos() {
  const grade = $('[data-servicos]');
  if (grade) {
    grade.innerHTML = SERVICOS.map((s, i) => `
      <article class="servico" data-revela style="--atraso:${i * 0.08}s">
        <div class="servico-icone">${DEGRAU_SVG}</div>
        <span class="mono acento">${String(i + 1).padStart(2, '0')}</span>
        <h3>${s.titulo}</h3>
        <p>${s.texto}</p>
        <div class="servico-tags">
          ${s.tags.map(t => `<span class="servico-tag">${t}</span>`).join('')}
        </div>
      </article>
    `).join('');
  }

  const inclui = $('[data-inclui]');
  if (inclui) {
    inclui.innerHTML = INCLUI.map(t => `
      <span class="inclui-item mono">${ICONES.check}${t}</span>
    `).join('');
  }
}

/* =============================================================
   SOBRE E NÚMEROS
   ============================================================= */
function montarSobre() {
  const lead = $('[data-sobre-lead]');
  if (lead) lead.innerHTML = SOBRE.lead;

  const corpo = $('[data-sobre-texto]');
  if (corpo) corpo.innerHTML = SOBRE.paragrafos.map(p => `<p>${p}</p>`).join('');

  const nums = $('[data-numeros]');
  if (nums) {
    nums.innerHTML = NUMEROS.map(n => `
      <div class="numero">
        <div class="numero-valor">${n.valor}</div>
        <span class="numero-rotulo mono">${n.rotulo}</span>
      </div>
    `).join('');
  }
}

/* =============================================================
   CONTATO
   ============================================================= */
function montarContato() {
  const caixa = $('[data-canais]');
  if (!caixa) return;

  const canais = [
    PERFIL.whatsapp && {
      campo: 'whatsapp', icone: 'whatsapp', rotulo: 'WhatsApp', bruto: PERFIL.whatsapp,
      valor: formatarTelefone(PERFIL.whatsapp),
      url: `https://wa.me/${PERFIL.whatsapp}`
    },
    PERFIL.instagram && {
      campo: 'instagram', icone: 'instagram', rotulo: 'Instagram', bruto: PERFIL.instagram,
      valor: '@' + PERFIL.instagram,
      url: `https://instagram.com/${PERFIL.instagram}`
    },
    PERFIL.email && {
      campo: 'email', icone: 'email', rotulo: 'E-mail', bruto: PERFIL.email,
      valor: PERFIL.email,
      url: `mailto:${PERFIL.email}`
    },
    PERFIL.soundcloud && {
      campo: 'soundcloud', icone: 'soundcloud', rotulo: 'SoundCloud', bruto: PERFIL.soundcloud,
      valor: '/' + PERFIL.soundcloud,
      url: `https://soundcloud.com/${PERFIL.soundcloud}`
    },
    PERFIL.youtube && {
      campo: 'youtube', icone: 'youtube', rotulo: 'YouTube', bruto: PERFIL.youtube,
      valor: PERFIL.youtube,
      url: `https://youtube.com/${PERFIL.youtube}`
    }
  ].filter(Boolean);

  caixa.innerHTML = canais.map(c => {
    // Canal ainda com o valor de exemplo do config.js: aparece como pendente
    // em vez de publicar um número ou um perfil que não existe e deixar o
    // cliente clicar no vazio. Vira link sozinho quando o valor for trocado.
    //
    // Sem aria-disabled: num <span> sem role ele não entrega nada — o papel
    // é genérico e, da ARIA 1.2 em diante, aria-disabled deixou de ser estado
    // global, então leitor de tela ignora. Quem informa é o próprio texto,
    // que já é lido como "WhatsApp, a definir".
    if (ehExemplo(c.campo, c.bruto)) return `
      <span class="canal canal--pendente">
        <span class="canal-icone" aria-hidden="true">${ICONES[c.icone]}</span>
        <span class="canal-txt">
          <span class="canal-rotulo mono">${c.rotulo}</span>
          <span class="canal-valor">a definir</span>
        </span>
      </span>
    `;
    return `
      <a class="canal" href="${c.url}" target="_blank" rel="noopener noreferrer">
        <span class="canal-icone" aria-hidden="true">${ICONES[c.icone]}</span>
        <span class="canal-txt">
          <span class="canal-rotulo mono">${c.rotulo}</span>
          <span class="canal-valor">${c.valor}</span>
        </span>
        ${ICONES.seta.replace('<svg', '<svg class="canal-seta"')}
      </a>
    `;
  }).join('');

  // opções do campo "tipo de evento"
  const sel = $('#evento');
  if (sel) {
    sel.innerHTML = '<option value="">Selecione…</option>' +
      SERVICOS.map(s => `<option value="${s.titulo}">${s.titulo}</option>`).join('') +
      '<option value="Outro">Outro</option>';
  }
}

function formatarTelefone(num) {
  // 5511999999999 → +55 (11) 99999-9999
  const m = String(num).match(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `+${m[1]} (${m[2]}) ${m[3]}-${m[4]}` : '+' + num;
}

/* =============================================================
   FORMULÁRIO
   ============================================================= */
function ligarFormulario() {
  const form = $('[data-form]');
  if (!form) return;

  const aviso = $('[data-form-aviso]');

  form.addEventListener('submit', async e => {
    e.preventDefault();

    // honeypot: se um robô preencheu, encerra em silêncio
    if (form.querySelector('[name="site"]').value) return;

    const dados = Object.fromEntries(new FormData(form));

    if (PERFIL.formulario === 'endpoint' && PERFIL.formularioUrl) {
      try {
        const r = await fetch(PERFIL.formularioUrl, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(form)
        });
        mostrarAviso(aviso, r.ok
          ? 'Mensagem enviada. Retorno em até 24 h.'
          : 'Não consegui enviar. Chama no WhatsApp?');
        if (r.ok) form.reset();
      } catch {
        mostrarAviso(aviso, 'Não consegui enviar. Chama no WhatsApp?');
      }
      return;
    }

    // padrão: abre o WhatsApp com a mensagem já escrita
    const texto =
      `Olá, ${PERFIL.nome}! Vim pelo site.\n\n` +
      `Nome: ${dados.nome}\n` +
      `Contato: ${dados.contato}\n` +
      `Evento: ${dados.evento || 'a definir'}\n` +
      // o <input type="date"> entrega ISO (2027-03-20); quem lê a mensagem
      // é você, então vai no formato daqui
      `Data: ${dados.data ? dados.data.split('-').reverse().join('/') : 'a definir'}\n` +
      `Local: ${dados.local || 'a definir'}\n\n` +
      `${dados.mensagem || ''}`;

    // Contato ainda com o valor de exemplo: não manda ninguém para um número
    // que não existe. Some sozinho quando o config.js for preenchido.
    if (ehExemplo('whatsapp', PERFIL.whatsapp)) {
      mostrarAviso(aviso,
        'Site em demonstração: o canal de contato ainda não foi publicado, ' +
        'então a mensagem não foi enviada.');
      return;
    }

    const url = `https://wa.me/${PERFIL.whatsapp}?text=${encodeURIComponent(texto)}`;
    abrirExterno(url);
    mostrarAviso(aviso, 'Abri o WhatsApp com a mensagem pronta — é só enviar.',
      { texto: 'Não abriu? Toque aqui.', url });
  });
}

/** Abre um link externo por âncora real, em vez de window.open.
 *  Dentro de um iframe, e sob bloqueador de popup, o clique numa <a> passa
 *  onde o window.open programático é barrado. E atenção ao detalhe que faz
 *  toda a diferença: window.open(url, '_blank', 'noopener') devolve null
 *  MESMO QUANDO ABRE — é o que a especificação manda, já que com noopener
 *  não existe handle para devolver. Testar esse retorno para detectar
 *  bloqueio daria alarme falso em 100% dos envios bem-sucedidos. Por isso
 *  aqui não se adivinha: o aviso já sai com um link de escape do lado. */
function abrirExterno(url) {
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function mostrarAviso(el, texto, escape) {
  if (!el) return;
  el.textContent = texto;   // textContent também limpa o link anterior

  // Caminho manual, montado como nó real (nada de innerHTML com dado digitado)
  if (escape && escape.url) {
    el.append(' ');
    const a = document.createElement('a');
    a.href = escape.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className = 'aviso-link';
    a.textContent = escape.texto;
    el.append(a);
  }

  el.classList.add('aparece');
  clearTimeout(el._t);
  // com link de escape o aviso fica mais tempo: é nele que a pessoa clica
  el._t = setTimeout(() => el.classList.remove('aparece'), escape ? 20000 : 7000);
}

/* =============================================================
   NAVEGAÇÃO
   ============================================================= */
function ligarNav() {
  const nav = $('.nav');
  const btn = $('[data-menu]');
  const painel = $('[data-painel]');

  // fundo da nav ao rolar
  const aoRolar = () => nav.classList.toggle('encolhida', window.scrollY > 40);
  aoRolar();
  window.addEventListener('scroll', aoRolar, { passive: true });

  // menu mobile
  if (btn && painel) {
    const alternar = (abrir) => {
      btn.setAttribute('aria-expanded', String(abrir));
      painel.classList.toggle('aberto', abrir);
      document.body.classList.toggle('travado', abrir);
    };
    btn.addEventListener('click', () =>
      alternar(btn.getAttribute('aria-expanded') !== 'true'));
    painel.addEventListener('click', e => {
      if (e.target.closest('a')) alternar(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') alternar(false);
    });
  }

  // link ativo conforme a seção na tela
  const secoes = $$('section[id]');
  const links = $$('.nav-link');
  if (!secoes.length || !links.length) return;

  const obs = new IntersectionObserver(entradas => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      const id = entrada.target.id;
      links.forEach(l =>
        l.classList.toggle('ativo', l.getAttribute('href') === '#' + id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  secoes.forEach(s => obs.observe(s));
}

/* =============================================================
   REVELAÇÃO NO SCROLL
   ============================================================= */
function ligarRevelacao() {
  const alvos = $$('[data-revela]');
  if (!alvos.length) return;

  if (!('IntersectionObserver' in window)) {
    alvos.forEach(a => a.classList.add('visivel'));
    return;
  }

  const obs = new IntersectionObserver((entradas, o) => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('visivel');
      o.unobserve(entrada.target);
      if (entrada.target.matches('[data-numeros]')) animarNumeros(entrada.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

  alvos.forEach(a => obs.observe(a));
}

/* Conta de 0 até o número, quando a seção aparece */
function animarNumeros(caixa) {
  $$('.numero-valor', caixa).forEach(el => {
    const texto = el.textContent.trim();
    const alvo = parseInt(texto.replace(/\D/g, ''), 10);
    if (!alvo || alvo > 9999) return;

    const sufixo = texto.replace(/[\d]/g, '');
    const dur = 1100;
    const inicio = performance.now();

    const passo = (agora) => {
      const p = Math.min(1, (agora - inicio) / dur);
      const suave = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(alvo * suave) + sufixo;
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  });
}

/* =============================================================
   PLAYER — ligação com a interface
   ============================================================= */
function ligarPlayer() {
  const barra      = $('[data-player]');
  const btnPlay    = $('[data-play]');
  const btnAnt     = $('[data-anterior]');
  const btnProx    = $('[data-proxima]');
  const progresso  = $('[data-progresso]');
  const preenchido = $('[data-preenchido]');
  const cabeca     = $('[data-cabeca]');
  const titulo     = $('[data-player-titulo]');
  const sub        = $('[data-player-sub]');
  const atual      = $('[data-tempo-atual]');
  const total      = $('[data-tempo-total]');
  const volume     = $('[data-volume]');
  const capaMini   = $('[data-capa-mini]');

  if (!barra) return;

  btnPlay.innerHTML = ICONES.play;
  btnAnt.innerHTML  = ICONES.anterior;
  btnProx.innerHTML = ICONES.proxima;
  $('[data-icone-som]').innerHTML = ICONES.som;

  btnPlay.addEventListener('click', () => player.alternar());
  btnAnt.addEventListener('click', () => player.anterior());
  btnProx.addEventListener('click', () => player.proxima());

  volume.value = player.volume * 100;
  volume.addEventListener('input', () => player.definirVolume(volume.value / 100));

  // clique e arraste na barra de progresso
  const buscarEm = e => {
    const r = progresso.getBoundingClientRect();
    player.buscar((e.clientX - r.left) / r.width);
  };
  let arrastando = false;
  progresso.addEventListener('pointerdown', e => {
    arrastando = true;
    progresso.setPointerCapture(e.pointerId);
    buscarEm(e);
  });
  progresso.addEventListener('pointermove', e => { if (arrastando) buscarEm(e); });
  progresso.addEventListener('pointerup', e => {
    arrastando = false;
    progresso.releasePointerCapture(e.pointerId);
  });

  // reage a troca de faixa / play / pause
  player.aoMudar(p => {
    const faixa = p.faixa;

    barra.classList.toggle('visivel', !!faixa);
    barra.classList.toggle('modo-demo', p.modo === 'sintetizado' || !!faixa?.apple);
    document.documentElement.style.setProperty(
      '--player-h', faixa ? barra.offsetHeight + 'px' : '0px');

    btnPlay.innerHTML = p.tocando ? ICONES.pause : ICONES.play;
    btnPlay.setAttribute('aria-label', p.tocando ? 'Pausar' : 'Tocar');

    if (faixa) {
      titulo.textContent = faixa.titulo;
      sub.textContent = p.carregando
        ? 'Carregando…'
        : p.modo === 'indisponivel'
        ? 'Prévia fora do ar agora'
        : `${nomeEstilo(faixa.estilo)} · ${faixa.bpm} BPM`;
      total.textContent = formatarTempo(p.duracao);
      if (capaMini) {
        capaMini.dataset.faixa = JSON.stringify({ id: faixa.id });
        desenharCapaMini(capaMini, faixa);
      }
    }

    // destaca o card que está tocando
    $$('.set-card').forEach(card => {
      const eAtual = faixa && card.dataset.id === faixa.id;
      card.classList.toggle('tocando', !!eAtual);
      card.classList.toggle('pausado', !!eAtual && !p.tocando);
      const btn = $('.set-play', card);
      if (btn) {
        btn.innerHTML = (eAtual && p.tocando) ? ICONES.pause : ICONES.play;
        btn.setAttribute('aria-label',
          (eAtual && p.tocando) ? `Pausar ${faixa.titulo}` : `Tocar ${card.querySelector('.set-titulo').textContent}`);
      }
    });

    // o vinil da seção Sobre gira junto com a música
    const vinil = $('[data-vinil]');
    if (vinil) vinil.classList.toggle('rodando', p.tocando);
  });

  // atualiza tempo e barra a cada quadro
  player.aoTempo(p => {
    const pct = (p.progresso * 100).toFixed(2) + '%';
    preenchido.style.width = pct;
    cabeca.style.left = pct;
    atual.textContent = formatarTempo(p.posicao);
    if (total.textContent === '0:00') total.textContent = formatarTempo(p.duracao);
  });

  // atalhos de teclado
  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.code === 'Space' && player.faixa) { e.preventDefault(); player.alternar(); }
    if (e.code === 'ArrowRight' && e.shiftKey) player.proxima();
    if (e.code === 'ArrowLeft'  && e.shiftKey) player.anterior();
  });

  // botão do hero: toca o primeiro set
  const heroPlay = $('[data-tocar-primeiro]');
  if (heroPlay) {
    heroPlay.addEventListener('click', () => {
      if (player.faixa) player.alternar();
      else player.tocarIndice(0);
      $('#sets').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

/* =============================================================
   PRELOADER
   ============================================================= */
function ligarPreloader() {
  const pre = $('[data-preloader]');
  if (!pre) return;

  const pct = $('[data-pct]', pre);

  // Se a rede de segurança do index.html já liberou a página (os módulos
  // demoraram mais de 6 s), NÃO trava a rolagem de novo: o visitante já está
  // vendo o conteúdo e ficaria preso sem entender o motivo.
  if (!document.documentElement.hasAttribute('data-resgate')) {
    document.body.classList.add('travado');
  }

  let valor = 0;
  const timer = setInterval(() => {
    valor = Math.min(100, valor + Math.random() * 18 + 6);
    if (pct) pct.textContent = String(Math.floor(valor)).padStart(3, '0');
    if (valor >= 100) clearInterval(timer);
  }, 110);

  const encerrar = () => {
    clearInterval(timer);
    if (pct) pct.textContent = '100';
    setTimeout(() => {
      pre.classList.add('fora');
      document.body.classList.remove('travado');
      // só revela depois que o preloader sai, senão a animação se perde
      ligarRevelacao();
    }, 320);
  };

  if (document.readyState === 'complete') setTimeout(encerrar, 650);
  else window.addEventListener('load', () => setTimeout(encerrar, 650));

  // rede lenta não pode travar o site
  setTimeout(encerrar, 4500);
}

/* =============================================================
   TEXTOS DO PERFIL ESPALHADOS PELA PÁGINA
   ============================================================= */
function montarPerfil() {
  $$('[data-perfil]').forEach(el => {
    const chave = el.dataset.perfil;
    const valor = PERFIL[chave];
    if (!valor) return;
    if (chave === 'frase') el.innerHTML = valor;
    else el.textContent = valor;
  });

  $$('[data-ano]').forEach(el => { el.textContent = new Date().getFullYear(); });
}

/* =============================================================
   BOOT
   ============================================================= */
export function iniciarUI() {
  montarPerfil();
  montarTicker();
  montarSets();
  montarFiltros();
  montarEstilos();
  montarServicos();
  montarSobre();
  montarContato();
  ligarNav();
  ligarFormulario();
  ligarPlayer();
  ligarPreloader();

  player.definirCatalogo(SETS);
}
