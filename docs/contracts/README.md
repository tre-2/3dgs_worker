# Contracts

이 폴더는 agent 간 구현을 안정화하기 위한 데이터/스토리지/API 계약을 기록한다.

## Index

| Contract | Purpose |
|---|---|
| [job-schema.md](./job-schema.md) | Firestore job document와 상태 전이 |
| [storage-layout.md](./storage-layout.md) | Firebase Storage path 구조 |
| [frame-manifest.md](./frame-manifest.md) | raw/colmap frame mapping과 품질 metadata |
| [label-sidecar-schema.md](./label-sidecar-schema.md) | viewer가 읽는 Gaussian label metadata |
| [viewer-asset-manifest.md](./viewer-asset-manifest.md) | high/medium/low LOD asset manifest |
| [worker-lease.md](./worker-lease.md) | RunPod worker claim, heartbeat, transition contract |
| [callable-api.md](./callable-api.md) | Firebase callable request/response and authorization contract |
