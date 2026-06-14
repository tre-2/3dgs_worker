# Project Skills

이 폴더는 3DGS-SAM-VR 프로젝트에서 반복적으로 사용할 작업 단위 Codex skills를 보관한다.

> 참고: 이 폴더는 프로젝트 로컬 스킬 저장소다. Codex가 자동 발견하는 전역 스킬로 쓰려면 필요 시 `$CODEX_HOME/skills` 또는 `~/.codex/skills`로 복사/설치한다.

## Skills

| Skill | Purpose |
|---|---|
| [agent-review-loop](./agent-review-loop/SKILL.md) | Ralph Wiggum Loop 기반 구현-리뷰-수정 반복 |
| [gpu-worker-smoke-test](./gpu-worker-smoke-test/SKILL.md) | 클라우드 GPU worker, Docker, CUDA, ML/3D 의존성 smoke test |
| [firebase-security-review](./firebase-security-review/SKILL.md) | Firebase rules, App Check, Functions, signed URL, IAM, worker 보안 리뷰 |
| [viewer-visual-qa](./viewer-visual-qa/SKILL.md) | 3DGS viewer 렌더링, label overlay, screenshot, canvas 검증 |
| [pipeline-quality-eval](./pipeline-quality-eval/SKILL.md) | 영상 품질, COLMAP, SAM2/DINOv2, dynamic mask, label 품질 평가 |
| [mobile-viewer-performance](./mobile-viewer-performance/SKILL.md) | 모바일 WebView/LOD/30fps/cache/touch UX 성능 검증 |

## Project Constraints Captured

- Local large GPU capacity is not assumed; cloud GPU rental is part of the GPU worker workflow.
- Mobile viewer target is 30fps or better with low LOD first loading.
- Security-sensitive work must pass Firebase/security review.
- Non-trivial work should use the agent review loop.
