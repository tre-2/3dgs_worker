# Test Datasets

## MVP Dataset Set

| Dataset | Purpose | Expected Outcome |
|---|---|---|
| `clean_static_short` | 기본 end-to-end 성공 케이스 | full success required |
| `motion_blur` | 급격한 움직임/blur 대응 | blurred frames removed/downranked, warning acceptable |
| `low_light` | 지속 저조도 대응 | low-light warning, COLMAP-only correction, degraded or safe failure |
| `lighting_change` | 밝기 편차 대응 | COLMAP-only normalization, downstream raw frame preserved |
| `dynamic_objects` | moving objects 제거 | ghosting/floaters visibly reduced |
| `weak_texture` | feature 부족 대응 | safe failure or warning, no silent bad output |

## Post-MVP

- 360 equirectangular video
- longer multi-segment site capture
- mobile vertical/horizontal videos

## Dataset Metadata

Each dataset should record:

- source file
- duration
- resolution
- expected FPS sampling
- known issues
- expected pass/degraded/fail outcome
- user-facing message expectation
