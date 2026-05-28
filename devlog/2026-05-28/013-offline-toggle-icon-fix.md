# 오프라인 모드 토글 아이콘 표시 복구

- **ID**: 013
- **날짜**: 2026-05-28
- **유형**: 버그 수정
- **리뷰 ID**: wepilcxpvlgmkhbgwyeiukpmpmtyaohi

## 작업 요약

오프라인 상태의 토글 아이콘으로 사용한 `fa-wifi-slash`가 현재 빌드에 포함된 Font Awesome CSS에 없어 표시되지 않는 문제를 확인했다.
동일한 의미의 연결 끊김 아이콘인 `fa-link-slash`는 포함되어 있어 오프라인 모드 아이콘으로 교체했다.

## 원문 요청사항

```text
온라인/오프라인 전환 아이콘 중에 오프라인일 때 아이콘이 뜨지 않고 있어.
```

## 변경 파일 목록

- `src/app/page.dashboard/view.ts`: 오프라인 모드 아이콘 클래스를 `fa-wifi-slash`에서 `fa-link-slash`로 변경
- `devlog.md`, `devlog/2026-05-28/013-offline-toggle-icon-fix.md`: 작업 이력 추가

## 검증 결과

- `rg`로 빌드 CSS에 `fa-wifi-slash`가 없고 `fa-link-slash`가 포함된 것을 확인했다.
- `wiz_project_build(projectName="main", clean=false)` 성공
- 빌드 산출물 `main.js`에서 오프라인 아이콘 반환값이 `fa-link-slash`로 반영된 것을 확인했다.
- `curl -I -H "Cookie: season-wiz-project=main; season-wiz-devmode=true" http://127.0.0.1:3000/` 200 OK 확인

## 남은 리스크

- 현재 환경에 Playwright가 없어 실제 브라우저 화면에서 아이콘 렌더링을 직접 캡처 검증하지는 못했다.
