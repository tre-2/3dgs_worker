# 오픈소스 라이선스 검토

## 원칙

- 상업 제품 구현은 Apache-2.0, MIT, BSD 계열 오픈소스를 우선 사용한다.
- 비상업 또는 연구용 라이선스가 걸린 코드는 제품 코드에 직접 포함하지 않는다.
- 논문/알고리즘/구조는 참고할 수 있으나, 라이선스가 제한적인 repository의 코드는 별도 법무 검토 전까지 vendor/import하지 않는다.
- 모델 weight, dataset, demo asset은 코드와 별도 라이선스를 가질 수 있으므로 사용 전에 다시 확인한다.

## 후보별 판단

| 오픈소스 | 라이선스 | 상업 이용 판단 | 사용 원칙 |
|---|---|---|---|
| nerfstudio-project/gsplat | Apache-2.0 | 가능 | 3DGS 학습/렌더링 기반 후보 |
| nerfstudio-project/nerfstudio | Apache-2.0 | 가능 | data parser, pipeline 참고 |
| facebookresearch/sam2 | Apache-2.0 | 가능 | segmentation 기반 후보 |
| facebookresearch/dinov2 | Apache-2.0 | 가능 | feature extraction/self-supervised 라벨 확장 후보 |
| playcanvas/supersplat | MIT | 가능 | viewer/editor 참고 및 web viewer 후보 |
| antimatter15/splat | MIT | 가능 | lightweight viewer 참고 |
| colmap/colmap | BSD | 가능 | SfM/pose estimation 기반 |
| graphdeco-inria/gaussian-splatting | 비상업/연구용 조건 | 주의 | 제품 코드에 직접 포함하지 않고 reference로만 사용 |
| jkulhanek/wild-gaussians | repo 자체는 MIT, renderer 의존성 주의 | 주의 | dynamic object/occlusion 아이디어 참고 중심 |

## MVP 채택 방향

- 학습/렌더링: `gsplat`
- segmentation: `SAM2`
- feature extraction: `DINOv2`
- pose estimation: `COLMAP`
- web/mobile viewer: `SuperSplat/PlayCanvas` 계열 우선 검토
- dynamic object handling: `WildGaussians`는 아이디어 참고, 제한 라이선스 의존 코드 직접 사용 금지
