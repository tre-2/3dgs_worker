# 프로젝트 진행 대시보드

> 이 문서는 중요한 구현 또는 검증이 끝날 때 갱신한다.

## 현재 요약

| 구분 | 진행률 | 상태 |
|---|---:|---|
| 개발 준비도 | 92% | 구조, 계약, 보안, 빌드, 에이전트 구성 완료 |
| 실제 MVP 구현 | 32% | 기반 구현 완료, GPU/E2E 파이프라인 미검증 |
| 로컬 GPU 환경 | 45% | Compose와 스크립트 완료, 다른 PC에서 실행 검증 필요 |
| RunPod 환경 | 40% | Dockerfile과 배포 구성 완료, 실제 이미지/Pod 검증 필요 |

## 전체 흐름

```mermaid
flowchart LR
    A["1. 영상 업로드<br/>구성 완료"] --> B["2. 프레임 품질 분석<br/>Smoke 구현"]
    B --> C["3. COLMAP Pose<br/>실행 검증 대기"]
    B --> D["4. SAM2 / DINOv2<br/>실행 검증 대기"]
    D --> E["5. 동적 객체 제거<br/>설계 완료"]
    C --> F["6. Labeled 3DGS<br/>설계 완료"]
    E --> F
    F --> G["7. Viewer Export<br/>계약 완료"]
    G --> H["8. Web Viewer<br/>Scaffold"]
    G --> I["9. Mobile Viewer<br/>Scaffold"]
    G --> J["10. Orthomap<br/>계획 단계"]

    classDef done fill:#d9f2e6,stroke:#248a5a,color:#123d2b
    classDef active fill:#fff0c7,stroke:#b77b00,color:#493000
    classDef pending fill:#edf0f4,stroke:#77818d,color:#26313b

    class A done
    class B,C,D active
    class E,F,G,H,I,J pending
```

## 영역별 상태

| 영역 | 진행률 | 완료된 작업 | 다음 완료 조건 |
|---|---:|---|---|
| 기획·아키텍처 | 100% | 요구사항, 구조, 로드맵, ADR | 변경 시 문서 동기화 |
| 에이전트·스킬 | 100% | 역할 문서, Ralph loop, 로컬 skills | 실제 개발 반복에 적용 |
| 계약·보안 | 80% | Job/Storage/Viewer 계약, Rules, signed URL | Emulator 권한 테스트 |
| Firebase Backend | 55% | Callable, worker lease, 상태 전이 | Emulator 통합 테스트 |
| Worker Image | 65% | CUDA/PyTorch/SAM2/DINOv2/gsplat Dockerfile | GPU에서 이미지 빌드 통과 |
| 로컬 GPU | 45% | Compose, doctor, smoke profile | `runtime`과 `model` 통과 |
| RunPod | 40% | 배포 스크립트, GitHub Actions, Pod 문서 | 이미지 push 및 smoke report |
| 영상 전처리 | 25% | ffmpeg/OpenCV smoke, 품질 지표 설계 | 실제 영상 frame manifest 생성 |
| COLMAP | 20% | 명령 smoke 구현, 보정 원칙 확정 | 샘플 reconstruction 성공 |
| SAM2/DINOv2 | 20% | checkpoint/inference smoke 구현 | 로컬 또는 RunPod GPU 통과 |
| 동적 객체 제거 | 10% | 처리 단계와 계약 설계 | temporal mask 생성·검증 |
| Labeled 3DGS | 10% | gsplat smoke, sidecar 계약 | 학습 결과와 label projection |
| Web Viewer | 15% | Next.js scaffold, viewer package | 실제 splat 렌더링과 picking |
| Mobile Viewer | 15% | Expo scaffold, low LOD 전략 | WebView 실기기 30fps 검증 |
| Orthomap | 5% | 요구사항 정의 | top-down export prototype |
| End-to-End | 0% | 수용 기준 정의 | 영상 1개 전체 과정 성공 |

## 현재 작업 보드

```mermaid
kanban
  준비완료
    GitHub 저장소
    Monorepo 및 의존성
    Firebase 보안 계약
    Worker Dockerfile
    로컬 GPU Compose
  다음작업
    다른 PC에서 clone
    Docker GPU doctor
    Worker 이미지 build
    runtime smoke test
  이어서
    모델 checkpoint 배치
    model smoke test
    Docker Hub push
    RunPod smoke test
  이후
    실제 영상 전처리
    COLMAP reconstruction
    SAM2 DINOv2 pipeline
    Labeled 3DGS
    Web Mobile Viewer
```

## 다음 체크포인트

### Checkpoint A: 로컬 GPU 준비

- [ ] D 드라이브에 저장소 clone
- [ ] Docker Desktop 데이터 위치를 D 드라이브로 설정
- [ ] `docker run --rm hello-world` 통과
- [ ] `.\scripts\local-gpu.ps1 doctor` 통과

### Checkpoint B: Worker 이미지

- [ ] `.\scripts\local-gpu.ps1 build` 통과
- [ ] `.\scripts\local-gpu.ps1 runtime` 통과
- [ ] SAM2/DINOv2 checkpoint 배치
- [ ] `.\scripts\local-gpu.ps1 model` 통과

### Checkpoint C: Cloud 검증

- [ ] Docker Hub `tre2/3dgs-sam-vr-worker:0.1.0` push
- [ ] RunPod Network Volume 연결
- [ ] RunPod GPU smoke test 통과
- [ ] `runpod-smoke-report.json` 저장

### Checkpoint D: 첫 E2E

- [ ] 짧은 테스트 영상 업로드
- [ ] 프레임 품질 분석
- [ ] COLMAP pose 생성
- [ ] SAM2/DINOv2 결과 생성
- [ ] 동적 객체 mask 생성
- [ ] gsplat 학습 및 label sidecar 생성
- [ ] Web viewer에서 결과 확인

## 차단 요소

| 우선순위 | 차단 요소 | 해제 방법 |
|---|---|---|
| P0 | 현재 PC Docker 저장소 read-only 오류 | 다른 PC의 D 드라이브 환경 사용 |
| P0 | 실제 GPU smoke 결과 없음 | 로컬 GPU doctor/build 실행 |
| P1 | 모델 checkpoint 미배치 | SAM2 Base+, DINOv2 ViT-B 다운로드 |
| P1 | Docker Hub 토큰 폐기·재발급 필요 | 새 Access Token을 Secret으로만 저장 |
| P1 | RunPod API 키 폐기·재발급 필요 | Restricted 새 키 발급 |
| P2 | 샘플 COLMAP 이미지 없음 | 짧은 고품질 테스트 영상 준비 |

## 완료 기록

| 완료 항목 | 증거 |
|---|---|
| 저장소 생성·push | `tre-2/3dgs_worker`, commit `8f57587` |
| TypeScript 검사 | 전체 workspace typecheck 통과 |
| Web build | Next.js production build 통과 |
| Expo 호환성 | Expo SDK 55 dependency check 통과 |
| 문서·계약·보안 | 자동 검사 통과 |
| Worker 문법 | Python compile 검사 통과 |

