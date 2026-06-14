# 3DGS-SAM-VR 문서 인덱스

이 폴더는 라벨 기반 3D Gaussian Splatting 자동 생성/뷰어 플랫폼을 구현하기 위한 기준 문서 모음이다.

## 문서 목록

| 문서 | 역할 |
|---|---|
| [01-requirements.md](./01-requirements.md) | 제품 목표, 사용자, 기능/비기능 요구사항 |
| [02-system-architecture.md](./02-system-architecture.md) | Firebase, GPU worker, web/mobile app, storage 구조 |
| [03-pipeline-spec.md](./03-pipeline-spec.md) | 영상 업로드부터 라벨 포함 3DGS 생성까지의 처리 파이프라인 |
| [04-security-management.md](./04-security-management.md) | 인증, 권한, Storage/Firestore rules, GPU worker, secret 관리 |
| [05-open-source-license.md](./05-open-source-license.md) | 후보 오픈소스의 상업 이용 가능성 및 사용 원칙 |
| [06-mvp-roadmap.md](./06-mvp-roadmap.md) | MVP 단계별 구현 범위와 우선순위 |
| [07-dependencies.md](./07-dependencies.md) | 앱, Firebase, GPU worker, AI/3D pipeline 의존성 및 환경 분리 전략 |
| [08-agent-organization.md](./08-agent-organization.md) | 역할별 개발 에이전트 구성, 책임 범위, 생성 상태 |
| [09-ralph-wiggum-loop.md](./09-ralph-wiggum-loop.md) | 구현-자체검토-에이전트리뷰-수정-검증 반복 루프 운영 규칙 |
| [agents/](./agents/) | 각 에이전트별 charter와 리뷰 기준 |
| [contracts/](./contracts/) | job, storage, frame, label, viewer asset 계약 |
| [decisions/](./decisions/) | 주요 기술/제품 결정 기록 |
| [evals/](./evals/) | 테스트 데이터셋과 MVP acceptance gate |
| [exec-plans/](./exec-plans/) | 구현 실행 계획 |
| [../skills/](../skills/) | 반복 작업 단위 Codex skills |

## Code Scaffold

| Path | Purpose |
|---|---|
| [../apps/web](../apps/web) | Next.js web app scaffold |
| [../apps/mobile](../apps/mobile) | Expo/React Native mobile scaffold |
| [../services/firebase](../services/firebase) | Firebase Functions, rules, emulator config |
| [../services/worker](../services/worker) | RunPod GPU worker scaffold |
| [../packages/shared](../packages/shared) | Shared TypeScript contracts |
| [../packages/viewer](../packages/viewer) | Viewer integration package |
| [../infra](../infra) | RunPod/provider notes |
| [../samples](../samples) | Sample dataset placeholders |

## 현재 기준

- 최상위 기획 초안은 [../PLAN.md](../PLAN.md)에 유지한다.
- 세부 구현 판단은 이 `docs/` 문서들을 기준으로 갱신한다.
- 실제 구현 중 결정이 바뀌면 관련 문서와 `PLAN.md`를 함께 업데이트한다.
