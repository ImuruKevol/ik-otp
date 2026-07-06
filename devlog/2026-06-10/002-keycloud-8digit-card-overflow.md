# 8자리 KeyCloud OTP 카드 메타 영역 overflow 수정

## 사용자 원 요청

ReviewOps 리뷰 `rfnrpnwdojplqiirkzymygrrkvxycvtx`에서 OTP 길이 8자리와 KeyCloud V3 HMAC을 함께 사용할 때 OTP 코드 오른쪽의 회색 알고리즘 label과 남은 시간이 옆으로 튀어나가는 UI 버그를 수정해 달라고 요청했다.

## 변경 파일

- `src/app/page.dashboard/view.pug`
- `devlog.md`
- `devlog/2026-06-10/002-keycloud-8digit-card-overflow.md`

## 변경 내용

- OTP 카드 article에 `overflow-hidden`을 추가해 카드 내부 콘텐츠가 바깥으로 밀리지 않도록 했다.
- 코드와 오른쪽 메타 영역을 `flex`에서 `grid-cols-[minmax(0,1fr)_6rem]` 레이아웃으로 변경해 오른쪽 영역의 폭을 고정했다.
- 8자리 코드가 모바일 폭에서 안정적으로 들어가도록 코드 폰트 크기와 구분점 margin을 줄였다.
- 긴 `KEYCLOUD-HMAC-V3` label은 `truncate`와 `title`을 적용해 화면에서는 말줄임, 전체 값은 hover/title로 확인 가능하게 했다.

## 검증 결과

- `wiz_project_build(projectName="main", clean=false)` 성공.
- 빌드 산출 CSS에 `grid-template-columns:minmax(0,1fr) 6rem`, `truncate`, `overflow-hidden` 규칙이 포함됨을 확인.
- 빌드 산출물 `project/main/build/dist/build`에 `*.map` 파일이 생성되지 않음을 확인.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키를 포함해 정적 빌드 `/`와 `/main.js`가 HTTP 200으로 응답함을 확인.

## 남은 리스크

- 컨테이너에 Playwright/Chromium이 없어 실제 360x800 모바일 렌더링 스크린샷 검증은 수행하지 못했다.
- `jsqr`, `qrcode`, `moment` CommonJS 최적화 경고는 기존 의존성 특성으로 남아 있다.
