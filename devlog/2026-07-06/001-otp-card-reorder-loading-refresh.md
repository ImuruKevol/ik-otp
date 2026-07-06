# OTP 카드 순서 변경, 로딩 표시, 새로고침 위치 개선

- **ID**: 001
- **날짜**: 2026-07-06
- **유형**: 기능 추가 | UX 개선 | 버그 수정

## 작업 요약
등록된 OTP 카드를 길게 눌러 흔들림 상태로 전환한 뒤 포인터 이동으로 순서를 바꾸고, 손을 떼면 변경된 순서를 localStorage에 저장하도록 구현했다.
저장된 OTP 목록 로딩 표시를 추가하고, 카드 내부 계정 정보와 OTP 코드 사이 여백을 줄였으며, 캐시 새로고침 버튼을 상단 카메라 버튼 왼쪽으로 이동했다.

## 원문 요청사항
```text
# ReviewOps Codex 작업 요청

아래 요청을 현재 프로젝트 루트에서 처리하세요. 필요한 파일을 직접 수정하고, 마지막 응답은 한국어로 간결하게 작성하세요.
스트리밍 응답은 사용하지 않습니다. 작업이 끝난 뒤 변경 요약, 확인한 내용, 남은 리스크만 정리하세요.
이 작업의 세션 단위는 아래 리뷰 ID입니다. 리뷰 ID가 같으면 같은 Codex 히스토리 맥락으로 이어서 처리하세요.

## 사용자 요청

작업 시작

## 리뷰 요약

- 리뷰 ID: dowksouubkuvzrgbuwzkkqqaoqxgkkky
- 제목: 개선 및 버그 수정
- 요청 링크: https://otp-dev.sub.nanoha.kr
- Codex 요청자: 권태욱
- 프로젝트 루트: /opt/app
- Codex 세션 ID: 신규

## 리뷰어 요청 내용

- 등록된 OTP들의 순서를 바꿀 수 있는 기능 추가 필요. 꾹 누르고 있으면 이동할 수 있는 모드로 전환이 되면서 각 카드들에 흔들리는 듯한 애니메이션도 주고, 위치를 이동할 수 있도록. 떼면 이동 완료 및 위치 저장.
- 등록된 각 OTP 카드별로 계정 정보와 OTP code 사이에 여백은 조금 줄여도 될 것 같음.
- 핸드폰에서 완전히 오프라인 모드일 때는 캐시된 파일들을 잘 불러오는 것 같은데, 가끔 서버 상태가 안좋을 때 오히려 목록이 뒤늦게 불려오는 등 문제가 간헐적으로 생기고 있어.
  - 이와 관련하여 우측 하단의 새로고침 버튼이 제대로 동작하는지 검증 필요. 그리고 이 버튼의 위치를 화면 우측 상단의 카메라 아이콘 버튼 왼쪽으로 이동.
- 저장된 OTP 목록을 불러올 때 화면에 로딩 표시를 해줘. 불러온 후에도 저장된 OTP가 없으면 현재처럼 없다고 띄우는게 맞고.
```

## 변경 파일 목록
- `src/app/page.dashboard/view.ts`
  - OTP 목록 로딩 상태 signal 추가
  - 카드 long press 기반 순서 변경 상태와 pointer 이동 처리 추가
  - 순서 변경 종료 시 localStorage 저장 처리
  - 서비스 워커 캐시 새로고침 등록 조회 및 update 타임아웃 처리 보강
- `src/app/page.dashboard/view.pug`
  - 캐시 새로고침 버튼을 상단 카메라 버튼 왼쪽으로 이동
  - OTP 목록 로딩 템플릿 추가
  - 카드 순서 변경을 위한 pointer 이벤트, data 속성, trackBy 추가
  - OTP 카드 계정 정보와 코드 사이 여백 축소
- `src/app/page.dashboard/view.scss`
  - 카드 흔들림 및 드래그 중 강조 애니메이션 추가
  - reduced motion 환경에서 애니메이션 비활성화 처리
- `devlog.md`
  - 작업 요약 행 추가
- `devlog/2026-07-06/001-otp-card-reorder-loading-refresh.md`
  - 작업 상세 기록 추가

## 확인 결과
- `wiz_project_build(clean=false)` 성공
  - 기존 `jsqr`, `qrcode`, `moment` CommonJS 최적화 경고만 표시됨
- `https://otp-dev.sub.nanoha.kr/`에 `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키를 붙여 요청해 `200 text/html` 확인
- `https://otp-dev.sub.nanoha.kr/sw.js`에 동일 쿠키를 붙여 요청해 `200 application/javascript` 확인

## 남은 리스크
- 현재 환경에는 Playwright/Chromium이 없어 실제 모바일 터치 long press 드래그를 브라우저 자동화로 검증하지 못했다.
- 서버 장애 상황의 캐시 동작은 코드 경로와 `/sw.js` 응답으로 확인했으며, 실제 불안정 네트워크 재현 테스트는 별도 환경이 필요하다.
