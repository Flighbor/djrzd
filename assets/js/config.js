/* =============================================================
   RZD · config.js
   ⚠️  ESTE É O ÚNICO ARQUIVO QUE VOCÊ PRECISA EDITAR NO DIA A DIA.
   Troque textos, contatos e sets aqui — o site se remonta sozinho.
   ============================================================= */

/* -------------------------------------------------------------
   1. PERFIL
   Contatos reais desde 30/11/2026.
   ------------------------------------------------------------- */
export const PERFIL = {
  nome:     'DJ Resende',
  alias:    'RZD',
  // "BH" em vez do nome inteiro: no rodapé a coluna tem 157px e, em mono
  // maiúsculo, o nome completo quebrava em 3 linhas com "MG" sozinho na
  // última. O nome por extenso continua no title, na description e no
  // JSON-LD, que é onde a busca procura.
  cidade:   'Montes Claros e BH · MG',
  status:   'Agenda aberta · 2026/27',       // cobre o que resta de 2026 e o ano todo
  tagline:  'Sets · Eventos · Festas',

  frase:    'Open format de verdade: <b>funk, eletrônica, pop</b> e o que mais ' +
            'a pista pedir. Leitura de público em tempo real, transição limpa ' +
            'e nenhum minuto de silêncio.',

  whatsapp:   '5531992253077',                 // só números, com DDI 55
  email:      'dj.resendee@gmail.com',
  instagram:  'dj.rzd',                        // sem o @

  // Vazio = o canal nem é montado, some da seção de contato. Não vira
  // "a definir": isso é só para valor de EXEMPLO, não para campo em branco.
  // Quando criar o perfil, é só preencher aqui que o cartão volta sozinho.
  soundcloud: '',
  youtube:    '',

  // Para onde o formulário envia. Veja as 3 opções no README.
  // 'whatsapp' = abre o WhatsApp com a mensagem pronta (não precisa de backend)
  formulario: 'whatsapp',
  // Se trocar para 'endpoint', preencha a URL (ex.: Formspree, Basin, Web3Forms)
  formularioUrl: ''
};

/* -------------------------------------------------------------
   1b. VALORES DE EXEMPLO
   Enquanto um contato do PERFIL ainda for igual ao exemplo do MESMO
   campo aqui embaixo, o site mostra aquele canal como "a definir" em
   vez de publicar um número ou um perfil que não existe — melhor um
   canal visivelmente pendente do que um cliente clicando no vazio.
   Trocou o valor no PERFIL, aquele canal volta a funcionar sozinho.

   ⚠️  E SE O SEU CONTATO REAL FOR IGUAL A UM DESTES?
   Repare que 'djrzd' é a sua própria alça de marca — é bem provável
   que o seu @ de verdade seja exatamente esse. Se for, o canal ficaria
   preso em "a definir" para sempre, e sem dar nenhuma pista do motivo.
   A saída é apagar a linha correspondente aqui embaixo: campo que não
   aparece nesta lista nunca é tratado como exemplo.

   A comparação é por CAMPO, não contra uma lista solta: trocar o
   instagram não destrava o soundcloud, e vice-versa.
   ------------------------------------------------------------- */
export const EXEMPLOS = {
  whatsapp:   '5511999999999',
  email:      'contato@djrzd.com.br',
  instagram:  'djrzd',
  soundcloud: 'djrzd',
  youtube:    '@djrzd'
};

/* -------------------------------------------------------------
   2. ESTILOS
   Alimenta a seção "Estilos" e os filtros dos sets.
   O `id` é o que liga um set a um estilo.
   ------------------------------------------------------------- */
export const ESTILOS = [
  {
    id: 'funk',
    nome: 'Funk',
    bpm: [130, 150],
    energia: 95,
    texto: 'Do automotivo ao mandelão. Base pesada, corte no tempo certo e ' +
           'aquele respiro antes da virada que faz a pista inteira gritar junto.'
  },
  {
    id: 'eletronica',
    nome: 'Eletrônica',
    bpm: [124, 132],
    energia: 88,
    texto: 'House, tech house e progressive. Construção longa, graves redondos ' +
           'e drops que chegam quando a pista já está pedindo — nunca antes.'
  },
  {
    id: 'pop',
    nome: 'Pop',
    bpm: [100, 128],
    energia: 72,
    texto: 'Os hits que todo mundo canta, remixados pra não soltar a energia. ' +
           'Pop é o idioma comum: serve de ponte entre dois estilos opostos.'
  },
  {
    id: 'house',
    nome: 'House / Deep',
    bpm: [118, 126],
    energia: 65,
    texto: 'Groove para o começo da noite e para o after. Mais espaço, mais ' +
           'melodia, ideal para aquecer a pista sem estourar a energia cedo demais.'
  },
  {
    id: 'throwback',
    nome: 'Throwback',
    bpm: [96, 128],
    energia: 80,
    texto: 'Anos 90 e 2000 em versão atualizada. O público reconhece em dois ' +
           'compassos e a pista enche sozinha — funciona em qualquer faixa etária.'
  },
  {
    id: 'openformat',
    nome: 'Open Format',
    bpm: [88, 150],
    energia: 100,
    texto: 'Sem gênero fixo: a setlist se monta durante a festa. Sertanejo que ' +
           'vira funk, pop que vira house. É aqui que a leitura de pista aparece.'
  }
];

/* -------------------------------------------------------------
   3. MÚSICAS E SETS
   Hoje a grade mostra músicas conhecidas de cada estilo: são as prévias
   oficiais de 30 s da Apple Music, tocadas direto do servidor deles.

   apple   → ID da música na Apple. Se o endereço da prévia mudar, o player
             usa este número para achar o novo sozinho.
   arquivo → endereço da prévia
   link    → página da música completa (vira "Ouvir completa" no card)
   descricao → artista

   ---- QUANDO GRAVAR UM SET ----
   Ponha o MP3 em assets/audio/ e troque um item da lista por um assim,
   SEM os campos `apple` e `link`:

   {
     id: 'rzd-002',
     titulo: 'Mandelão Hour',
     estilo: 'funk',
     bpm: 140,
     duracao: 218,                    // em segundos (3min38 = 218)
     arquivo: 'assets/audio/mandelao-hour.mp3',
     descricao: 'Bloco de funk automotivo, sem freio do começo ao fim.'
   }

   Os outros sets planejados:
     RZD Sessions Vol. 01 · openformat · 128 · rzd-sessions-01.mp3
     Depois da Meia-Noite · eletronica · 126 · depois-da-meia-noite.mp3
     Pop Não Morreu       · pop        · 118 · pop-nao-morreu.mp3
     Aquecimento          · house      · 122 · aquecimento.mp3
     Fita Cassete         · throwback  · 110 · fita-cassete.mp3
   ------------------------------------------------------------- */
export const SETS = [
  {
    id: 'ai-se-eu-te-pego',
    titulo: 'Ai Se Eu Te Pego',
    estilo: 'openformat',
    bpm: 96,
    duracao: 30,
    apple: 1475774671,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1c/18/fc/1c18fc4d-1607-afdb-5274-7b9e4c7bd989/mzaf_6981425071150064493.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/ai-se-eu-te-pego/1475773466?i=1475774671',
    descricao: 'Michel Teló'
  },
  {
    id: 'bum-bum-tam-tam',
    titulo: 'Bum Bum Tam Tam',
    estilo: 'funk',
    bpm: 132,
    duracao: 30,
    apple: 1591005156,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/5e/d2/d5/5ed2d53d-369d-350d-5569-7eb5d05437ae/mzaf_3116198879303436674.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/bum-bum-tam-tam/1591005066?i=1591005156',
    descricao: 'MC Fioti'
  },
  {
    id: 'wake-me-up',
    titulo: 'Wake Me Up',
    estilo: 'eletronica',
    bpm: 124,
    duracao: 30,
    apple: 1440872929,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/68/1e/60/681e601f-e1f2-4ebb-37de-adf00bdf57b6/mzaf_8266263075137964740.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/wake-me-up/1440872730?i=1440872929',
    descricao: 'Avicii'
  },
  {
    id: 'levitating',
    titulo: 'Levitating',
    estilo: 'pop',
    bpm: 103,
    duracao: 30,
    apple: 1538003843,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/59/dc/4d/59dc4dda-93ff-8f1c-c536-f005f6ea6af5/mzaf_3066686759813252385.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/levitating/1538003494?i=1538003843',
    descricao: 'Dua Lipa'
  },
  {
    id: 'prayer-in-c',
    titulo: 'Prayer in C',
    estilo: 'house',
    bpm: 123,
    duracao: 30,
    apple: 868190323,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/cf/a2/a6/cfa2a67a-de30-3811-b82d-e93207b23233/mzaf_12969585859926429308.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/prayer-in-c-robin-schulz-radio-edit/868190316?i=868190323',
    descricao: 'Lilly Wood & The Prick, Robin Schulz'
  },
  {
    id: 'what-is-love',
    titulo: 'What Is Love',
    estilo: 'throwback',
    bpm: 124,
    duracao: 30,
    apple: 1731384547,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/89/ea/52/89ea5203-802f-2158-614c-8c7d5cedd3df/mzaf_13828661315018209252.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/what-is-love-7-mix/1731384161?i=1731384547',
    descricao: 'Haddaway'
  },
  {
    id: 'despacito',
    titulo: 'Despacito',
    estilo: 'openformat',
    bpm: 89,
    duracao: 30,
    apple: 1447401620,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/0d/cb/ec/0dcbec41-5e9e-bd09-7cdd-fdff44acdf78/mzaf_17345185466754008149.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/despacito/1447401519?i=1447401620',
    descricao: 'Luis Fonsi & Daddy Yankee'
  },
  {
    id: 'vai-malandra',
    titulo: 'Vai Malandra',
    estilo: 'funk',
    bpm: 130,
    duracao: 30,
    apple: 1325912203,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/f4/d6/89/f4d6897b-e4a5-c29a-2805-e88f58afaa24/mzaf_6882109198031027987.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/vai-malandra-feat-tropkillaz-dj-yuri-martins/1325910966?i=1325912203',
    descricao: 'Anitta, Zaac & Maejor'
  },
  {
    id: 'titanium',
    titulo: 'Titanium',
    estilo: 'eletronica',
    bpm: 126,
    duracao: 30,
    apple: 726390516,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/27/c2/c7/27c2c78c-318e-cd6c-deb4-ebcdfec2de24/mzaf_6964948339914536280.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/titanium-feat-sia/726390068?i=726390516',
    descricao: 'David Guetta & Sia'
  },
  {
    id: 'uptown-funk',
    titulo: 'Uptown Funk',
    estilo: 'pop',
    bpm: 115,
    duracao: 30,
    apple: 943946671,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/91/99/1f/91991fe5-aa77-87e4-edbc-6d68c95e5f18/mzaf_10685317694850942114.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/uptown-funk-feat-bruno-mars/943946661?i=943946671',
    descricao: 'Mark Ronson & Bruno Mars'
  },
  {
    id: 'this-girl',
    titulo: 'This Girl',
    estilo: 'house',
    bpm: 122,
    duracao: 30,
    apple: 1440894921,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/7d/38/d4/7d38d440-1b1e-82e8-51e1-1d0f34aaba98/mzaf_11209861404349012575.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/this-girl/1440894912?i=1440894921',
    descricao: 'Kungs & Cookin’ On 3 Burners'
  },
  {
    id: 'i-want-it-that-way',
    titulo: 'I Want It That Way',
    estilo: 'throwback',
    bpm: 99,
    duracao: 30,
    apple: 283567164,
    arquivo: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/12/cd/f8/12cdf81c-f174-cd45-9a56-9b2388df9e63/mzaf_2642298639219088626.plus.aac.p.m4a',
    link: 'https://music.apple.com/br/album/i-want-it-that-way/283567119?i=283567164',
    descricao: 'Backstreet Boys'
  }
];

/* -------------------------------------------------------------
   4. SERVIÇOS
   ------------------------------------------------------------- */
export const SERVICOS = [
  {
    titulo: 'Festa privada',
    // ORÇAMENTO: até ~93 caracteres. Medido no celular — a coluna do card
    // tem 293px e cabem 34 caracteres por linha, então 3 linhas é o limite
    // antes de o texto ser cortado com reticências.
    texto: 'Aniversário, confraternização ou festa em casa. Setlist montada e ajustada ao vivo.',
    tags: ['3 a 6 h', 'Open format', 'Setlist a combinar']
  },
  {
    titulo: 'Casamento',
    texto: 'Cerimônia, recepção e pista em três climas. Alinho entrada, dança e a virada.',
    tags: ['Cerimônia', 'Recepção', 'Pista']
  },
  {
    titulo: 'Bar / Balada',
    texto: 'Residência ou data avulsa. Energia crescente do primeiro ao último set.',
    tags: ['Residência', 'Data avulsa', 'B2B']
  },
  {
    titulo: 'Corporativo',
    texto: 'Empresa, lançamento ou happy hour. Volume que deixa conversar e dançar.',
    tags: ['Happy hour', 'Lançamento', 'Feira']
  }
];

/* O que acompanha a contratação — faixa abaixo dos serviços */
export const INCLUI = [
  'Setlist personalizada',
  'Equipamento próprio sob consulta',
  'Alinhamento prévio por call',
  'Playlist de pedidos',
  'Som contínuo, sem silêncio'
];

/* -------------------------------------------------------------
   5. NÚMEROS (seção Sobre)
   ------------------------------------------------------------- */
export const NUMEROS = [
  { valor: '6+',   rotulo: 'Estilos no set' },
  { valor: '100%', rotulo: 'Open format' },
  { valor: '24h',  rotulo: 'Resposta ao booking' },
  { valor: '2027', rotulo: 'Agenda aberta' }
];

/* -------------------------------------------------------------
   6. SOBRE — texto em parágrafos
   ------------------------------------------------------------- */
export const SOBRE = {
  lead: 'Sou programador de dia e DJ quando o sol cai. Os dois ofícios pedem ' +
        'a mesma coisa: entender o sistema e saber a hora exata de mexer nele.',
  paragrafos: [
    'O <strong>RZD</strong> nasceu de uma obsessão por transição. Não me interessa ' +
    'tocar música boa em sequência — me interessa que a pista não perceba onde ' +
    'uma acaba e a outra começa. É por isso que trabalho em open format: a leitura ' +
    'de público vale mais do que qualquer gênero preferido.',

    'Na prática, isso significa chegar antes, entender o espaço, medir a energia ' +
    'da sala e construir a noite em camadas. Começo com groove, abro espaço no ' +
    'meio e seguro o pico para o momento em que ele realmente funciona.',

    'E como todo set vira dado, eu trato assim: o que a pista respondeu em uma ' +
    'festa entra na próxima. <strong>Cada noite calibra a seguinte.</strong>'
  ]
};

/* -------------------------------------------------------------
   7. TICKER — faixa rolante
   ------------------------------------------------------------- */
export const TICKER = [
  'Funk', 'Eletrônica', 'Pop', 'House', 'Throwback', 'Open Format',
  'Booking 2026/27', 'Sets ao vivo', 'DJ RZD'
];
