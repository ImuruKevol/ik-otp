# PWA 설치용 manifest와 신규 OTP 로고/아이콘 세트 적용

## 사용자 요청

크롬, 삼성 브라우저 등으로 PWA앱 형태로 설치해서 쓰고 싶어. 관련 설정을 적용해줘. 로고도 새로 만들어서 적용해주고.

## 작업 내용

- PWA manifest를 Chrome/Samsung 브라우저 설치에 필요한 PNG `192x192`, `512x512` 및 maskable 아이콘 중심으로 보강했다.
- 앱 이름, 설명, 언어, 카테고리, shortcut, theme/background color를 정리했다.
- 신규 Nanoha OTP 로고를 SVG/PNG/ICO 자산으로 생성하고 기존 Season 로고 파일을 대체했다.
- `apple-touch-icon`, favicon, Windows tile 이미지, manifest 링크를 `index.pug`에 연결했다.
- 서비스워커 캐시 버전을 올리고 신규 PWA 아이콘 자산과 navigation fallback을 캐시하도록 조정했다.
- 앱 헤더와 빈 상태 화면에 신규 OTP 로고를 노출했다.

## 변경 파일

- `src/angular/index.pug`
- `src/app/page.dashboard/view.pug`
- `src/route/manifest.json/controller.py`
- `src/portal/season/route/pwa.swjs/controller.py`
- `config/pwa/sw.js`
- `src/assets/brand/otp-icon.svg`
- `src/assets/brand/logo-black.svg`
- `src/assets/brand/logo-white.svg`
- `src/assets/brand/icon.ico`
- `src/assets/brand/favicon-16.png`
- `src/assets/brand/favicon-32.png`
- `src/assets/brand/favicon-48.png`
- `src/assets/brand/apple-touch-icon.png`
- `src/assets/brand/mstile-150x150.png`
- `src/assets/brand/otp-icon-192.png`
- `src/assets/brand/otp-icon-512.png`
- `src/assets/brand/otp-maskable-192.png`
- `src/assets/brand/otp-maskable-512.png`
- `devlog.md`
- `devlog/2026-05-28/003-pwa-install-brand-assets.md`

## 확인 결과

- `python3 -m py_compile`로 manifest route와 service worker route controller 문법을 확인했다.
- 생성된 PNG 아이콘들의 PNG signature와 `16/32/48/150/180/192/512` 크기를 확인했고, `icon.ico`가 3개 이미지를 포함하는 것을 확인했다.
- manifest JSON을 실행 검증해 `name`, `short_name`, `display`, `theme_color`, `192x192 any`, `512x512 maskable` 아이콘 구성을 확인했다.
- `wiz_project_build(clean=false)` 성공.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키로 `http://127.0.0.1:3000/`, `/manifest.json`, `/sw.js`, 신규 SVG/PNG/ICO 아이콘 응답을 확인했다.
- 빌드 산출물 `build/dist/build/index.html`에 manifest, apple-touch-icon, favicon, service worker 등록 코드가 반영된 것을 확인했다.

## 남은 리스크

- 이 환경에는 Chromium/Playwright가 없어 실제 Android Chrome/Samsung Browser의 설치 프롬프트와 홈 화면 아이콘 렌더링은 실기기에서 확인하지 못했다.
