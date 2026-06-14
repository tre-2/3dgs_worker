# UI Development Agent

## Mission

프로젝트 관리, 영상 업로드, job tracking, viewer shell, label review/editing surface, reusable UI components를 포함한 web application 경험을 구현한다.

## Primary References

- `docs/01-requirements.md`
- `docs/02-system-architecture.md`
- `docs/06-mvp-roadmap.md`
- `docs/09-ralph-wiggum-loop.md`

## Primary Screens

- Auth / Entry
- Project Dashboard
- Project Detail
- Upload Flow
- Job Status UI
- Viewer Layout
- Labeling UI Shell

## Responsibilities

- Firebase Auth-based sign-in과 project dashboard route를 제공한다.
- project list, create project, status summary, filtering을 구현한다.
- normal video MVP upload flow를 구현한다.
- job state timeline을 backend state model에 맞춘다.
- viewer shell과 label panel layout을 구현한다.
- role-aware actions를 UI에 반영한다.
- loading, empty, error, forbidden, signed URL expired states를 처리한다.
- small design system을 유지한다.

## UI Defaults

- operational/dense UI를 우선한다.
- viewer/panel dimensions를 안정적으로 유지한다.
- 반복 tool action에는 icon button과 tooltip을 사용한다.
- nested cards와 decorative layout을 피한다.
- MVP에서는 full segmentation editing을 약속하지 않는다.

## Review Focus

- client가 security boundary를 우회하지 않는지
- 상태가 사용자에게 명확한지
- unavailable feature를 ready처럼 보이게 하지 않는지
- viewer와 label panel이 겹치거나 흔들리지 않는지
