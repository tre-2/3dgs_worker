# Ralph Wiggum Loop 운영 규칙

## 배경

OpenAI의 Harness Engineering 글은 사람이 목표와 환경을 설계하고, Codex가 표준 개발 도구와 에이전트 리뷰를 활용해 변경을 반복적으로 완성하는 방식을 설명한다. 이 문서에서는 그 방식을 3DGS-SAM-VR 프로젝트의 기본 개발 루프로 고정한다.

참고:

- https://openai.com/ko-KR/index/harness-engineering/

## 목적

Ralph Wiggum Loop는 기능 구현을 한 번에 끝났다고 보지 않고, 다음 반복을 통해 품질을 끌어올리는 운영 방식이다.

1. 구현 또는 문서 변경
2. Codex 자체 리뷰
3. 관련 전문 에이전트 리뷰
4. 피드백 반영
5. 테스트/스크린샷/보안 검증
6. 리뷰어가 만족할 때까지 반복

## 활성화 상태

이 리포지터리에서는 Ralph Wiggum Loop를 **활성화된 기본 운영 모드**로 간주한다.

다음 작업은 반드시 루프를 적용한다.

- 새로운 기능 구현
- 아키텍처 또는 데이터 계약 변경
- Firebase/Auth/Storage/Functions 변경
- GPU worker, dependency, Docker 변경
- 3DGS training/export/label metadata 변경
- Web viewer 또는 mobile viewer 변경
- 사용자 workflow, UI layout, labeling UI 변경
- Security rules, signed URL, IAM, secret handling 변경

작은 문구 수정이나 단순 문서 오탈자 수정은 루프를 생략할 수 있다.

## 기본 루프

```mermaid
flowchart LR
    A["Define Task"] --> B["Implement Locally"]
    B --> C["Self Review"]
    C --> D["Run Tests / Checks"]
    D --> E["Spawn Relevant Review Agents"]
    E --> F["Collect Findings"]
    F --> G{"All Reviewers Satisfied?"}
    G -->|No| H["Apply Fixes"]
    H --> C
    G -->|Yes| I["Record Outcome"]
```

## 역할

### Parent Codex

- 작업을 쪼개고 write scope를 정한다.
- 직접 구현하거나 worker agent에 구현을 위임한다.
- 자체 리뷰를 먼저 수행한다.
- 관련 에이전트 리뷰를 요청한다.
- 피드백을 통합하고 최종 완료 여부를 판단한다.

### Review Agents

- 각자 담당 영역의 결함, 누락, 리스크를 찾는다.
- 선호가 아니라 blocker/risk/test gap 중심으로 리뷰한다.
- 수정 방향이 필요한 경우 구체적인 acceptance condition을 제시한다.

### User

- 제품 의도, 우선순위, tradeoff를 결정한다.
- 루프가 발견한 리스크 중 제품적 판단이 필요한 사안을 승인하거나 수정한다.

## 변경 유형별 리뷰어

| 변경 유형 | 필수 리뷰어 |
|---|---|
| Pipeline/COLMAP/SAM2/DINOv2 | Pipeline/ML, DevOps/GPU, QA/Eval |
| 3DGS training/export/label sidecar | 3DGS, Viewer, QA/Eval |
| Viewer rendering/label overlay/object picking | Viewer, UI Evaluation, QA/Eval |
| Web app/upload/dashboard/labeling UI | UI Development, UI Evaluation |
| Mobile app/WebView/LOD/cache | Mobile, Viewer, UI Evaluation |
| Firebase/Auth/Firestore/Storage/Functions | Backend/Firebase, Security, QA/Eval |
| Security rules/IAM/secrets/signed URLs | Security, Backend/Firebase, QA/Eval |
| Docker/CUDA/dependency changes | DevOps/GPU, Pipeline/ML, QA/Eval |
| Architecture/docs/contracts | Architect plus affected domain agents |

## 자체 리뷰 체크리스트

Parent Codex는 에이전트 리뷰 전 먼저 다음을 확인한다.

- 변경이 `PLAN.md`와 `docs/` 계약을 어기지 않는가
- 관련 문서를 업데이트했는가
- 테스트 또는 검증 방법이 있는가
- 보안 경계가 약해지지 않았는가
- 라이선스 제한 코드가 새로 들어오지 않았는가
- 원본 프레임과 COLMAP 보정 프레임의 사용 원칙이 지켜졌는가
- viewer/mobile 성능 목표와 충돌하지 않는가

## 완료 기준

작업은 다음 조건을 만족해야 완료로 본다.

- 관련 테스트 또는 smoke check가 통과했다.
- 관련 에이전트 리뷰에서 blocker가 없다.
- 남은 리스크가 있으면 문서화되어 있고 사용자가 판단할 수 있다.
- 사용자에게 보이는 결과 또는 다음 액션이 명확하다.

## 기록 방식

큰 기능은 `docs/` 아래에 별도 계획 또는 결정 기록을 남긴다.

권장 위치:

```text
docs/decisions/
docs/exec-plans/
docs/evals/
```

아직 해당 폴더가 없으면 필요할 때 생성한다.
