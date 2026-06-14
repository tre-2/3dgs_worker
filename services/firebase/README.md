# Firebase Service

Firebase Functions, Firestore rules, Storage rules, and emulator configuration scaffold.

## MVP Boundary

- Client writes uploads only.
- Client does not write generated artifacts or job status.
- Cloud Functions validate Auth, App Check, membership, and role.
- RunPod GPU worker processes backend-issued jobs only.
