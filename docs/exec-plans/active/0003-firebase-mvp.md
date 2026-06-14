# 0003. Firebase MVP

## Goal

Firebase Auth, Firestore, Storage, Functions, App Check, and job status foundation을 구현한다.

## Status

Prepared. Firebase service scaffold, rules skeleton, emulator config, and callable function stubs now exist. Dependency install and emulator execution are pending local Node/npm setup.

## Steps

1. Initialize Firebase project structure under `services/firebase/`.
2. Define Firestore schema for projects, members, jobs, assets, labels.
3. Define Storage rules and upload/generated path separation.
4. Implement callable functions:
   - `createProject`
   - `requestUpload`
   - `createJobFromUpload`
   - `getJobStatus`
   - `issueAssetSignedUrl`
5. Add rules emulator tests.
6. Run `firebase-security-review` skill.

## Acceptance

- Auth required for project access.
- Membership roles enforced.
- Client can write uploads only.
- Client cannot write generated paths or job status.
- Signed URL issuance validates role and expiry.
- Rules emulator tests pass.
