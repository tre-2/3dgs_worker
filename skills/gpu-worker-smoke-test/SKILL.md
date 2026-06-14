---
name: gpu-worker-smoke-test
description: Validate cloud GPU worker readiness for this project, especially when using rented GPU providers such as Google Cloud GPU, RunPod, or Lambda Labs. Use for Docker, CUDA, PyTorch, SAM2, DINOv2, gsplat, COLMAP, ffmpeg, storage access, queue execution, and minimal pipeline smoke tests.
---

# GPU Worker Smoke Test

Use this skill when creating, changing, renting, or validating a GPU worker. The project assumes large local GPU capacity is unavailable, so the worker must run reproducibly on a cloud GPU.

## References

- `docs/07-dependencies.md`
- `docs/03-pipeline-spec.md`
- `docs/agents/devops-gpu-agent.md`
- `docs/agents/pipeline-ml-agent.md`
- `docs/agents/security-agent.md`

## Cloud GPU Provider Checklist

Validate before implementation locks in:

- Provider: Google Cloud GPU, RunPod, Lambda Labs, or another explicit provider.
- GPU model, VRAM, hourly price, region availability, startup time.
- Docker support and NVIDIA runtime availability.
- Persistent volume or object storage strategy.
- Secret injection method.
- Network path to Firebase Storage or signed URLs.
- Queue/job trigger method.
- Shutdown policy to control cost.

Prefer Google Cloud GPU when Firebase/IAM integration matters most. Prefer RunPod/Lambda Labs for faster low-friction experiments if security boundaries are explicitly handled.

## Required Smoke Tests

Run or define these in the worker image:

- `nvidia-smi` shows the expected GPU.
- `torch.cuda.is_available()` is true.
- PyTorch CUDA version matches the image CUDA family.
- SAM2 imports, loads a checkpoint, and creates a mask on one raw frame.
- DINOv2 imports and emits one embedding.
- `gsplat` imports and runs a minimal synthetic or tiny render/training check.
- COLMAP or `pycolmap` runs feature extraction, matching, and sparse reconstruction on a tiny image set.
- `ffmpeg` extracts frames from a short video.
- OpenCV computes blur/exposure/contrast scores.
- Firebase Admin or signed URL access can read one input object and write one output object.

## Pipeline Contract Checks

- `frames_raw/` remains canonical for SAM2, DINOv2, 3DGS, labels, and viewer assets.
- `frames_colmap/` is used only for COLMAP pose estimation.
- Frame ids match across raw frames, corrected frames, poses, masks, features, and outputs.
- Worker only processes backend-issued jobs.
- Worker cannot be invoked directly by users.
- Logs do not include secrets, signed URLs, tokens, or raw source URLs.

## Pass/Fail Output

Produce a short report with:

- Provider and GPU model.
- Docker image digest.
- CUDA/PyTorch versions.
- Exact SAM2/DINOv2 commit and checkpoint identifiers.
- SAM2/DINOv2/gsplat/COLMAP pass/fail.
- Storage/queue pass/fail.
- Saved command/log evidence for every check.
- Runtime and estimated/actual cost.
- Cost-control and idle-shutdown settings.
- Blockers and next actions.
