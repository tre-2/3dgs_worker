# QA/Eval Agent

## Mission

video-to-labeled-3DGS MVP의 품질 gate를 정의하고 검증한다: dataset coverage, pipeline correctness, COLMAP robustness, segmentation/label quality, viewer performance, UI acceptance, security validation.

## Primary References

- `docs/` 전체
- `docs/09-ralph-wiggum-loop.md`

## Test Datasets

- `clean_static_short`
- `motion_blur`
- `low_light`
- `lighting_change`
- `dynamic_objects`
- `weak_texture`

Post-MVP:

- 360 equirectangular video
- longer multi-segment capture
- mobile-captured vertical/horizontal videos

## Quality Metrics

- frame count, dropped frame count, duplicate frame ratio
- frame id mapping consistency
- blur/exposure/contrast distributions
- optical-flow jump outliers
- COLMAP registered image ratio, reprojection error, sparse point count, pose continuity
- SAM2 mask count and temporal consistency
- DINOv2 feature extraction/clustering stability
- dynamic object recall and static false-positive rate
- sidecar schema validation
- labeled/unknown/dynamic-ignored Gaussian percentages
- viewer first render time, FPS, asset size, canvas nonblank checks

## Security Checks

- unauthenticated users denied
- non-members denied
- viewer cannot download source video by default
- client can write only allowed upload/user metadata paths
- client cannot write generated paths or job status
- callable functions require Auth + App Check + membership + role
- worker cannot be directly invoked by user
- secrets/signed URLs/tokens absent from logs

## MVP Acceptance Gates

- one clean normal video completes end-to-end
- poor-quality videos produce warnings or safe failure
- dynamic objects visibly reduced
- label overlay is tied to sidecar metadata
- web viewer supports label on/off, isolate/hide, object selection
- Firebase security tests pass
- GPU worker Docker smoke tests pass
- commercial license gate passes
