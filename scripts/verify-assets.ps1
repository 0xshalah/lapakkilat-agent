# verify-assets.ps1
# Verifies that every runtime static asset exists in public/ and reports its pixel dimensions.
# PNG dimensions use System.Drawing. WebP dimensions are parsed from the RIFF container header
# (VP8, VP8L and VP8X variants) so no external tooling is required.
# Exit code 1 when at least one required file is missing.

[CmdletBinding()]
param(
    [string]$Root
)

$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($Root)) {
    $Root = Split-Path -Parent $PSScriptRoot
}
$Root = (Resolve-Path -LiteralPath $Root).Path

try {
    Add-Type -AssemblyName System.Drawing -ErrorAction Stop
}
catch {
    Write-Host 'WARN: System.Drawing tidak tersedia, dimensi PNG akan di-parse manual dari header IHDR.'
}

function Get-PngDimensionsFromSystemDrawing {
    param([string]$Path)
    $img = $null
    try {
        $img = [System.Drawing.Image]::FromFile($Path)
        return [pscustomobject]@{ Width = $img.Width; Height = $img.Height }
    }
    catch {
        return $null
    }
    finally {
        if ($null -ne $img) { $img.Dispose() }
    }
}

function Get-PngDimensionsFromHeader {
    param([string]$Path)
    $bytes = [System.IO.File]::ReadAllBytes($Path)
    if ($bytes.Length -lt 24) { return $null }
    if (-not ($bytes[0] -eq 0x89 -and $bytes[1] -eq 0x50 -and $bytes[2] -eq 0x4E -and $bytes[3] -eq 0x47)) { return $null }
    $w = ([int]$bytes[16] -shl 24) -bor ([int]$bytes[17] -shl 16) -bor ([int]$bytes[18] -shl 8) -bor [int]$bytes[19]
    $h = ([int]$bytes[20] -shl 24) -bor ([int]$bytes[21] -shl 16) -bor ([int]$bytes[22] -shl 8) -bor [int]$bytes[23]
    return [pscustomobject]@{ Width = $w; Height = $h }
}

function Get-PngDimensions {
    param([string]$Path)
    $dim = $null
    if ($script:HasSystemDrawing) { $dim = Get-PngDimensionsFromSystemDrawing -Path $Path }
    if ($null -eq $dim) { $dim = Get-PngDimensionsFromHeader -Path $Path }
    return $dim
}

function Get-WebpDimensions {
    param([string]$Path)
    $bytes = [System.IO.File]::ReadAllBytes($Path)
    if ($bytes.Length -lt 30) { return $null }

    $riff = [System.Text.Encoding]::ASCII.GetString($bytes, 0, 4)
    $webp = [System.Text.Encoding]::ASCII.GetString($bytes, 8, 4)
    if ($riff -ne 'RIFF' -or $webp -ne 'WEBP') { return $null }

    $chunk = [System.Text.Encoding]::ASCII.GetString($bytes, 12, 4)
    $payload = 20

    if ($chunk -eq 'VP8 ') {
        if ($bytes.Length -lt ($payload + 10)) { return $null }
        $sig = $bytes[$payload + 3]
        if ($sig -ne 0x9D) { return $null }
        $w = ([int]$bytes[$payload + 6]) -bor (([int]$bytes[$payload + 7]) -shl 8)
        $h = ([int]$bytes[$payload + 8]) -bor (([int]$bytes[$payload + 9]) -shl 8)
        $w = $w -band 0x3FFF
        $h = $h -band 0x3FFF
        return [pscustomobject]@{ Width = $w; Height = $h }
    }

    if ($chunk -eq 'VP8L') {
        if ($bytes.Length -lt ($payload + 5)) { return $null }
        if ($bytes[$payload] -ne 0x2F) { return $null }
        $b0 = [int]$bytes[$payload + 1]
        $b1 = [int]$bytes[$payload + 2]
        $b2 = [int]$bytes[$payload + 3]
        $b3 = [int]$bytes[$payload + 4]
        $bits = [int64]$b0 -bor ([int64]$b1 -shl 8) -bor ([int64]$b2 -shl 16) -bor ([int64]$b3 -shl 24)
        $w = [int](($bits -band 0x3FFF) + 1)
        $h = [int]((($bits -shr 14) -band 0x3FFF) + 1)
        return [pscustomobject]@{ Width = $w; Height = $h }
    }

    if ($chunk -eq 'VP8X') {
        if ($bytes.Length -lt ($payload + 10)) { return $null }
        $w = ([int]$bytes[$payload + 4]) -bor (([int]$bytes[$payload + 5]) -shl 8) -bor (([int]$bytes[$payload + 6]) -shl 16) + 1
        $h = ([int]$bytes[$payload + 7]) -bor (([int]$bytes[$payload + 8]) -shl 8) -bor (([int]$bytes[$payload + 9]) -shl 16) + 1
        return [pscustomobject]@{ Width = $w; Height = $h }
    }

    return $null
}

function Get-SvgDimensions {
    param([string]$Path)
    $text = [System.IO.File]::ReadAllText($Path)
    $svgTag = [regex]::Match($text, '<svg\b[^>]*>', 'IgnoreCase')
    if (-not $svgTag.Success) { return $null }
    $tag = $svgTag.Value
    $wMatch = [regex]::Match($tag, '\bwidth\s*=\s*"([0-9.]+)', 'IgnoreCase')
    $hMatch = [regex]::Match($tag, '\bheight\s*=\s*"([0-9.]+)', 'IgnoreCase')
    if ($wMatch.Success -and $hMatch.Success) {
        return [pscustomobject]@{ Width = [int][math]::Round([double]$wMatch.Groups[1].Value); Height = [int][math]::Round([double]$hMatch.Groups[1].Value) }
    }
    $vbMatch = [regex]::Match($tag, 'viewBox\s*=\s*"([^"]+)"', 'IgnoreCase')
    if ($vbMatch.Success) {
        $parts = ($vbMatch.Groups[1].Value -split '[\s,]+') | Where-Object { $_ -ne '' }
        if ($parts.Count -eq 4) {
            return [pscustomobject]@{ Width = [int][math]::Round([double]$parts[2]); Height = [int][math]::Round([double]$parts[3]) }
        }
    }
    return $null
}

function Get-IcoDimensions {
    param([string]$Path)
    $bytes = [System.IO.File]::ReadAllBytes($Path)
    if ($bytes.Length -lt 22) { return $null }
    if ($bytes[0] -ne 0 -or $bytes[1] -ne 0 -or $bytes[2] -ne 1 -or $bytes[3] -ne 0) { return $null }
    $count = [int]$bytes[4] -bor (([int]$bytes[5]) -shl 8)
    $sizes = @()
    for ($i = 0; $i -lt [math]::Min($count, 8); $i++) {
        $off = 6 + ($i * 16)
        if ($off + 1 -ge $bytes.Length) { break }
        $w = [int]$bytes[$off]
        $h = [int]$bytes[$off + 1]
        if ($w -eq 0) { $w = 256 }
        if ($h -eq 0) { $h = 256 }
        $sizes += ('{0}x{1}' -f $w, $h)
    }
    if ($sizes.Count -eq 0) { return $null }
    return ($sizes | Select-Object -Unique) -join ' '
}

$script:HasSystemDrawing = $false
try { [void][System.Drawing.Image, System.Drawing, Version = 0.0.0.0, Culture = neutral, PublicKeyToken = b03f5f7f11d50a3a]; $script:HasSystemDrawing = $true } catch { $script:HasSystemDrawing = $false }

# path (relative to repo root) -> expected dimension | $null when not asserted
$expectedFiles = [ordered]@{
    'public/assets/images/bazaar-table-clean-16x9.webp'              = '1600x900'
    'public/assets/images/bazaar-table-annotated-plate.webp'         = $null
    'public/assets/items/item-01-keyboard.webp'                      = $null
    'public/assets/items/item-02-desk-lamp.webp'                     = $null
    'public/assets/items/item-03-book-rack.webp'                     = $null
    'public/assets/items/item-04-helmet.webp'                        = $null
    'public/assets/items/item-05-canvas-tote.webp'                   = $null
    'public/assets/svg/lapakkilat-lockup-horizontal-dark.svg'        = $null
    'public/assets/svg/lapakkilat-lockup-horizontal-light.svg'       = $null
    'public/assets/svg/lapakkilat-mark-dark.svg'                     = $null
    'public/assets/svg/lapakkilat-mark-light.svg'                    = $null
    'public/assets/svg/simulated-qris-bazar-kemang.svg'              = $null
    'public/assets/svg/carbon-hairline-grid.svg'                     = $null
    'public/assets/svg/chalk-hairline-grid.svg'                      = $null
    'public/assets/svg/system-topology-architecture.svg'             = $null
    'public/assets/svg/closed-loop-pipeline-diagram.svg'             = $null
    'public/assets/svg/concession-ladder-diagram.svg'                = $null
    'public/assets/svg/scene-bounding-boxes-overlay.svg'             = $null
    'public/assets/svg/tool-boundary-matrix.svg'                     = $null
    'public/assets/svg/saas-landing-architecture-flow.svg'           = $null
    'public/assets/svg/saas-dashboard-layout-blueprint.svg'          = $null
    'public/assets/og/og-card-wa-link-preview-1200x630.png'          = '1200x630'
    'public/favicon.ico'                                             = $null
    'public/android-chrome-192x192.png'                              = '192x192'
    'public/android-chrome-512x512.png'                              = '512x512'
    'public/apple-touch-icon-180x180.png'                            = '180x180'
    'public/site.webmanifest'                                        = $null
}

$rows = @()
$missing = @()
$mismatched = @()
$totalBytes = 0

foreach ($rel in $expectedFiles.Keys) {
    $full = Join-Path $Root ($rel -replace '/', [System.IO.Path]::DirectorySeparatorChar)

    if (-not (Test-Path -LiteralPath $full -PathType Leaf)) {
        $rows += [pscustomobject]@{ Path = $rel; Dimensions = '-'; Status = 'TIDAK ADA' }
        $missing += $rel
        continue
    }

    $item = Get-Item -LiteralPath $full
    $totalBytes += $item.Length

    $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
    $dims = $null
    switch ($ext) {
        '.png'  { $dims = Get-PngDimensions -Path $full }
        '.webp' { $dims = Get-WebpDimensions -Path $full }
        '.svg'  { $dims = Get-SvgDimensions -Path $full }
        '.ico'  { $dims = Get-IcoDimensions -Path $full }
        default { $dims = $null }
    }

    if ($null -eq $dims) {
        $dimText = 'n/a'
    }
    elseif ($dims -is [string]) {
        $dimText = $dims
    }
    else {
        $dimText = '{0}x{1}' -f $dims.Width, $dims.Height
    }

    $expected = $expectedFiles[$rel]
    if ($null -ne $expected -and $dimText -ne $expected) {
        $mismatched += ('{0} (harap {1})' -f $rel, $expected)
    }

    $rows += [pscustomobject]@{ Path = $rel; Dimensions = $dimText; Status = 'OK' }
}

$width = ($rows | ForEach-Object { $_.Path.Length } | Measure-Object -Maximum).Maximum

Write-Host ''
Write-Host ('ASSET RUNTIME LAPAKKILAT-AGENT | root: {0}' -f $Root)
Write-Host ('-' * ($width + 34))
Write-Host (('{0,-' + $width + '}  {1,-12}  {2}') -f 'PATH', 'DIMENSI', 'STATUS')
Write-Host ('-' * ($width + 34))

foreach ($row in $rows) {
    $color = if ($row.Status -eq 'OK') { 'Green' } else { 'Red' }
    Write-Host (('{0,-' + $width + '}  {1,-12}  {2}') -f $row.Path, $row.Dimensions, $row.Status) -ForegroundColor $color
}

Write-Host ('-' * ($width + 34))
Write-Host ('TOTAL: {0} file | {1:N2} KB | {2:N2} MB' -f $rows.Count, ($totalBytes / 1KB), ($totalBytes / 1MB))

$oversize = Get-ChildItem -LiteralPath (Join-Path $Root 'public') -Recurse -File | Where-Object { $_.Length -gt 1MB }
if ($oversize) {
    Write-Host 'PERINGATAN: ada file di public/ yang lebih besar dari 1 MB:' -ForegroundColor Yellow
    foreach ($f in $oversize) {
        Write-Host ('  {0} ({1:N2} MB)' -f ($f.FullName.Substring($Root.Length + 1)), ($f.Length / 1MB)) -ForegroundColor Yellow
    }
}
else {
    Write-Host 'Batas ukuran: OK (tidak ada file > 1 MB di public/)'
}

if ($mismatched.Count -gt 0) {
    Write-Host 'PERINGATAN: dimensi tidak sesuai ekspektasi:' -ForegroundColor Yellow
    foreach ($m in $mismatched) { Write-Host ('  {0}' -f $m) -ForegroundColor Yellow }
}

if ($missing.Count -gt 0) {
    Write-Host ('GAGAL: {0} file tidak ada' -f $missing.Count) -ForegroundColor Red
    foreach ($m in $missing) { Write-Host ('  MISSING -> {0}' -f $m) -ForegroundColor Red }
    exit 1
}

Write-Host 'OK: semua aset wajib tersedia'
exit 0
