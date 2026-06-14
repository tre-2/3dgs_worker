# Frame Manifest

## Path

```text
projects/{projectId}/metadata/{jobId}/frame-manifest.json
```

## Purpose

Track stable frame ids across raw frames, COLMAP-only corrected frames, quality scores, poses, masks, and features.

## Schema Draft

```json
{
  "schemaVersion": "frame-manifest.v1",
  "projectId": "project_123",
  "jobId": "job_123",
  "sourceUploadId": "upload_123",
  "frames": [
    {
      "frameId": "000001",
      "rawPath": "projects/project_123/frames_raw/job_123/000001.jpg",
      "colmapPath": "projects/project_123/frames_colmap/job_123/000001.jpg",
      "timestampSec": 0.0,
      "width": 1920,
      "height": 1080,
      "quality": {
        "blurScore": 123.4,
        "exposureScore": 0.72,
        "contrastScore": 0.61,
        "opticalFlowJump": 0.12,
        "compressionArtifactScore": 0.18
      },
      "colmap": {
        "eligible": true,
        "registered": true,
        "poseId": "000001"
      }
    }
  ]
}
```

## Invariants

- `frameId` is stable across all pipeline outputs.
- `rawPath` is canonical for SAM2, DINOv2, 3DGS, labels, viewer assets.
- `colmapPath` is pose estimation only.
- `rawPath` and `colmapPath` must have identical geometry.
