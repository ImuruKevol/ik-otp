# README에 업로드된 모바일 스크린샷 반영

## 사용자 요청

project/main/screenshots에 스크린샷들을 업로드했어. 문서를 갱신해줘.

## 작업 내용

- README의 기존 스크린샷 추가 예정 표를 실제 이미지가 표시되는 HTML 테이블로 교체했다.
- `screenshots/` 디렉터리에 업로드된 모바일 스크린샷 5개를 각 화면 설명에 맞게 연결했다.
- 이미지 표시 폭을 `240`으로 제한해 README에서 긴 모바일 스크린샷이 과도하게 크게 보이지 않도록 했다.

## 반영한 스크린샷

- `screenshots/1_empty.png`: 브라우저에서 웹앱 설치 안내와 빈 OTP 화면
- `screenshots/2_app-2.png`: OTP가 등록된 웹앱 화면
- `screenshots/3_modify-2.png`: OTP 정보 수정 화면
- `screenshots/4_add_qr-2.png`: OTP QR 코드로 추가 화면
- `screenshots/5_add_direct.png`: OTP 직접 추가 화면

## 변경 파일

- `README.md`
- `devlog.md`
- `devlog/2026-05-28/011-readme-mobile-screenshots.md`

## 확인 결과

- `screenshots/` 디렉터리에 업로드된 5개 PNG 파일이 존재하고 비어 있지 않은 것을 확인했다.
- `README.md`에 5개 스크린샷 경로가 `<img>` 태그로 포함된 것을 `rg`로 확인했다.
- README의 스크린샷 섹션을 WIZ 파일 읽기로 확인했다.
- 코드 변경이 없는 문서 작업이므로 빌드는 실행하지 않았다.

## 남은 리스크

- README 렌더러마다 HTML 테이블과 이미지 폭 처리 방식이 약간 다를 수 있어 최종 표시 품질은 실제 저장소/문서 뷰어에서 확인이 필요하다.
