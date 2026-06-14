---
name: viewer-visual-qa
description: Validate the 3DGS web/mobile viewer visually and interactively, including WebGPU/WebGL fallback, splat asset loading, label overlays, object picking, LOD selection, top-down/orthomap views, Playwright screenshots, canvas nonblank checks, and UI overlap detection.
---

# Viewer Visual QA

Use this skill after viewer, UI layout, label overlay, mobile WebView, or LOD changes.

## References

- `docs/agents/viewer-agent.md`
- `docs/agents/ui-evaluation-agent.md`
- `docs/agents/mobile-agent.md`
- `docs/07-dependencies.md`

## Required View States

Capture or inspect:

- default loaded viewer
- label overlay off
- label overlay on
- selected object
- hidden label
- isolate mode
- unknown/unlabeled state
- asset load error
- signed URL expired/refresh state
- mobile low LOD
- top-down or orthomap view when available

## Checks

- Canvas is nonblank after successful asset load.
- No text or controls overlap at desktop, tablet, and mobile widths.
- Label colors remain distinguishable against the scene.
- Object picking opens the correct metadata panel.
- Hide/show/isolate updates the rendered scene.
- Sidecar schema mismatch fails gracefully.
- WebGPU path works where available.
- WebGL2 fallback works where WebGPU is unavailable.
- Viewer does not load master asset on mobile.

## Mobile Performance Gate

The viewer must target:

- low LOD first visible render in 1-3 seconds when asset/network conditions allow.
- 30fps or better on representative mobile hardware/browser for MVP acceptance.
- low LOD asset size target of 20-100MB.
- touch targets around 44px or larger where practical.

## Playwright Guidance

When a dev server exists, use Browser/Playwright screenshots for:

- project viewer page desktop
- tablet viewport
- mobile viewport
- overlay on/off
- selected object
- isolate mode

For canvas-heavy pages, include a pixel check that detects a blank canvas.

## Output

Report:

- Screenshots or paths if created.
- FPS/first-render observations when measurable.
- Visual blockers.
- Accessibility/layout risks.
- Follow-up fixes.
