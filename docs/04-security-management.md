# 보안 관리 계획

## 목표

이 플랫폼은 사용자가 업로드한 영상, 중간 프레임, segmentation mask, 라벨 metadata, 3DGS asset을 다룬다. 모든 데이터는 프로젝트 단위로 격리하고, 앱/백엔드/GPU worker가 각자 필요한 권한만 갖도록 설계한다.

참고 기준:

- Firebase Security Rules: https://firebase.google.com/docs/rules/rules-behavior
- Firebase Storage Rules: https://firebase.google.com/docs/reference/security/storage
- Firebase App Check: https://firebase.google.com/docs/app-check
- Cloud Functions callable functions: https://firebase.google.com/docs/functions/callable
- Google Cloud Secret Manager: https://docs.cloud.google.com/secret-manager/docs/overview
- Secret Manager best practices: https://docs.cloud.google.com/secret-manager/docs/best-practices

## 보안 원칙

- 기본은 deny-all로 시작하고 필요한 경로만 허용한다.
- 사용자는 본인이 속한 project의 resource만 읽고 쓸 수 있다.
- client는 job 상태 요청과 업로드 요청만 할 수 있고, GPU 작업을 직접 실행할 수 없다.
- GPU worker는 backend에서 발급한 job만 처리한다.
- secret, service account key, model provider key는 코드와 client bundle에 포함하지 않는다.
- 공개 URL은 최소화하고, 필요 시 짧은 만료 시간을 가진 signed URL을 사용한다.
- 원본 영상과 결과 asset은 project id, owner/team id, job id 기준으로 분리 저장한다.

## 인증과 권한

### Firebase Auth

- 모든 프로젝트 resource 접근은 Firebase Auth를 통과해야 한다.
- MVP 권한 모델은 `owner`, `editor`, `viewer`로 시작한다.
- 관리자 기능은 custom claims 또는 Firestore membership 문서로 제어한다.

### 권한 모델

| 역할 | 권한 |
|---|---|
| owner | 프로젝트 생성/삭제, 멤버 관리, 모든 asset 접근 |
| editor | 업로드, 라벨 수정, job 실행 요청, 결과 확인 |
| viewer | 결과 asset과 라벨 조회, 코멘트 작성 |
| worker | 지정된 job과 storage path만 처리 |

## Firestore 보안

Firestore는 project membership을 기준으로 접근을 허용한다.

권장 collection 구조:

```text
users/{userId}
projects/{projectId}
projects/{projectId}/members/{userId}
projects/{projectId}/jobs/{jobId}
projects/{projectId}/assets/{assetId}
projects/{projectId}/labels/{labelId}
```

Firestore rules 방향:

- `projects/{projectId}`는 member만 읽을 수 있다.
- project 생성은 인증 사용자만 가능하다.
- job 생성은 `owner` 또는 `editor`만 가능하다.
- job 상태 변경은 client가 직접 하지 않고 Cloud Functions의 worker endpoint가 수행한다.
- label 수정은 `owner` 또는 `editor`만 가능하다.
- viewer는 label과 asset metadata를 읽을 수 있지만 수정할 수 없다.

## Storage 보안

권장 Storage path:

```text
projects/{projectId}/uploads/{uploadId}/source.mp4
projects/{projectId}/frames_raw/{jobId}/...
projects/{projectId}/frames_colmap/{jobId}/...
projects/{projectId}/masks/{jobId}/...
projects/{projectId}/splats/{jobId}/master/...
projects/{projectId}/splats/{jobId}/viewer/high/...
projects/{projectId}/splats/{jobId}/viewer/medium/...
projects/{projectId}/splats/{jobId}/viewer/low/...
```

Storage rules 방향:

- 업로드는 인증 사용자이며 project `owner/editor`인 경우만 허용한다.
- client가 직접 쓸 수 있는 경로는 `uploads/`로 제한한다.
- `frames_raw`, `frames_colmap`, `masks`, `splats`는 worker/backend만 쓸 수 있다.
- viewer asset 읽기는 project member에게만 허용한다.
- 원본 영상 다운로드는 `owner/editor`로 제한하고, viewer 역할에는 기본적으로 허용하지 않는다.
- 파일 크기, content type, metadata 검증을 rule과 backend 양쪽에서 수행한다.

## App Check

- Web, iOS, Android app에 Firebase App Check를 적용한다.
- Firestore, Storage, Callable Functions 호출에 App Check enforcement를 활성화한다.
- App Check는 사용자를 인증하는 기능이 아니므로 Firebase Auth와 함께 사용한다.
- 개발 환경에서는 debug token을 별도로 관리하고 production token과 분리한다.

## Cloud Functions 보안

- client callable function은 인증된 사용자만 호출할 수 있다.
- callable function은 `request.auth`와 App Check token을 모두 확인한다.
- job 생성 function은 project membership과 role을 검증한 뒤 queue에 job을 넣는다.
- signed URL 발급 function은 project membership, asset type, 만료 시간을 검증한다.
- backend admin SDK를 사용하는 function은 client 입력을 그대로 신뢰하지 않고 Firestore membership을 재조회한다.

## GPU Worker 보안

- GPU worker는 public endpoint를 열지 않는 것을 우선한다.
- 외부 GPU provider를 사용하는 경우 worker token과 job token을 분리한다.
- worker는 queue에서 받은 job id로 Firestore job 문서를 조회하고, 허용된 storage prefix만 접근한다.
- RunPod worker에는 broad Firebase service account를 주지 않는다.
- worker는 Secret Manager-backed bearer token으로 claim/heartbeat/transition endpoint를 호출한다.
- input/output transfer는 project/job 범위의 short-lived signed URL로 제한한다.
- worker output은 job id와 project id가 일치하는 경로에만 기록한다.
- worker log에는 원본 파일 URL, signed URL, secret, user token을 남기지 않는다.

## Secret 관리

- API key, service account credential, webhook secret, GPU provider token은 Secret Manager에 저장한다.
- secret 접근은 최소 권한 IAM으로 제한한다.
- local `.env`는 개발용으로만 사용하고 Git에 포함하지 않는다.
- secret rotation 주기를 정하고, 유출 의심 시 즉시 revoke/rotate한다.
- CI/CD는 배포에 필요한 secret만 읽을 수 있게 한다.

## 데이터 보호

- 원본 영상은 private bucket에 저장한다.
- 보정 프레임과 중간 산출물은 외부에 노출하지 않는다.
- 사용자가 삭제 요청을 하면 원본, 프레임, mask, splat, metadata를 함께 삭제하는 deletion workflow를 둔다.
- 장기 보관 정책과 자동 만료 정책을 프로젝트 설정으로 제공한다.
- 로그에는 개인 식별 정보와 원본 asset URL을 최소화한다.

## 감사와 모니터링

- job 생성, role 변경, asset 삭제, signed URL 발급은 audit event로 기록한다.
- 비정상적인 다운로드 빈도, 과도한 job 생성, 실패율 급증을 모니터링한다.
- Firebase/Cloud Logging에서 error, permission denied, storage access anomaly를 추적한다.
- 보안 rule은 emulator test로 검증한 뒤 배포한다.

## MVP 보안 체크리스트

- Firebase Auth 적용
- project membership 기반 Firestore rules 작성
- Storage rules에서 upload/read/write path 분리
- App Check 적용
- Cloud Functions에서 auth + role 검증
- GPU worker 직접 호출 차단
- Secret Manager 사용
- signed URL 만료 시간 제한
- worker log secret redaction
- rule emulator test 추가
