# 수정 모달에 등록 OTP QR 코드 생성 기능 추가

- **ID**: 010
- **날짜**: 2026-05-28
- **유형**: 기능 추가

## 작업 요약
등록된 OTP를 다시 `otpauth://` URI로 구성하고, 수정 모달 오른쪽 상단의 QR 버튼에서 로컬 QR 이미지로 생성하도록 추가했다.
QR 생성은 외부 API를 사용하지 않고 브라우저 번들 내부의 `qrcode` 라이브러리로 처리하며, 입력값이 바뀌면 표시 중인 QR을 숨겨 오래된 QR이 남지 않게 했다.

## 원문 요청사항
```text
# ReviewOps Codex 작업 요청

아래 요청을 현재 프로젝트 루트에서 처리하세요. 필요한 파일을 직접 수정하고, 마지막 응답은 한국어로 간결하게 작성하세요.
스트리밍 응답은 사용하지 않습니다. 작업이 끝난 뒤 변경 요약, 확인한 내용, 남은 리스크만 정리하세요.
이 작업의 세션 단위는 아래 리뷰 ID입니다. 리뷰 ID가 같으면 같은 Codex 히스토리 맥락으로 이어서 처리하세요.

## 사용자 요청

작업 시작

## 리뷰 요약

- 리뷰 ID: jklwilijmyluiphpbxkgwsddbcenxrtf
- 제목: 등록된 OTP를 QR코드로 만드는 기능 추가
- 요청 링크: https://otp.sub.nanoha.kr
- Codex 요청자: 권태욱
- 프로젝트 루트: /opt/app
- Codex 세션 ID: 신규
- 스크린샷 컨텍스트: 없음
- 에이전트 작업 지시서 컨텍스트: 포함됨
- HTML 문서 생성 규칙 컨텍스트: 없음
- HTML 문서 설정 컨텍스트: 없음
- HTML 프로젝트 인스트럭션 파일: 없음
- 첨부파일 컨텍스트: 0개

## 에이전트 작업 지시서

# 에이전트 작업 지시서

## 리뷰 정보

- 리뷰 ID: jklwilijmyluiphpbxkgwsddbcenxrtf
- 제목: 등록된 OTP를 QR코드로 만드는 기능 추가
- 상태: open
- 우선순위: normal
- 분류: ux
- 프로젝트: otp
- 프로젝트 종류: web_service
- 요청 링크: https://otp.sub.nanoha.kr
- 화면: 360x800
- 캡처 방식: browser-display-capture-element
- 스크린샷 첨부: yes
- 리뷰 첨부 파일: 0개

## 리뷰어 요청 내용

등록된 OTP 정보를 QR코드로 만드는 기능을 추가해줘.
이 기능은 상세 모달(수정 모달)에서 구석부분에 있으면 돼.

## 첨부 파일

-

## 콘솔 로그 요약

-

## 네트워크 로그 요약

-

## 환경 로그 요약

- browser-fingerprint: MacIntel / ko-KR / 2560x1440
- iframe-fingerprint: restricted / https://otp.sub.nanoha.kr
- reviewops-sdk: SDK missing
- iframe-fingerprint: restricted / https://otp.sub.nanoha.kr
- browser-fingerprint: MacIntel / ko-KR / 2560x1440
- iframe-fingerprint: restricted / https://otp.sub.nanoha.kr
```

## 변경 파일 목록
- `src/app/page.dashboard/view.ts`: QR 표시 상태, OTP URI 생성, `qrcode` 기반 QR 데이터 URL 생성, 입력 변경 시 QR 숨김 처리 추가
- `src/app/page.dashboard/view.pug`: 수정 모달 헤더 구석의 QR 버튼과 QR 미리보기 패널 추가
- `package.json`: `qrcode`, `@types/qrcode` 의존성 추가
- `src/angular/package.json`: Angular 빌드 패키지 의존성에 `qrcode`, `@types/qrcode` 추가
- `package-lock.json`: npm install 결과로 QR 관련 패키지 잠금 정보 반영
- `devlog.md`, `devlog/2026-05-28/010-otp-edit-qr-code.md`: 작업 이력 추가

## 검증 결과
- `wiz_project_build(projectName="main", clean=false)` 성공
- `curl -I -b "season-wiz-project=main; season-wiz-devmode=true" https://otp.sub.nanoha.kr` 200 OK 확인
- `QRCode.toDataURL(...)` 스모크 테스트에서 `data:image/png;base64,` 결과 생성 확인

## 남은 리스크
- 현재 환경에 Playwright가 없어 실제 브라우저 클릭 기반 시각 검증은 수행하지 못했다.
