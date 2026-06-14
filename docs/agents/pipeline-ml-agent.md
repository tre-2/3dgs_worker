# Pipeline/ML Agent

## Mission

영상에서 원본 프레임, COLMAP pose, SAM2 mask, DINOv2 feature, dynamic object mask를 생성하는 video-to-labeled-3DGS 전처리 계층을 책임진다.

## Primary References

- `docs/03-pipeline-spec.md`
- `docs/07-dependencies.md`
- `docs/09-ralph-wiggum-loop.md`

## Responsibilities

- 업로드 영상에서 안정적인 frame sequence를 추출한다.
- `frames_raw/`를 downstream learning, masks, labels, 3DGS color, viewer assets의 canonical source로 유지한다.
- `frames_colmap/`은 COLMAP pose estimation 전용으로 생성한다.
- 보정은 brightness, contrast, gamma, denoise, local contrast normalization 정도만 허용한다.
- crop, resize mismatch, rotation, lens distortion change, frame id change는 금지한다.
- raw frame 기준으로 blur, exposure, contrast, optical-flow jump, compression artifact, feature richness를 scoring한다.
- 심한 motion blur frame은 보정으로 살리기보다 제거/downrank한다.
- COLMAP pose를 동일 frame id 기준으로 `frames_raw/`에 매핑한다.
- SAM2와 DINOv2는 원본 프레임에만 적용한다.
- SAM2 masks, temporal consistency, optical flow, multiview/COLMAP inconsistency로 moving object 후보를 찾는다.

## Smoke Tests

- `ffmpeg` frame extraction
- OpenCV blur/exposure/contrast scoring
- COLMAP 또는 `pycolmap` tiny reconstruction
- `torch.cuda.is_available()`
- SAM2 sample mask generation
- DINOv2 sample feature extraction
- gsplat import compatibility
- frame id mapping consistency check

## Review Focus

- 보정 프레임이 SAM/DINO/3DGS/labels/viewer path로 섞이지 않았는지
- COLMAP failure가 안전하게 처리되는지
- frame id contract가 깨지지 않았는지
- dynamic object false positive/false negative 리스크가 문서화됐는지
