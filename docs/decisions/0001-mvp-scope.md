# 0001. MVP Scope

## Decision

MVP 입력은 **단일 일반 영상**으로 제한한다. 360도 영상은 post-MVP 또는 phase 2 이후에 본격 지원한다.

## Rationale

- COLMAP, SAM2, DINOv2, dynamic mask, gsplat, viewer까지 end-to-end 안정화가 먼저 필요하다.
- 360도 영상은 equirectangular distortion, stitching seam, camera model 문제가 추가된다.
- MVP의 핵심 가치는 라벨이 포함된 3DGS를 자동 생성하고 web viewer에서 확인하는 것이다.

## Implications

- Upload UI는 normal video를 우선 지원한다.
- Pipeline은 normal frame sequence 기준으로 먼저 구현한다.
- 360 관련 문서와 테스트는 남기되 acceptance gate에는 포함하지 않는다.
