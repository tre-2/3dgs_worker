---
name: firebase-security-review
description: Review Firebase and Google Cloud security for this project, including Auth, project membership, Firestore rules, Storage rules, App Check, Cloud Functions authorization, signed URLs, Secret Manager, IAM, audit logging, and GPU worker isolation.
---

# Firebase Security Review

Use this skill for any backend, Firebase, storage, signed URL, worker, auth, or security-sensitive change.

## References

- `docs/04-security-management.md`
- `docs/02-system-architecture.md`
- `docs/agents/security-agent.md`
- `docs/agents/backend-firebase-agent.md`

## Review Steps

1. Identify touched resources: Auth, Firestore, Storage, Functions, App Check, IAM, worker, secrets, signed URLs.
2. Confirm access is project/member based through `projects/{projectId}/members/{uid}`.
3. Confirm default deny behavior for Firestore and Storage.
4. Confirm client writes are limited to upload requests and allowed user metadata.
5. Confirm client cannot write generated paths or job status.
6. Confirm callable functions validate Auth, App Check, membership, and role.
7. Confirm signed URLs have short expiry and audit records.
8. Confirm source video download is restricted to owner/editor by default.
9. Confirm generated viewer assets are accessible only to project members.
10. Confirm worker service accounts follow least privilege.
11. Confirm secrets are in Secret Manager and absent from source, images, logs, and client bundles.

## Generated Paths Clients Must Not Write

- `frames_raw`
- `frames_colmap`
- `masks`
- `splats`
- job status fields
- internal worker outputs

## Required Tests

- Firestore rules emulator tests for unauthenticated, non-member, viewer, editor, owner.
- Storage rules emulator tests for upload path, generated paths, source video read, viewer asset read.
- Callable function tests for missing auth, missing App Check, wrong role, wrong project.
- Signed URL issuance tests for asset type, role, expiry, and audit event.

## Review Output

Return:

- Blockers.
- High-risk findings.
- Missing emulator tests.
- Required rule/function changes.
- Residual risks acceptable for MVP.
