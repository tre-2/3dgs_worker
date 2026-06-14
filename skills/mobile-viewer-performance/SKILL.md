---
name: mobile-viewer-performance
description: Optimize and validate mobile 3DGS viewer performance for Expo/React Native WebView and mobile web, including low LOD first loading, 30fps or better target, WebGPU/WebGL fallback, asset size, cache behavior, signed URL refresh, touch UI, and memory constraints.
---

# Mobile Viewer Performance

Use this skill for mobile viewer, WebView, LOD, cache, or responsive performance changes.

## References

- `docs/agents/mobile-agent.md`
- `docs/agents/viewer-agent.md`
- `docs/agents/ui-evaluation-agent.md`
- `docs/07-dependencies.md`

## Performance Targets

- App shell visible within 1 second.
- Viewer low LOD visible within 1-3 seconds when network/asset conditions allow.
- 30fps or better on representative mobile hardware/browser.
- 45-60fps target on high-end devices.
- Low LOD asset size 20-100MB.
- Gaussian count starts around 300k-1.5M, adjusted by device class.
- WebGPU preferred, WebGL2 fallback required.

## LOD Rules

- Never load master training asset on mobile.
- Load `low` first.
- Upgrade to `medium` only when memory, FPS, and network are acceptable.
- Do not target `high` as mobile default.
- If LOD export remaps splat ids, require a sidecar remap table.

## WebView Contract

Support these bridge events:

- `viewerReady`
- `assetLoaded`
- `labelSelected`
- `objectSelected`
- `cameraChanged`
- `viewerError`

Keep the bridge minimal. Rendering remains inside the web viewer.

## Cache and Offline

- Cache recent project metadata, label taxonomy, and job summary.
- Cache viewer asset only inside app-controlled storage.
- Delete cached viewer assets on logout or permission change.
- Treat offline cached viewer as read-only.
- Queue comments/review inputs for sync after reconnect.
- Never cache source videos or internal intermediate artifacts on mobile.

## Touch UX Checks

- Main gestures: drag orbit/pan, pinch zoom, tap select, long press context/comment.
- Use bottom sheet for label/object details.
- Do not permanently cover essential viewer controls.
- Keep practical touch targets around 44px or larger.
- Keep precise mask editing and bulk label editing out of mobile MVP.

## Output

Return:

- Device/browser tested.
- LOD and asset size.
- First visible render time.
- FPS observation.
- Memory/crash risk.
- WebGPU/WebGL path used.
- Layout/touch blockers.
