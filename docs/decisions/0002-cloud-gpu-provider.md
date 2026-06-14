# 0002. Cloud GPU Provider

## Decision

초기 GPU worker provider는 **RunPod**를 1차 후보로 둔다.

## Rationale

- 로컬에서 대규모 GPU를 사용할 수 없다는 제약이 있다.
- RunPod는 빠른 실험, 비용 관리, GPU 선택 유연성이 좋아 MVP worker smoke test에 적합하다.
- Firebase/GCP와의 완전한 IAM 통합은 약하지만, 초기에는 signed URL/worker token/queue 기반으로 보완한다.

## Security Requirements

- RunPod worker는 사용자가 직접 호출할 수 없어야 한다.
- worker token과 per-job authorization을 분리한다.
- worker는 backend-issued job만 처리한다.
- RunPod worker token은 runtime secret으로 주입하고 image에 bake하지 않는다.
- Firebase Admin credential은 RunPod container에 넣지 않는다.
- asset transfer는 short-lived signed URL을 사용한다.
- 로그에 signed URL, token, source URL을 남기지 않는다.

## Alternatives

- Google Cloud GPU: Firebase/IAM 통합은 좋지만 초기 비용/설정이 무거울 수 있다.
- Lambda Labs: 실험 후보로 유지한다.
- GCE/GKE GPU: 운영 안정화 단계에서 재검토한다.
