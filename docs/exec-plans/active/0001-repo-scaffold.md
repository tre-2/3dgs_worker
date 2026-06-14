# 0001. Repo Scaffold

## Goal

MVP 구현을 시작할 수 있도록 web, mobile, Firebase, worker, shared package의 기본 폴더 구조와 tooling 결정을 반영한다.

## Status

Completed on 2026-06-10. Dependencies are locked, Expo compatibility passes, and the first full typecheck/build passes.

## Proposed Structure

```text
apps/
  web/
  mobile/
services/
  firebase/
  worker/
packages/
  shared/
  viewer/
infra/
samples/
```

## Defaults

- Web: Next.js + React + TypeScript
- Mobile: Expo/React Native + WebView
- Firebase Functions: 2nd gen, Node.js 22
- Worker: Linux Docker + Python 3.10 + CUDA 12.x
- Package manager: npm unless changed before scaffold

## Acceptance

- Structure exists.
- README explains each folder.
- No GPU dependency installed locally.
- No secrets committed.

## Created

- `apps/web`
- `apps/mobile`
- `services/firebase`
- `services/worker`
- `packages/shared`
- `packages/viewer`
- `infra`
- `samples`
- root `package.json`
- root `package-lock.json`
- root `.env.example`

## Verification

- `npm run typecheck`: passed
- `npm run build`: passed
- `npx expo install --check`: passed
- docs/contracts/security checks: passed
- worker Python syntax check: passed
