# 시스템 아키텍처

## 전체 구조

```mermaid
flowchart LR
    U["Web / Mobile App"] --> A["Firebase Auth"]
    U --> S["Firebase Storage"]
    U --> F["Firestore"]
    S --> CF["Cloud Functions"]
    CF --> Q["Job Queue"]
    Q --> G["GPU Worker"]
    G --> S
    G --> F
    S --> V["3DGS Viewer"]
    F --> V
```

## 주요 컴포넌트

### Web App

- Next.js 또는 React 기반
- 영상 업로드, 프로젝트 관리, 처리 상태 확인, 웹 3DGS viewer, 라벨 검수 UI를 담당한다.
- 고성능 편집 기능은 웹 앱에 우선 배치한다.

### Mobile App

- Expo/React Native 기반 MVP를 우선한다.
- 3DGS viewer는 WebView 기반으로 시작하고, WebGPU/WebGL2 viewer를 재사용한다.
- 모바일은 조회, 검수, 코멘트, 간단한 annotation 중심으로 제한한다.

### Firebase

- Firebase Auth: 사용자/팀 인증
- Firestore: project, job, asset, label metadata 저장
- Firebase Storage: 원본 영상, 프레임, mask, 3DGS asset, viewer asset 저장
- Cloud Functions: 업로드 이벤트 감지, job 생성, signed URL 발급, 권한 검증
- App Check: 앱에서 호출되는 Firebase resource abuse 방지

### GPU Worker

- SAM2, DINOv2, COLMAP, gsplat, compression/export 작업을 수행한다.
- 실행 모드는 로컬 NVIDIA GPU 개발 모드와 RunPod 배포 모드로 분리하되 동일한 Dockerfile을 사용한다.
- 로컬 모드는 `runtime`, `model`, `full` smoke profile로 빠른 반복 검증을 수행한다.
- RunPod 모드는 재현 가능한 이미지 태그와 실제 비용/성능 증거를 기록한다.
- Firebase Admin credential을 RunPod container에 직접 넣지 않는다.
- job claim/heartbeat/status update는 Secret Manager-backed Firebase HTTPS endpoint를 사용한다.
- input/output asset transfer는 짧은 만료 시간을 가진 signed URL을 사용한다.
- 사용자의 직접 호출이 아니라 Cloud Functions 또는 queue에서 발급한 job만 처리한다.

## 데이터 흐름

1. 사용자가 앱에서 영상을 업로드한다.
2. Storage finalize 이벤트 또는 callable function이 job을 생성한다.
3. Firestore에 job 상태가 `queued`로 기록된다.
4. GPU worker가 job을 가져와 전처리와 학습을 수행한다.
5. 결과 asset과 metadata를 Storage/Firestore에 저장한다.
6. viewer는 사용자의 권한을 확인한 뒤 결과 asset을 로드한다.

## 배포 방향

- 앱 hosting은 Firebase Hosting 또는 App Hosting을 우선 검토한다.
- 개발 중 GPU smoke test는 Docker Desktop + WSL 2 + NVIDIA GPU에서 우선 실행한다.
- GPU worker는 Cloud Run GPU, GCE GPU, GKE, RunPod, Lambda Labs 중 MVP 비용과 운영 난이도를 비교해 선택한다.
- MVP에서는 Firebase + 외부 GPU worker 조합도 허용하되, security boundary를 명확히 둔다.
