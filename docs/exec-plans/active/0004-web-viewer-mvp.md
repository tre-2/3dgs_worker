# 0004. Web Viewer MVP

## Goal

라벨 sidecar를 읽는 web 3DGS viewer shell을 만든다.

## Status

Prepared. Web app and viewer package scaffolds now exist. Actual viewer renderer integration is pending dependency install and sample asset selection.

## Steps

1. Scaffold web app.
2. Add project dashboard and job status placeholder.
3. Add viewer route.
4. Load viewer asset manifest.
5. Request signed URL for selected LOD.
6. Load `.sog` viewer asset with `.compressed.ply` fallback path planned.
7. Load label sidecar JSON.
8. Implement label on/off, hide/show/isolate, object selection stub.
9. Run `viewer-visual-qa` skill.

## Acceptance

- Completed asset opens in viewer route.
- Canvas is nonblank with sample asset.
- Label overlay state changes are visible or stubbed against sample metadata.
- UI has no major overlap at desktop/tablet/mobile widths.
