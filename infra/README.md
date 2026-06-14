# Infrastructure

Deployment and provider notes.

## Current Decision

- GPU provider: RunPod
- Firebase: Auth, Firestore, Storage, Functions, App Check
- Worker dispatch: Firestore job document + Functions dispatcher + RunPod worker polling

## Next Infra Work

- Define RunPod template or custom image build.
- Define secret injection.
- Define worker shutdown/cost-control policy.
- Define Firebase project environments: dev, staging, prod.
