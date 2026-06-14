# 0005. Local GPU Development Mode

## Goal

RunPod를 기다리지 않고 로컬 NVIDIA GPU에서 동일한 worker image의 단계별 smoke test를 실행한다.

## Status

Scaffolded. Docker Desktop, WSL 2 distribution, and NVIDIA GPU passthrough must pass the local doctor before image build.

## Modes

| Mode | Purpose | Required data |
|---|---|---|
| `runtime` | CUDA, PyTorch, ffmpeg, COLMAP command, imports, frame processing | none |
| `model` | runtime plus SAM2, DINOv2, gsplat inference | model checkpoints |
| `full` | model plus COLMAP reconstruction and signed URL transfer | sample images and signed URLs |

## Commands

```powershell
.\scripts\local-gpu.ps1 doctor
.\scripts\local-gpu.ps1 build
.\scripts\local-gpu.ps1 runtime
.\scripts\local-gpu.ps1 model
.\scripts\local-gpu.ps1 full
.\scripts\local-gpu.ps1 shell
```

## Local Data

The host directory `.local-gpu-data` is mounted at `/workspace` and ignored by Git.

```text
.local-gpu-data/
  models/
    sam2/
      sam2.1_hiera_base_plus.pt
    dinov2/
      dinov2_vitb14_pretrain.pth
  samples/
    colmap-images/
  reports/
    local-smoke-report.json
```

## Acceptance

- Docker Desktop uses the Linux/WSL 2 engine.
- `doctor` displays the local NVIDIA GPU from a CUDA container.
- `runtime` passes without model checkpoints.
- `model` passes with the pinned checkpoints.
- The same Dockerfile remains usable for `tre2/3dgs-sam-vr-worker`.
