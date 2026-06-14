# Viewer Asset Manifest

## Path

```text
projects/{projectId}/metadata/{jobId}/viewer-asset-manifest.json
```

## Purpose

Tell web/mobile viewers which asset format and LOD files are available.

## Schema Draft

```json
{
  "schemaVersion": "viewer-asset-manifest.v1",
  "projectId": "project_123",
  "jobId": "job_123",
  "defaultFormat": "sog",
  "fallbackFormat": "compressed-ply",
  "lods": {
    "high": {
      "assetPath": "projects/project_123/splats/job_123/viewer/high/scene.sog",
      "labelSidecarPath": "projects/project_123/metadata/job_123/label-sidecar-high.json",
      "target": "desktop-editor"
    },
    "medium": {
      "assetPath": "projects/project_123/splats/job_123/viewer/medium/scene.sog",
      "labelSidecarPath": "projects/project_123/metadata/job_123/label-sidecar-medium.json",
      "target": "tablet-high-end-mobile"
    },
    "low": {
      "assetPath": "projects/project_123/splats/job_123/viewer/low/scene.sog",
      "labelSidecarPath": "projects/project_123/metadata/job_123/label-sidecar-low.json",
      "target": "mobile"
    }
  },
  "performanceTargets": {
    "mobileFps": 30,
    "mobileFirstVisibleSec": 3,
    "mobileAssetSizeMbMax": 100
  }
}
```

## Rules

- Mobile loads `low` first.
- Mobile never loads master asset.
- Signed URLs are issued by backend per asset path.
- Viewer must handle missing LOD gracefully.
