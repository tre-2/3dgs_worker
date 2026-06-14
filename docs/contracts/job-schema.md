# Job Schema

## Firestore Path

```text
projects/{projectId}/jobs/{jobId}
```

## Status Values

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

## Fields

| Field | Type | Notes |
|---|---|---|
| `projectId` | string | parent project id |
| `uploadId` | string | source upload id |
| `createdBy` | string | Firebase uid |
| `status` | string | one of status values |
| `progress` | number | 0-100 |
| `currentStage` | string | human-readable safe stage |
| `inputStoragePath` | string | source upload path |
| `outputAssetIds` | string[] | generated asset ids |
| `workerProvider` | string | `runpod` for MVP |
| `workerId` | string? | active worker id |
| `leaseExpiresAt` | timestamp? | worker lease timeout |
| `heartbeatAt` | timestamp? | worker heartbeat |
| `errorCode` | string? | safe error code |
| `errorMessageSafe` | string? | user-facing message |
| `internalLogRef` | string? | Cloud Logging or worker log reference |
| `idempotencyKey` | string | prevents duplicate jobs |
| `createdAt` | timestamp | server timestamp |
| `updatedAt` | timestamp | server timestamp |
| `startedAt` | timestamp? | worker start |
| `completedAt` | timestamp? | completed/failed/cancelled |

## Worker Rules

- Worker may process only backend-issued jobs.
- Worker must acquire a lease before changing job status.
- Worker must heartbeat during long processing.
- Worker must write safe error messages only.
- Internal stack traces stay in logs, not user-facing fields.
