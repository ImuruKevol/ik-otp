# PWA 모드 토글을 캐시 새로고침 버튼으로 변경

- **ID**: 014
- **날짜**: 2026-05-28
- **유형**: 기능 변경
- **리뷰 ID**: wepilcxpvlgmkhbgwyeiukpmpmtyaohi

## 작업 요약

온라인/오프라인 토글 상태를 제거하고 서비스 워커를 항상 오프라인 우선으로 동작하도록 단순화했다.
OTP 목록 오른쪽 하단 버튼은 캐시 새로고침 버튼으로 변경했으며, 누르면 서비스 워커에 앱 셸 캐시 갱신 메시지를 보내고 완료 후 페이지를 다시 로드한다.

## 원문 요청사항

```text
사용해보니 오프라인 토글 버튼이 딱히 의미가 없는 것 같아. 그냥 PWA앱을 열면 기본적으로 오프라인 모드로 동작하도록 하고, 캐시된 데이터들을 새로고침하기 위한 새로고침 버튼으로 바꿔줘.
```

## 변경 파일 목록

- `src/app/page.dashboard/view.ts`: 네트워크 모드 상태/저장/토글 로직 제거, 캐시 새로고침 상태와 서비스 워커 refresh 메시지 전송 및 reload 처리 추가
- `src/app/page.dashboard/view.pug`: 오른쪽 하단 토글 버튼을 `fa-arrows-rotate` 캐시 새로고침 버튼으로 변경
- `config/pwa/sw.js`: 온라인 우선 분기와 모드 캐시 제거, 항상 오프라인 우선 fetch 전략 적용, 캐시 refresh 메시지 응답 추가
- `devlog.md`, `devlog/2026-05-28/014-pwa-cache-refresh-button.md`: 작업 이력 추가

## 검증 결과

- `node --check project/main/config/pwa/sw.js` 성공
- `wiz_project_build(projectName="main", clean=false)` 성공
- `curl -I -H "Cookie: season-wiz-project=main; season-wiz-devmode=true" http://127.0.0.1:3000/` 200 OK 확인
- `curl -I -H "Cookie: season-wiz-project=main; season-wiz-devmode=true" http://127.0.0.1:3000/sw.js` 200 OK 및 서비스 워커 헤더 확인
- 빌드 산출물에서 `IK_OTP_REFRESH_APP_SHELL`, `refreshCachedApp`, `fa-arrows-rotate` 반영을 확인했고, 기존 `IK_OTP_SET_NETWORK_MODE` 분기는 제거된 것을 확인했다.

## 남은 리스크

- 현재 환경에 Playwright가 없어 실제 브라우저에서 새로고침 버튼 클릭 후 서비스 워커 메시지와 페이지 reload가 이어지는 흐름은 캡처 기반으로 검증하지 못했다.
