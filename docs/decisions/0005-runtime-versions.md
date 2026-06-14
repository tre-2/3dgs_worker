# 0005. Runtime Versions

## Decision

MVP 기본 runtime은 다음으로 시작한다.

| Area | Version |
|---|---|
| Web/Firebase Node.js | 22.x |
| Firebase Functions | 2nd gen, Node.js 22 우선 |
| GPU Worker OS | Ubuntu 22.04 |
| GPU Worker Python | 3.10 |
| CUDA | 12.x |
| PyTorch | SAM2/gsplat 호환 CUDA build로 lock |

Initial worker image pins:

- PyTorch `2.7.0`
- torchvision `0.22.0`
- CUDA wheel index `cu126`
- gsplat `1.5.3`
- SAM2 commit `2b90b9f5ceec907a1c18123530e92e794ad901a4`
- DINOv2 commit `7764ea0f912e53c92e82eb78a2a1631e92725fc8`

These pins remain provisional until the first RunPod smoke report passes.

## Rationale

- Web, mobile, Firebase tooling을 Node.js 22 계열로 통일한다.
- SAM2/gsplat/PyTorch CUDA 호환성은 실제 worker smoke test로 최종 lock한다.
- Ubuntu 22.04는 CUDA/ML dependency 안정성이 좋다.

## Validation

- `gpu-worker-smoke-test` skill로 CUDA, PyTorch, SAM2, DINOv2, gsplat, COLMAP을 검증한다.
- 실패 시 Python 3.10 또는 다른 PyTorch/CUDA matrix로 낮춘다.
