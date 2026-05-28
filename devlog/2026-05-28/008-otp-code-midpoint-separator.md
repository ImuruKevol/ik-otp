# OTP 번호 중간 구분점 표시 추가

## 사용자 요청

OTP Number(6/8자리) 표시할 때 가독성이 올라가도록 숫자 중간에 살짝 띄워서 연한 점같은걸 추가하면 좋을 것 같아. 6자리는 3자리 다음에, 8자리는 4자리 다음에.

## 작업 내용

- OTP 코드 표시 템플릿을 단일 문자열에서 앞/뒤 숫자 그룹과 가운데 연한 점 구분자로 나누었다.
- 6자리 코드는 `3자리 + 점 + 3자리`, 8자리 코드는 `4자리 + 점 + 4자리`로 표시하도록 helper를 추가했다.
- 스크린리더에는 기존 전체 OTP 숫자가 하나의 값으로 전달되도록 `aria-label`을 유지했다.

## 변경 파일

- `src/app/page.dashboard/view.pug`
- `src/app/page.dashboard/view.ts`
- `devlog.md`
- `devlog/2026-05-28/008-otp-code-midpoint-separator.md`

## 확인 결과

- `wiz_project_build(clean=false)` 성공.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키로 `/`, `/manifest.json` 응답을 확인했다.
- 빌드 산출물 `main.js`에 `codeHead`, `codeTail`, 가운데 점 구분자 템플릿이 포함된 것을 확인했다.
- 분리 기준이 6자리 `123·456`, 8자리 `1234·5678` 형태가 되는 것을 별도 계산으로 확인했다.

## 남은 리스크

- 실제 모바일 화면에서 OTP 카드 폭과 숫자 렌더링은 기기 폰트/브라우저별로 약간 다를 수 있어 실기기 시각 확인이 필요하다.
