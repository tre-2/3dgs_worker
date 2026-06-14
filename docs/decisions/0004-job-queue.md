# 0004. Job Queue

## Decision

MVP job queue는 **Firestore job document + Cloud Functions dispatcher + RunPod worker polling** 구조로 시작한다.

## Rationale

- RunPod 초기 연동에서는 Cloud Tasks/Pub/Sub 직접 통합보다 polling 또는 dispatcher 방식이 단순하다.
- Firestore job state를 제품 UI와 worker coordination의 단일 상태원으로 사용할 수 있다.
- 이후 Google Cloud GPU로 이전할 경우 Cloud Tasks 또는 Pub/Sub로 교체 가능하다.

## Constraints

- worker는 `queued` 또는 `retryable` 상태의 backend-issued job만 처리한다.
- worker는 job lock/lease를 획득한 뒤 처리한다.
- lease timeout과 heartbeat를 둔다.
- 동일 upload에 중복 job이 생기지 않도록 idempotency key를 둔다.

## Future

- GCP 중심 운영으로 전환하면 Cloud Tasks 또는 Pub/Sub를 재검토한다.
