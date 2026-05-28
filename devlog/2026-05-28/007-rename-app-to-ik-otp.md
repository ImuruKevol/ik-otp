# 앱 이름을 IK OTP로 변경

## 사용자 요청

앱의 이름을 Nanoha OTP가 아니라 IK OTP로 변경해줘. PWA 설정, 화면 헤더 부분 등 모두 수정해줘.

## 작업 내용

- PWA manifest의 `name`, `short_name`을 `IK OTP`로 변경했다.
- Angular HTML title, application-name, apple web app title을 `IK OTP`로 변경했다.
- 화면 헤더의 앱명을 `IK OTP`로 변경했다.
- SVG 로고/아이콘의 title/desc 및 워드마크 텍스트를 `IK OTP` 기준으로 변경했다.
- 서비스워커 캐시명을 `ik-otp-v4`로 변경해 기존 PWA 캐시가 갱신되도록 했다.
- 기존 OTP 계정 데이터 보존을 위해 localStorage 저장 키 `nanoha.otp.accounts.v1`은 유지했다.

## 변경 파일

- `src/route/manifest.json/controller.py`
- `src/angular/index.pug`
- `src/app/page.dashboard/view.pug`
- `src/assets/brand/otp-icon.svg`
- `src/assets/brand/logo-black.svg`
- `src/assets/brand/logo-white.svg`
- `config/pwa/sw.js`
- `devlog.md`
- `devlog/2026-05-28/007-rename-app-to-ik-otp.md`

## 확인 결과

- `wiz_project_build(clean=false)` 성공.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키로 `/manifest.json`의 `name`, `short_name`이 `IK OTP`로 응답되는 것을 확인했다.
- `/`, `/sw.js`, `/assets/brand/otp-icon.svg` 응답에 각각 `IK OTP` 또는 `ik-otp-v4`가 반영된 것을 확인했다.
- 빌드 산출물 `index.html`, `main.js`에 `IK OTP`가 반영된 것을 확인했다.
- route controller Python 문법 검사를 통과했다.

## 남은 리스크

- 설치된 기존 PWA는 브라우저/OS 캐시 정책에 따라 홈 화면 표시명이 즉시 갱신되지 않을 수 있다. 필요하면 앱 재설치나 브라우저 캐시 갱신이 필요할 수 있다.
