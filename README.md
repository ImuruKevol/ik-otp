# IK OTP

[English Version](#english)

IK OTP는 브라우저에만 OTP 정보를 저장해 사용하는 로컬 전용 TOTP 인증 앱입니다. 별도 계정이나 서버 동기화 없이 웹앱을 열고, QR 코드 또는 Secret 값을 등록해 일회용 인증 번호를 확인할 수 있습니다.

이 프로젝트는 [WIZ](https://github.com/season-framework/wiz) 기반으로 제작되었으며, AI로 개발되었습니다.

- Demo: [https://otp.sub.nanoha.kr](https://otp.sub.nanoha.kr)
- 앱 이름: IK OTP
- 저장 방식: 현재 브라우저의 localStorage
- 기본 실행 모드: PWA 오프라인 우선 모드
- 지원 환경: 모바일 브라우저 및 PWA 설치를 지원하는 데스크톱/모바일 브라우저

## 주요 기능

### OTP 코드 확인

등록된 OTP 목록에서 각 계정의 현재 인증 번호를 바로 확인할 수 있습니다.

- 6자리 또는 8자리 TOTP 코드 표시
- 6자리는 `3자리 + 구분점 + 3자리`, 8자리는 `4자리 + 구분점 + 4자리` 형태로 표시
- 남은 시간 초 단위 표시
- 갱신 진행률 표시
- 발급자와 계정명을 분리해 표시
- SHA-1, SHA-256, SHA-512 알고리즘 표시

### QR 코드로 추가

카메라 권한을 허용하면 OTP QR 코드를 스캔해 계정을 등록할 수 있습니다.

- `otpauth://totp/...` 형식의 QR 코드 지원
- 후면 카메라 우선 사용
- 스캔 성공 시 즉시 OTP 목록에 추가
- QR 스캔 화면에서 직접 추가 화면으로 전환 가능

### 직접 추가

QR 코드를 사용할 수 없는 경우 정보를 직접 입력해 OTP를 등록할 수 있습니다.

- OTP URI 붙여넣기 후 자동 적용
- 발급자 입력
- 계정명 입력
- Base32 Secret 입력
- 6자리/8자리 선택
- 30초에서 300초 사이의 갱신 주기 설정
- SHA-1, SHA-256, SHA-512 해시 알고리즘 선택

### OTP 정보 수정, 삭제, QR 재생성

등록된 OTP는 목록에서 바로 관리할 수 있습니다.

- 발급자, 계정명, Secret, 자릿수, 갱신 주기, 알고리즘 수정
- 수정 화면에서 Secret 복사
- 수정 화면의 QR 버튼으로 등록된 OTP 정보를 `otpauth://` QR 코드로 재생성
- QR 코드는 브라우저 안에서 로컬 생성
- 삭제 전 브라우저 확인창 표시

### PWA 오프라인 우선 및 캐시 새로고침

PWA로 설치해 사용할 때 앱 실행에 필요한 기본 자산을 서비스 워커 캐시에 저장하고, 앱은 기본적으로 오프라인 우선으로 동작합니다.

- 온라인/오프라인 모드 토글 없이 항상 오프라인 우선 전략 사용
- HTML, JS, CSS, 폰트, 아이콘 등 기본 앱 자산 캐시
- OTP 목록 오른쪽 하단 새로고침 버튼으로 앱 셸 캐시 갱신
- 캐시 새로고침 요청은 서비스 워커에 전달되고, 완료 후 페이지를 다시 로드
- 캐시에 없는 자산은 네트워크에서 가져온 뒤 캐시에 저장

### 웹앱 설치 안내

브라우저별 PWA 설치 안내를 앱 안에서 제공합니다.

- Chrome
- Samsung Internet
- Safari
- Edge
- Firefox
- 기타 브라우저

Samsung Internet에서는 설치 경고가 표시될 수 있어 Chrome으로 여는 보조 동작도 제공합니다.

## 사용 방법

### 1. 웹앱 열기

브라우저에서 [https://otp.sub.nanoha.kr](https://otp.sub.nanoha.kr)에 접속합니다. 모바일에서는 화면 상단의 설치 안내를 따라 홈 화면에 추가하면 일반 앱처럼 실행할 수 있습니다.

### 2. QR 코드로 OTP 등록

1. 상단의 카메라 버튼을 누릅니다.
2. 브라우저의 카메라 권한을 허용합니다.
3. 서비스에서 제공하는 OTP QR 코드를 화면 안에 맞춥니다.
4. 스캔이 완료되면 OTP가 목록에 추가됩니다.

### 3. 직접 OTP 등록

1. 상단의 추가 버튼을 누릅니다.
2. OTP URI가 있으면 `OTP URI` 입력란에 붙여넣고 `URI 적용`을 누릅니다.
3. URI가 없으면 발급자, 계정, Secret을 직접 입력합니다.
4. 필요한 경우 자릿수, 갱신 주기, 해시 알고리즘을 조정합니다.
5. `저장`을 눌러 목록에 추가합니다.

### 4. OTP 코드 사용

1. 목록에서 사용할 계정을 찾습니다.
2. 화면에 표시된 인증 번호를 서비스의 OTP 입력란에 입력합니다.
3. 남은 시간이 적으면 다음 번호로 갱신된 뒤 사용하는 것을 권장합니다.

### 5. OTP 정보 수정, QR 생성, 삭제

1. OTP 카드의 연필 버튼을 누르면 수정 화면이 열립니다.
2. 필요한 값을 변경하고 `저장`을 누릅니다.
3. 수정 화면 오른쪽 위 QR 버튼을 누르면 현재 OTP 정보를 QR 코드로 표시합니다.
4. Secret 복사가 필요하면 Secret 입력란 오른쪽의 복사 버튼을 누릅니다.
5. 삭제가 필요하면 OTP 카드의 휴지통 버튼을 누른 뒤 확인합니다.

### 6. 오프라인 캐시 새로고침

1. OTP 목록 오른쪽 하단의 새로고침 버튼을 누릅니다.
2. 앱이 서비스 워커에 캐시 갱신을 요청합니다.
3. 캐시 갱신이 끝나면 페이지가 자동으로 다시 로드됩니다.
4. 이후 PWA는 갱신된 캐시를 기준으로 오프라인 우선 동작을 계속합니다.

## 스크린샷

모바일 화면 기준 스크린샷입니다. 이미지는 `screenshots/` 디렉터리에 포함되어 있습니다.

<table>
  <tr>
    <th>브라우저에서 웹앱 설치</th>
    <th>OTP가 등록된 웹앱 화면</th>
  </tr>
  <tr>
    <td><img src="screenshots/1_empty.png" alt="브라우저에서 웹앱 설치 안내와 빈 OTP 화면" width="240"></td>
    <td><img src="screenshots/2_app-2.png" alt="OTP가 등록된 웹앱 화면" width="240"></td>
  </tr>
  <tr>
    <th>OTP 정보 수정 화면</th>
    <th>OTP QR 코드로 추가 화면</th>
  </tr>
  <tr>
    <td><img src="screenshots/3_modify-2.png" alt="OTP 정보 수정 화면" width="240"></td>
    <td><img src="screenshots/4_add_qr-2.png" alt="OTP QR 코드로 추가 화면" width="240"></td>
  </tr>
  <tr>
    <th>OTP 직접 추가 화면</th>
    <th></th>
  </tr>
  <tr>
    <td><img src="screenshots/5_add_direct.png" alt="OTP 직접 추가 화면" width="240"></td>
    <td></td>
  </tr>
</table>

## 지원 OTP 형식

IK OTP는 시간 기반 일회용 비밀번호인 TOTP를 지원합니다.

| 항목 | 지원 값 |
|------|---------|
| URI Scheme | `otpauth://totp/...` |
| Secret | Base32 |
| 자릿수 | 6자리, 8자리 |
| 갱신 주기 | 30초에서 300초 |
| 해시 알고리즘 | SHA-1, SHA-256, SHA-512 |

HOTP, 서버 동기화, 계정 백업/복원, 여러 기기 간 자동 동기화는 현재 제공하지 않습니다.

## 데이터 보관 및 보안 안내

OTP 정보는 서버로 전송하지 않고 현재 브라우저의 localStorage에 저장됩니다. 같은 기기라도 다른 브라우저나 다른 브라우저 프로필에서는 저장된 OTP가 공유되지 않습니다.

- 브라우저 데이터를 삭제하면 등록된 OTP도 삭제될 수 있습니다.
- 시크릿 모드에서는 브라우저 정책에 따라 데이터가 유지되지 않을 수 있습니다.
- 기기를 분실하거나 브라우저 프로필이 노출되면 저장된 Secret도 함께 노출될 수 있습니다.
- OTP Secret은 안전한 장소에 별도로 백업해 두는 것을 권장합니다.
- 오프라인 모드는 앱 실행 자산만 캐시하며, OTP 계정 데이터의 서버 백업이나 동기화를 제공하지 않습니다.

## 문제 해결

### 카메라가 열리지 않는 경우

- 브라우저의 카메라 권한을 허용했는지 확인합니다.
- HTTPS 주소로 접속했는지 확인합니다.
- 카메라 사용이 제한된 브라우저라면 직접 추가 기능을 사용합니다.

### QR 코드가 인식되지 않는 경우

- QR 코드가 `otpauth://totp/...` 형식인지 확인합니다.
- 화면 밝기를 높이고 QR 코드가 카메라 영역 안에 들어오도록 조정합니다.
- Secret 값을 직접 입력할 수 있으면 직접 추가를 사용합니다.

### 등록 QR 코드가 표시되지 않는 경우

- 수정 화면에서 Secret 형식이 올바른지 확인합니다.
- 발급자와 계정 중 하나 이상이 입력되어 있는지 확인합니다.
- 값을 수정하면 기존 QR 코드가 숨겨지므로 QR 버튼을 다시 누릅니다.

### 설치 안내가 보이지 않는 경우

- 이미 PWA로 실행 중이면 설치 안내가 표시되지 않을 수 있습니다.
- 브라우저 메뉴의 `앱 설치`, `홈 화면에 추가` 또는 유사한 메뉴를 확인합니다.

### 오프라인 모드에서 최신 화면이 보이지 않는 경우

- 오른쪽 하단 새로고침 버튼으로 앱 셸 캐시를 갱신합니다.
- 캐시 갱신 후 페이지가 자동으로 다시 로드되는지 확인합니다.
- 기존 PWA 설치 사용자는 새 서비스 워커가 활성화된 뒤 오프라인 캐시가 갱신됩니다.

## 라이선스

이 프로젝트는 [MIT License](LICENSE)를 따릅니다.

---

## English

### IK OTP

IK OTP is a local-only TOTP authentication app that stores OTP data only in your browser. You can open the web app and register one-time password entries by QR code or Secret value without creating an account or syncing data through a server.

This project is built on [WIZ](https://github.com/season-framework/wiz) and was developed with AI.

- Demo: [https://otp.sub.nanoha.kr](https://otp.sub.nanoha.kr)
- App name: IK OTP
- Storage: current browser localStorage
- Default runtime mode: PWA offline-first mode
- Supported environments: mobile browsers and desktop/mobile browsers that support PWA installation

### Key Features

#### OTP Code Display

The registered OTP list shows the current authentication code for each account.

- 6-digit or 8-digit TOTP code display
- 6-digit codes are shown as `3 digits + separator + 3 digits`, and 8-digit codes as `4 digits + separator + 4 digits`
- Remaining time in seconds
- Refresh progress bar
- Separate issuer and account label display
- SHA-1, SHA-256, and SHA-512 algorithm display

#### Add by QR Code

If camera permission is allowed, you can scan an OTP QR code to register an account.

- Supports `otpauth://totp/...` QR codes
- Prefers the rear camera
- Adds the OTP entry immediately after a successful scan
- Allows switching from the QR scan screen to manual entry

#### Add Manually

If a QR code is unavailable, you can register OTP information manually.

- Paste an OTP URI and apply it automatically
- Enter issuer
- Enter account label
- Enter Base32 Secret
- Select 6 or 8 digits
- Set a refresh period from 30 to 300 seconds
- Select SHA-1, SHA-256, or SHA-512

#### Edit, Delete, and Regenerate QR

Registered OTP entries can be managed directly from the list.

- Edit issuer, account label, Secret, digit count, refresh period, and algorithm
- Copy Secret from the edit screen
- Regenerate the registered OTP information as an `otpauth://` QR code from the QR button in the edit screen
- QR codes are generated locally in the browser
- Browser confirmation before deletion

#### PWA Offline-First and Cache Refresh

When installed as a PWA, the app stores essential runtime assets in the service worker cache and runs offline-first by default.

- Always uses an offline-first strategy without an online/offline mode toggle
- Caches core app assets such as HTML, JS, CSS, fonts, and icons
- Refreshes the app shell cache from the refresh button at the bottom right of the OTP list
- Sends the cache refresh request to the service worker and reloads the page after completion
- Fetches uncached assets from the network and then stores them in the cache

#### Web App Installation Guide

The app provides browser-specific PWA installation guidance.

- Chrome
- Samsung Internet
- Safari
- Edge
- Firefox
- Other browsers

Samsung Internet may show an installation warning, so the app also provides an action to open the page in Chrome.

### How to Use

#### 1. Open the Web App

Open [https://otp.sub.nanoha.kr](https://otp.sub.nanoha.kr) in your browser. On mobile, follow the installation guide at the top of the screen to add it to the home screen and run it like a regular app.

#### 2. Register OTP by QR Code

1. Tap the camera button at the top.
2. Allow browser camera permission.
3. Place the OTP QR code inside the camera area.
4. After scanning succeeds, the OTP entry is added to the list.

#### 3. Register OTP Manually

1. Tap the add button at the top.
2. If you have an OTP URI, paste it into the `OTP URI` field and tap `URI Apply`.
3. If you do not have a URI, enter issuer, account label, and Secret manually.
4. Adjust digit count, refresh period, and hash algorithm if needed.
5. Tap `Save` to add it to the list.

#### 4. Use an OTP Code

1. Find the account in the list.
2. Enter the displayed authentication code into the target service.
3. If little time remains, wait for the next code before using it.

#### 5. Edit, Generate QR, or Delete OTP

1. Tap the pencil button on an OTP card to open the edit screen.
2. Change the required values and tap `Save`.
3. Tap the QR button at the top right of the edit screen to show a QR code for the current OTP information.
4. To copy the Secret, tap the copy button next to the Secret field.
5. To delete an entry, tap the trash button on the OTP card and confirm.

#### 6. Refresh Offline Cache

1. Tap the refresh button at the bottom right of the OTP list.
2. The app asks the service worker to refresh the cache.
3. After the cache refresh finishes, the page reloads automatically.
4. The PWA continues running offline-first using the refreshed cache.

### Screenshots

The screenshots below are mobile screenshots. Images are included in the `screenshots/` directory.

<table>
  <tr>
    <th>Install the Web App in Browser</th>
    <th>Web App with Registered OTP</th>
  </tr>
  <tr>
    <td><img src="screenshots/1_empty.png" alt="Browser web app installation guide and empty OTP screen" width="240"></td>
    <td><img src="screenshots/2_app-2.png" alt="Web app screen with a registered OTP" width="240"></td>
  </tr>
  <tr>
    <th>Edit OTP Information</th>
    <th>Add OTP by QR Code</th>
  </tr>
  <tr>
    <td><img src="screenshots/3_modify-2.png" alt="Edit OTP information screen" width="240"></td>
    <td><img src="screenshots/4_add_qr-2.png" alt="Add OTP by QR code screen" width="240"></td>
  </tr>
  <tr>
    <th>Add OTP Manually</th>
    <th></th>
  </tr>
  <tr>
    <td><img src="screenshots/5_add_direct.png" alt="Add OTP manually screen" width="240"></td>
    <td></td>
  </tr>
</table>

### Supported OTP Format

IK OTP supports TOTP, a time-based one-time password format.

| Item | Supported Value |
|------|-----------------|
| URI Scheme | `otpauth://totp/...` |
| Secret | Base32 |
| Digits | 6 digits, 8 digits |
| Refresh period | 30 to 300 seconds |
| Hash algorithms | SHA-1, SHA-256, SHA-512 |

HOTP, server sync, account backup/restore, and automatic multi-device sync are not currently provided.

### Data Storage and Security Notes

OTP information is not sent to a server and is stored in the current browser's localStorage. Even on the same device, stored OTP data is not shared across different browsers or browser profiles.

- Deleting browser data may also delete registered OTP entries.
- Data may not persist in private browsing mode depending on browser policy.
- If a device or browser profile is exposed, stored Secrets may also be exposed.
- Keep OTP Secrets backed up in a safe place.
- Offline mode caches only app runtime assets and does not provide server backup or sync for OTP account data.

### Troubleshooting

#### Camera Does Not Open

- Check that browser camera permission is allowed.
- Check that you are using an HTTPS URL.
- If your browser restricts camera access, use manual entry instead.

#### QR Code Is Not Recognized

- Check that the QR code uses the `otpauth://totp/...` format.
- Increase screen brightness and keep the QR code inside the camera area.
- If you can access the Secret value, use manual entry instead.

#### Registration QR Code Does Not Appear

- Check that the Secret format is valid in the edit screen.
- Check that at least one of issuer or account label is entered.
- If you edit values, the existing QR code is hidden, so tap the QR button again.

#### Installation Guide Does Not Appear

- The installation guide may not appear if the app is already running as a PWA.
- Check the browser menu for `Install app`, `Add to Home Screen`, or a similar item.

#### Latest Screen Does Not Appear in Offline Mode

- Use the refresh button at the bottom right to refresh the app shell cache.
- Confirm that the page reloads automatically after the cache refresh.
- For existing PWA installations, offline cache updates after the new service worker is activated.

### License

This project is licensed under the [MIT License](LICENSE).
