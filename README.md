# DJ Resende · RZD — site

Portfólio de DJ em HTML, CSS e JavaScript puros. Sem build, sem dependência,
sem `node_modules`. Construído em cima do guia da marca v1 (`/marca`).

**No ar:** <https://flighbor.github.io/djrzd/>
**Repositório:** <https://github.com/Flighbor/djrzd>

Qualquer `git push` na branch `main` republica o site sozinho, em um ou dois
minutos. Não existe passo de build para rodar.

---

## Rodar na sua máquina

O site usa ES modules e Web Audio, e nenhum dos dois funciona abrindo o
`index.html` com dois cliques (`file://`). Precisa de um `http://`.

Como você não tem Node nem Python instalado, o projeto vem com um servidor
em PowerShell puro:

```powershell
powershell -ExecutionPolicy Bypass -File "C:\Projetos\site dj rzd\servir.ps1"
```

Depois abra <http://localhost:5173>. Para parar, `Ctrl+C`.

Outra porta, se a 5173 estiver ocupada:

```powershell
powershell -ExecutionPolicy Bypass -File "C:\Projetos\site dj rzd\servir.ps1" -Porta 8080
```

Se um dia instalar Node, `npx serve` também serve.

---

## Músicas que estão no ar

Enquanto os sets não são gravados, a grade mostra 12 músicas conhecidas (duas
por estilo). O áudio é a prévia oficial de 30 s da Apple Music, tocada do
servidor deles — não há MP3 de terceiros neste repositório. Cada card leva o
link para a música completa. Para trocar uma, edite `SETS` no `config.js`.

---

## Colocar os seus sets

Troque um item da lista por um seu, sem os campos `apple` e `link`.

1. Exporte os trechos em **MP3** (128–192 kbps já basta; 3 a 5 minutos é o ideal
   — é prévia, não o set inteiro).
2. Jogue os arquivos em `assets/audio/`.
3. Abra `assets/js/config.js` e aponte o caminho em cada set:

```js
{
  id: 'rzd-002',                               // único, não repita
  titulo: 'Mandelão Hour',
  estilo: 'funk',                              // precisa existir em ESTILOS
  bpm: 140,
  duracao: 218,                                // em segundos (3min38 = 218)
  arquivo: 'assets/audio/mandelao-hour.mp3',
  descricao: 'Bloco de funk automotivo, sem freio do começo ao fim.'
}
```

**Enquanto um MP3 não existir**, o site não quebra nem fica mudo: ele sintetiza
uma batida no BPM e no estilo daquele set, e marca a faixa como `PRÉVIA` no
player. É proposital — dá para mostrar o site pra alguém hoje, antes de ter
áudio pronto. Assim que o arquivo aparecer no caminho certo, ele passa a tocar
sozinho, sem mexer em mais nada.

---

## O que editar (e o que não)

Praticamente tudo que muda no dia a dia está em **`assets/js/config.js`**:

| Bloco       | O que controla                                        |
|-------------|-------------------------------------------------------|
| `PERFIL`    | contatos, cidade, status, frase do topo, destino do form |
| `ESTILOS`   | gêneros, faixa de BPM, textos e os filtros dos sets    |
| `SETS`      | as faixas (é o que mais muda)                          |
| `SERVICOS`  | tipos de evento                                        |
| `INCLUI`    | a faixa de "o que acompanha"                           |
| `NUMEROS`   | os 4 números da seção Sobre                            |
| `SOBRE`     | a bio                                                  |
| `TICKER`    | a faixa rolante                                        |

Procure por `« TROCAR »` no arquivo: são os campos que ainda estão com valor de
exemplo — **WhatsApp, e-mail, Instagram, SoundCloud, YouTube e cidade**.

O resto (`index.html`, CSS, os outros módulos JS) só precisa ser tocado para
mudar estrutura ou visual.

---

## Formulário de booking

Em `PERFIL.formulario` você escolhe o destino:

- **`'whatsapp'`** (padrão) — monta a mensagem com os dados preenchidos e abre o
  WhatsApp. Não precisa de backend, não guarda nada, e cai direto no lugar onde
  você já responde.
- **`'endpoint'`** — envia por `POST` para `PERFIL.formularioUrl`. Funciona com
  Formspree, Basin, Web3Forms e afins. Útil se quiser os pedidos por e-mail.

Tem um campo-isca invisível contra robô de spam. Não mexa nele.

---

## Trabalhar de outra máquina

```powershell
git clone https://github.com/Flighbor/djrzd.git
cd djrzd
powershell -ExecutionPolicy Bypass -File servir.ps1
```

O `servir.ps1` **vai junto no repositório**, de propósito — sem ele a outra
máquina ficaria sem servidor local, e o site não abre com dois cliques
(`file://` não executa ES modules nem Web Audio).

Para publicar uma mudança:

```powershell
git add -A
git commit -m "o que mudou"
git push
```

Em um ou dois minutos o <https://flighbor.github.io/djrzd/> já reflete.

Se as duas máquinas forem mexer no projeto, puxe antes de começar:
`git pull`.

---

## Publicar em outro lugar

O site é estático e não depende do GitHub. Se um dia quiser trocar:

- **Netlify / Vercel** — rode `preparar-publicacao.ps1` e arraste a pasta
  `publicar/` que ele gera. Ela sai sem o `marca/`, sem o `servir.ps1` e sem
  a documentação — só o que o site precisa.
- **Hospedagem comum** — mesma pasta `publicar/`, por FTP na raiz. Não precisa
  de PHP nem banco.
- **Domínio próprio** — dá para apontar no próprio GitHub Pages, em
  Settings → Pages → Custom domain.

Pendências que valem antes de divulgar para cliente:

1. Preencher os `« TROCAR »` do `config.js` — enquanto estiverem com o valor
   de exemplo, os canais de contato aparecem como **"a definir"** em vez de
   publicarem um telefone que não existe.
2. Subir os MP3 em `assets/audio/`.
3. ~~`og:image` com caminho relativo~~ — **feito**. As meta tags de
   compartilhamento usam URL absoluta, então colar o link numa conversa já
   gera miniatura.

   ⚠️ **Se o site mudar de endereço** (domínio próprio, outra hospedagem),
   três lugares no `index.html` apontam para `flighbor.github.io/djrzd` e
   precisam mudar junto: `og:url`, `og:image` e o `<link rel="canonical">`.
   Esquecer disso faz a miniatura sumir e o canonical apontar para o site
   antigo — nada quebra na tela, por isso passa despercebido.

---

## Estrutura

```
.
├── index.html              página inteira
├── servir.ps1              servidor local (só desenvolvimento)
├── assets/
│   ├── css/
│   │   ├── base.css        tokens da marca, reset, tipografia, o "degrau"
│   │   ├── components.css  nav, botões, cards, player, formulário
│   │   └── sections.css    layout de cada seção
│   ├── js/
│   │   ├── config.js       ← é aqui que você mexe
│   │   ├── main.js         ponto de entrada
│   │   ├── ui.js           monta as seções, liga o player na interface
│   │   ├── player.js       motor de áudio (Web Audio + analisador)
│   │   ├── synth.js        prévia sintetizada quando falta MP3
│   │   └── viz.js          visualizadores em canvas
│   ├── img/                logos, favicon
│   └── audio/              ← seus MP3 vão aqui
└── marca/                  guia da marca original, intocado
```

---

## Decisões que valem saber

**O equalizador é de verdade.** O guia da marca diz que as 4 barras do `Z` são um
equalizador e sugere animá-las no ritmo. Então elas não são decoração: estão
ligadas a um `AnalyserNode` real. O `Z` do topo, o equalizador grande na seção de
sets e as barrinhas do player desenham o espectro do que está tocando naquele
instante. Parado, o `Z` volta a ser uma letra limpa — a marca vem antes do efeito.

**Nenhuma foto.** Você disse que ainda não tem fotos nem vídeos, então nada no
site depende disso. As capas dos sets são desenhadas em canvas na hora, a partir
do `id` da faixa — a mesma faixa gera sempre a mesma arte, e o degrau da marca é
o elemento central. O lugar da "foto do artista" é o vinil na seção Sobre, que
gira enquanto a música toca. Quando tiver fotos, dá para trocar sem refazer nada.

**Um `AudioContext` só.** Criado no primeiro clique (política de autoplay dos
navegadores), compartilhado entre o `<audio>` e o sintetizador. Por isso o
visualizador funciona igual nos dois modos.

**Acessibilidade.** Navegação por teclado, `prefers-reduced-motion` respeitado,
foco visível, textos alternativos. Atalhos: `espaço` toca/pausa,
`Shift + ←/→` troca de faixa.

---

## Pendências antes de ir pro ar

- [ ] Preencher os `« TROCAR »` em `assets/js/config.js`
- [ ] Subir os MP3 em `assets/audio/`
- [ ] Revisar a bio em `SOBRE` — escrevi um rascunho, mas a voz tem que ser sua
- [ ] Conferir os números em `NUMEROS` (estão genéricos de propósito)
- [ ] Trocar a imagem de `og:image` se quiser uma capa própria
