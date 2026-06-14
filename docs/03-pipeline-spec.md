# 처리 파이프라인 사양

## 전체 파이프라인

```mermaid
flowchart LR
    A["Video Upload"] --> B["Frame Extraction"]
    B --> C["Frame Quality Check"]
    C --> D["COLMAP-only Correction"]
    D --> E["COLMAP Pose Estimation"]
    B --> F["SAM2 Segmentation"]
    B --> G["DINOv2 Features"]
    F --> H["Dynamic Object Masking"]
    G --> H
    E --> I["Labeled 3DGS Training"]
    H --> I
    I --> J["Viewer Asset Export"]
```

## 프레임 원칙

| 단계 | 사용할 프레임 |
|---|---|
| 품질 판정 | 원본 프레임 |
| COLMAP pose 추정 | COLMAP 전용 보정 프레임 |
| SAM2 segmentation | 원본 프레임 |
| DINOv2 feature 추출 | 원본 프레임 |
| 동적 객체 mask | 원본 프레임 |
| 3DGS color 학습 | 원본 프레임 |
| 라벨 projection | 원본 프레임 |
| viewer asset 생성 | 원본 기반 결과 |

COLMAP 안정화를 위해 생성하는 보정 프레임은 pose estimation 전용 중간 산출물이다. 보정 프레임은 학습, 라벨링, feature extraction, 최종 viewer asset에 포함하지 않는다.

## 전처리

- 원본 프레임은 `frames_raw/`에 저장한다.
- COLMAP용 보정 프레임은 `frames_colmap/`에 저장한다.
- 보정 프레임은 frame id, 해상도, crop, rotation, lens geometry를 원본과 동일하게 유지한다.
- brightness, contrast, gamma, denoise 등 photometric normalization만 허용한다.
- 모션 블러가 심한 프레임은 보정하지 않고 COLMAP 입력에서 제외하거나 낮은 우선순위로 둔다.

## 품질 진단

- blur score
- exposure score
- contrast score
- feature count preview
- frame-to-frame optical flow jump
- compression artifact 추정
- registered image ratio
- reprojection error

## COLMAP 재시도 전략

- sampling FPS 변경
- blurry frame 제외 비율 조정
- low-light/high-dynamic-range 보정 preset 변경
- 구간별 reconstruction 후 merge
- 실패 시 사용자에게 재촬영 또는 수동 확인 필요 상태를 표시

## 세그멘테이션과 라벨

- SAM2는 원본 프레임 기준으로 mask를 생성한다.
- DINOv2는 원본 프레임 기준 feature를 추출한다.
- 사용자 라벨은 mask id와 frame id에 연결한다.
- 라벨 전파는 DINO feature similarity와 SAM2 video propagation을 조합한다.

## 3DGS 라벨 연결

- 1차 MVP는 sidecar metadata 방식을 사용한다.
- 3DGS asset 자체 포맷을 과하게 변경하지 않고 `gaussian_id -> label_id` 매핑을 별도로 저장한다.
- viewer는 sidecar metadata를 읽어 라벨 overlay, isolate, hide/show를 수행한다.

## 모바일 export

- master asset은 고품질 보관용으로 유지한다.
- viewer용 asset은 desktop high, tablet medium, mobile low LOD로 분리한다.
- 모바일 포맷 후보는 `.compressed.ply`, `.sog`, `.spz`이다.
