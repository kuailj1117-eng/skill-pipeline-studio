$vo = [System.IO.File]::ReadAllText('D:\.dsh\ungrouped\skill-pipeline\public\voiceover.md', [System.Text.Encoding]::UTF8)
$body = ($vo -split '## S01')[1]
$body = ($body -split '## 录制清单')[0]
$lines = $body -split "`n" | Where-Object { $_ -match '^>' }
$total = 0
foreach ($l in $lines) {
  $c = ($l -replace '[^\u4e00-\u9fa5]', '').Length
  $total += $c
}
Write-Host "pure narration CJK chars: $total"
foreach ($d in 96, 100, 104, 108, 112) {
  Write-Host ("  {0}s -> {1} chars/sec" -f $d, [math]::Round($total / $d, 2))
}
