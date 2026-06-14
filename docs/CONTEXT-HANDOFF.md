# 작업 인수인계

이 문서는 새 PC 또는 새 Codex 대화에서 프로젝트 맥락을 빠르게 복원하기 위한 진입점이다. 대화 원문보다 저장소의 최신 코드와 문서를 우선한다.

## 프로젝트 목표

사용자가 일반 영상 또는 360도 영상을 업로드하면 다음 과정을 자동 수행한다.

1. 원본 영상에서 프레임 추출 및 품질 평가
2. COLMAP 전용 보정 프레임으로 camera pose 추정
3. 원본 프레임에 SAM2 segmentation 적용
4. DINOv2 feature를 사용한 라벨 추천·확장
5. 움직이는 객체를 temporal mask로 제거
6. gsplat 기반 3D Gaussian Splatting 생성
7. Gaussian과 객체 라벨을 sidecar metadata로 연결
8. Web/Mobile viewer 및 orthomap에서 결과 확인
9. Firebase가 인증·저장·작업 상태를 관리하고 RunPod 또는 로컬 GPU worker가 연산 수행

## 확정된 원칙

- COLMAP용 색·명암 보정 프레임은 pose 추정에만 사용한다.
- SAM2, DINOv2, 3DGS color 학습, 라벨링은 원본 프레임을 사용한다.
- 동적 객체는 3DGS 학습 전에 제거하거나 제외한다.
- Web 편집 기능을 우선하고 Mobile은 조회·검수 중심으로 시작한다.
- Mobile viewer는 low LOD 우선 로딩으로 대표 기기에서 30fps 이상을 목표로 한다.
- Firebase Functions에서 GPU 작업을 실행하지 않는다.
- 로컬 GPU와 RunPod는 동일한 Dockerfile을 사용한다.
- 상업 이용 제한 코드인 Graphdeco 3DGS와 WildGaussians renderer를 제품에 직접 포함하지 않는다.
- gsplat, SAM2, DINOv2 등은 고정 버전 또는 commit SHA로 사용한다.

## 현재 기술 결정

| 영역 | 결정 |
|---|---|
| Web | Next.js 15, React 19.2.0, TypeScript |
| Mobile | Expo SDK 55, React Native 0.83.6, WebView |
| Backend | Firebase Auth, Firestore, Storage, Functions 2nd gen |
| Worker | Ubuntu 22.04, Python 3.10, CUDA 12.6, PyTorch 2.7 |
| Segmentation | SAM2.1 Hiera Base+ |
| Feature | DINOv2 ViT-B/14 |
| Pose | COLMAP |
| 3DGS | gsplat 1.5.3 |
| Viewer asset | `.sog` 우선, `.compressed.ply` fallback |
| Cloud GPU | RunPod |
| Docker Hub | `tre2/3dgs-sam-vr-worker` |
| GitHub | `https://github.com/tre-2/3dgs_worker` |

## 현재 상태

- 저장소 구조, 계획, 에이전트, 로컬 skills 구성 완료
- TypeScript 전체 typecheck 통과
- Next.js production build 통과
- Expo dependency compatibility 통과
- Firebase callable/rules/worker lease scaffold 구현
- RunPod worker Dockerfile과 smoke test 구현
- 로컬 GPU Compose와 `runtime`, `model`, `full` smoke profile 구현
- 실제 GPU image build와 end-to-end 실행은 아직 미완료

상세 진행률과 체크리스트는 `docs/PROJECT-STATUS.md`를 확인한다.

## 보안 상태

- 과거 RunPod API 키와 Docker Hub Access Token이 로컬 파일/스크린샷에 노출됐다.
- 해당 키와 토큰은 반드시 폐기하고 새로 발급해야 한다.
- 실제 값은 Git에 커밋하지 않는다.
- `.env`, `.env_*`, token screenshots, `secrets/`는 `.gitignore`로 제외된다.
- 새 비밀값은 비밀번호 관리자, GitHub Actions Secrets 또는 provider secret store에만 저장한다.

## 새 PC 시작 순서

```powershell
D:
mkdir D:\Projects -ErrorAction SilentlyContinue
cd D:\Projects
git clone https://github.com/tre-2/3dgs_worker.git
cd 3dgs_worker
npm install
npm run typecheck
npm run build
```

Docker Desktop의 disk image location도 가능하면 `D:\DockerData`로 지정한다.

로컬 GPU 환경 확인:

```powershell
docker run --rm hello-world
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\local-gpu.ps1 doctor
.\scripts\local-gpu.ps1 build
.\scripts\local-gpu.ps1 runtime
```

모델 checkpoint는 Git에 넣지 않고 다음 경로에 둔다.

```text
.local-gpu-data/models/sam2/sam2.1_hiera_base_plus.pt
.local-gpu-data/models/dinov2/dinov2_vitb14_pretrain.pth
```

## 새 Codex 대화 시작 프롬프트

아래 내용을 새 PC의 Codex 대화에 붙여 넣는다.

```text
이 저장소는 영상/360 영상에서 SAM2와 DINOv2로 segmentation 및 라벨 확장을 수행하고,
동적 객체를 제거한 뒤 labeled 3D Gaussian Splatting을 생성하는 프로젝트다.

먼저 AGENTS.md, docs/CONTEXT-HANDOFF.md, docs/PROJECT-STATUS.md,
PLAN.md, docs/03-pipeline-spec.md를 읽어라.

저장소 문서를 현재 작업의 source of truth로 사용하고 Ralph Wiggum loop를 따른다.
사용자가 만들지 않은 변경은 되돌리지 말고, 비밀키를 출력하거나 Git에 커밋하지 마라.

현재 최우선 작업은:
1. 로컬 NVIDIA GPU doctor 통과
2. worker Docker image build
3. runtime/model smoke test
4. Docker Hub push
5. RunPod smoke report 생성

먼저 현재 PC 환경과 git status를 확인하고 docs/PROJECT-STATUS.md를 최신화한 뒤 진행해라.
```

## 읽기 순서

1. `AGENTS.md`
2. `docs/CONTEXT-HANDOFF.md`
3. `docs/PROJECT-STATUS.md`
4. `PLAN.md`
5. `docs/01-requirements.md`
6. `docs/02-system-architecture.md`
7. `docs/03-pipeline-spec.md`
8. 관련 `docs/agents/`, `docs/contracts/`, `docs/exec-plans/`

## 다음 최우선 작업

1. 새 PC에서 Docker Desktop과 NVIDIA GPU passthrough 확인
2. 로컬 worker image build
3. `runtime` smoke profile 통과
4. checkpoint 다운로드 후 `model` profile 통과
5. Docker Hub `0.1.0` 이미지 push
6. RunPod Pod에서 smoke report 생성
7. 짧은 실제 영상으로 첫 E2E pipeline 구현

