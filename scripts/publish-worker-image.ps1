param(
    [string]$Tag = "0.1.0",
    [switch]$Latest
)

$ErrorActionPreference = "Stop"
$image = "tre2/3dgs-sam-vr-worker:$Tag"
$root = Split-Path -Parent $PSScriptRoot

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw "Docker CLI was not found. Install and start Docker Desktop first."
}

Push-Location $root
try {
    docker build --file services/worker/Dockerfile --tag $image .
    if ($LASTEXITCODE -ne 0) {
        throw "Docker build failed."
    }

    docker push $image
    if ($LASTEXITCODE -ne 0) {
        throw "Docker push failed."
    }

    if ($Latest) {
        docker tag $image "tre2/3dgs-sam-vr-worker:latest"
        docker push "tre2/3dgs-sam-vr-worker:latest"
        if ($LASTEXITCODE -ne 0) {
            throw "Docker latest push failed."
        }
    }

    Write-Host "Published $image"
}
finally {
    Pop-Location
}
