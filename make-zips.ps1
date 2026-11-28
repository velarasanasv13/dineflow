$ProgressPreference = 'SilentlyContinue'

$baseDir = "C:\Users\Admin\.gemini\antigravity\scratch\dineflow"
$backendZip = Join-Path $baseDir "dineflow-backend.zip"
$frontendZip = Join-Path $baseDir "dineflow-frontend.zip"
$completeZip = Join-Path $baseDir "dineflow-complete.zip"

if (Test-Path $backendZip) { Remove-Item $backendZip -Force }
if (Test-Path $frontendZip) { Remove-Item $frontendZip -Force }
if (Test-Path $completeZip) { Remove-Item $completeZip -Force }

Write-Host "Creating Backend ZIP..."
$backendFiles = Get-ChildItem -Path (Join-Path $baseDir "dineflow-backend") | Where-Object { $_.Name -ne "target" } | Select-Object -ExpandProperty FullName
Compress-Archive -Path $backendFiles -DestinationPath $backendZip -CompressionLevel Optimal

Write-Host "Creating Frontend ZIP..."
$frontendFiles = Get-ChildItem -Path (Join-Path $baseDir "dineflow-frontend") | Where-Object { $_.Name -notin @("node_modules", "dist") } | Select-Object -ExpandProperty FullName
Compress-Archive -Path $frontendFiles -DestinationPath $frontendZip -CompressionLevel Optimal

Write-Host "Creating Complete Full-Stack ZIP..."
$rootFiles = @($backendZip, $frontendZip)
# Also bundle project root files
$allFiles = @($backendFiles) + @($frontendFiles) + (Get-ChildItem -Path $baseDir -File -Filter "*.bat" | Select-Object -ExpandProperty FullName)
Compress-Archive -Path $allFiles -DestinationPath $completeZip -CompressionLevel Optimal

Get-Item $backendZip, $frontendZip, $completeZip | Select-Object Name, Length, LastWriteTime | Format-Table -AutoSize
