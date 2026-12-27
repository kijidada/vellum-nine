param(
    [Parameter(Mandatory = $false)]
    [ValidateSet("preview", "dev")]
    [string]$Mode = "preview",

    [Parameter(Mandatory = $false)]
    [int]$Port = 4173,

    [Parameter(Mandatory = $false)]
    [switch]$Rebuild,

    [Parameter(Mandatory = $false)]
    [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

Write-Host ""
Write-Host "=== Vellum Nine Local Launcher ===" -ForegroundColor Cyan

# Ensure Node.js and npm.cmd are available
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js is not installed or not in PATH. Install Node.js LTS from https://nodejs.org/"
    exit 1
}

$npmBin = if (Get-Command npm.cmd -ErrorAction SilentlyContinue) { "npm.cmd" } else { "npm" }

# Install dependencies if missing
if (-not (Test-Path (Join-Path $projectRoot "node_modules"))) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    & $npmBin install
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

# Build production bundle for preview mode if missing or requested
if ($Mode -eq "preview") {
    $distIndex = Join-Path $projectRoot "dist\index.html"
    if ($Rebuild -or -not (Test-Path $distIndex)) {
        Write-Host "Building production bundle (same output deployed to GitHub Pages)..." -ForegroundColor Yellow
        & $npmBin run build
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    }
}

# Detect local Wi-Fi/LAN IPv4 address for phone & iPad testing
$lanIp = $null
try {
    $lanIp = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
        Where-Object {
            $_.IPAddress -notlike "127.*" -and
            $_.IPAddress -notlike "169.254.*" -and
            $_.PrefixOrigin -ne "WellKnown"
        } |
        Select-Object -First 1 -ExpandProperty IPAddress
} catch {
    $lanIp = $null
}

$localUrl = "http://localhost:$Port/"
Write-Host ""
Write-Host "  Mode     : $Mode" -ForegroundColor Green
Write-Host "  Desktop  : $localUrl" -ForegroundColor Green
if ($lanIp) {
    Write-Host "  Phone/iPad (same Wi-Fi): http://${lanIp}:$Port/" -ForegroundColor Green
}
Write-Host ""
Write-Host "Press Ctrl+C to stop the server." -ForegroundColor DarkGray
Write-Host ""

if (-not $NoBrowser) {
    Start-Job -ScriptBlock {
        param($url)
        Start-Sleep -Milliseconds 1400
        Start-Process $url
    } -ArgumentList $localUrl | Out-Null
}

if ($Mode -eq "dev") {
    & $npmBin run dev -- --host 0.0.0.0 --port $Port
} else {
    & $npmBin run preview -- --host 0.0.0.0 --port $Port --strictPort
}
