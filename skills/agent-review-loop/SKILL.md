---
name: agent-review-loop
description: Run the Ralph Wiggum loop for non-trivial implementation, architecture, security, UI, viewer, mobile, GPU, or pipeline work: implement, self-review, select specialist agents, collect review feedback, fix blockers, verify, and repeat until the relevant reviewers are satisfied.
---

# Agent Review Loop

Use this skill before and during any non-trivial change. Treat `docs/09-ralph-wiggum-loop.md` as the source of truth.

## Workflow

1. Define the task, affected subsystems, and write scope.
2. Read `AGENTS.md`, `docs/09-ralph-wiggum-loop.md`, and the relevant `docs/agents/*.md` charters.
3. Implement or delegate disjoint work. Do not overlap write scopes.
4. Self-review before asking other agents.
5. Run available tests, checks, screenshots, smoke tests, or document validation.
6. Spawn the required specialist review agents for the change type.
7. Fix blockers and material risks. Re-run validation.
8. Repeat review only for changed or disputed areas.
9. Record remaining risks, decisions, and changed docs.

## Review Routing

- Pipeline/COLMAP/SAM2/DINOv2: Pipeline/ML, DevOps/GPU, QA/Eval.
- 3DGS/export/label sidecar: 3DGS, Viewer, QA/Eval.
- Viewer rendering/label overlay/object picking: Viewer, UI Evaluation, QA/Eval.
- Web app/upload/dashboard/labeling UI: UI Development, UI Evaluation.
- Mobile app/WebView/LOD/cache: Mobile, Viewer, UI Evaluation.
- Firebase/Auth/Firestore/Storage/Functions: Backend/Firebase, Security, QA/Eval.
- Security rules/IAM/secrets/signed URLs: Security, Backend/Firebase, QA/Eval.
- Docker/CUDA/dependency changes: DevOps/GPU, Pipeline/ML, QA/Eval.
- Architecture/docs/contracts: Architect plus affected domain agents.

## Completion Criteria

- No unresolved blocker from required reviewers.
- Tests or checks relevant to the change have run or the inability is stated.
- Security-sensitive changes have Security Agent approval.
- Docs are updated when contracts, workflows, or decisions changed.
- Remaining risks are explicit and actionable.
