# Storage Layout

## Root

```text
projects/{projectId}/
```

## Paths

| Path | Writer | Reader |
|---|---|---|
| `uploads/{uploadId}/source.mp4` | client owner/editor | owner/editor |
| `frames_raw/{jobId}/...` | worker | backend/worker |
| `frames_colmap/{jobId}/...` | worker | backend/worker |
| `masks/{jobId}/...` | worker | backend/worker, authorized label tools |
| `features/{jobId}/...` | worker | backend/worker |
| `splats/{jobId}/master/...` | worker | backend/worker |
| `splats/{jobId}/viewer/high/...` | worker | project members via signed URL |
| `splats/{jobId}/viewer/medium/...` | worker | project members via signed URL |
| `splats/{jobId}/viewer/low/...` | worker | project members via signed URL |
| `metadata/{jobId}/frame-manifest.json` | worker | backend/worker |
| `metadata/{jobId}/label-sidecar.json` | worker/backend | project members |
| `metadata/{jobId}/viewer-asset-manifest.json` | worker/backend | project members |

## Rules

- Client direct write is limited to `uploads/`.
- Client cannot write generated artifacts or job status.
- Source video download is restricted to owner/editor by default.
- Viewer assets are accessed by short-lived signed URL.
- Worker output path must include matching `projectId` and `jobId`.
