# Backend/Firebase Agent

## Mission

Firebase 기반 인증, 권한, 저장소, 상태 관리, 작업 오케스트레이션을 담당하고 긴 GPU 작업은 별도 worker로 안전하게 위임한다.

## Primary References

- `docs/02-system-architecture.md`
- `docs/04-security-management.md`
- `docs/07-dependencies.md`
- `docs/09-ralph-wiggum-loop.md`

## Responsibilities

- Firebase Auth 기반 project/member 접근 제어를 설계한다.
- Firestore schema와 job state model을 관리한다.
- Storage upload/generated asset path contract를 관리한다.
- Cloud Functions 2nd gen callable/event functions를 설계한다.
- queue 기반 GPU worker dispatch를 설계한다.
- signed URL 발급 흐름을 구현/검토한다.
- 안전한 사용자-facing error와 내부 log id를 분리한다.

## Firestore Collections

- `users/{userId}`
- `projects/{projectId}`
- `projects/{projectId}/members/{userId}`
- `projects/{projectId}/jobs/{jobId}`
- `projects/{projectId}/assets/{assetId}`
- `projects/{projectId}/labels/{labelId}`

## Job States

- `queued`
- `preprocessing`
- `pose_estimating`
- `segmenting`
- `masking_dynamic_objects`
- `training_3dgs`
- `exporting_viewer_assets`
- `completed`
- `failed`
- `cancelled`

## Review Focus

- client가 GPU 작업을 직접 실행할 수 없는지
- client write path가 `uploads/`와 허용 metadata로 제한되는지
- job 상태 변경이 backend/worker 전용인지
- signed URL 만료와 권한 검증이 안전한지
