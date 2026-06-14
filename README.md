# 3DGS-SAM-VR

라벨 기반 3D Gaussian Splatting 자동 생성/뷰어 플랫폼.

## Progress

현재 진행 상황은 [프로젝트 진행 대시보드](docs/PROJECT-STATUS.md)에서 확인한다.
다른 PC나 새 대화에서 이어갈 때는 [작업 인수인계](docs/CONTEXT-HANDOFF.md)부터 읽는다.

## Project Map

- `PLAN.md`: 최상위 기획 초안
- `AGENTS.md`: 에이전트 진입점
- `docs/`: requirements, architecture, contracts, decisions, evals, execution plans
- `skills/`: 프로젝트 로컬 작업 단위 skills
- `apps/web`: web app scaffold
- `apps/mobile`: Expo/React Native scaffold placeholder
- `services/firebase`: Firebase Functions/Rules scaffold
- `services/worker`: RunPod GPU worker scaffold
- `compose.local-gpu.yml`: local NVIDIA GPU worker smoke-test environment
- `packages/shared`: shared TypeScript contracts
- `packages/viewer`: viewer integration package placeholder
- `infra`: deployment and provider notes
- `samples`: sample dataset manifest placeholders

## Current Defaults

- GPU provider: RunPod
- Web runtime: Node.js 22
- Firebase Functions: 2nd gen, Node.js 22
- GPU worker: Ubuntu 22.04, Python 3.10, CUDA 12.x
- Viewer format: `.sog` first, `.compressed.ply` fallback
- Mobile: Expo/React Native + WebView
- Mobile viewer target: 30fps or better with low LOD first

## Development

1. Read `AGENTS.md`.
2. Read the relevant `docs/agents/*.md` charter.
3. Use `docs/09-ralph-wiggum-loop.md` for non-trivial work.
4. Keep data contracts in `docs/contracts/` synchronized with code.
5. Run `npm run typecheck` and `npm run build` before merging.

## Local GPU

```powershell
.\scripts\local-gpu.ps1 doctor
.\scripts\local-gpu.ps1 build
.\scripts\local-gpu.ps1 runtime
```

Model checkpoints and reports are stored under `.local-gpu-data`, which is ignored by Git.
