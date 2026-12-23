<#
  preparar-publicacao.ps1

  Monta a pasta `publicar/` com o site pronto para subir em qualquer
  hospedagem estatica: Netlify Drop, Vercel, GitHub Pages ou FTP comum.

  Fica de fora de proposito:
    marca/          seu guia da marca original, nao precisa ir pro ar
    servir.ps1      servidor local, so serve para desenvolvimento
    README.md       documentacao do projeto
    .claude/        configuracao de ferramenta
    assets/audio/LEIA-ME.md

  Rode de novo toda vez que mexer no config.js ou subir um MP3 novo.
  A pasta e refeita do zero a cada execucao, entao nunca sobra arquivo velho.

  Uso:
    powershell -ExecutionPolicy Bypass -File preparar-publicacao.ps1
#>

param(
  [string]$Destino = 'publicar'
)

$ErrorActionPreference = 'Stop'

$raiz  = Split-Path -Parent $MyInvocation.MyCommand.Path
$saida = Join-Path $raiz $Destino

# Comeca limpo. Sem isto, um arquivo renomeado no projeto continuaria
# existindo na pasta publicada e iria pro ar junto, sem ninguem notar.
if (Test-Path $saida) {
  Remove-Item $saida -Recurse -Force -Confirm:$false
}
New-Item -ItemType Directory -Path $saida | Out-Null

Copy-Item (Join-Path $raiz 'index.html') -Destination $saida

foreach ($pasta in @('css', 'js', 'img', 'video')) {
  $de = Join-Path $raiz "assets\$pasta"
  if (Test-Path $de) {
    $para = Join-Path $saida "assets\$pasta"
    New-Item -ItemType Directory -Path $para -Force | Out-Null
    Copy-Item (Join-Path $de '*') -Destination $para -Recurse -Force
  }
}

# Audio: copia so os MP3 de verdade. O LEIA-ME.md fica para tras.
$audioDe = Join-Path $raiz 'assets\audio'
$mp3 = @()
if (Test-Path $audioDe) {
  $mp3 = @(Get-ChildItem $audioDe -Filter '*.mp3' -File)
}
if ($mp3.Count -gt 0) {
  $audioPara = Join-Path $saida 'assets\audio'
  New-Item -ItemType Directory -Path $audioPara -Force | Out-Null
  foreach ($f in $mp3) { Copy-Item $f.FullName -Destination $audioPara }
}

$arquivos = @(Get-ChildItem $saida -Recurse -File)
$pesoKB   = [math]::Round((($arquivos | Measure-Object -Property Length -Sum).Sum) / 1KB)

Write-Host ''
Write-Host "Pasta pronta: $saida" -ForegroundColor Green
Write-Host "$($arquivos.Count) arquivos, $pesoKB KB no total"
Write-Host ''

foreach ($a in $arquivos) {
  Write-Host ('  ' + $a.FullName.Substring($saida.Length + 1))
}

Write-Host ''
if ($mp3.Count -eq 0) {
  Write-Host 'Nenhum MP3 em assets/audio.' -ForegroundColor Yellow
  Write-Host 'O site vai tocar a previa sintetizada no BPM de cada set.' -ForegroundColor Yellow
} else {
  Write-Host "$($mp3.Count) MP3 incluidos." -ForegroundColor Green
}

Write-Host ''
Write-Host 'Proximo passo: arraste a pasta inteira em'
Write-Host '  https://app.netlify.com/drop'
Write-Host ''
