# 일반 브라우저용 브라우저별 PWA 설치 가이드 추가

## 사용자 요청

PWA앱으로 연게 아니라 일반 브라우저에서 열었을 때는 브라우저별로 PWA 설치 안내 가이드를 추가해줘. 현재 Samsung Internet으로 접속 시 보이는 경고 메세지 자리에 보여주면 돼. 안내 가이드에서 Samsung Internet으로는 설치 경고가 표시될 수 있다는 간단한 문구와 크롬으로 시도하라는 메세지를 추가로 표시해주면 될 것 같아.

## 작업 내용

- 기존 Samsung Internet 전용 설치 경고 영역을 일반 브라우저용 PWA 설치 가이드 영역으로 확장했다.
- standalone/PWA 실행 상태에서는 설치 가이드가 보이지 않도록 `display-mode: standalone` 및 iOS `navigator.standalone`을 확인한다.
- Chrome, Samsung Internet, Safari, Edge, Firefox, 기타 브라우저별 설치 단계 문구를 분기했다.
- Samsung Internet에서는 설치 경고가 표시될 수 있고 계속되면 Chrome으로 시도하라는 안내 문구를 추가했다.
- Samsung Internet일 때만 Chrome intent 열기 버튼을 유지했다.

## 변경 파일

- `src/app/page.dashboard/view.ts`
- `src/app/page.dashboard/view.pug`
- `devlog.md`
- `devlog/2026-05-28/006-browser-pwa-install-guide.md`

## 확인 결과

- `wiz_project_build(clean=false)` 성공.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키로 `/`, `/manifest.json`, `/sw.js` 응답을 확인했다.
- 빌드 산출물 `main.js`에 `installGuide` 상태, 브라우저별 분기, 설치 가이드 템플릿, Samsung Internet 전용 안내 문구가 포함된 것을 확인했다.
- route controller Python 문법 검사를 통과했다.

## 참고한 근거

- Chrome/Samsung Internet은 PWA 또는 웹앱을 홈 화면에 추가/설치할 수 있다.
- Safari는 공유 메뉴의 홈 화면에 추가 기능을 제공한다.

## 남은 리스크

- 이 환경에는 실제 모바일 브라우저 UI가 없어 각 브라우저의 최신 메뉴 라벨과 설치 프롬프트를 실기기에서 직접 확인하지 못했다.
- Firefox/Edge 등 일부 브라우저는 기기/버전에 따라 메뉴 라벨이 다를 수 있다.
