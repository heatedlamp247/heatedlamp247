<#
  Removes a song from the website in one go.

  Run this in PowerShell from the website folder:
       powershell -ExecutionPolicy Bypass -File .\remove-song.ps1
  It lists the songs in the playlist; type the number (or title) of the one to remove.

  Or name it directly:
       powershell -ExecutionPolicy Bypass -File .\remove-song.ps1 -Name "Hibikase"

  What it does:
    - removes the song (and its artist + credits) from the playlist in script.js
    - deletes the website's copies of its song, video and album cover
      (add -KeepFiles to leave the files in place)
  Your Desktop assets folder is never changed, so you can add the song back later
  with add-song.ps1. Add -DryRun to preview without changing anything.
#>
param(
  [string]$Name,
  [switch]$KeepFiles,
  [switch]$DryRun,
  [switch]$Yes   # skip the "Remove it?" question
)
$ErrorActionPreference = "Stop"
$site   = $PSScriptRoot
$jsPath = Join-Path $site "script.js"
$js     = [IO.File]::ReadAllText($jsPath)

# ---- find every song("Title", "File", ...) entry inside the SONGS list ----
$listStart = $js.IndexOf("const SONGS = [")
$listEnd   = $js.IndexOf("`n];", $listStart)
if ($listStart -lt 0 -or $listEnd -lt 0) { throw "Couldn't find the SONGS list in script.js." }

# Returns the index just after the ")" that closes the "(" at $open, skipping text inside quotes
function Find-Close([string]$s, [int]$open) {
  $depth = 0; $quote = [char]0
  for ($i = $open; $i -lt $s.Length; $i++) {
    $ch = $s[$i]
    if ($quote -ne [char]0) {
      if ($ch -eq '\') { $i++; continue }
      if ($ch -eq $quote) { $quote = [char]0 }
      continue
    }
    if ($ch -eq '"' -or $ch -eq "'" -or $ch -eq '`') { $quote = $ch; continue }
    if ($ch -eq '(') { $depth++ }
    elseif ($ch -eq ')') { $depth--; if ($depth -eq 0) { return $i + 1 } }
  }
  return -1
}

$songs = @()
$rx = [regex]'song\(\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"'
foreach ($m in $rx.Matches($js, $listStart)) {
  if ($m.Index -gt $listEnd) { break }
  $lineStart = $js.LastIndexOf("`n", $m.Index) + 1
  if ($js.Substring($lineStart, $m.Index - $lineStart).Trim() -ne "") { continue } # e.g. "{ ...song(" (custom theme) - skip
  $close = Find-Close $js ($m.Index + 4)
  if ($close -lt 0) { continue }
  # include the trailing comma and the rest of that line (e.g. a comment) plus its line break
  $after = $close
  while ($after -lt $js.Length -and $js[$after] -ne "`n") { $after++ }
  if ($after -lt $js.Length) { $after++ }
  $songs += [pscustomobject]@{
    Title = $m.Groups[1].Value -replace '\\"', '"'
    File  = $m.Groups[2].Value -replace '\\"', '"'
    Start = $lineStart
    End   = $after
  }
}
if (-not $songs) { throw "No songs found in script.js." }

# ---- pick the song ----
if (-not $Name) {
  Write-Host "Songs in the playlist:"
  for ($i = 0; $i -lt $songs.Count; $i++) { Write-Host ("  {0}. {1}" -f ($i + 1), $songs[$i].Title) }
  $Name = Read-Host "Number or title of the song to remove"
}
$pick = $null
if ($Name -match '^\d+$' -and [int]$Name -ge 1 -and [int]$Name -le $songs.Count) { $pick = $songs[[int]$Name - 1] }
else { $pick = $songs | Where-Object { $_.Title -ieq $Name -or $_.File -ieq $Name } | Select-Object -First 1 }
if (-not $pick) { throw "No song called '$Name' in the playlist." }
if ($songs.Count -eq 1) { throw "That's the only song left; the playlist needs at least one." }

$files = @(
  (Join-Path $site "assets\music\$($pick.File) (audio).mp3"),
  (Join-Path $site "assets\videos\$($pick.File) (video).mp4"),
  (Join-Path $site "assets\covers\$($pick.File) (album).jpg")
) | Where-Object { Test-Path -LiteralPath $_ }
# don't delete files another playlist entry still uses
$sharedBy = $songs | Where-Object { $_ -ne $pick -and $_.File -ieq $pick.File }

Write-Host ""
Write-Host "Removing: $($pick.Title)"
Write-Host "Playlist entry:"
Write-Host ($js.Substring($pick.Start, $pick.End - $pick.Start).TrimEnd())
if ($KeepFiles -or $sharedBy) {
  Write-Host ("Files: kept" + $(if ($sharedBy) { " (another song uses the same files)" } else { "" }))
} else {
  Write-Host "Website files to delete:"; $files | ForEach-Object { Write-Host "  $_" }
  if (-not $files) { Write-Host "  (none found)" }
}
if ($DryRun) { Write-Host "`n(Dry run: nothing was changed.)"; return }

if (-not $Yes) {
  $ok = Read-Host "Remove it? (y/n)"
  if ($ok -notmatch '^(y|yes)$') { Write-Host "Cancelled. Nothing was changed."; return }
}

# ---- remove the entry from script.js ----
$js = $js.Substring(0, $pick.Start) + $js.Substring($pick.End)
[IO.File]::WriteAllText($jsPath, $js, (New-Object Text.UTF8Encoding $false))

# ---- delete the website's copies of its files ----
if (-not $KeepFiles -and -not $sharedBy) { $files | ForEach-Object { Remove-Item -LiteralPath $_ -Force } }

Write-Host ""
Write-Host "Done! '$($pick.Title)' was removed. Refresh the website to see the change."
Write-Host "(Your Desktop assets folder wasn't touched; add it back anytime with add-song.ps1.)"
