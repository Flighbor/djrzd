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
    bpm: [90, 150],
    energia: 100,
    texto: 'Sem gênero fixo: a setlist se monta durante a festa. Sertanejo que ' +
           'vira funk, pop que vira house. É aqui que a leitura de pista aparece.'
  }
];

/* -------------------------------------------------------------
   3. SETS
   Coloque os MP3 em assets/audio/ e aponte o caminho em `arquivo`.
   Enquanto o arquivo não existir, o site toca uma prévia sintetizada
   no BPM do set — então nada fica quebrado ou mudo.

   duracao → em segundos (ex.: 4 min 20 s = 260)
   ------------------------------------------------------------- */
export const SETS = [
  {
    id: 'rzd-001',
    titulo: 'RZD Sessions Vol. 01',
    estilo: 'openformat',
    bpm: 128,
    duracao: 272,
    arquivo: 'assets/audio/rzd-sessions-01.mp3',
    descricao: 'O cartão de visita. Passa por funk, pop e house em 4 minutos.'
  },
  {
    id: 'rzd-002',
    titulo: 'Mandelão Hour',
    estilo: 'funk',
    bpm: 140,
    duracao: 218,
    arquivo: 'assets/audio/mandelao-hour.mp3',
    descricao: 'Bloco de funk automotivo, sem freio do começo ao fim.'
  },
  {
    id: 'rzd-003',
    titulo: 'Depois da Meia-Noite',
    estilo: 'eletronica',
    bpm: 126,
    duracao: 305,
    arquivo: 'assets/audio/depois-da-meia-noite.mp3',
    descricao: 'Tech house para o pico da noite. Grave redondo e drop paciente.'
  },
  {
    id: 'rzd-004',
    titulo: 'Pop Não Morreu',
    estilo: 'pop',
    bpm: 118,
    duracao: 240,
    arquivo: 'assets/audio/pop-nao-morreu.mp3',
    descricao: 'Hits conhecidos em versão de pista, sem perder a letra.'
  },
  {
    id: 'rzd-005',
    titulo: 'Aquecimento',
    estilo: 'house',
    bpm: 122,
    duracao: 286,
    arquivo: 'assets/audio/aquecimento.mp3',
    descricao: 'Deep house para a primeira hora, quando a pista ainda enche.'
  },
  {
    id: 'rzd-006',
    titulo: 'Fita Cassete',
    estilo: 'throwback',
    bpm: 110,
    duracao: 254,
    arquivo: 'assets/audio/fita-cassete.mp3',
    descricao: 'Anos 90 e 2000 reprocessados. Nostalgia que ainda faz dançar.'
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
