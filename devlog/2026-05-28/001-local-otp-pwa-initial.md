# 샘플 코드 삭제 및 로컬 전용 PWA OTP 초기 구현

## 사용자 요청

작업 시작해줘. 초기 샘플 코드부터 삭제하고 나서 기능들을 개발해야해. 참고로 이건 당연하지만 로그인이 필요 없는 서비스야.

## 작업 내용

- 로그인, 회원, 게시판, 사이드바 샘플 Source 앱을 삭제했다.
- 프로젝트 고유 사용자/DB 샘플 모델과 인증 전용 controller를 삭제했다.
- 게시판 샘플 portal 패키지를 삭제했다.
- 남은 단일 페이지를 루트(`/`)의 모바일 전용 OTP 앱으로 전환했다.
- OTP 정보는 localStorage에만 저장하고, TOTP 코드는 Web Crypto HMAC으로 생성하도록 구현했다.
- QR 카메라 스캔 등록을 위해 `jsqr` 의존성을 추가했다.
- 6/8자리, 30~300초 갱신 주기, SHA1/SHA256/SHA512 알고리즘 설정을 지원하도록 구현했다.
- PWA manifest route, service worker, 앱 아이콘, 모바일 메타 태그를 추가했다.

## 변경 파일

- `src/app/page.dashboard/app.json`
- `src/app/page.dashboard/view.pug`
- `src/app/page.dashboard/view.ts`
- `src/angular/app/app-routing.module.ts`
- `src/angular/index.pug`
- `src/angular/package.json`
- `src/route/manifest.json/app.json`
- `src/route/manifest.json/controller.py`
- `src/assets/brand/otp-icon.svg`
- `config/pwa/sw.js`
- 삭제: `src/app/page.access/`, `src/app/page.members/`, `src/app/page.mypage/`, `src/app/page.posts/`, `src/app/page.posts.item/`, `src/app/layout.sidebar/`, `src/app/component.nav.sidebar/`
- 삭제: `src/controller/user.py`, `src/controller/admin.py`, `src/model/`, `src/portal/post/`

## 확인 결과

- `wiz_project_build(clean=true)` 성공.
- `wiz_project_build(clean=false)` 성공.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키로 `/`, `/manifest.json`, `/sw.js`, `/assets/brand/otp-icon.svg` 응답을 확인했다.
- Source 앱/API 영역에서 `wiz.call`, `service.auth`, 게시판/회원/마이페이지/접근 페이지 잔여 참조가 없는 것을 확인했다.
- RFC 6238 SHA1 8자리 TOTP 벡터가 `94287082`로 계산되는 것을 확인했다.

## 남은 리스크

- 이 환경에는 Playwright/Chromium이 없어 실제 카메라 권한 플로우와 QR 인식은 헤드리스 브라우저로 검증하지 못했다.
