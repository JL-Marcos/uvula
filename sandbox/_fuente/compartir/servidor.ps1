# Servidor local del montaje: solo atiende a este equipo y no instala nada.
param([int]$Puerto = 8810, [switch]$SinAbrir)
$raiz = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'sitio')) + '\'
$tipos = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.mp4'='video/mp4'; '.glb'='model/gltf-binary'; '.txt'='text/plain; charset=utf-8' }
$srv = $null
foreach ($p in $Puerto..($Puerto + 9)) {
  $l = New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$p/")
  try { $l.Start(); $srv = $l; $Puerto = $p; break } catch { $l.Close() }
}
if (-not $srv) { Write-Host 'No se pudo iniciar: no hay un puerto libre.'; exit 1 }
$url = "http://localhost:$Puerto/montaje.html"
Write-Host "Montaje de Uvula: $url"; Write-Host 'Deja esta ventana abierta mientras lo usas. Para apagarlo, cierrala.'
if (-not $SinAbrir) { Start-Process $url }
while ($srv.IsListening) {
  $c = $srv.GetContext(); $r = $c.Response
  try {
    if (-not $c.Request.IsLocal) { $r.StatusCode = 403; continue }
    $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if (-not $rel) { $rel = 'montaje.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $raiz $rel))
    if (-not $f.StartsWith($raiz, [StringComparison]::OrdinalIgnoreCase) -or -not [IO.File]::Exists($f)) { $r.StatusCode = 404; continue }
    $n = (New-Object IO.FileInfo $f).Length; $a = [long]0; $b = $n - 1
    $t = $tipos[[IO.Path]::GetExtension($f).ToLower()]; if (-not $t) { $t = 'application/octet-stream' }
    $r.ContentType = $t; $r.AddHeader('Accept-Ranges', 'bytes'); $r.AddHeader('Cache-Control', 'no-cache')
    if ($c.Request.Headers['Range'] -match '^bytes=(\d+)-(\d*)$') {
      $a = [long]$Matches[1]; if ($Matches[2]) { $b = [Math]::Min([long]$Matches[2], $n - 1) }
      if ($a -ge $n) { $r.StatusCode = 416; $r.AddHeader('Content-Range', "bytes */$n"); continue }
      $b = [Math]::Min($b, $a + 2MB - 1)   # tramos cortos: el video no bloquea a los demas archivos
      $r.StatusCode = 206; $r.AddHeader('Content-Range', "bytes $a-$b/$n")
    }
    $r.ContentLength64 = $b - $a + 1
    $s = New-Object IO.FileStream($f, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)
    try {
      [void]$s.Seek($a, 'Begin'); $buf = New-Object byte[] 262144; $q = $b - $a + 1
      while ($q -gt 0) { $k = $s.Read($buf, 0, [int][Math]::Min($buf.Length, $q)); if ($k -le 0) { break }; $r.OutputStream.Write($buf, 0, $k); $q -= $k }
    } finally { $s.Dispose() }
  } catch { } finally { try { $r.Close() } catch { } }
}
