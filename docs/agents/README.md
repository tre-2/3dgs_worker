# Agent Charters

각 파일은 특정 에이전트가 작업을 시작할 때 먼저 읽어야 하는 역할별 charter다.

## 목록

| Agent | Charter |
|---|---|
| Architect Agent | [architect-agent.md](./architect-agent.md) |
| Pipeline/ML Agent | [pipeline-ml-agent.md](./pipeline-ml-agent.md) |
| 3DGS Agent | [3dgs-agent.md](./3dgs-agent.md) |
| Backend/Firebase Agent | [backend-firebase-agent.md](./backend-firebase-agent.md) |
| Security Agent | [security-agent.md](./security-agent.md) |
| DevOps/GPU Agent | [devops-gpu-agent.md](./devops-gpu-agent.md) |
| Viewer Agent | [viewer-agent.md](./viewer-agent.md) |
| UI Development Agent | [ui-development-agent.md](./ui-development-agent.md) |
| UI Evaluation Agent | [ui-evaluation-agent.md](./ui-evaluation-agent.md) |
| Mobile Agent | [mobile-agent.md](./mobile-agent.md) |
| QA/Eval Agent | [qa-eval-agent.md](./qa-eval-agent.md) |

## 공통 규칙

- 다른 에이전트의 변경을 되돌리지 않는다.
- 자기 담당 영역의 기준 문서를 먼저 읽는다.
- 구현 변경 전후로 관련 문서를 갱신한다.
- 비 trivial 작업은 `docs/09-ralph-wiggum-loop.md`를 따른다.
- blocker, risk, missing test를 선호보다 우선해서 보고한다.
