# 에이전트 구성

## 운영 원칙

- Parent Codex는 PM/Integrator 역할을 맡아 문서, 작업 분배, 결과 통합, 최종 의사결정을 관리한다.
- 각 에이전트는 자기 담당 영역의 문서를 우선 검토하고, 다른 에이전트의 작업을 되돌리지 않는다.
- 코드 구현 단계에서는 에이전트별 write scope를 분리한다.
- UI 개발과 UI 평가는 반드시 분리한다.
- Security Agent는 구현자라기보다 gate/reviewer 역할을 수행한다.

## 생성된 에이전트

| 역할 | Agent ID | Nickname | 주요 책임 |
|---|---|---|---|
| Architect Agent | `019e94dc-42ee-7fc3-9ec0-a07a4aedad71` | Mendel | 요구사항, 아키텍처, MVP 범위, 의사결정 관리 |
| Pipeline/ML Agent | `019e94dc-43fd-7373-a718-dcf8d1d51474` | Leibniz | frame extraction, COLMAP, SAM2, DINOv2, dynamic masking |
| 3DGS Agent | `019e94dc-446e-7da2-b035-2e583529f714` | Mencius | gsplat, label sidecar, Gaussian-label assignment, LOD/export |
| Backend/Firebase Agent | `019e94dc-44fd-7113-bd04-4d837f5811fa` | Ptolemy | Firebase Auth, Firestore, Storage, Functions, job queue |
| Security Agent | `019e94dc-4740-7c10-a3dd-74b8810eee34` | Feynman | Security Rules, App Check, IAM, Secret Manager, signed URL, worker isolation |
| DevOps/GPU Agent | `019e94dc-4845-7872-a221-91f69c26b97c` | Carson | Docker, CUDA, PyTorch, GPU worker, smoke tests, deployment |

## 추가 생성된 에이전트

| 역할 | Agent ID | Nickname | 주요 책임 |
|---|---|---|---|
| Viewer Agent | `019e94dd-4475-7080-aee8-c53eb89c760b` | Russell | 3DGS web viewer, label overlay, object picking, LOD, orthomap |
| UI Development Agent | `019e94dd-44e0-7623-8e77-9fd505bbfabc` | Kant | web app screens, upload flow, dashboard, labeling UI shell, viewer layout |
| UI Evaluation Agent | `019e94dd-456e-7980-8cd6-8a541ef7a2a5` | Tesla | UX QA, accessibility, responsive checks, Playwright screenshot workflow |
| Mobile Agent | `019e94dd-4677-7701-b459-6b4c140d327d` | Boyle | Expo/React Native, WebView viewer, mobile LOD, touch UX, cache |
| QA/Eval Agent | `019e94dd-470e-7892-ade9-66a23b2f3a0e` | Lagrange | test datasets, pipeline metrics, viewer performance, MVP acceptance gates |

## 권장 생성 순서

1. Architect, Pipeline/ML, 3DGS, Backend/Firebase, Security, DevOps/GPU를 먼저 운영한다.
2. DevOps/GPU가 smoke test 기준을 정하면 Pipeline/ML이 worker 실행 계획을 구체화한다.
3. 3DGS Agent가 label sidecar와 export 구조를 정하면 Viewer Agent를 생성한다.
4. Viewer Agent가 viewer data contract를 정하면 UI Development Agent를 생성한다.
5. UI Development Agent가 첫 화면 흐름을 잡으면 UI Evaluation Agent와 Mobile Agent를 생성한다.
6. end-to-end MVP가 잡히면 QA/Eval Agent를 생성해 acceptance gate를 고정한다.

## Ralph Wiggum Loop

비 trivial 변경은 [09-ralph-wiggum-loop.md](./09-ralph-wiggum-loop.md)의 루프를 따른다.

- Parent Codex가 구현 또는 통합을 수행한다.
- Parent Codex가 먼저 자체 변경을 리뷰한다.
- 변경 범위에 맞는 2~4개 전문 에이전트에게 리뷰를 요청한다.
- 피드백을 반영하고 테스트/검증을 다시 실행한다.
- 관련 리뷰어가 만족하거나 명시적으로 남은 리스크를 승인할 때까지 반복한다.

## 에이전트별 기준 문서

| 역할 | 기준 문서 |
|---|---|
| Architect | `docs/agents/architect-agent.md` |
| Pipeline/ML | `docs/agents/pipeline-ml-agent.md` |
| 3DGS | `docs/agents/3dgs-agent.md` |
| Backend/Firebase | `docs/agents/backend-firebase-agent.md` |
| Security | `docs/agents/security-agent.md` |
| DevOps/GPU | `docs/agents/devops-gpu-agent.md` |
| Viewer | `docs/agents/viewer-agent.md` |
| UI Development | `docs/agents/ui-development-agent.md` |
| UI Evaluation | `docs/agents/ui-evaluation-agent.md` |
| Mobile | `docs/agents/mobile-agent.md` |
| QA/Eval | `docs/agents/qa-eval-agent.md` |
