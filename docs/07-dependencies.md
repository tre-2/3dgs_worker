# 의존성 검토

## 결론

이 프로젝트는 하나의 환경에서 모든 것을 실행하기보다, 의존성을 세 그룹으로 분리한다.

1. 앱 개발 환경: Web, Mobile, Firebase Functions
2. GPU worker 환경: COLMAP, SAM2, DINOv2, gsplat, video processing
3. Viewer/export 환경: SuperSplat/PlayCanvas 계열 viewer, compressed splat export

로컬 Windows 환경은 문서 작성, 앱 개발, Firebase emulator, viewer 개발에 사용한다. GPU 학습/추론 파이프라인은 Linux + NVIDIA CUDA 기반 worker에서 재현 가능하게 구성한다.

## 현재 로컬 환경 확인

현재 작업공간 기준으로 확인한 상태:

| 항목 | 상태 |
|---|---|
| Git | PATH에서 인식되지 않음 |
| Python | Codex 번들 Python으로 worker 문법 검사 가능; GPU 실행은 RunPod에서 수행 |
| Node.js | 워크스페이스 `.tools`에 Node.js 22 포터블 런타임 설치 |
| npm | 포터블 Node.js에 포함된 npm 사용, `package-lock.json` 생성 |
| NVIDIA driver check | `nvidia-smi` 인식되지 않음 |
| CUDA toolkit check | `nvcc` 인식되지 않음 |

현재 로컬 환경은 Web, Mobile, Firebase Functions의 타입 검사와 프로덕션 빌드가 가능하다. GPU 학습/추론은 로컬에서 수행하지 않고 RunPod worker image에서 검증한다. Git과 Firebase CLI는 배포/버전 관리 단계 전에 추가 준비가 필요하다.

2026-06-10 검증:

- `npm run typecheck` 통과
- `npm run build` 통과
- `npx expo install --check` 통과
- Expo SDK 55 권장 조합: React 19.2.0, React Native 0.83.6
- `npm audit` 중간 위험 항목은 Expo/Firebase/Next의 전이 의존성 중심이며, 강제 다운그레이드는 적용하지 않고 업스트림 패치 추적 대상으로 관리

## 1. 앱 개발 의존성

### Web App

권장 스택:

- Node.js 22 LTS 계열
- Next.js
- React
- TypeScript
- Firebase JS SDK
- PlayCanvas 또는 SuperSplat 기반 viewer 통합

공식 기준:

- Next.js 문서는 최소 Node.js 20.9 이상을 요구한다.
- Firebase Cloud Functions와 Firebase CLI는 Node.js 20/22를 지원한다.

권장:

- Web/Firebase 공통 Node.js 버전은 `22.x`로 맞춘다.
- `packageManager`는 `pnpm` 또는 `npm` 중 하나로 고정한다. MVP에서는 단순성을 위해 `npm`도 가능하다.
- lockfile은 반드시 커밋한다.

### Mobile App

권장 스택:

- Expo
- React Native
- React Native WebView
- Firebase JS SDK 또는 platform-specific Firebase package

공식 기준:

- Expo SDK는 SDK 버전마다 React Native, React, 최소 Node.js 버전이 함께 정해진다.
- 2026년 6월 기준 Expo SDK 55는 Node.js 20.19.x 이상, SDK 56은 Node.js 22.13.x 이상을 요구한다.

권장:

- MVP 시작 시점에는 안정 버전인 Expo SDK 55 또는 56 중 하나를 고정한다.
- Web/Firebase와 맞추기 위해 Node.js 22 계열을 우선 고려한다.
- 모바일 3DGS viewer는 네이티브 renderer가 아니라 WebView 기반 viewer로 시작한다.

### Firebase

필수:

- Firebase CLI
- Firebase JS SDK
- Firebase Functions SDK
- Firestore emulator
- Storage emulator

권장:

- Firebase Functions는 2nd gen 중심으로 설계한다.
- Functions runtime은 Node.js 22를 우선 검토하고, 호환성 문제가 있으면 Node.js 20으로 낮춘다.
- App Check, Auth, Firestore, Storage, Functions 의존성을 MVP부터 포함한다.

## 2. GPU Worker 의존성

### 기본 런타임

권장 환경:

- Linux Ubuntu 22.04 또는 24.04
- Python 3.10 또는 3.11
- NVIDIA GPU
- CUDA 12.x
- PyTorch CUDA build
- Docker 기반 reproducible image

SAM2 공식 설치 문서는 Linux, Python 3.10 이상, PyTorch 2.5.1 이상, PyTorch와 일치하는 CUDA toolkit을 권장한다.

권장:

- Ubuntu 22.04 기본 패키지 호환성을 위해 worker Python은 `3.10`으로 시작한다.
- PyTorch는 SAM2와 gsplat 호환성을 함께 확인해 하나의 CUDA build로 맞춘다.
- Conda 또는 uv/pip 중 하나로 고정하되, GPU worker는 Dockerfile로 재현성을 확보한다.

### AI/3D Pipeline

필수 후보:

- `torch`
- `torchvision`
- `sam2`
- `dinov2`
- `gsplat`
- `opencv-python`
- `ffmpeg`
- `numpy`
- `scipy`
- `pillow`
- `pycolmap` 또는 system `colmap`
- `scikit-image`
- `scikit-learn`
- `tqdm`
- `matplotlib` 또는 debug visualization 도구

역할:

| 의존성 | 역할 |
|---|---|
| PyTorch | SAM2, DINOv2, gsplat 기반 |
| SAM2 | 이미지/비디오 segmentation |
| DINOv2 | feature extraction, 라벨 확장 |
| COLMAP/pycolmap | camera pose/SfM |
| gsplat | 3DGS 학습/렌더링 |
| OpenCV | frame extraction, blur/exposure/flow 분석 |
| ffmpeg | 동영상 입력 처리 |
| scikit-learn | feature clustering |
| Firebase HTTPS worker endpoints | RunPod job claim, heartbeat, status transition |

### COLMAP

COLMAP은 sparse reconstruction은 비교적 낮은 사양에서도 가능하지만, GPU 가속 SIFT와 dense reconstruction에는 NVIDIA GPU가 권장된다.

권장:

- MVP에서는 dense MVS보다 camera pose/SfM 중심으로 사용한다.
- worker image 안에 system `colmap`을 설치하거나, Python integration이 필요하면 `pycolmap`을 사용한다.
- CUDA 지원 COLMAP 설치는 worker image에서 고정한다.

## 3. Viewer/export 의존성

### Web Viewer

후보:

- PlayCanvas engine
- SuperSplat viewer/editor 참고
- WebGL2 fallback
- WebGPU 가능 시 고성능 renderer

필요 기능:

- `.ply`, `.compressed.ply`, `.sog`, `.spz` 중 MVP 포맷 선택
- label sidecar metadata load
- label overlay/isolate/hide/show
- object picking
- mobile LOD switching

### Mobile Viewer

권장:

- Expo/React Native + WebView
- Web viewer 재사용
- mobile low LOD 우선 로딩
- WebGPU 가능 여부 확인 후 fallback

주의:

- 모바일에서 native 3DGS renderer를 직접 구현하는 것은 MVP 범위를 크게 키운다.
- viewer asset은 모바일용으로 별도 export해야 한다.

## 4. 클라우드/운영 의존성

필수:

- Firebase Auth
- Firestore
- Firebase Storage
- Cloud Functions
- App Check
- Secret Manager
- Cloud Logging
- Job Queue

Job Queue 후보:

- Google Cloud Tasks
- Pub/Sub
- Redis Queue
- 외부 GPU provider의 job API

GPU provider 후보:

- Google Cloud Run GPU
- GCE GPU
- GKE GPU
- RunPod
- Lambda Labs

권장:

- Firebase와 권한/스토리지 통합이 중요하면 Google Cloud GPU 계열을 우선 검토한다.
- 비용과 빠른 실험이 중요하면 RunPod/Lambda Labs를 후보로 둔다.
- 어떤 provider를 쓰더라도 worker는 queue 기반으로만 실행하고 public direct execution을 막는다.

## 5. 주요 충돌/리스크

### PyTorch/CUDA 버전 충돌

SAM2, DINOv2, gsplat은 모두 PyTorch 생태계에 묶인다. PyTorch와 CUDA 버전이 맞지 않으면 설치는 되더라도 runtime에서 CUDA extension 오류가 날 수 있다.

대응:

- GPU worker는 단일 Docker image로 고정한다.
- PyTorch/CUDA/SAM2/gsplat 조합을 lock한다.
- `torch.cuda.is_available()`와 SAM2/gsplat smoke test를 CI 또는 worker startup check에 넣는다.

### Windows 로컬 실행 리스크

SAM2와 gsplat CUDA extension은 Windows에서 직접 구성하기 까다로울 수 있다. SAM2 공식 문서도 Windows에서는 WSL Ubuntu 사용을 강하게 권장한다.

대응:

- 로컬 Windows는 앱/문서/viewer 중심으로 사용한다.
- AI/3D pipeline은 WSL2 또는 Linux GPU worker에서 실행한다.

### Viewer 포맷 파편화

3DGS viewer 포맷은 `.ply`, `.splat`, `.compressed.ply`, `.sog`, `.spz` 등으로 나뉜다.

대응:

- master asset과 viewer asset을 분리한다.
- MVP viewer 포맷을 1개로 고정한다.
- label sidecar metadata는 포맷 독립적으로 유지한다.

### Firebase만으로 GPU 처리 불가

Firebase Functions는 긴 GPU 학습 작업을 처리하기에 적합하지 않다.

대응:

- Firebase는 orchestration, auth, storage, status 관리에 사용한다.
- GPU 작업은 별도 worker에서 수행한다.

## 6. 권장 의존성 결정 초안

MVP 기준:

| 영역 | 결정 |
|---|---|
| Web | Next.js + React + TypeScript |
| Mobile | Expo/React Native + WebView |
| Backend orchestration | Firebase Functions 2nd gen |
| Auth/DB/Storage | Firebase Auth + Firestore + Storage |
| Worker runtime | Linux Docker + Python 3.10 + CUDA 12.x |
| ML framework | PyTorch CUDA build |
| Segmentation | SAM2 |
| Feature extraction | DINOv2 |
| Pose estimation | COLMAP 또는 pycolmap |
| 3DGS | gsplat |
| Viewer | PlayCanvas/SuperSplat 계열 우선 |
| Security | App Check + Security Rules + Secret Manager |

## 6.1 Scaffold Decisions

- Root workspace package exists at `package.json`.
- Web scaffold exists at `apps/web`.
- Mobile scaffold exists at `apps/mobile`.
- Firebase scaffold exists at `services/firebase`.
- RunPod GPU worker scaffold exists at `services/worker`.
- Shared TypeScript contracts start in `packages/shared`.
- Viewer integration package starts in `packages/viewer`.
- Local large GPU is not assumed; GPU validation must happen in a RunPod worker or compatible cloud GPU.

## 7. 다음 액션

1. Git과 Firebase CLI를 준비한다.
2. RunPod에서 worker Docker image를 빌드한다.
3. PyTorch + SAM2 + DINOv2 + gsplat + COLMAP smoke test를 실행한다.
4. `runpod-smoke-report.json`에 GPU, 이미지 digest, 런타임, 비용 증거를 저장한다.
5. Firebase emulator 통합 테스트와 첫 업로드 작업 흐름을 구현한다.

## 참고 링크

- Next.js installation: https://nextjs.org/docs/pages/getting-started/installation
- Firebase Functions setup: https://firebase.google.com/docs/functions/get-started
- Expo SDK reference: https://docs.expo.dev/versions/latest/
- SAM2 install guide: https://github.com/facebookresearch/sam2/blob/main/INSTALL.md
- DINOv2 repository: https://github.com/facebookresearch/dinov2
- gsplat repository: https://github.com/nerfstudio-project/gsplat
- COLMAP: https://colmap.org/
