# OTP 모달 닫힘 애니메이션 및 QR 우선 버튼 강조 개선

## 사용자 요청

모달에 계정에는 아직 발급자와 계정 정보가 같이 나오고 있어. 모달을 닫을 때는 애니메이션이 적용되지 않고 있어. 등록된 OTP 정보가 없을 때 뜨는 QR 스캔과 직접 추가 버튼, 화면 오른쪽 상단의 버튼들 디자인을 수정해줘. QR 스캔이 메인이 되어야 하는데, 현재는 직접 추가 버튼에 강조가 들어가있어서 직접 추가 버튼이 메인인것처럼 보여.

## 작업 내용

- OTP 편집 모달의 계정 입력값도 서비스명 prefix를 제거한 사용자 정보만 표시하도록 변경했다.
- 모달 닫기 상태를 별도 signal로 관리해 닫힘 애니메이션이 끝난 뒤 DOM에서 제거되도록 변경했다.
- QR 스캔이 주 액션으로 보이도록 상단 버튼, 빈 상태 버튼, 스캔 모달 버튼의 강조 스타일을 조정했다.
- 모달 애니메이션 CSS에 backdrop/sheet 닫힘 keyframe을 추가했다.
- 닫힘 중 카메라 스캔이 다시 시작되지 않도록 scanner guard를 보강했다.

## 변경 파일

- `src/app/page.dashboard/view.ts`
- `src/app/page.dashboard/view.pug`
- `src/app/page.dashboard/view.scss`
- `devlog.md`
- `devlog/2026-05-28/004-otp-modal-close-and-qr-primary.md`

## 확인 결과

- `wiz_project_build(clean=false)` 성공.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키로 `/` HTTP 200 응답을 확인했다.
- 번들에 `sheetClosing`, `otpSheetOut`, `otp-backdrop-out`, QR 우선 버튼 스타일이 포함된 것을 확인했다.
- 계정 표시 로직을 `GitHub:octo@example.com -> octo@example.com`, `GitHub -> 빈 값` 케이스로 확인했다.

## 남은 리스크

- 이 환경에는 Playwright/Chromium이 없어 실제 모바일 브라우저에서 닫힘 애니메이션과 버튼 체감은 직접 확인하지 못했다.
