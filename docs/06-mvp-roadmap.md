# MVP 로드맵

## 1차 MVP

목표는 단일 일반 영상에서 라벨 포함 3DGS를 자동 생성하고 웹 viewer에서 확인하는 것이다.

- 영상 업로드
- 프레임 추출
- 원본 프레임과 COLMAP용 보정 프레임 분리
- frame quality scoring
- COLMAP pose 추정
- SAM2 자동 segmentation
- 동적 객체 1차 masking
- gsplat 기반 3DGS 생성
- label sidecar metadata 생성
- 웹 viewer 라벨 overlay
- Firebase Storage/Firestore/Auth 연동
- 기본 보안 rules와 App Check 적용

## 2차

목표는 라벨 품질을 높이고 모바일 조회 경험을 추가하는 것이다.

- Human-in-the-loop 라벨 수정 UI
- SAM2 video propagation 기반 라벨 확장
- DINOv2 feature 기반 유사 객체 라벨 추천
- 모바일 low/medium LOD asset 생성
- Expo/React Native + WebView viewer
- 정사 맵/Top-down 현황 대시보드
- 프로젝트별 label taxonomy 관리

## 3차

목표는 360도 영상과 대규모 현장 운영에 대응하는 것이다.

- 360도 equirectangular/cubemap 처리
- reconstruction 실패 구간 자동 분할/merge
- 대규모 batch processing
- 재학습/증분 업데이트
- 팀 협업 권한
- 품질 점수 리포트
- asset lifecycle/retention 정책
- native mobile viewer 성능 검토

## 우선순위 원칙

- 먼저 일반 영상에서 pipeline 성공률을 확보한다.
- 그 다음 라벨 포함 3DGS viewer를 안정화한다.
- 모바일은 조회 중심으로 시작하고 고성능 편집은 웹에 남긴다.
- 360도 영상은 MVP 후반 또는 2차 이후에 본격 최적화한다.
- 보안은 MVP부터 적용하고 나중에 덧붙이지 않는다.
