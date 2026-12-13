<#
.SYNOPSIS
  Guardrail statis untuk LapakKilat-Agent.

.DESCRIPTION
  Memindai pelanggaran aturan visual dan keamanan yang tidak bisa ditangkap
  TypeScript, lalu mencetak ringkasan PASS/FAIL per aturan.
  Exit code 1 bila ada minimal satu pelanggaran, 0 bila bersih.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\guardrail.ps1

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\guardrail.ps1 -Root C:\path\ke\repo
#>

[CmdletBinding()]
param(
  [string]$Root
)

$ErrorActionPreference = "Stop"

if (-not $Root) {
  $Root = Split-Path -Parent $PSCommandPath
  $Root = Split-Path -Parent $Root
}
if (-not (Test-Path -LiteralPath $Root)) {
  Write-Host "Root tidak ditemukan: $Root" -ForegroundColor Red
  exit 1
}
$Root = [System.IO.Path]::GetFullPath((Resolve-Path -LiteralPath $Root).Path)

$SourceExtensions = @(".ts", ".tsx", ".json", ".css")
$DASH_PATTERN = "[" + [char]0x2014 + [char]0x2013 + "]"
$script:RuleResults = @()
$script:TotalViolations = 0
$script:ScannedFiles = 0

function Get-RelPath {
  param([string]$FullPath)
  $prefix = $Root.TrimEnd("\") + "\"
  if ($FullPath.StartsWith($prefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    return $FullPath.Substring($prefix.Length)
  }
  return $FullPath
}

function Get-FilesUnder {
  param(
    [string]$Path,
    [string[]]$Extensions
  )
  if (-not (Test-Path -LiteralPath $Path)) { return @() }
  $item = Get-Item -LiteralPath $Path
  if (-not $item.PSIsContainer) {
    if ($Extensions -contains $item.Extension.ToLowerInvariant()) { return @($item.FullName) }
    return @()
  }
  return @(
    Get-ChildItem -LiteralPath $Path -Recurse -File -ErrorAction SilentlyContinue |
      Where-Object { $Extensions -contains $_.Extension.ToLowerInvariant() } |
      ForEach-Object { $_.FullName }
  )
}

function Find-InFiles {
  param(
    [string[]]$Files,
    [string]$Pattern,
    [ValidateSet("Simple", "Regex")]
    [string]$Kind = "Simple"
  )
  $findings = @()
  foreach ($file in $Files) {
    $text = $null
    try {
      $text = Get-Content -LiteralPath $file -Raw -Encoding UTF8 -ErrorAction Stop
    } catch {
      continue
    }
    if ($null -eq $text) { continue }
    $lines = $text -split "`r?`n"
    for ($i = 0; $i -lt $lines.Length; $i++) {
      $line = $lines[$i]
      $hit = $false
      if ($Kind -eq "Simple") {
        $hit = $line.IndexOf($Pattern, [System.StringComparison]::OrdinalIgnoreCase) -ge 0
      } else {
        $hit = [System.Text.RegularExpressions.Regex]::IsMatch($line, $Pattern)
      }
      if ($hit) {
        $snippet = $line.Trim()
        if ($snippet.Length -gt 140) { $snippet = $snippet.Substring(0, 140) + "..." }
        $findings += [pscustomobject]@{
          File    = (Get-RelPath $file)
          Line    = ($i + 1)
          Snippet = $snippet
        }
      }
    }
  }
  return @($findings)
}

function Add-RuleResult {
  param(
    [string]$Id,
    [string]$Name,
    [object[]]$Findings,
    [string[]]$Info,
    [bool]$IsInfoOnly = $false
  )
  $count = @($Findings).Count
  $status = "PASS"
  if ($IsInfoOnly) {
    $status = "INFO"
  } elseif ($count -gt 0) {
    $status = "FAIL"
    $script:TotalViolations += $count
  }
  $script:RuleResults += [pscustomobject]@{
    Id       = $Id
    Name     = $Name
    Status   = $status
    Count    = $count
    Info     = @($Info)
    Findings = @($Findings)
  }
}

function Test-TailwindGridColumns {
  param([int[]]$Columns)
  $configPath = Join-Path $Root "tailwind.config.ts"
  if (-not (Test-Path -LiteralPath $configPath)) {
    return @{ Found = $false; Reason = "tailwind.config.ts tidak ada" }
  }
  $raw = Get-Content -LiteralPath $configPath -Raw -Encoding UTF8
  $missing = @()
  foreach ($column in $Columns) {
    $pattern = "['""]?" + $column + "['""]?\s*:\s*['""]repeat\(" + $column
    if (-not [System.Text.RegularExpressions.Regex]::IsMatch($raw, $pattern)) {
      $missing += $column
    }
  }
  if ($missing.Count -eq 0) {
    return @{ Found = $true; Reason = "gridTemplateColumns untuk kolom " + ($Columns -join ", ") + " terdaftar di tailwind.config.ts" }
  }
  return @{
    Found  = $false
    Reason = "kolom tidak terdaftar di tailwind.config.ts: " + ($missing -join ", ")
  }
}

Write-Host ""
Write-Host "LapakKilat-Agent guardrail" -ForegroundColor Cyan
Write-Host "Root: $Root"
Write-Host ""

# ---------------------------------------------------------------------------
# Kumpulan file
# ---------------------------------------------------------------------------

$srcRoot = Join-Path $Root "src"
$allSrcFiles = @(Get-FilesUnder -Path $srcRoot -Extensions $SourceExtensions)
$script:ScannedFiles = $allSrcFiles.Count

$storefrontComponentDir = Join-Path $Root "src\components\app\storefront"
$buyerRouteDir = Join-Path $Root "src\app\s"
$storefrontJson = Join-Path $Root "src\content\storefront.id.json"
$apiStorefrontDir = Join-Path $Root "src\app\api\storefront"
$apiDealsDir = Join-Path $Root "src\app\api\deals"
$appComponentDir = Join-Path $Root "src\components\app"

# ---------------------------------------------------------------------------
# R1: rounded-full
# ---------------------------------------------------------------------------

$r1 = Find-InFiles -Files $allSrcFiles -Pattern "rounded-full" -Kind Simple
$r1Info = @("Dipindai $($script:ScannedFiles) file di src (ts, tsx, json, css).")
Add-RuleResult -Id "R1" -Name "Tidak ada rounded-full di src" -Findings $r1 -Info $r1Info

# ---------------------------------------------------------------------------
# R2: em dash U+2014 dan en dash U+2013
# ---------------------------------------------------------------------------

$r2 = Find-InFiles -Files $allSrcFiles -Pattern $DASH_PATTERN -Kind Regex
$r2Info = @("Karakter yang dilarang: U+2014 (em dash) dan U+2013 (en dash).")
Add-RuleResult -Id "R2" -Name "Tidak ada em dash / en dash di src" -Findings $r2 -Info $r2Info

# ---------------------------------------------------------------------------
# R3: #CCFF00 pada jalur storefront (latar terang)
# ---------------------------------------------------------------------------

$r3Files = @()
$r3Missing = @()
foreach ($path in @($storefrontComponentDir, $buyerRouteDir)) {
  $found = @(Get-FilesUnder -Path $path -Extensions $SourceExtensions)
  if ($found.Count -eq 0) { $r3Missing += (Get-RelPath $path) }
  $r3Files += $found
}
$r3 = Find-InFiles -Files $r3Files -Pattern "#ccff00" -Kind Simple
$r3Info = @()
if ($r3Files.Count -eq 0) {
  $r3Info += "Scope belum ada atau kosong: " + ($r3Missing -join ", ")
} else {
  $r3Info += "Memindai $($r3Files.Count) file di src\components\app\storefront dan src\app\s."
}
if ($r3Missing.Count -gt 0 -and $r3Files.Count -gt 0) {
  $r3Info += "Sebagian scope belum ada: " + ($r3Missing -join ", ")
}
Add-RuleResult -Id "R3" -Name "Tidak ada #CCFF00 di jalur storefront /s" -Findings $r3 -Info $r3Info

# ---------------------------------------------------------------------------
# R4: floorPriceIdr / floor_price di jalur publik
# ---------------------------------------------------------------------------

$r4Files = @()
$r4Missing = @()
$r4Scopes = @(
  @{ Path = $storefrontComponentDir; Label = "src\components\app\storefront" },
  @{ Path = $buyerRouteDir; Label = "src\app\s" },
  @{ Path = $storefrontJson; Label = "src\content\storefront.id.json" },
  @{ Path = $apiStorefrontDir; Label = "src\app\api\storefront" },
  @{ Path = $apiDealsDir; Label = "src\app\api\deals" }
)
foreach ($scope in $r4Scopes) {
  $found = @(Get-FilesUnder -Path $scope.Path -Extensions $SourceExtensions)
  if ($found.Count -eq 0) { $r4Missing += $scope.Label }
  $r4Files += $found
}
$r4 = Find-InFiles -Files $r4Files -Pattern "floorPriceIdr|floor_price" -Kind Regex
$r4Info = @()
if ($r4Missing.Count -gt 0) {
  $r4Info += "Scope belum ada: " + ($r4Missing -join ", ")
}
if ($r4Files.Count -gt 0) {
  $r4Info += "Memindai $($r4Files.Count) file pada 5 scope publik."
}
Add-RuleResult -Id "R4" -Name "Floor price tidak bocor ke jalur publik" -Findings $r4 -Info $r4Info

# ---------------------------------------------------------------------------
# R5: grid-cols-20 / grid-cols-24
# ---------------------------------------------------------------------------

$r5Files = @(Get-FilesUnder -Path $appComponentDir -Extensions $SourceExtensions)
$r5 = Find-InFiles -Files $r5Files -Pattern "grid-cols-(20|24)\b" -Kind Regex
$r5Info = @()
$usedColumns = @()
foreach ($finding in $r5) {
  foreach ($match in [System.Text.RegularExpressions.Regex]::Matches($finding.Snippet, "grid-cols-(20|24)\b")) {
    $value = [int]$match.Groups[1].Value
    if (-not ($usedColumns -contains $value)) { $usedColumns += $value }
  }
}
$r5IsInfoOnly = $false
if (@($r5).Count -eq 0) {
  $r5Info += "Tidak ada pemakaian grid-cols-20 atau grid-cols-24 di src\components\app."
} else {
  $config = Test-TailwindGridColumns -Columns $usedColumns
  if ($config.Found) {
    $r5IsInfoOnly = $true
    $r5Info += "INFO: $($config.Reason). Pemakaian diizinkan, bukan pelanggaran."
  } else {
    $r5Info += "FAIL: $($config.Reason). Tambahkan gridTemplateColumns 20/24 ke tailwind.config.ts."
  }
  $r5Info += "Pemakaian ditemukan di $(@($r5).Count) baris."
}
Add-RuleResult -Id "R5" -Name "grid-cols-20 / grid-cols-24 terdaftar di Tailwind" -Findings $r5 -Info $r5Info -IsInfoOnly $r5IsInfoOnly

# ---------------------------------------------------------------------------
# R6: file wajib
# ---------------------------------------------------------------------------

$requiredFiles = @(
  "package.json",
  "src\app\layout.tsx",
  "src\app\page.tsx",
  "public\assets\images\bazaar-table-clean-16x9.webp",
  "public\site.webmanifest"
)
$r6 = @()
foreach ($relative in $requiredFiles) {
  $full = Join-Path $Root $relative
  if (-not (Test-Path -LiteralPath $full)) {
    $r6 += [pscustomobject]@{
      File    = $relative
      Line    = 0
      Snippet = "File wajib tidak ditemukan"
    }
  }
}
$r6Info = @("Diperiksa $($requiredFiles.Count) file wajib.")
Add-RuleResult -Id "R6" -Name "File wajib tersedia" -Findings $r6 -Info $r6Info

# ---------------------------------------------------------------------------
# Laporan
# ---------------------------------------------------------------------------

foreach ($rule in $script:RuleResults) {
  $label = "[{0}] {1} {2}" -f $rule.Status, $rule.Id, $rule.Name
  switch ($rule.Status) {
    "PASS" { Write-Host $label -ForegroundColor Green }
    "FAIL" { Write-Host $label -ForegroundColor Red }
    "INFO" { Write-Host $label -ForegroundColor Yellow }
  }
  if ($rule.Status -eq "FAIL") {
    Write-Host ("       pelanggaran: " + $rule.Count)
  }
  foreach ($line in $rule.Info) {
    Write-Host ("       " + $line) -ForegroundColor DarkGray
  }
  $shown = 0
  foreach ($finding in $rule.Findings) {
    if ($shown -ge 15) {
      Write-Host ("       ... dan " + ($rule.Count - $shown) + " temuan lain") -ForegroundColor DarkGray
      break
    }
    if ($finding.Line -gt 0) {
      Write-Host ("       {0}:{1}  {2}" -f $finding.File, $finding.Line, $finding.Snippet) -ForegroundColor DarkGray
    } else {
      Write-Host ("       {0}" -f $finding.File) -ForegroundColor DarkGray
    }
    $shown += 1
  }
  Write-Host ""
}

Write-Host ("Total pelanggaran: " + $script:TotalViolations)
if ($script:TotalViolations -gt 0) {
  Write-Host "Hasil: FAIL" -ForegroundColor Red
  exit 1
}
Write-Host "Hasil: PASS" -ForegroundColor Green
exit 0
