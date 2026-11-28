$ProgressPreference = 'SilentlyContinue'

$baseDir = "C:\Users\Admin\.gemini\antigravity\scratch\dineflow"
$readyZip = Join-Path $baseDir "dineflow-github-ready.zip"

if (Test-Path $readyZip) { Remove-Item $readyZip -Force }

Write-Host "Creating GitHub-Ready Sanitized ZIP..."

# Grab clean backend source files (excluding target)
$backendFiles = Get-ChildItem -Path (Join-Path $baseDir "dineflow-backend") | Where-Object { $_.Name -ne "target" } | Select-Object -ExpandProperty FullName

# Grab clean frontend source files (excluding node_modules and dist)
$frontendFiles = Get-ChildItem -Path (Join-Path $baseDir "dineflow-frontend") | Where-Object { $_.Name -notin @("node_modules", "dist") } | Select-Object -ExpandProperty FullName

# Grab root files (README.md, .gitignore, start-dineflow.bat)
$rootFiles = Get-ChildItem -Path $baseDir -File | Where-Object { $_.Name -in @("README.md", ".gitignore", "start-dineflow.bat", "start-live-tunnel.bat") } | Select-Object -ExpandProperty FullName

$allFiles = @($backendFiles) + @($frontendFiles) + @($rootFiles)

Compress-Archive -Path $allFiles -DestinationPath $readyZip -CompressionLevel Optimal

# Copy to frontend public folder for instant browser download
$publicDir = Join-Path $baseDir "dineflow-frontend\public"
if (Test-Path $publicDir) {
    Copy-Item $readyZip $publicDir -Force
}

# Copy to brain artifact directory
$artifactDir = "C:\Users\Admin\.gemini\antigravity\brain\5f217e28-f982-4572-ad1f-9ef82898b31c"
if (Test-Path $artifactDir) {
    Copy-Item $readyZip $artifactDir -Force
}

Get-Item $readyZip | Select-Object Name, Length, LastWriteTime | Format-Table -AutoSize
