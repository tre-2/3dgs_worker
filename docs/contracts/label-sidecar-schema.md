# Label Sidecar Schema

## Path

```text
projects/{projectId}/metadata/{jobId}/label-sidecar.json
```

## Purpose

Attach labels to Gaussian/splat ids without modifying the master 3DGS format.

## Schema Draft

```json
{
  "schemaVersion": "label-sidecar.v1",
  "projectId": "project_123",
  "jobId": "job_123",
  "assetId": "asset_123",
  "splatIdSpace": "viewer-low-v1",
  "labels": [
    {
      "labelId": "wall",
      "name": "Wall",
      "color": "#4E79A7"
    }
  ],
  "assignments": [
    {
      "gaussianId": 12345,
      "labelId": "wall",
      "confidence": 0.84,
      "sourceFrameIds": ["000010", "000011"],
      "sourceMaskIds": ["000010/mask_003"],
      "objectInstanceId": "obj_wall_01"
    }
  ],
  "unknownLabelId": "unknown",
  "dynamicIgnoredLabelId": "dynamic_ignored"
}
```

## Rules

- Labels are confidence-bearing metadata, not guaranteed ground truth.
- Missing or low-confidence assignments should display as `unknown`.
- Dynamic object dominated Gaussians should be removed or marked `dynamic_ignored`.
- If LOD export remaps Gaussian ids, include a remap table or use LOD-specific sidecar files.
