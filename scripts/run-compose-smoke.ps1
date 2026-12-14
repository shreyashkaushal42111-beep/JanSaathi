$ErrorActionPreference = 'Stop'

Set-Location (Split-Path -Parent $PSScriptRoot)

$dockerCommand = Get-Command docker -ErrorAction SilentlyContinue
$dockerPath = if ($dockerCommand) { $dockerCommand.Source }
if (-not $dockerPath) {
    $dockerCandidates = @(
        (Join-Path $env:LOCALAPPDATA 'Programs/DockerDesktop/resources/bin/docker.exe'),
        (Join-Path $env:ProgramFiles 'Docker/Docker/resources/bin/docker.exe')
    )
    $dockerPath = $dockerCandidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
}
if (-not $dockerPath) {
    throw 'Docker Desktop CLI was not found. Install or repair Docker Desktop, then reopen PowerShell.'
}

$dockerDesktop = Join-Path $env:LOCALAPPDATA 'Programs/DockerDesktop/Docker Desktop.exe'
if (Test-Path -LiteralPath $dockerDesktop) {
    Start-Process -FilePath $dockerDesktop -WindowStyle Hidden
}

Write-Host "Using Docker CLI at $dockerPath"
$engineReady = $false
for ($attempt = 0; $attempt -lt 60; $attempt++) {
    & $dockerPath info --format '{{.ServerVersion}}' *> $null
    if ($LASTEXITCODE -eq 0) {
        $engineReady = $true
        break
    }
    Start-Sleep -Seconds 3
}
if (-not $engineReady) {
    throw 'Docker CLI was found, but its Linux engine did not become ready within three minutes. Start Docker Desktop and resolve its WSL or virtualization warning.'
}

if (-not $env:APP_PORT) { $env:APP_PORT = '18080' }
$projectName = 'jansaathi-smoke-' + [guid]::NewGuid().ToString('N').Substring(0, 8)
$env:SQL_PASSWORD = 'Ci!' + [guid]::NewGuid().ToString('N') + 'Aa1!'
$env:JWT_KEY = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
$env:ADMIN_EMAIL = 'admin@example.test'
$env:ADMIN_PASSWORD = [guid]::NewGuid().ToString('N') + 'Aa1!'
$contextArgs = @()

if ($env:DOCKER_CONTEXT) {
    $contextArgs = @('--context', $env:DOCKER_CONTEXT)
}

& $dockerPath @contextArgs compose -p $projectName config --quiet
if ($LASTEXITCODE -ne 0) {
    throw "Compose configuration failed with exit code $LASTEXITCODE."
}

& $dockerPath @contextArgs compose -p $projectName up --build -d
if ($LASTEXITCODE -ne 0) {
    throw "Compose startup failed with exit code $LASTEXITCODE. Inspect it with docker compose -p $projectName logs."
}

node scripts/compose-smoke.mjs
if ($LASTEXITCODE -ne 0) {
    throw "Smoke test failed with exit code $LASTEXITCODE. The stack '$projectName' is left running for inspection."
}

$timestamp = Get-Date -Format 'yyyy-MM-dd HH:mm zzz'
Add-Content -LiteralPath 'PROGRESS.md' -Value "`nLive Compose and SQL Server smoke test passed on port 18080 at $timestamp using project '$projectName'. SQL health, EF migration and seed, SPA fallback, Swagger, citizen authentication, scheme matching, admin scheme CRUD, and grievance status were verified."
Write-Host 'Smoke test passed. PROGRESS.md has been updated.'
