param(
    [ValidateSet("doctor", "build", "runtime", "model", "full", "shell")]
    [string]$Action = "doctor"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$dataDir = Join-Path $root ".local-gpu-data"
$composeFile = Join-Path $root "compose.local-gpu.yml"

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw "Docker CLI was not found. Install and start Docker Desktop first."
}

New-Item -ItemType Directory -Force -Path `
    (Join-Path $dataDir "models\sam2"), `
    (Join-Path $dataDir "models\dinov2"), `
    (Join-Path $dataDir "samples\colmap-images"), `
    (Join-Path $dataDir "reports") | Out-Null

$env:LOCAL_GPU_DATA_DIR = $dataDir

Push-Location $root
try {
    if ($Action -eq "doctor") {
        docker version
        if ($LASTEXITCODE -ne 0) {
            throw "Docker Engine is not running."
        }
        docker run --rm --gpus all nvidia/cuda:12.6.3-base-ubuntu22.04 nvidia-smi
        if ($LASTEXITCODE -ne 0) {
            throw "Docker cannot access the NVIDIA GPU. Check WSL 2, Docker Desktop, and the NVIDIA driver."
        }
        return
    }

    if ($Action -eq "build") {
        docker compose --file $composeFile build gpu-smoke
        if ($LASTEXITCODE -ne 0) {
            throw "Local GPU worker image build failed."
        }
        return
    }

    if ($Action -eq "shell") {
        docker compose --file $composeFile run --rm --entrypoint bash gpu-smoke
        return
    }

    $env:SMOKE_PROFILE = $Action
    docker compose --file $composeFile run --rm gpu-smoke
    if ($LASTEXITCODE -ne 0) {
        throw "Local GPU smoke test failed. See .local-gpu-data/reports/local-smoke-report.json."
    }
}
finally {
    Pop-Location
}
