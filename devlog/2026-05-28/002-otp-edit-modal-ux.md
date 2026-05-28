# OTP 수정 모달 UX 및 수동 등록 입력 순서 개선

## 사용자 요청

OTP 정보 수정에서 Secret은 복사 아이콘을 추가해서 복사할 수 있게 해줘. 복사 성공 시 녹색 체크 표시로 잠깐 바꼈다고 다시 돌아가면 돼. 등록된 OTP 목록에서 편집 버튼을 누르면 모달이 열리는데, 모달에 애니메이션 효과를 줘서 부드럽게 열리게 해줘. OTP 수동 등록 시 OTP URI로 등록하는 부분을 맨 위로 배치해줘. 간단한 예시를 placeholder로 넣고. 등록된 OTP 목록에서 각 OTP 카드에 청록색으로 어떤 서비스인지 표시하고 있는데, 그 바로 아래에 중복해서 다시 표시를 하고 있어. 작은 청록색에는 어떤 서비스인지 표시하는 현재 상태를 유지하고, 그 바로 아래에 OTP 이름? 에는 중복된 서비스 부분은 삭제하고 사용자 정보(ID / Email 등)만 남겨줘.

## 작업 내용

- OTP 수정 모달의 Secret 입력 옆에 복사 아이콘 버튼을 추가했다.
- Secret 복사 성공 시 버튼 아이콘과 색상이 일시적으로 녹색 체크 상태가 되도록 구현했다.
- 모달 백드롭/시트 오픈 애니메이션을 추가하고 `prefers-reduced-motion` 환경을 처리했다.
- 수동 등록 화면의 OTP URI 입력 영역을 폼 최상단으로 이동하고 예시 placeholder를 추가했다.
- OTP 카드의 두 번째 줄 표시에서 서비스명 중복 prefix를 제거하고 사용자 정보만 남도록 표시 함수를 조정했다.

## 변경 파일

- `src/app/page.dashboard/view.ts`
- `src/app/page.dashboard/view.pug`
- `src/app/page.dashboard/view.scss`
- `devlog.md`
- `devlog/2026-05-28/002-otp-edit-modal-ux.md`

## 확인 결과

- `wiz_project_build(clean=false)` 성공.
- `season-wiz-project=main`, `season-wiz-devmode=true` 쿠키로 `/` HTTP 200 응답을 확인했다.
- 번들에 Secret 복사 상태, 체크/복사 아이콘, OTP URI placeholder, 모달 애니메이션 스타일이 포함된 것을 확인했다.
- 서비스명 중복 제거 로직을 `Google:user@example.com -> user@example.com`, `Google -> 사용자 정보 없음` 케이스로 확인했다.

## 남은 리스크

- 이 환경에는 Playwright/Chromium이 없어 실제 모바일 브라우저에서 모달 애니메이션과 Clipboard 권한 플로우는 직접 확인하지 못했다.
