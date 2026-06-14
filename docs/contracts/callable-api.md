# Callable API Contract

All client callables require Firebase Auth and enforced App Check.

## `createProject`

Input:

```json
{ "name": "Project name" }
```

Output:

```json
{ "projectId": "project_id" }
```

The backend creates both the project and owner membership atomically.

## `createJobFromUpload`

Input:

```json
{
  "projectId": "project_id",
  "uploadId": "upload_id"
}
```

The backend derives:

```text
projects/{projectId}/uploads/{uploadId}/source.mp4
```

It verifies membership, editor/owner role, and object existence.

Output:

```json
{
  "jobId": "job_id",
  "deduped": false
}
```

## `getJobStatus`

Input:

```json
{
  "projectId": "project_id",
  "jobId": "job_id"
}
```

Output is allowlisted to user-safe status, progress, stage, output asset ids, safe error fields, and timestamps. It must not expose worker ids, lease fields, internal paths, or internal log references.

## `issueAssetSignedUrl`

Input:

```json
{
  "projectId": "project_id",
  "assetPath": "projects/project_id/splats/job_id/viewer/low/scene.sog"
}
```

## `cancelJob`

Input:

```json
{
  "projectId": "project_id",
  "jobId": "job_id"
}
```

- Queued jobs transition directly to `cancelled`.
- Active jobs set `cancellationRequested=true`.
- Worker heartbeat returns the cancellation flag and the worker transitions the job to `cancelled`.

Allowed paths:

- `splats/{jobId}/viewer/{high|medium|low}/{file}`
- `metadata/{jobId}/label-sidecar.json`
- `metadata/{jobId}/label-sidecar-{high|medium|low}.json`
- `metadata/{jobId}/viewer-asset-manifest.json`

Explicitly excluded:

- master splat
- raw/colmap frames
- masks
- features
- frame manifest

Output:

```json
{
  "assetPath": "...",
  "signedUrl": "short-lived URL",
  "expiresInSeconds": 3600
}
```
