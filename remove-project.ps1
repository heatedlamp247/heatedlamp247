<#
  Removes a project folder from the website's Projects window in one go.

  Run this in PowerShell from the website folder:
       powershell -ExecutionPolicy Bypass -File .\remove-project.ps1
  It lists the projects in both rows; type the number (or name) of the one to remove.

  Or name it directly:
       powershell -ExecutionPolicy Bypass -File .\remove-project.ps1 -Name "Sunshine Display"
  Add -Row long or -Row short to look in just one row.

  What it does:
    - removes the project from its row's list in script.js
  The website lines the row up again by itself. Your GitHub repo is never touched, so
  you can add the project back later with add-project.ps1.
  Add -DryRun to preview without changing anything.
#>
param(
  [string]$Row,    # long or short (optional)
  [string]$Name,
  [switch]$DryRun,
  [switch]$Yes     # skip the "Remove it?" question
)
$ErrorActionPreference = "Stop"
$jsPath = Join-Path $PSScriptRoot "script.js"
$js     = [IO.File]::ReadAllText($jsPath)
$crlf   = $js.Contains("`r`n")
$js     = $js.Replace("`r`n", "`n")

$rows = @(
  @{ Key = "longTerm";  Label = "Long-Term Projects" },
  @{ Key = "shortTerm"; Label = "Short-Term Projects" }
)
if ($Row) {
  switch -Regex ($Row.Trim()) {
    '^(1|l|long(-?term)?)$'  { $rows = @($rows[0]); break }
    '^(2|s|short(-?term)?)$' { $rows = @($rows[1]); break }
    default { throw "'$Row' isn't a row. Use long or short." }
  }
}

# ---- find every project("Name", "link") line in the rows ----
$start = $js.IndexOf("const PROJECTS = {")
if ($start -lt 0) { throw "Couldn't find 'const PROJECTS = {' in script.js." }
$listEnd = $js.IndexOf("`n};", $start)
$rx = [regex]'(?m)^[ \t]*project\(\s*"((?:[^"\\]|\\.)*)"\s*,\s*"(?:[^"\\]|\\.)*"\s*\)[^\n]*\n'
$projects = @()
foreach ($r in $rows) {
  $rowStart = $js.IndexOf("`n  $($r.Key): [", $start)
  if ($listEnd -lt 0 -or $rowStart -lt 0 -or $rowStart -gt $listEnd) { throw "Couldn't find the '$($r.Key)' list in script.js." }
  $rowEnd = $js.IndexOf("`n  ]", $rowStart)
  if ($rowEnd -lt 0 -or $rowEnd -gt $listEnd) { throw "Couldn't find the end of the '$($r.Key)' list in script.js." }
  foreach ($m in $rx.Matches($js, $rowStart)) {
    if ($m.Index -gt $rowEnd) { break }
    $projects += [pscustomobject]@{
      Name  = $m.Groups[1].Value -replace '\\(.)', '$1'
      Row   = $r.Label
      Start = $m.Index
      Length = $m.Length
    }
  }
}
if (-not $projects) { throw "No projects found in script.js." }

# ---- pick the project ----
if (-not $Name) {
  $lastRow = ""
  for ($i = 0; $i -lt $projects.Count; $i++) {
    if ($projects[$i].Row -ne $lastRow) { $lastRow = $projects[$i].Row; Write-Host "${lastRow}:" }
    Write-Host ("  {0}. {1}" -f ($i + 1), $projects[$i].Name)
  }
  $Name = Read-Host "Number or name of the project to remove"
}
$Name = $Name.Trim()
$found = @($projects | Where-Object { $_.Name -ieq $Name })
if ($found.Count -gt 1) { throw "More than one project is called '$Name'. Run it without -Name and pick by number." }
if ($found.Count -eq 1) { $pick = $found[0] }
elseif ($Name -match '^\d{1,4}$' -and [int]$Name -ge 1 -and [int]$Name -le $projects.Count) { $pick = $projects[[int]$Name - 1] }
else { throw "No project called '$Name' on the website." }

Write-Host ""
Write-Host "Removing from $($pick.Row): $($pick.Name)"
if ($DryRun) { Write-Host "`n(Dry run: nothing was changed.)"; return }

if (-not $Yes) {
  $ok = Read-Host "Remove it? (y/n)"
  if ($ok -notmatch '^(y|yes)$') { Write-Host "Cancelled. Nothing was changed."; return }
}

# ---- remove it from script.js ----
$js = $js.Remove($pick.Start, $pick.Length)
if ($crlf) { $js = $js.Replace("`n", "`r`n") }
[IO.File]::WriteAllText($jsPath, $js, (New-Object Text.UTF8Encoding $false))

Write-Host ""
Write-Host "Done! '$($pick.Name)' was removed. Refresh the website to see the change."
Write-Host "(Add it back anytime with add-project.ps1.)"
