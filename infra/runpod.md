# RunPod Notes

## MVP Worker Model

- Build Docker image from `services/worker/Dockerfile`.
- Start with one on-demand Pod for smoke tests; consider Serverless only after startup time and model-cache behavior are measured.
- Initial target: NVIDIA RTX 4090 or A5000/A6000 class with at least 24GB VRAM.
- Inject secrets at runtime.
- Worker polls for backend-issued jobs and acquires a lease before processing.
- Worker writes output only under the assigned `projects/{projectId}/.../{jobId}` paths.
- Pin the Docker image by immutable digest for staging/production.

## Cost Controls

- Prefer on-demand pod for smoke tests.
- Stop pod after 10 minutes of idle time during development.
- Set a maximum single-job runtime of 2 hours for MVP until measured otherwise.
- Record estimated and actual cost per smoke test/job.
- Keep sample smoke tests short.
- Avoid downloading model checkpoints repeatedly by using a persistent volume or baked cache only after license/security review.

## Storage

- Use a small persistent volume for model checkpoints and build cache.
- Do not persist source videos after the job unless the product retention policy requires it.
- Use short-lived signed URLs for input/output transfer during MVP.

## Required Secrets

- `RUNPOD_WORKER_TOKEN`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_STORAGE_BUCKET`

MVP transfer model: short-lived signed URLs. Job claim/heartbeat/status transitions go through Firebase HTTPS endpoints authenticated with `RUNPOD_WORKER_TOKEN`; the RunPod container does not receive broad Firestore credentials.

## Build Inputs

- `SAM2_REF`: `2b90b9f5ceec907a1c18123530e92e794ad901a4`
- `DINOV2_REF`: `7764ea0f912e53c92e82eb78a2a1631e92725fc8`

Do not build cloud images from moving branches such as `main`.

## Docker Hub Image

- Repository: `tre2/3dgs-sam-vr-worker`
- Versioned smoke-test tag: `tre2/3dgs-sam-vr-worker:0.1.0`
- Do not use only `latest` for a reproducible RunPod deployment.

### Local publish

Install and start Docker Desktop, then authenticate using a Docker Hub access token:

```powershell
docker login --username tre2
.\scripts\publish-worker-image.ps1 -Tag 0.1.0 -Latest
```

Do not put the token in source files or command history. Enter it only at Docker's password prompt.

### GitHub Actions publish

The repository includes `.github/workflows/publish-worker-image.yml`.

Add these GitHub Actions repository secrets:

- `DOCKERHUB_USERNAME`: `tre2`
- `DOCKERHUB_TOKEN`: a Docker Hub personal access token with read/write permission

Run the `Publish worker image` workflow manually with tag `0.1.0`.

## RunPod Custom Template

Use these smoke-test defaults:

| Field | Value |
|---|---|
| Template name | `3dgs-worker-smoke-v0.1` |
| Container image | `tre2/3dgs-sam-vr-worker:0.1.0` |
| Container disk | `50 GB` |
| Network volume mount | `/workspace` |
| Docker command | `bash -lc "sleep infinity"` |

The command override keeps the Pod alive for Web Terminal smoke testing. Remove it when the worker polling loop is ready for deployment.
