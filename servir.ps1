<#
    RZD · servir.ps1
    Servidor estático mínimo, só com o que já vem no Windows —
    nada de instalar Node ou Python.

    Existe por dois motivos:
      1. o site usa ES modules, e módulos não carregam via file://
      2. o analisador de espectro precisa de uma origem http real

    Uso:
        .\servir.ps1
        .\servir.ps1 -Porta 8080

    Pare com Ctrl+C.
#>

param(
    [int]$Porta = 5173,
    [string]$Raiz = $PSScriptRoot
)

$ErrorActionPreference = 'Stop'

$TIPOS = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'text/javascript; charset=utf-8'
    '.mjs'  = 'text/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.svg'  = 'image/svg+xml'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.webp' = 'image/webp'
    '.gif'  = 'image/gif'
    '.ico'  = 'image/x-icon'
    '.mp3'  = 'audio/mpeg'
    '.m4a'  = 'audio/mp4'
    '.mp4'  = 'video/mp4'
    '.wav'  = 'audio/wav'
    '.ogg'  = 'audio/ogg'
    '.woff' = 'font/woff'
    '.woff2'= 'font/woff2'
    '.txt'  = 'text/plain; charset=utf-8'
    '.md'   = 'text/markdown; charset=utf-8'
}

$raizPlena = [IO.Path]::GetFullPath($Raiz)

$ouvinte = [System.Net.HttpListener]::new()
$ouvinte.Prefixes.Add("http://localhost:$Porta/")
$ouvinte.Start()

Write-Host ''
Write-Host '  RZD - servidor local' -ForegroundColor Magenta
Write-Host "  http://localhost:$Porta" -ForegroundColor White
Write-Host "  servindo: $raizPlena" -ForegroundColor DarkGray
Write-Host '  Ctrl+C para parar' -ForegroundColor DarkGray
Write-Host ''

try {
    while ($ouvinte.IsListening) {

        $ctx = $ouvinte.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        try {
            $caminhoUrl = $req.Url.LocalPath
            if ($caminhoUrl -eq '/' -or [string]::IsNullOrEmpty($caminhoUrl)) {
                $caminhoUrl = '/index.html'
            }

            $relativo = $caminhoUrl.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
            $destino  = [IO.Path]::GetFullPath([IO.Path]::Combine($raizPlena, $relativo))

            # nunca servir nada fora da pasta do projeto
            if (-not $destino.StartsWith($raizPlena, [StringComparison]::OrdinalIgnoreCase)) {
                $res.StatusCode = 403
                $corpo = [Text.Encoding]::UTF8.GetBytes('403 - fora do projeto')
                $res.ContentType = 'text/plain; charset=utf-8'
                $res.ContentLength64 = $corpo.Length
                $res.OutputStream.Write($corpo, 0, $corpo.Length)
                Write-Host ("  403  " + $caminhoUrl) -ForegroundColor Red
                $res.Close()
                continue
            }

            if (-not (Test-Path -LiteralPath $destino -PathType Leaf)) {
                $res.StatusCode = 404
                $corpo = [Text.Encoding]::UTF8.GetBytes("404 - $caminhoUrl")
                $res.ContentType = 'text/plain; charset=utf-8'
                $res.ContentLength64 = $corpo.Length
                $res.OutputStream.Write($corpo, 0, $corpo.Length)
                Write-Host ("  404  " + $caminhoUrl) -ForegroundColor DarkYellow
                $res.Close()
                continue
            }

            $ext  = [IO.Path]::GetExtension($destino).ToLowerInvariant()
            $tipo = if ($TIPOS.ContainsKey($ext)) { $TIPOS[$ext] } else { 'application/octet-stream' }

            $res.ContentType = $tipo
            $res.Headers.Add('Cache-Control', 'no-store')
            $res.Headers.Add('Access-Control-Allow-Origin', '*')
            # necessário para o <audio> conseguir pular no meio da faixa
            $res.Headers.Add('Accept-Ranges', 'bytes')

            $arquivo = [IO.File]::OpenRead($destino)
            try {
                $tamanho = $arquivo.Length
                $inicio  = 0L
                $fim     = $tamanho - 1

                # Range: bytes=INICIO-FIM  (seek de áudio)
                $range = $req.Headers['Range']
                $parcial = $false
                if ($range -and $range -match 'bytes=(\d*)-(\d*)') {
                    $a = $Matches[1]
                    $b = $Matches[2]
                    if ($a -ne '') { $inicio = [long]$a }
                    if ($b -ne '') { $fim = [long]$b }
                    if ($fim -ge $tamanho) { $fim = $tamanho - 1 }
                    if ($inicio -le $fim) {
                        $parcial = $true
                        $res.StatusCode = 206
                        $res.Headers.Add('Content-Range', "bytes $inicio-$fim/$tamanho")
                    }
                }

                $quantidade = $fim - $inicio + 1
                $res.ContentLength64 = $quantidade
                $arquivo.Position = $inicio

                $buffer = [byte[]]::new(64KB)
                $restante = $quantidade
                while ($restante -gt 0) {
                    $pedir = [Math]::Min([long]$buffer.Length, $restante)
                    $lidos = $arquivo.Read($buffer, 0, $pedir)
                    if ($lidos -le 0) { break }
                    $res.OutputStream.Write($buffer, 0, $lidos)
                    $restante -= $lidos
                }

                $codigo = if ($parcial) { '206' } else { '200' }
                Write-Host ("  $codigo  " + $caminhoUrl) -ForegroundColor DarkGray
            }
            finally {
                $arquivo.Dispose()
            }
        }
        catch {
            # cliente desistiu no meio do download: normal, segue
        }
        finally {
            try { $res.Close() } catch {}
        }
    }
}
finally {
    if ($ouvinte.IsListening) { $ouvinte.Stop() }
    $ouvinte.Close()
    Write-Host ''
    Write-Host '  servidor parado' -ForegroundColor DarkGray
}
