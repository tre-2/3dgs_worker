# 라벨 기반 3DGS 자동 생성/뷰어 플랫폼 계획 초안 v0.1

## 1. 목표

사용자가 360도 동영상 또는 일반 동영상을 업로드하면 자동으로 다음 과정을 수행한다.

1. 영상 프레임 추출 및 카메라 포즈 추정
2. SAM/SAM2 기반 객체 세그멘테이션
3. DINO/DINOv2 기반 특징 추출 및 자가학습/클러스터링
4. 움직이는 객체 탐지 및 마스킹 제거
5. 라벨이 포함된 3D Gaussian Splatting 생성
6. 웹/모바일 뷰어에서 라벨별 객체 확인
7. 정사 맵 형태의 현황 대시보드 제공
8. Firebase 기반 앱/스토리지/인증/배포 연동

핵심은 단순히 3DGS를 만드는 것이 아니라, 3DGS 내부 Gaussian 또는 splat 단위에 객체/영역 라벨을 연결해서 "이 공간 안의 무엇이 무엇인지" 확인하고 관리할 수 있게 만드는 것이다.

## 2. 우선 참고할 오픈소스 후보

| 우선순위 | 오픈소스 | 역할 | 채택 이유 |
|---|---|---|---|
| 1 | [nerfstudio-project/gsplat](https://github.com/nerfstudio-project/gsplat) | 3DGS 학습/렌더링 기반 | CUDA 기반 Gaussian splatting 라이브러리이며 연구/제품화 양쪽에 적합함. |
| 2 | [facebookresearch/sam2](https://github.com/facebookresearch/sam2) | 이미지/비디오 세그멘테이션 | 이미지와 비디오 모두를 지원하며, 비디오 객체 추적 및 마스크 전파에 적합함. |
| 3 | [facebookresearch/dinov2](https://github.com/facebookresearch/dinov2) | 특징 추출, self-supervised 라벨 확장 | 라벨 없이 강한 visual feature를 만들 수 있어 유사 객체 클러스터링과 라벨 확장에 적합함. |
| 4 | [jkulhanek/wild-gaussians](https://github.com/jkulhanek/wild-gaussians) | 동적 객체/가림/야외 데이터 대응 참고 | 야외 in-the-wild 환경의 occlusion, appearance change, distractor 처리 전략에 참고 가치가 큼. |
| 5 | [playcanvas/supersplat](https://github.com/playcanvas/supersplat) | 웹 기반 3DGS 편집/뷰어 | 브라우저에서 splat을 inspect/edit/optimize/publish하는 오픈소스 도구로 viewer 설계에 적합함. |

보조 참고:

- [graphdeco-inria/gaussian-splatting](https://github.com/graphdeco-inria/gaussian-splatting): 원본 3DGS reference implementation. 직접 제품 코드 기반보다는 알고리즘 기준점으로 참고.
- [antimatter15/splat](https://github.com/antimatter15/splat): 가벼운 WebGL 3DGS viewer 참고.

## 3. 전체 파이프라인

```mermaid
flowchart LR
    A["Video Upload"] --> B["Frame Extraction"]
    B --> C["Camera Pose / SfM"]
    C --> D["SAM2 Segmentation"]
    D --> E["DINOv2 Feature Extraction"]
    E --> F["Dynamic Object Detection"]
    F --> G["Mask Moving Objects"]
    G --> H["Train Labeled 3DGS"]
    H --> I["Export Splat + Label Metadata"]
    I --> J["Web Viewer"]
    I --> K["Mobile Viewer"]
    I --> L["Ortho Map Dashboard"]
```

## 4. 주요 설계

### 4.1 업로드/전처리

- 사용자는 웹 또는 모바일 앱에서 360도 영상, 일반 영상, 이미지 시퀀스를 업로드한다.
- Firebase Storage에 원본 파일을 저장한다.
- 업로드 완료 이벤트가 발생하면 백엔드 작업 큐가 실행된다.
- 영상은 일정 FPS로 프레임 추출한다.
- 360도 영상은 equirectangular frame으로 처리하고, 필요 시 cubemap 또는 perspective crop으로 변환한다.
- 원본 프레임은 `frames_raw/`에 보존하고, COLMAP pose 추정 전용 보정 프레임은 `frames_colmap/`에 별도로 생성한다.
- 급격한 움직임, 모션 블러, 심한 압축 artifact가 있는 프레임은 보정으로 살리기보다 COLMAP 입력에서 제외하거나 낮은 우선순위로 둔다.
- 보정 프레임은 brightness/contrast/gamma/denoise 등 photometric normalization만 허용하고, crop/resize/rotation/lens distortion 등 geometry를 바꾸는 처리는 금지한다.

### 4.2 카메라 포즈 추정

- COLMAP 또는 nerfstudio data parser 계열을 사용한다.
- 일반 영상은 frame sequence 기반 SfM을 수행한다.
- COLMAP feature extraction/matching은 `frames_colmap/`의 보정 프레임을 사용한다.
- COLMAP에서 추정한 pose는 동일한 frame id를 통해 `frames_raw/`의 원본 프레임에 다시 연결한다.
- 360도 영상은 equirectangular 카메라 모델을 우선 검토한다.
- 실패 시 frame sampling 간격 조정, blurry frame 제거, feature-poor frame 제외 전략을 둔다.
- COLMAP용 보정 프레임은 pose estimation 전용 중간 산출물로만 사용하고, 학습/라벨링/최종 viewer asset에는 포함하지 않는다.

프레임 사용 원칙:

| 단계 | 사용할 프레임 |
|---|---|
| blur/품질 판정 | 원본 프레임 |
| COLMAP pose 추정 | COLMAP용 보정 프레임 |
| SAM2 segmentation | 원본 프레임 |
| DINOv2 feature 추출 | 원본 프레임 |
| 동적 객체 mask | 원본 프레임 |
| 3DGS color 학습 | 원본 프레임 |
| 라벨 projection | 원본 프레임 |
| viewer asset 생성 | 원본 기반 결과 |

이 구조를 통해 COLMAP은 feature point를 안정적으로 추출하도록 돕되, 최종 모델의 색감과 feature distribution은 원본 데이터 도메인에 유지한다. 보정본을 SAM/DINO/3DGS 학습에 섞지 않음으로써 이후 다른 이미지/영상 데이터로 확장할 때의 domain shift를 줄인다.

### 4.3 세그멘테이션

- 1차는 SAM2로 프레임별/비디오 객체 마스크를 생성한다.
- 초기에는 자동 mask generation 중심으로 가고, 이후 Human-in-the-loop 라벨링 화면을 추가한다.
- 사용자는 특정 프레임에서 객체를 클릭/박스 지정/마스크 수정하고, SAM2 video propagation으로 전체 영상에 라벨을 확장한다.

### 4.4 DINO 기반 라벨 확장

- DINOv2 feature를 프레임/마스크 단위로 추출한다.
- 유사한 객체/영역끼리 feature clustering을 수행한다.
- 사용자가 일부 객체에 라벨을 주면 유사 feature를 가진 mask 후보에 라벨을 전파한다.
- 장기적으로는 프로젝트별 custom classifier 또는 contrastive embedding을 학습한다.

### 4.5 움직이는 객체 제거

- 움직이는 사람, 차량, 동물, 임시 장애물 등은 3DGS 학습에서 제외한다.
- 방법은 3단계로 잡는다.
  - SAM2 mask tracking으로 객체별 temporal mask 생성
  - optical flow / pose inconsistency / multi-view inconsistency로 동적 객체 후보 판별
  - WildGaussians의 occluder/appearance 변화 대응 방식을 참고해 학습 loss에서 해당 영역을 약화 또는 제외
- 결과적으로 정적인 배경/시설/공간 중심의 clean 3DGS를 만든다.

### 4.6 라벨 포함 3DGS

- 3DGS 자체는 위치, 색, opacity, scale, rotation 등을 갖는 Gaussian 집합이다.
- 여기에 label metadata를 추가한다.
- 구현 방향:
  - 각 Gaussian에 `label_id`, `confidence`, `source_mask_ids`를 연결
  - 또는 별도 sidecar 파일로 `gaussian_id -> label` 매핑 저장
  - viewer에서는 라벨별 색상 overlay, isolate, hide/show, 검색 기능 제공
- 처음에는 sidecar metadata 방식이 안전하다. 기존 `.ply`/splat 포맷 호환성을 최대한 유지할 수 있기 때문이다.

## 5. 앱 구조

### 5.1 Web App

- Next.js 또는 React 기반
- 기능:
  - 영상 업로드
  - 처리 상태 확인
  - 3DGS viewer
  - 라벨 on/off
  - 객체 선택
  - 정사 맵 대시보드
  - Human-in-the-loop 라벨링 UI

### 5.2 Mobile App

- 우선순위는 Expo/React Native
- 기능:
  - 프로젝트 목록
  - 모바일 viewer
  - 현장 확인용 라벨/상태 조회
  - 간단한 코멘트/검수
- 고성능 편집 기능은 웹 우선, 모바일은 조회/검수 중심으로 시작한다.

### 5.3 모바일 3DGS Viewer 성능 전략

모바일 환경에서는 원본 3DGS asset을 그대로 렌더링하기보다, 모바일 전용 경량 asset을 별도로 생성한다.

핵심 방향:

- 학습 결과 master asset은 고품질 보관용으로 유지한다.
- 배포용 asset은 기기 성능에 맞게 `high`, `medium`, `low` LOD로 분리한다.
- 모바일 앱은 처음에 `low` LOD를 빠르게 표시하고, 네트워크/GPU 여유가 있으면 `medium`으로 교체한다.
- viewer는 WebGPU 우선, WebGL2 fallback 구조로 설계한다.
- MVP 모바일 앱은 Expo/React Native + WebView 기반으로 시작하고, 성능 병목이 명확해지면 native viewer를 검토한다.

모바일 배포 포맷 후보:

- `.compressed.ply`: 기존 PLY 호환성을 유지하면서 용량을 줄이기 쉬운 후보
- `.sog`: SuperSplat/PlayCanvas 계열 viewer와의 연동 후보
- `.spz`: 모바일/웹 배포용 compressed 3DGS 포맷 후보

모바일 성능 목표:

| 항목 | 목표 |
|---|---|
| 최초 표시 | 1~3초 안에 low LOD 표시 |
| FPS | 일반 기기 30fps, 고성능 기기 45~60fps 목표 |
| 모바일 asset 크기 | 20~100MB 이하 우선 |
| Gaussian 수 | 기기별 300k~1.5M부터 실험 |
| 렌더링 | WebGPU 우선, WebGL2 fallback |
| 앱 방식 | Expo/React Native + WebView MVP |

모바일에서 우선 지원할 기능:

- 라벨 on/off
- 객체 선택
- 객체명/상태/메모 보기
- top-down mini map
- 위치 북마크
- lightweight annotation/comment

모바일에서 후순위로 둘 기능:

- 정밀 마스크 수정
- 대량 라벨 편집
- splat 직접 편집
- 고해상도 export
- 복잡한 segmentation 검수

모바일용 export pipeline:

```mermaid
flowchart LR
    A["Train Labeled 3DGS"] --> B["Master Asset"]
    B --> C["Desktop High Quality"]
    B --> D["Tablet Medium LOD"]
    B --> E["Mobile Low LOD"]
    E --> F["Compressed Format: SOG/SPZ"]
    F --> G["Mobile Viewer"]
```

### 5.4 Backend / GPU Pipeline

Firebase만으로는 GPU 기반 3DGS 학습과 SAM2/DINO 처리가 어렵다. 따라서 Firebase는 앱/인증/스토리지/DB 중심으로 쓰고, GPU 작업은 별도 백엔드로 분리한다.

추천 구조:

- Firebase Auth: 사용자/팀 인증
- Firebase Storage: 원본 영상, 결과 asset 저장
- Firestore: 프로젝트, job 상태, label metadata
- Cloud Functions: 업로드 이벤트 감지 및 작업 요청
- GPU Worker: Cloud Run GPU, GCE GPU, Kubernetes, RunPod, Lambda Labs 중 선택
- Job Queue: Cloud Tasks, Pub/Sub, Redis Queue 중 선택

## 6. MVP 범위

### 6.1 1차 MVP

- 단일 영상 업로드
- 프레임 추출
- COLMAP 기반 pose 추정
- SAM2 자동 세그멘테이션
- 동적 객체 1차 마스킹
- gsplat 기반 3DGS 생성
- 라벨 metadata sidecar 생성
- 웹 viewer에서 라벨 overlay 확인
- Firebase Storage/Firestore 연동
- 처리 상태 대시보드

### 6.2 2차

- Human-in-the-loop 라벨 수정
- DINOv2 기반 라벨 자동 확장
- 모바일 viewer
- 정사 맵/Top-down 현황판
- 프로젝트별 라벨 taxonomy 관리

### 6.3 3차

- 360도 영상 최적화
- 대규모 현장 배치 처리
- 재학습/증분 업데이트
- 팀 협업/권한
- 품질 점수 및 자동 리포트

## 7. 다음에 정해야 할 핵심 질문

1. 첫 MVP 입력은 일반 영상 우선으로 할지, 360도 영상까지 처음부터 포함할지
2. 라벨링 대상이 건설/시설/도로/실내공간/문화재/상업공간 중 어디에 가까운지
3. 움직이는 객체는 "완전 제거"가 목표인지, "별도 동적 객체 라벨로 분리"도 필요한지
4. GPU 백엔드는 Firebase 주변의 Google Cloud로 묶을지, RunPod 같은 외부 GPU worker를 쓸지
5. 첫 viewer는 SuperSplat 스타일의 편집형 viewer인지, 단순 조회형 viewer인지

## 8. 현재 권장 방향

초안 기준으로는 일반 영상 MVP -> 라벨 포함 3DGS 웹뷰어 -> 360도/모바일/정사맵 확장 순서가 가장 현실적이다.

Firebase는 제품 껍데기와 상태 관리에 적합하고, 무거운 AI/3D 학습은 별도 GPU worker로 분리하는 구조가 안정적이다.
