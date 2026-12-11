<#
  Adds a project folder to the website's Projects window in one go.

  Run this in PowerShell from the website folder:
       powershell -ExecutionPolicy Bypass -File .\add-project.ps1
  It asks which row (long-term or short-term), the project's name and its link.

  Or give everything at once:
       powershell -ExecutionPolicy Bypass -File .\add-project.ps1 -Row short `
         -Name "Sunshine Display" -Url "https://github.com/heatedlamp247/sunshine-display"

  What it does:
    - adds the project to the end of that row's list in script.js
  The website lines the row up by itself, however many projects are in it.
  Add -DryRun to preview without changing anything.
#>
param(
  [string]$Row,    # long or short
  [string]$Name,
  [string]$Url,
  [switch]$DryRun
)
$ErrorActionPreference = "Stop"
$jsPath = Join-Path $PSScriptRoot "script.js"
$js     = [IO.File]::ReadAllText($jsPath)
$crlf   = $js.Contains("`r`n")
$js     = $js.Replace("`r`n", "`n")

# ---- ask for anything not given ----
if (-not $Row) {
  Write-Host "Which row?"
  Write-Host "  1. Long-Term Projects"
  Write-Host "  2. Short-Term Projects"
  $Row = Read-Host "1 or 2"
}
switch -Regex ($Row.Trim()) {
  '^(1|l|long(-?term)?)$'  { $key = "longTerm";  $label = "Long-Term Projects" }
  '^(2|s|short(-?term)?)$' { $key = "shortTerm"; $label = "Short-Term Projects" }
  default { throw "'$Row' isn't a row. Use long or short." }
}
if (-not $Name) { $Name = Read-Host "Project name (shown under the folder)" }
if (-not $Url)  { $Url  = Read-Host "Link (e.g. https://github.com/heatedlamp247/my-project)" }
$Name = ($Name -replace '\s+', ' ').Trim()
$Url  = $Url.Trim()
if (-not $Name) { throw "The project needs a name." }
if (-not $Url)  { throw "The project needs a link." }
if ($Url -notmatch '^https?://') { $Url = "https://$Url" }
if ($Url -notmatch '^https?://[^\s/]+\.[^\s]+$') { throw "'$Url' doesn't look like a link." }

# ---- find the row's list in script.js ----
$start = $js.IndexOf("const PROJECTS = {")
if ($start -lt 0) { throw "Couldn't find 'const PROJECTS = {' in script.js." }
$listEnd = $js.IndexOf("`n};", $start)
$rowStart = $js.IndexOf("`n  ${key}: [", $start)
if ($listEnd -lt 0 -or $rowStart -lt 0 -or $rowStart -gt $listEnd) { throw "Couldn't find the '$key' list in script.js." }
$rowEnd = $js.IndexOf("`n  ]", $rowStart)   # the line that closes the list
if ($rowEnd -lt 0 -or $rowEnd -gt $listEnd) { throw "Couldn't find the end of the '$key' list in script.js." }

# ---- build the entry ----
function ConvertTo-JsString([string]$s) { return '"' + ($s -replace '\\', '\\' -replace '"', '\"') + '"' }
$jsName = ConvertTo-JsString $Name
$entry  = "    project($jsName, $(ConvertTo-JsString $Url)),"

$all = $js.Substring($start, $listEnd - $start)
if ($all -match ('(?im)^[ \t]*project\(\s*' + [regex]::Escape($jsName) + '\s*,')) { throw "A project called '$Name' is already on the website." }

Write-Host ""
Write-Host "Adding to ${label}:"
Write-Host $entry
if ($DryRun) { Write-Host "`n(Dry run: nothing was changed.)"; return }

# ---- add it to the end of the row ----
$before = $js.Substring(0, $rowEnd)
if ($before.TrimEnd().EndsWith(")")) { $before = $before.TrimEnd() + "," }  # last project was missing its comma
$js = $before + "`n" + $entry + $js.Substring($rowEnd)
if ($crlf) { $js = $js.Replace("`n", "`r`n") }
[IO.File]::WriteAllText($jsPath, $js, (New-Object Text.UTF8Encoding $false))

Write-Host ""
Write-Host "Done! '$Name' is now in $label. Refresh the website to see it."
