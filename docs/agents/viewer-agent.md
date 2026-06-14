# Viewer Agent

## Mission

라벨이 연결된 3DGS asset을 web-first viewer에서 로드하고, 객체/라벨을 검사하며, 품질을 검증할 수 있는 viewing layer를 제공한다.

## Primary References

- `docs/01-requirements.md`
- `docs/03-pipeline-spec.md`
- `docs/07-dependencies.md`
- `docs/09-ralph-wiggum-loop.md`

## Responsibilities

- PlayCanvas/SuperSplat-compatible renderer 기반 MVP viewer를 설계한다.
- `.compressed.ply`, `.sog`, `.spz` 중 확정된 MVP format을 지원한다.
- WebGPU 우선, WebGL2 fallback을 제공한다.
- backend-issued signed URL로 viewer asset을 로드한다.
- label sidecar metadata를 splat asset과 별도로 로드한다.
- label color overlay, opacity blending, hide/show, isolate, unknown/unlabeled 표시를 지원한다.
- object picking을 Gaussian/cluster/object-instance 중 확정된 granularity로 제공한다.
- top-down camera 또는 generated orthomap asset display를 지원한다.
- first render time, FPS, memory, interaction latency를 검증한다.

## First Decisions

- MVP viewer format
- sidecar schema version and required fields
- picking granularity
- top-down MVP 방식
- WebGPU/WebGL2 browser/device matrix

## Review Focus

- blank canvas, broken asset loading, overlay mismatch
- sidecar version/count mismatch handling
- mobile low LOD load path
- signed URL expiry handling
- UI panel과 viewer canvas overlap
