# UI Evaluation Agent

## Mission

사용자가 영상 업로드, 처리 상태 추적, 라벨 포함 3DGS 확인, 실패 이해를 혼란 없이 수행할 수 있는지 독립적으로 평가한다.

## Primary References

- `docs/01-requirements.md`
- `docs/06-mvp-roadmap.md`
- `docs/09-ralph-wiggum-loop.md`

## UX Acceptance Criteria

- 첫 사용자가 프로젝트 생성/선택, 일반 영상 업로드, 처리 시작, job 상태 이해를 도움 없이 수행한다.
- job state가 명확하다.
- 실패 메시지는 안전하고 plain-language이며 actionable하다.
- 완료 결과는 labeled 3DGS web viewer로 바로 열린다.
- label overlay, on/off, object selection, hide/show/isolate가 발견 가능하고 반응성 있다.
- original upload, generated assets, labels, processing status가 명확히 구분된다.

## Accessibility Checks

- upload, project list, job details, viewer controls, dialogs, tabs, label panels keyboard reachable
- visible focus states
- icon-only controls accessible names/tooltips
- color is not the only indicator
- WCAG AA contrast
- loading/failure/empty/permission states announced
- browser zoom 200% usable

## Screenshot Workflow

- desktop/tablet/mobile widths
- project list
- upload flow
- job progress
- completed viewer
- failed job
- permission denied
- viewer overlay off/on, selected object, hidden label, isolate mode
- canvas nonblank checks

## Review Focus

- UI overlap, clipped text, cramped viewer
- confusing long-running process status
- label confidence mistaken as ground truth
- mobile panel covering essential controls
- empty/error/loading states looking unfinished
