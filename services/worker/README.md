# RunPod GPU Worker

Python worker scaffold for RunPod-based GPU execution.

## Responsibilities

- Acquire backend-issued jobs only.
- Read source video from Firebase Storage or signed URL.
- Extract frames.
- Create COLMAP-only corrected frames.
- Run COLMAP, SAM2, DINOv2, dynamic masking, gsplat, and viewer export.
- Write artifacts to allowed project/job paths.
- Update Firestore job status safely.

## Smoke Test

```bash
python services/worker/src/smoke_test.py
```

The full GPU version must run inside the RunPod Docker image.

## Published Image

Docker Hub repository:

```text
tre2/3dgs-sam-vr-worker
```

Build from the repository root because the Dockerfile copies paths relative to the monorepo:

```powershell
.\scripts\publish-worker-image.ps1 -Tag 0.1.0 -Latest
```

The RunPod Network Volume must be mounted at `/workspace`.
