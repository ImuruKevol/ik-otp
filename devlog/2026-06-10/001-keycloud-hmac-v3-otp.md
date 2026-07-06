# KeyCloud HMAC V3 OTP 선택 및 오프라인 JS 생성 로직 추가

## 사용자 원 요청

ReviewOps 리뷰 `rfnrpnwdojplqiirkzymygrrkvxycvtx`에서 OTP 서비스에 KeyCloud 전용 HMAC 알고리즘 선택 기능을 추가하고, 첨부 `otp.py`의 `KEYCLOUD-HMAC-V3` 로직을 오프라인 동작 가능한 JavaScript로 포팅해 달라고 요청했다. 배포 시 JavaScript는 강하게 minify되고 map 파일은 제공하지 않아야 한다는 요구도 포함됐다.

## 변경 파일

- `src/app/page.dashboard/view.ts`
- `src/app/page.dashboard/view.pug`
- `src/angular/angular.json`
- `src/angular/angular.build.options.json`
- `devlog.md`
- `devlog/2026-06-10/001-keycloud-hmac-v3-otp.md`

## 변경 내용

- OTP 계정/폼 모델에 `hmacMode`를 추가하고 기존 저장 데이터는 `standard`로 유지되도록 마이그레이션했다.
- 수동 등록/수정 UI에 HMAC 방식 선택을 추가하고 `KeyCloud V3` 선택 시 SHA-512 기반 전용 모드로 고정했다.
- `keycloud-otp://totp/...` URI와 `hmac=KEYCLOUD-HMAC-V3`, `mode=keycloud` 파라미터를 파싱하도록 확장했다.
- 첨부 Python의 KeyCloud pack, key derivation, HOTP/TOTP, 64-bit rejection sampling 로직을 브라우저 WebCrypto 기반 JavaScript로 포팅했다.
- KeyCloud 모드 QR 생성 시 `keycloud-otp` 스킴과 KeyCloud 전용 파라미터를 사용하도록 변경했다.
- WIZ/Angular 빌드 설정에서 development/production 모두 스크립트 최적화와 `sourceMap: false`를 명시하고 Monaco `min-maps` 정적 복사를 제거했다.

## 검증 결과

- `wiz_project_build(projectName="main", clean=false)` 성공.
- 빌드 산출물 `project/main/build/dist/build`에서 `*.map` 파일이 생성되지 않음을 확인.
- `main.js`, `scripts.js`, `polyfills.js`, `styles.css`에 `sourceMappingURL` 주석이 없음을 확인.
- Python 기준 구현과 Node WebCrypto 포팅 구현을 비교해 `JBSWY3DPEHPK3PXP`, counter `12345678` 벡터가 일치함을 확인:
  - 6자리/30초: `856988`
  - 6자리/60초: `967306`
  - 8자리/30초: `61342401`
  - 8자리/60초: `93535688`
- 정적 빌드 서버에서 `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키를 포함해 `/`와 `/main.js`가 HTTP 200으로 응답함을 확인.
- 별도 `ng build --configuration production` 직접 실행은 기존 프로젝트 전반의 Angular 타입 오류들로 실패했으나, 이번 변경에서 잡힌 WebCrypto `BufferSource` 타입 문제는 수정했다. WIZ 빌드 경로는 성공했다.

## 남은 리스크

- 컨테이너에 Playwright/Chromium이 없어 실제 모바일 화면 픽셀 검증은 수행하지 못했다.
- `jsqr`, `qrcode`, `moment` CommonJS 최적화 경고는 기존 의존성 특성으로 남아 있다.
