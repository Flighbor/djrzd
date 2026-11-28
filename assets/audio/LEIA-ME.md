# Os MP3 vão aqui

Coloque os arquivos nesta pasta e aponte o caminho em `assets/js/config.js`.

Os nomes que o `config.js` já espera hoje:

| Arquivo esperado              | Set                      |
|-------------------------------|--------------------------|
| `rzd-sessions-01.mp3`         | RZD Sessions Vol. 01     |
| `mandelao-hour.mp3`           | Mandelão Hour            |
| `depois-da-meia-noite.mp3`    | Depois da Meia-Noite     |
| `pop-nao-morreu.mp3`          | Pop Não Morreu           |
| `aquecimento.mp3`             | Aquecimento              |
| `fita-cassete.mp3`            | Fita Cassete             |

Pode usar outros nomes à vontade — só lembre de atualizar o campo `arquivo`
de cada set no `config.js`.

## Dicas de export

- **Formato:** MP3. Toca em tudo, sem pegadinha de codec.
- **Qualidade:** 128–192 kbps resolve. É prévia em site, não masterização.
- **Duração:** 3 a 5 minutos. O visitante quer ouvir a transição, não o set inteiro.
- **Peso:** mire em até ~5 MB por faixa. Acima disso o site fica lento no 4G.
- **Nome:** tudo minúsculo, sem acento e sem espaço — use hífen.
- **Volume:** normalize todos no mesmo nível, senão o visitante toma susto ao
  pular de uma faixa pra outra.

## Enquanto não tiver arquivo

Nada quebra. O site gera uma batida no BPM e no estilo do set e marca a faixa
como `PRÉVIA` no player. Assim que o MP3 aparecer no caminho certo, ele assume
o lugar sozinho.
