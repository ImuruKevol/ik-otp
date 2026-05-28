# Samsung Internet PWA 설치 경고 완화 manifest 및 안내 보강

## 사용자 요청

설치를 누르니 "안전하지 않은 앱 차단됨", "이 앱은 Android 이전 버전에 맞게 개발되었으며 최신 개인 정보 보호 기능을 포함하지 않습니다." 라고 뜨고 있어. 무시하고 설치하기 기능이 있긴 한데 보완은 되어야 할 것 같아.

## 작업 내용

- `/manifest.json` route가 `User-Agent`를 보고 Samsung Internet에는 보수적인 manifest를 내려주도록 분기했다.
- Samsung Internet용 manifest에서는 `display_override`, `shortcuts`, `categories`, SVG/maskable 아이콘 등 선택 필드를 제거하고 필수 PNG 아이콘만 유지했다.
- manifest 응답에 `Vary: User-Agent`, `Cache-Control: no-cache`, `X-Content-Type-Options: nosniff` 헤더를 추가했다.
- Samsung Internet에서 standalone 설치 전 접속한 경우 앱 상단에 설치 경고 안내와 Chrome 열기 버튼을 표시하도록 했다.
- 서비스워커 캐시명을 `nanoha-otp-v3`으로 올려 기존 manifest/icon 캐시가 갱신되도록 했다.

## 변경 파일

- `src/route/manifest.json/controller.py`
- `src/app/page.dashboard/view.ts`
- `src/app/page.dashboard/view.pug`
- `config/pwa/sw.js`
- `devlog.md`
- `devlog/2026-05-28/005-samsung-pwa-install-warning-mitigation.md`

## 확인 결과

- `python3 -m py_compile`로 route controller 문법을 확인했다.
- 로컬 실행 검증에서 Chrome UA는 기존 확장 manifest(아이콘 5개, `display_override`, `shortcuts`)를, Samsung Internet UA는 축소 manifest(아이콘 2개, 선택 필드 제외)를 반환하는 것을 확인했다.
- `/manifest.json` 응답에 `Vary: User-Agent`, `Cache-Control: no-cache`가 포함되는 것을 확인했다.
- `wiz_project_build(clean=false)` 성공.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키로 `http://127.0.0.1:3000/manifest.json`과 `/sw.js` 응답을 확인했다.
- 빌드 산출물 `main.js`에 Samsung Internet 감지, 안내 배너, Chrome intent 열기 코드가 포함된 것을 확인했다.

## 참고한 근거

- Android 15는 낮은 `targetSdkVersion` 앱 설치를 차단하거나 실패시킬 수 있으며, 최신 보안/개인정보 보호 수준을 요구한다.
- Samsung Internet PWA 설치가 Google Play Protect의 unsafe/old Android 경고로 오탐되는 보고가 있어 Chrome으로 설치 경로를 유도하는 완화가 필요하다.

## 남은 리스크

- 이 경고는 브라우저가 생성하는 WebAPK/Android 설치 패키지의 target SDK 판단과 연결되어 있어 웹 앱 코드만으로 완전 제거를 보장할 수 없다.
- 이 환경에는 실제 Android Chrome/Samsung Internet 실기기가 없어 설치 프롬프트와 Play Protect 경고 해소 여부는 실기기에서 최종 확인해야 한다.
