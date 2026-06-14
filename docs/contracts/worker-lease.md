# Worker Lease Contract

## Purpose

Allow a RunPod worker to claim one backend-issued job without exposing job-state mutation to clients.

## Preconditions

- Worker authenticates to Firebase HTTPS endpoints with a Secret Manager-backed bearer token.
- Claim response includes a signed per-claim lease token bound to `projectId`, `jobId`, `workerId`, and expiration.
- Job status is `queued` or explicitly `retryable`.
- Existing lease is absent or expired.
- `workerProvider` is `runpod`.

## Claim Transaction

Set atomically:

- `status`: `preprocessing`
- `workerId`
- `leaseExpiresAt`
- `heartbeatAt`
- `startedAt` if absent
- `updatedAt`

The transaction must fail when another valid lease exists.

MVP endpoint:

```text
POST claimWorkerJob
Authorization: Bearer <RUNPOD_WORKER_TOKEN>
```

## Heartbeat

- Worker refreshes `heartbeatAt` and `leaseExpiresAt` during long stages.
- Heartbeat rejects expired Firestore leases and returns a renewed signed lease token.
- Default lease: 30 minutes.
- Heartbeat interval: 60 seconds or less.

MVP endpoint:

```text
POST heartbeatWorkerJob
```

## Status Transitions

Allowed forward transitions:

```text
queued
  -> preprocessing
  -> pose_estimating
  -> segmenting
  -> masking_dynamic_objects
  -> training_3dgs
  -> exporting_viewer_assets
  -> completed
```

Any active stage may transition to `failed` or `cancelled`.

MVP endpoint:

```text
POST transitionWorkerJob
```

## Output Boundary

- Worker writes only under the claimed `projectId` and `jobId`.
- Worker cannot replace `createdBy`, `uploadId`, `inputStoragePath`, or `idempotencyKey`.
- Heartbeat and transition calls require the signed per-claim lease token; caller-supplied worker ids are not trusted.
- Worker stores safe error fields in Firestore and detailed stack traces only in protected logs.

## Retry

- Expired leases may be reclaimed after backend review or retry policy.
- Retry count and last failure code should be recorded before production rollout.
