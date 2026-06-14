---
name: pipeline-quality-eval
description: Evaluate video-to-labeled-3DGS pipeline quality, including frame extraction, blur and low-light scoring, COLMAP registration, raw-vs-COLMAP frame policy, SAM2 masks, DINOv2 features, dynamic object masking, label projection, safe failure behavior, and MVP dataset gates.
---

# Pipeline Quality Eval

Use this skill when validating uploaded video processing or pipeline output quality.

## References

- `docs/03-pipeline-spec.md`
- `docs/agents/pipeline-ml-agent.md`
- `docs/agents/qa-eval-agent.md`

## Dataset Set

Maintain or request samples for:

- `clean_static_short`
- `motion_blur`
- `low_light`
- `lighting_change`
- `dynamic_objects`
- `weak_texture`

Post-MVP:

- 360 equirectangular video
- longer multi-segment capture
- mobile vertical/horizontal video

## Evaluation Steps

1. Verify frame extraction count, dropped frames, duplicate ratio, and stable frame ids.
2. Score raw frames for blur, exposure, contrast, optical-flow jumps, compression artifacts.
3. Confirm severe motion blur frames are removed/downranked for COLMAP rather than over-corrected.
4. Confirm COLMAP-only corrected frames preserve geometry and frame ids.
5. Confirm corrected frames are never used for SAM2, DINOv2, 3DGS, labels, or viewer assets.
6. Evaluate COLMAP registered image ratio, reprojection error, sparse point count, pose continuity.
7. Confirm too few registered images blocks 3DGS training.
8. Evaluate SAM2 mask count, obvious over/under segmentation, temporal consistency.
9. Evaluate DINOv2 feature extraction and clustering stability.
10. Evaluate dynamic object masking recall and static false positives.
11. Validate label sidecar schema and projected label overlay.

## Safe Failure Rules

- Poor-quality videos must produce warnings or safe failure, not silent bad 3DGS.
- Weak texture should surface an insufficient visual features message.
- Persistent low light should trigger quality warning and COLMAP correction path.
- Exposure swings should stay COLMAP-only and not alter downstream learning frames.

## Output

Return:

- Dataset name.
- Pass/fail by stage.
- Key metrics.
- User-facing warning/failure recommendation.
- Required pipeline changes.
