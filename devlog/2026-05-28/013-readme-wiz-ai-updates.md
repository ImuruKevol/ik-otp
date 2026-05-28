# README에 추가 개발 내용과 WIZ/AI 개발 표기 반영

## 사용자 요청

추가 개발된 내용들을 반영하고, README에 이 프로젝트는 WIZ 기반이라는 것과 AI로 개발했다는걸 명시해줘.
WIZ 기반이라는건 github 링크(https://github.com/season-framework/wiz)만 달면 돼.

## 작업 내용

- README 상단에 [WIZ](https://github.com/season-framework/wiz) 기반 프로젝트라는 점과 AI로 개발되었다는 문구를 추가했다.
- 추가 개발된 등록 OTP QR 코드 재생성 기능을 주요 기능, 사용 방법, 문제 해결 섹션에 반영했다.
- PWA 오프라인 우선 모드와 온라인/오프라인 전환 토글 기능을 주요 기능, 사용 방법, 데이터 보관/보안 안내, 문제 해결 섹션에 반영했다.
- OTP 코드 중간 구분점 표시와 기본 실행 모드 정보를 README에 보강했다.

## 변경 파일

- `README.md`
- `devlog.md`
- `devlog/2026-05-28/013-readme-wiz-ai-updates.md`

## 확인 결과

- `README.md`에 WIZ GitHub 링크와 AI 개발 표기가 포함된 것을 `rg`로 확인했다.
- `README.md`에 QR 재생성, PWA 오프라인/온라인 모드, 오프라인 모드 문제 해결 문구가 포함된 것을 `rg`로 확인했다.
- WIZ 파일 읽기로 README 본문이 의도대로 갱신된 것을 확인했다.
- 코드 변경이 없는 문서 작업이므로 빌드는 실행하지 않았다.

## 남은 리스크

- README의 스크린샷은 기존 업로드 이미지를 그대로 사용하므로, 새로 추가된 QR 재생성 패널과 오프라인/온라인 토글 상태를 모두 보여주지는 않는다.
