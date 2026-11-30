<#
  Adds a new song to the website in one go.

  1. Put the song's files in your Desktop assets folder, named like the others:
       Desktop\assets\music\NAME (audio).mp3
       Desktop\assets\videos\NAME (video).mp4
       Desktop\assets\Album covers\NAME (Album).jpg    (png also works)
  2. Run this in PowerShell from the website folder:
       powershell -ExecutionPolicy Bypass -File .\add-song.ps1
     It asks for the song name, playlist title, artist and credits.

  Or give everything at once:
       powershell -ExecutionPolicy Bypass -File .\add-song.ps1 -Name "Mass Destruction" `
         -Title "Mass Destruction" -Artist "Lotus Juice" `
         -Credits "Music: ATLUS Sound Team; Video: Someone|https://link-to-the-video"

  Separate credits with ";". A credit written as "Text: Name|https://..." makes Name a link.

  What it does:
    - copies the mp3, video and cover into the website's assets folders with clean names
    - prepares the video for web playback (no quality change)
    - syncs the video to the song automatically if they're the same length
    - adds the song (title, artist, credits) to the end of the playlist in script.js
  Your Desktop files are never changed. Add -DryRun to preview without changing anything.
#>
param(
  [string]$Name,
  [string]$Title,
  [string]$Artist,
  [string[]]$Credits,
  [switch]$DryRun
)
$ErrorActionPreference = "Stop"
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")

$site    = $PSScriptRoot
$desktop = Join-Path $env:USERPROFILE "Desktop\assets"
$hasFfmpeg = [bool](Get-Command ffmpeg -ErrorAction SilentlyContinue)

# ---- ask for anything not given ----
if (-not $Name)   { $Name   = Read-Host "Song name, as used in your file names (e.g. Mass Destruction)" }
if (-not $Title)  { $t = Read-Host "Title shown in the playlist [$Name]"; $Title = if ($t) { $t } else { $Name } }
if (-not $Artist) { $Artist = Read-Host "Artist (shown under the title)" }
if (-not $Credits) {
  Write-Host "Credits, one per line (e.g. 'Music: Shoji Meguro', or 'Video: Name|https://link'). Empty line to finish:"
  $Credits = @()
  while ($true) { $c = Read-Host " "; if (-not $c) { break }; $Credits += $c }
}
$Name = ($Name -replace '\s+', ' ').Trim()
# Credits can also be given as one text separated by ";" (e.g. "Music: A; Video: B|https://...")
$Credits = @($Credits | ForEach-Object { $_ -split ';' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })

# ---- find the files on the Desktop (names there can have extra ".mp3"s, spaces or capitals) ----
function Get-Clean([string]$s) {
  return (($s -replace '\(.*?\)', '' -replace '\.mp3', '' -replace '\s+', ' ').Trim().ToLower())
}
function Find-Asset([string]$folder, [string[]]$exts) {
  $dir = Join-Path $desktop $folder
  if (-not (Test-Path $dir)) { return $null }
  $want = Get-Clean $Name
  Get-ChildItem $dir -File | Where-Object { $exts -contains $_.Extension.ToLower() -and (Get-Clean $_.BaseName) -eq $want } | Select-Object -First 1
}
$audio = Find-Asset "music" @(".mp3")
$video = Find-Asset "videos" @(".mp4")
$cover = Find-Asset "Album covers" @(".jpg", ".jpeg", ".png", ".webp")

Write-Host ""
Write-Host "Found on your Desktop:"
Write-Host ("  song : " + $(if ($audio) { $audio.Name } else { "NOT FOUND (needed)" }))
Write-Host ("  video: " + $(if ($video) { $video.Name } else { "not found (optional)" }))
Write-Host ("  cover: " + $(if ($cover) { $cover.Name } else { "not found (optional, shows the song number)" }))
if (-not $audio) { throw "No mp3 for '$Name' in $desktop\music. Check the file name and try again." }
# Use the name exactly as written in the Desktop file (capitals included), minus extras like ".mp3" / "(audio)"
$Name = (($audio.BaseName -replace '\(.*?\)', '' -replace '\.mp3', '' -replace '\s+', ' ').Trim())
if ($Title -eq "" -or (Get-Clean $Title) -eq (Get-Clean $Name)) { if (-not $PSBoundParameters.ContainsKey("Title")) { $Title = $Name } }

# ---- sync check: same length = lock the video to the song ----
$sync = $false
if ($video -and $hasFfmpeg) {
  $aLen = [double](ffprobe -v error -show_entries format=duration -of csv=p=0 $audio.FullName)
  $vLen = [double](ffprobe -v error -show_entries format=duration -of csv=p=0 $video.FullName)
  $sync = [math]::Abs($aLen - $vLen) -lt 0.5
  Write-Host ("  lengths: song {0:N1}s, video {1:N1}s -> {2}" -f $aLen, $vLen, $(if ($sync) { "video will follow the song" } else { "video will loop" }))
}

# ---- build the playlist entry ----
function ConvertTo-JsString([string]$s) { return '"' + ($s -replace '\\', '\\' -replace '"', '\"') + '"' }
$creditParts = foreach ($c in $Credits) {
  if ($c -match '^(?<text>.+?)\|(?<url>https?://\S+)$') {
    $text = $Matches.text.Trim(); $url = $Matches.url
    $link = if ($text -match ':\s*(.+)$') { $Matches[1].Trim() } else { $text }
    "{ text: $(ConvertTo-JsString $text), link: $(ConvertTo-JsString $link), url: $(ConvertTo-JsString $url) }"
  } else { ConvertTo-JsString $c.Trim() }
}
$lines = @("  song($(ConvertTo-JsString $Title), $(ConvertTo-JsString $Name), {")
if ($sync) { $lines += "    sync: true," }
$lines += "    artist: $(ConvertTo-JsString $Artist),"
$lines += "    credits: [" + ($creditParts -join ", ") + "],"
$lines += "  }),"
$entry = $lines -join "`n"

Write-Host ""
Write-Host "Playlist entry:"
Write-Host $entry
if ($DryRun) { Write-Host "`n(Dry run: nothing was changed.)"; return }

# ---- copy files into the website ----
$music  = Join-Path $site "assets\music";  $videos = Join-Path $site "assets\videos"; $covers = Join-Path $site "assets\covers"
foreach ($d in $music, $videos, $covers) { New-Item -ItemType Directory -Force $d | Out-Null }
Copy-Item -LiteralPath $audio.FullName -Destination (Join-Path $music "$Name (audio).mp3") -Force
if ($video) {
  $dest = Join-Path $videos "$Name (video).mp4"
  if ($hasFfmpeg) {
    # move the video's index to the front so it starts playing quickly (no re-encoding)
    $tmp = Join-Path $videos "$Name (video).tmp.mp4"
    ffmpeg -hide_banner -loglevel error -y -i $video.FullName -c copy -movflags +faststart $tmp
    Move-Item -LiteralPath $tmp -Destination $dest -Force
  } else { Copy-Item -LiteralPath $video.FullName -Destination $dest -Force }
}
if ($cover) {
  $dest = Join-Path $covers "$Name (album).jpg"
  if ($cover.Extension -in ".jpg", ".jpeg") { Copy-Item -LiteralPath $cover.FullName -Destination $dest -Force }
  elseif ($hasFfmpeg) { ffmpeg -hide_banner -loglevel error -y -i $cover.FullName $dest }
  else { Write-Warning "Cover is $($cover.Extension); install FFmpeg or save it as .jpg, then copy it to $dest" }
}

# ---- add the entry to the end of the SONGS list in script.js ----
$jsPath = Join-Path $site "script.js"
$js = [IO.File]::ReadAllText($jsPath)
if ($js -match [regex]::Escape("song($(ConvertTo-JsString $Title), $(ConvertTo-JsString $Name),")) {
  Write-Warning "That song is already in script.js, so it wasn't added again (files were updated)."
} else {
  $start = $js.IndexOf("const SONGS = [")
  if ($start -lt 0) { throw "Couldn't find 'const SONGS = [' in script.js." }
  $end = $js.IndexOf("`n];", $start)
  if ($end -lt 0) { throw "Couldn't find the end of the SONGS list (a line with just '];') in script.js." }
  $nl = if ($js.Contains("`r`n")) { "`r`n" } else { "`n" }
  $insert = ($entry -replace "`n", $nl)
  if ($nl -eq "`r`n" -and $js[$end - 1] -eq "`r") { $end -= 1 }
  $js = $js.Substring(0, $end) + $nl + $insert + $js.Substring($end)
  [IO.File]::WriteAllText($jsPath, $js, (New-Object Text.UTF8Encoding $false))
}

Write-Host ""
Write-Host "Done! '$Title' is now the last song in the playlist. Refresh the website to hear it."
