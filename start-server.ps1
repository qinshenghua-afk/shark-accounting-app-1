param([int]$Port = 8765)
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$Listener.Start()
Write-Host "Shark Accounting Web App running at http://127.0.0.1:$Port/ (Ctrl+C to stop)"

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".json" = "application/json; charset=utf-8"
}

try {
  while ($true) {
    $Client = $Listener.AcceptTcpClient()
    $Stream = $Client.GetStream()
    $Reader = [System.IO.StreamReader]::new($Stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
    $ReqLine = $Reader.ReadLine()
    while ($Line = $Reader.ReadLine()) { if ($Line -eq "") { break } }

    $RelPath = "index.html"
    if ($ReqLine -match "^GET\s+/([^?\s]*)") {
      if (-not [string]::IsNullOrWhiteSpace($Matches[1])) { $RelPath = $Matches[1] }
    }
    $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $RelPath))

    if ($FullPath.StartsWith($Root) -and (Test-Path $FullPath -PathType Leaf)) {
      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLower()
      $Mime = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $Body = [System.IO.File]::ReadAllBytes($FullPath)
      $Header = "HTTP/1.1 200 OK`r`nContent-Type: $Mime`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
    } else {
      $Body = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
      $Header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain`r`nContent-Length: $($Body.Length)`r`nConnection: close`r`n`r`n"
    }
    $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Header)
    $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
    $Stream.Write($Body, 0, $Body.Length)
    $Client.Close()
  }
} finally {
  $Listener.Stop()
}
