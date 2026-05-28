# PWA 오프라인 우선 모드 및 온라인 전환 토글 추가

- **ID**: 012
- **날짜**: 2026-05-28
- **유형**: 기능 추가
- **리뷰 ID**: wepilcxpvlgmkhbgwyeiukpmpmtyaohi

## 작업 요약

PWA 설치 상태에서 기본 HTML, JS, CSS, 폰트, 아이콘 자산을 서비스 워커 캐시에 저장하고, 기본 동작을 오프라인 우선으로 전환했다.
OTP 목록 오른쪽 하단에는 온라인/오프라인 모드를 전환하는 아이콘 버튼을 추가했고, 선택한 모드는 앱과 서비스 워커에 동기화되도록 구성했다.

## 원문 요청사항

```text
# ReviewOps Codex 작업 요청

아래 요청을 현재 프로젝트 루트에서 처리하세요. 필요한 파일을 직접 수정하고, 마지막 응답은 한국어로 간결하게 작성하세요.
스트리밍 응답은 사용하지 않습니다. 작업이 끝난 뒤 변경 요약, 확인한 내용, 남은 리스크만 정리하세요.
이 작업의 세션 단위는 아래 리뷰 ID입니다. 리뷰 ID가 같으면 같은 Codex 히스토리 맥락으로 이어서 처리하세요.

## 사용자 요청

작업 시작

## 리뷰 요약

- 리뷰 ID: wepilcxpvlgmkhbgwyeiukpmpmtyaohi
- 제목: PWA 앱 오프라인 모드 추가
- 요청 링크: https://otp.sub.nanoha.kr
- Codex 요청자: 권태욱
- 프로젝트 루트: /opt/app
- Codex 세션 ID: 신규
- 스크린샷 컨텍스트: 없음
- 에이전트 작업 지시서 컨텍스트: 포함됨
- HTML 문서 생성 규칙 컨텍스트: 없음
- HTML 문서 설정 컨텍스트: 없음
- HTML 프로젝트 인스트럭션 파일: 없음
- 첨부파일 컨텍스트: 0개

## 에이전트 작업 지시서

# 에이전트 작업 지시서

## 리뷰 정보

- 리뷰 ID: wepilcxpvlgmkhbgwyeiukpmpmtyaohi
- 제목: PWA 앱 오프라인 모드 추가
- 상태: open
- 우선순위: normal
- 분류: performance
- 프로젝트: otp
- 프로젝트 종류: web_service
- 요청 링크: https://otp.sub.nanoha.kr
- 화면: 360x800
- 캡처 방식: capture-unavailable-cross-origin
- 스크린샷 첨부: yes
- 리뷰 첨부 파일: 0개

## 리뷰어 요청 내용

PWA 앱으로 설치해서 사용할 때 기본적으로 필요한 html, js, css 등을 오프라인모드로 로드할 수 있게 하는 기능을 추가해줘.
OTP 목록 부분의 오른쪽 하단에 온라인 모드와 오프라인모드를 토글할 수 있도록 하는 토글 아이콘 버튼이 있으면 될 것 같아.
PWA앱을 열면 기본적으로는 오프라인 모드로 동작하도록 해줘.
```

## 변경 파일 목록

- `src/app/page.dashboard/view.ts`: 네트워크 모드 상태, 기본 오프라인 모드, 서비스 워커 postMessage 동기화, 토글 핸들러 추가
- `src/app/page.dashboard/view.pug`: OTP 목록 오른쪽 하단 온라인/오프라인 아이콘 토글 버튼과 하단 여백 추가
- `config/pwa/sw.js`: 오프라인 우선/온라인 우선 fetch 전략, 모드 저장, HTML/JS/CSS/폰트/아이콘 프리캐시 및 백그라운드 갱신 추가
- `src/portal/season/route/pwa.swjs/controller.py`: 서비스 워커 갱신과 스코프용 응답 헤더 추가
- `devlog.md`, `devlog/2026-05-28/012-pwa-offline-mode-toggle.md`: 작업 이력 추가

## 검증 결과

- `node --check project/main/config/pwa/sw.js` 성공
- `wiz_project_build(projectName="main", clean=false)` 성공
- `curl -I -H "Cookie: season-wiz-project=main; season-wiz-devmode=true" http://127.0.0.1:3000/` 200 OK 확인
- `curl -I -H "Cookie: season-wiz-project=main; season-wiz-devmode=true" http://127.0.0.1:3000/sw.js` 200 OK 및 `Service-Worker-Allowed: /`, `Cache-Control: no-cache, no-store, must-revalidate` 확인
- 빌드 산출물 `main.js`에서 네트워크 모드 토글 템플릿과 `IK_OTP_SET_NETWORK_MODE` 메시지 포함 확인

## 남은 리스크

- 현재 환경에 Playwright가 설치되어 있지 않아 실제 브라우저에서 PWA 설치 후 오프라인 전환까지의 클릭 기반 시각 검증은 수행하지 못했다.
- 서비스 워커는 설치/활성화 이후 캐시가 준비된 자산을 기준으로 오프라인 로드하므로, 기존 설치 사용자는 새 서비스 워커가 한 번 활성화된 뒤 오프라인 모드가 완전히 적용된다.
