# 0002. RunPod GPU Worker Smoke Test

## Goal

RunPod 기반 GPU worker에서 CUDA/PyTorch/SAM2/DINOv2/gsplat/COLMAP 최소 실행 가능성을 검증한다.

## Status

Prepared. `services/worker/Dockerfile`, `requirements.txt`, `src/smoke_test.py`, and RunPod notes now exist. Actual RunPod execution is pending provider credentials and pod setup.

## Steps

1. Select RunPod GPU template or custom Docker base.
2. Build worker image with Ubuntu 22.04, CUDA 12.x, Python 3.10.
3. Provide immutable `SAM2_REF` and `DINOV2_REF` commit SHAs.
4. Install PyTorch CUDA build, SAM2, DINOv2, gsplat, COLMAP, ffmpeg, OpenCV.
5. Provide SAM2/DINOv2 checkpoint paths on the RunPod volume.
6. Run `gpu-worker-smoke-test` skill checklist.
7. Verify Firebase Storage read/write through short-lived signed URLs.
8. Save `runpod-smoke-report.json` with image digest, versions, evidence, runtime, and cost.

## Acceptance

- `nvidia-smi` works.
- `torch.cuda.is_available()` is true.
- SAM2 mask smoke test passes.
- DINOv2 feature smoke test passes.
- gsplat import/minimal test passes.
- COLMAP tiny reconstruction passes.
- Worker can read input and write output securely.
- Cost-control shutdown policy documented.
