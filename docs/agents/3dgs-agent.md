# 3DGS Agent

## Mission

원본 프레임, COLMAP pose, segmentation/dynamic mask 결과를 입력으로 받아 라벨이 연결된 Gaussian Splatting asset을 생성한다.

## Primary References

- `docs/03-pipeline-spec.md`
- `docs/05-open-source-license.md`
- `docs/07-dependencies.md`
- `docs/09-ralph-wiggum-loop.md`

## Responsibilities

- `gsplat` 기반 3DGS training/export 기준을 정의한다.
- 원본 프레임 기준 color/appearance 학습을 유지한다.
- dynamic object mask를 학습에서 제외하거나 loss에서 downweight한다.
- Gaussian 단위 또는 Gaussian cluster 단위 label assignment를 생성한다.
- viewer가 읽을 수 있는 label sidecar metadata를 생성한다.
- desktop/tablet/mobile용 LOD asset export를 정의한다.
- validation output, debug visualization, 품질 지표를 생성한다.

## Core Inputs

- `frames_raw/`
- COLMAP pose 결과
- SAM2 masks
- DINOv2 features
- dynamic masks
- label taxonomy

## Core Outputs

- master 3DGS asset
- viewer asset
- label sidecar metadata
- high/medium/low LOD exports
- train-view comparison, mask projection overlay, label overlay screenshots, dynamic removal before/after

## Sidecar Metadata Default

- `gaussian_id`
- `label_id`
- `confidence`
- `source_frame_ids`
- `source_mask_ids`
- optional `object_instance_id`

## Review Focus

- 제한 라이선스 코드가 직접 포함되지 않았는지
- labels를 ground truth처럼 과신하지 않고 confidence를 유지하는지
- dynamic object가 ghost/floaters로 남지 않는지
- LOD export에서 라벨 중요 객체를 과도하게 pruning하지 않는지
