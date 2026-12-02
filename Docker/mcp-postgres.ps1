$ErrorActionPreference = "Stop"

$uri = $env:DATABASE_URI
if ([string]::IsNullOrWhiteSpace($uri)) {
    $envFile = Join-Path $PSScriptRoot ".env"
    if (-not (Test-Path $envFile)) {
        throw "No existe $envFile. Crea Docker\.env con POSTGRES_PASSWORD antes de continuar."
    }

    $password = (Get-Content $envFile -Encoding UTF8 |
        Where-Object { $_ -match '^\s*POSTGRES_PASSWORD\s*=' } |
        Select-Object -First 1) -replace '^\s*POSTGRES_PASSWORD\s*=\s*', ''

    if ([string]::IsNullOrWhiteSpace($password)) {
        throw "POSTGRES_PASSWORD esta vacio en $envFile."
    }

    $encodedPassword = [uri]::EscapeDataString($password)
    $uri = "postgresql://luminalearn:$encodedPassword@host.docker.internal:5434/luminalearn"
}

# Docker Desktop puede tardar en arrancar; espera hasta 20 segundos.
$dockerListo = $false
for ($intento = 1; $intento -le 20; $intento++) {
    & cmd /c "docker info >nul 2>&1"
    if ($LASTEXITCODE -eq 0) {
        $dockerListo = $true
        break
    }
    Start-Sleep -Seconds 1
}

if (-not $dockerListo) {
    throw "Docker Desktop no esta listo. Abre Docker Desktop y vuelve a intentarlo."
}

# Usa un nombre unico por proceso para no matar la sesion MCP de otro OpenCode.
# El nombre fijo anterior hacia que `opencode mcp list` eliminara el contenedor
# que ya estaba usando la sesion principal (el proceso moria con codigo 137).
$containerName = "luminalearn_postgres_mcp_$PID"
& cmd /c "docker rm -f $containerName >nul 2>&1"

& docker run -i --rm --name $containerName -e "DATABASE_URI=$uri" crystaldba/postgres-mcp --access-mode=restricted
exit $LASTEXITCODE
