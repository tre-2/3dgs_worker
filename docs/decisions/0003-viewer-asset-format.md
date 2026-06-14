# 0003. Viewer Asset Format

## Decision

MVP viewer asset format은 **`.sog` 우선, `.compressed.ply` fallback**으로 둔다.

## Rationale

- SuperSplat/PlayCanvas 계열 viewer와의 연동을 우선한다.
- 모바일 성능 목표가 있으므로 압축/스트리밍 친화적인 format이 필요하다.
- `.compressed.ply`는 호환성 fallback으로 유지하기 쉽다.
- `.spz`는 후보로 유지하되 MVP 기본값으로 고정하지 않는다.

## Implications

- master 3DGS asset과 viewer asset을 분리한다.
- label sidecar metadata는 viewer format과 독립적인 JSON schema로 유지한다.
- LOD export는 `high`, `medium`, `low`를 생성한다.
- mobile은 `low` LOD를 먼저 로드한다.
