# AGENTS.md

이 파일은 에이전트가 리포지터리에서 어디를 읽고 어떤 루프로 일해야 하는지 알려주는 짧은 지도이다. 세부 지식은 `docs/`에 둔다.

## Core Map

- Cross-PC handoff: `docs/CONTEXT-HANDOFF.md`
- Visual progress: `docs/PROJECT-STATUS.md`
- Product plan: `PLAN.md`
- Requirements: `docs/01-requirements.md`
- Architecture: `docs/02-system-architecture.md`
- Pipeline spec: `docs/03-pipeline-spec.md`
- Security: `docs/04-security-management.md`
- Licenses: `docs/05-open-source-license.md`
- Roadmap: `docs/06-mvp-roadmap.md`
- Dependencies: `docs/07-dependencies.md`
- Agent organization: `docs/08-agent-organization.md`
- Ralph Wiggum loop: `docs/09-ralph-wiggum-loop.md`
- Per-agent charters: `docs/agents/`
- Data contracts: `docs/contracts/`
- Decisions: `docs/decisions/`
- Evals: `docs/evals/`
- Execution plans: `docs/exec-plans/`
- Project-local task skills: `skills/`

## Scaffold Map

- Web app: `apps/web`
- Mobile app: `apps/mobile`
- Firebase service: `services/firebase`
- RunPod GPU worker: `services/worker`
- Shared contracts: `packages/shared`
- Viewer package: `packages/viewer`
- Infra notes: `infra`
- Sample dataset placeholders: `samples`

## Operating Rules

- Treat `docs/` as the source of truth. Update docs when implementation decisions change.
- Keep `AGENTS.md` short. Add deep detail to a focused document under `docs/`.
- Use the Ralph Wiggum loop for non-trivial work: implement, self-review, agent-review, fix, verify, repeat until the relevant reviewers are satisfied.
- Do not mix COLMAP-corrected frames into SAM2, DINOv2, 3DGS training, labels, or viewer assets.
- Do not vendor or directly depend on restricted-license code from `graphdeco-inria/gaussian-splatting` or restricted WildGaussians renderer code.
- Do not let clients directly write generated paths such as `frames_raw`, `frames_colmap`, `masks`, `splats`, or job status.
- GPU work belongs in a Linux CUDA worker, not Firebase Functions.

## Default Review Gates

- Pipeline/GPU changes: Pipeline/ML, DevOps/GPU, QA/Eval.
- 3DGS/export changes: 3DGS, Viewer, QA/Eval.
- Firebase/backend changes: Backend/Firebase, Security, QA/Eval.
- Web UI changes: UI Development, UI Evaluation, Security when auth/data access is touched.
- Viewer/mobile changes: Viewer, Mobile, UI Evaluation, QA/Eval.
- Security-sensitive changes: Security must approve before completion.
