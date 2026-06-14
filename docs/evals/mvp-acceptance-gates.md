# MVP Acceptance Gates

## End-to-End

- One clean normal video completes:
  - upload
  - frame extraction
  - COLMAP-only corrected frames
  - COLMAP poses
  - SAM2 masks on raw frames
  - DINOv2 features on raw frames
  - dynamic mask
  - gsplat output
  - label sidecar
  - viewer asset export
  - web viewer load

## Pipeline

- Corrected frames are used only for COLMAP pose estimation.
- Poor-quality videos produce warning or safe failure.
- Too few registered images blocks 3DGS training.
- Dynamic objects are visibly reduced on `dynamic_objects`.

## Viewer

- Web viewer loads selected LOD asset.
- Label overlay on/off works.
- Hide/show/isolate works.
- Object selection displays metadata.
- Canvas is nonblank after successful asset load.

## Mobile

- Mobile uses low LOD first.
- Mobile target is 30fps or better on representative device/browser.
- Mobile first visible viewer target is 1~3 seconds when conditions allow.
- Mobile does not load master asset.

## Security

- Auth required.
- Project membership enforced.
- Client cannot write generated paths or job status.
- Viewer role cannot download source video by default.
- Signed URLs are short-lived and audited.
- Worker cannot be directly invoked by users.
- Secrets are absent from logs and images.

## License

- No direct product dependency on restricted `graphdeco-inria/gaussian-splatting`.
- No direct product dependency on restricted WildGaussians renderer code.
