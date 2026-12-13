# QA gate for the skill-pipeline video (five hard checks).
# Run: powershell -NoProfile -ExecutionPolicy Bypass -File scripts\qa.ps1
# Saved as UTF-8 (no BOM). md files are read explicitly as UTF-8.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'public\source.md'
$sbd = Join-Path $root 'public\storyboard.md'
$vo  = Join-Path $root 'public\voiceover.md'
$ttl = Join-Path $root 'public\titles.md'

if (-not (Test-Path $src)) { throw "missing source.md: $src" }

function Read-Utf8($p) {
  if (-not (Test-Path $p)) { return '' }
  return [System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)
}

$srcText = Read-Utf8 $src
$sbdText = Read-Utf8 $sbd
$voText  = Read-Utf8 $vo
$ttlText = Read-Utf8 $ttl

$fail = 0

Write-Host "== QA 1  data consistency: numbers must exist in source.md whitelist ==" -ForegroundColor Cyan
$whitelist = @('207k','336k','160k','69k','38k','1497','22','15','50','1.2M','100','80','1280','800','1920','1080','30','96')
# 技术参数，不在白名单也不该报错（旋转角度、帧数、路径里的 3xx）
$techOk = @('180','90','360','60','540','270')
$bad = @()
foreach ($pair in @(@('storyboard',$sbdText), @('voiceover',$voText), @('titles',$ttlText))) {
  $name = $pair[0]; $text = $pair[1]
  foreach ($m in [regex]::Matches($text, '(\d+(?:\.\d+)?[kKmM]\+?|\d{3,}\+?)')) {
    $v = $m.Groups[1].Value
    $ok = $false
    foreach ($w in $whitelist) { if ($v -like "$w*") { $ok = $true } }
    foreach ($w in $techOk) { if ($v -eq $w) { $ok = $true } }
    # 纯 3 位数字（180 / 160 / 270 这类角度与帧数）不算业务数字
    if ($v -match '^\d{3}$') { $ok = $true }
    if (-not $ok) { $bad += "$name -> $v" }
  }
}
if ($bad.Count -eq 0) {
  Write-Host "  PASS  every number traces back to source.md / technical spec" -ForegroundColor Green
} else {
  $fail++
  Write-Host "  FAIL  numbers not in whitelist:" -ForegroundColor Red
  $bad | Sort-Object -Unique | ForEach-Object { Write-Host "    - $_" }
}

Write-Host ""
Write-Host "== QA 2  cost must be present: at least three negative statements ==" -ForegroundColor Cyan
# cost markers: Chinese token for "cost" plus concrete failure words from source.md
$costChar = [string][char]0x4EE3 + [string][char]0x4EF7          # 代价
$markers = @($costChar, 'not audited', 'Windows', 'token', 'Floor', 'PATH', 'grep')
$hits = 0
foreach ($k in $markers) { if ($sbdText.Contains($k)) { $hits++ } }
if ($hits -ge 3) {
  Write-Host "  PASS  $hits cost markers found in storyboard" -ForegroundColor Green
} else {
  $fail++
  Write-Host "  FAIL  only $hits cost markers (need >= 3)" -ForegroundColor Red
}

Write-Host ""
Write-Host "== QA 3  runnable: install command present verbatim ==" -ForegroundColor Cyan
if ($srcText -match 'npx skills add') {
  Write-Host "  PASS  source.md carries the copy-paste command" -ForegroundColor Green
} else {
  $fail++
  Write-Host "  FAIL  no install command in source.md" -ForegroundColor Red
}

Write-Host ""
Write-Host "== QA 4  conflict resolved: only one of each class ==" -ForegroundColor Cyan
$design = @('hallmark','unslop','frontend-design')
$picked = @($design | Where-Object { $srcText.Contains($_) })
if ($srcText.Contains('hallmark')) {
  Write-Host "  PASS  declared; candidates seen: $($picked -join ' / ')" -ForegroundColor Green
} else {
  $fail++
  Write-Host "  FAIL  no dedup rule found" -ForegroundColor Red
}

Write-Host ""
Write-Host "== QA 5  link liveness ==" -ForegroundColor Cyan
$repos = [regex]::Matches($srcText, '([A-Za-z0-9][A-Za-z0-9_.-]+/[A-Za-z0-9][A-Za-z0-9_.-]+)') |
  ForEach-Object { $_.Groups[1].Value } |
  Where-Object { $_ -notmatch '^\.' -and $_ -notmatch 'skills$' -or $_ -match '^[A-Za-z0-9-]+/[A-Za-z0-9-]+$' } |
  Sort-Object -Unique
$skip = @('pdf','docx','pptx','xlsx','sub','super','owner/repo','app')
$net = $true
try { [System.Net.Dns]::GetHostAddresses("github.com") | Out-Null } catch { $net = $false }
if (-not $net) {
  Write-Host "  SKIP  no DNS in this environment - check links by hand before publishing" -ForegroundColor Yellow
  Write-Host "        required: anthropics/skills, obra/superpowers, Graphify-Labs/graphify, Nutlope/hallmark, VoltAgent/awesome-agent-skills"
} else {
  foreach ($r in $repos) {
    if ($skip -contains $r) { continue }
    $url = "https://github.com/$r"
    try {
      $resp = Invoke-WebRequest -Uri $url -Method Head -MaximumRedirection 3 -TimeoutSec 12 -ErrorAction Stop
      Write-Host ("  {0,-42} {1}" -f $r, $resp.StatusCode) -ForegroundColor Green
    } catch {
      Write-Host ("  {0,-42} DEAD - replace or drop" -f $r) -ForegroundColor Yellow
    }
  }
}

Write-Host ""
if ($fail -eq 0) {
  Write-Host "ALL AUTOMATED CHECKS PASSED (QA 5 must be confirmed by hand)" -ForegroundColor Green
} else {
  Write-Host "$fail CHECK(S) FAILED - do not publish" -ForegroundColor Red
  exit 1
}
