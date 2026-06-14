# 0006. Mobile Stack

## Decision

MVP mobile app은 **Expo/React Native + WebView**로 시작한다.

## Rationale

- native 3DGS renderer를 직접 구현하면 MVP 범위가 크게 커진다.
- web viewer를 WebView로 재사용하면 viewer와 label overlay contract를 하나로 유지할 수 있다.
- 모바일은 현장 조회/검수/코멘트 중심으로 시작한다.

## Performance Target

- mobile low LOD first visible render: 1~3초 목표
- representative mobile device/browser: 30fps 이상 목표
- high-end device: 45~60fps 목표
- low LOD asset size: 20~100MB 우선

## Constraints

- mobile은 master asset을 직접 로드하지 않는다.
- `low` LOD를 먼저 로드하고 조건이 맞으면 `medium`으로 승격한다.
- 정밀 마스크 수정, 대량 라벨 편집, splat 직접 편집은 mobile MVP 범위 밖이다.
