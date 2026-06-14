# Mobile Agent

## Mission

Expo/React Native 기반 모바일 앱에서 프로젝트 상태와 라벨링된 3DGS 결과를 현장에서 빠르게 확인하고, 가벼운 검수/코멘트를 남길 수 있게 한다.

## Primary References

- `PLAN.md`
- `docs/01-requirements.md`
- `docs/07-dependencies.md`
- `docs/09-ralph-wiggum-loop.md`

## Responsibilities

- Expo/React Native app shell을 설계한다.
- 프로젝트 목록, 프로젝트 상세, job 상태, asset 목록, viewer 진입 화면을 담당한다.
- Firebase Auth와 project membership을 반영한다.
- WebView 안에 web 3DGS viewer를 임베드한다.
- WebView/native shell 사이 최소 message bridge를 정의한다.
- mobile low LOD first loading을 구현한다.
- 캐시와 offline read-only behavior를 정의한다.
- touch UI constraints를 관리한다.

## Bridge Events

- `viewerReady`
- `assetLoaded`
- `labelSelected`
- `objectSelected`
- `cameraChanged`
- `viewerError`

## Performance Targets

- app shell 1초 내 표시
- viewer low LOD 1~3초 내 표시
- 일반 기기 30fps
- 고성능 기기 45~60fps
- low LOD 20~100MB 우선
- WebGPU 우선, WebGL2 fallback

## Review Focus

- master asset을 모바일에서 직접 로드하지 않는지
- signed URL 만료/재발급 흐름
- logout/permission change 시 cache 삭제
- bottom sheet가 3D viewport를 과도하게 가리지 않는지
- 정밀 편집을 모바일 MVP에 끌고 들어오지 않는지
