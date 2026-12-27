param(
    [Parameter(Mandatory = $false)]
    [string]$SprintName = "Sprint1.0"
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$backupsDir = Join-Path $projectRoot "backups"
if (-not (Test-Path $backupsDir)) {
    New-Item -ItemType Directory -Path $backupsDir -Force | Out-Null
}

$zipName = "VellumNine_Pre_${SprintName}_Backup.zip"
$zipPath = Join-Path $backupsDir $zipName
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}

$excludedNames = @("node_modules", "dist", "build", ".gradle", "backups", ".vite")
$items = Get-ChildItem -Path $projectRoot -Force | Where-Object {
    $excludedNames -notcontains $_.Name
}

if ($items.Count -eq 0) {
    Write-Output "Workspace has no files to archive yet."
    exit 0
}

$tempStage = Join-Path ([System.IO.Path]::GetTempPath()) ("VellumNineBackup_" + [System.Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $tempStage -Force | Out-Null

try {
    foreach ($item in $items) {
        Copy-Item -Path $item.FullName -Destination (Join-Path $tempStage $item.Name) -Recurse -Force
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::CreateFromDirectory($tempStage, $zipPath, [System.IO.Compression.CompressionLevel]::Optimal, $false)
    $fileInfo = Get-Item $zipPath
    Write-Output "Backup created: $($fileInfo.FullName) ($($fileInfo.Length) bytes)"
}
finally {
    if (Test-Path $tempStage) {
        Remove-Item $tempStage -Recurse -Force
    }
}
