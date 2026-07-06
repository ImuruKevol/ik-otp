import { ElementRef, OnDestroy, OnInit, ViewChild, signal } from '@angular/core';
import { Service } from '@wiz/libs/portal/season/service';
import jsQR from 'jsqr';
import * as QRCode from 'qrcode';

type OtpAlgorithm = 'SHA1' | 'SHA256' | 'SHA512';
type OtpHmacMode = 'standard' | 'keycloud';
type SheetMode = 'none' | 'scan' | 'manual' | 'edit';
type InstallGuide = 'none' | 'chrome' | 'samsung' | 'safari' | 'edge' | 'firefox' | 'other';
type KeycloudPackPart = string | number | Uint8Array | ArrayBuffer;

const KEYCLOUD_HMAC_SUITE = 'KEYCLOUD-HMAC-V3';
const KEYCLOUD_HMAC_ALGORITHM: OtpAlgorithm = 'SHA512';
const KEYCLOUD_OTP_SCHEME = 'keycloud-otp:';
const KEYCLOUD_OTP_HOST = 'totp';

interface OtpAccount {
    id: string;
    issuer: string;
    label: string;
    secret: string;
    digits: 6 | 8;
    period: number;
    algorithm: OtpAlgorithm;
    hmacMode: OtpHmacMode;
    createdAt: number;
    updatedAt: number;
}

interface OtpForm {
    issuer: string;
    label: string;
    secret: string;
    digits: 6 | 8;
    period: number;
    algorithm: OtpAlgorithm;
    hmacMode: OtpHmacMode;
    uri: string;
}

export class Component implements OnInit, OnDestroy {
    @ViewChild('scanVideo') public scanVideo?: ElementRef<HTMLVideoElement>;

    public accounts = signal<OtpAccount[]>([]);
    public codes = signal<Record<string, string>>({});
    public now = signal<number>(Date.now());
    public sheet = signal<SheetMode>('none');
    public sheetClosing = signal<boolean>(false);
    public accountsLoading = signal<boolean>(true);
    public installGuide = signal<InstallGuide>('none');
    public refreshingCache = signal<boolean>(false);
    public reorderMode = signal<boolean>(false);
    public draggingAccountId = signal<string>('');
    public cameraActive = signal<boolean>(false);
    public cameraStatus = signal<string>('');
    public formError = signal<string>('');
    public secretCopied = signal<boolean>(false);
    public editingId = signal<string>('');
    public qrCodeOpen = signal<boolean>(false);
    public qrCodeDataUrl = signal<string>('');

    public readonly digitOptions: Array<6 | 8> = [6, 8];
    public readonly periodOptions: number[] = [30, 60, 120, 180, 300];
    public readonly algorithmOptions: OtpAlgorithm[] = ['SHA1', 'SHA256', 'SHA512'];
    public readonly hmacModeOptions: OtpHmacMode[] = ['standard', 'keycloud'];

    public form: OtpForm = this.defaultForm();

    private readonly storageKey = 'nanoha.otp.accounts.v1';
    private readonly serviceWorkerRefreshMessage = 'IK_OTP_REFRESH_APP_SHELL';
    private timer?: number;
    private mediaStream?: MediaStream;
    private scanFrame?: number;
    private scanCanvas?: HTMLCanvasElement;
    private secretCopyTimer?: number;
    private sheetCloseTimer?: number;
    private longPressTimer?: number;
    private pressedAccountId = '';
    private pressedPointerId: number | null = null;
    private reorderStartX = 0;
    private reorderStartY = 0;

    constructor(public service: Service) { }

    public async ngOnInit() {
        await this.service.init();
        this.detectInstallGuide();
        this.accountsLoading.set(true);
        await this.service.render();
        await this.service.sleep(0);
        this.loadAccounts();
        await this.refreshCodes(false);
        this.accountsLoading.set(false);
        await this.service.render();

        this.timer = window.setInterval(async () => {
            this.now.set(Date.now());
            await this.refreshCodes(false);
            await this.service.render();
        }, 1000);
    }

    public ngOnDestroy() {
        if (this.timer) window.clearInterval(this.timer);
        if (this.secretCopyTimer) window.clearTimeout(this.secretCopyTimer);
        if (this.sheetCloseTimer) window.clearTimeout(this.sheetCloseTimer);
        this.clearReorderInteraction(false);
        this.stopScanner();
    }

    public dismissInstallGuide() {
        this.installGuide.set('none');
    }

    public openInChrome() {
        const { protocol, host, pathname, search } = window.location;
        if (!host) return;

        const scheme = protocol.replace(':', '') || 'https';
        const target = `${host}${pathname}${search}`;
        window.location.href = `intent://${target}#Intent;scheme=${scheme};package=com.android.chrome;end`;
    }

    public installGuideTitle() {
        switch (this.installGuide()) {
            case 'chrome':
                return 'Chrome 설치 안내';
            case 'samsung':
                return 'Samsung Internet 설치 안내';
            case 'safari':
                return 'Safari 설치 안내';
            case 'edge':
                return 'Edge 설치 안내';
            case 'firefox':
                return 'Firefox 설치 안내';
            default:
                return 'PWA 설치 안내';
        }
    }

    public installGuideSteps() {
        switch (this.installGuide()) {
            case 'chrome':
                return ['오른쪽 위 메뉴를 엽니다.', '앱 설치 또는 홈 화면에 추가를 선택합니다.', '설치를 눌러 완료합니다.'];
            case 'samsung':
                return ['하단 메뉴를 엽니다.', '현재 페이지 추가 또는 홈 화면 추가를 선택합니다.', '설치 또는 추가를 눌러 완료합니다.'];
            case 'safari':
                return ['공유 버튼을 엽니다.', '홈 화면에 추가를 선택합니다.', '추가를 눌러 완료합니다.'];
            case 'edge':
                return ['하단 메뉴를 엽니다.', '앱 또는 휴대폰에 추가를 선택합니다.', '설치를 눌러 완료합니다.'];
            case 'firefox':
                return ['메뉴를 엽니다.', '설치 또는 홈 화면에 추가를 선택합니다.', '추가를 눌러 완료합니다.'];
            default:
                return ['브라우저 메뉴를 엽니다.', '앱 설치 또는 홈 화면에 추가를 선택합니다.', '설치 또는 추가를 눌러 완료합니다.'];
        }
    }

    public installGuideNote() {
        if (this.installGuide() !== 'samsung') return '';
        return 'Samsung Internet에서는 설치 경고가 표시될 수 있습니다. 경고가 계속되면 Chrome으로 시도하세요.';
    }

    public showChromeInstallAction() {
        return this.installGuide() === 'samsung';
    }

    public cacheRefreshActionLabel() {
        return this.refreshingCache() ? '캐시 새로고침 중' : '캐시 새로고침';
    }

    public async refreshCachedApp() {
        if (this.refreshingCache()) return;

        this.refreshingCache.set(true);
        await this.service.render();
        await this.refreshServiceWorkerCache();
        window.location.reload();
    }

    private async refreshServiceWorkerCache() {
        if (!('serviceWorker' in navigator)) return;

        try {
            const registration = await this.serviceWorkerRegistration();
            const worker = navigator.serviceWorker.controller || registration?.active;
            if (worker) await this.postServiceWorkerRefresh(worker);
            if (registration) {
                await Promise.race([
                    registration.update().catch(() => undefined),
                    new Promise<void>((resolve) => window.setTimeout(() => resolve(), 2500))
                ]);
            }
        } catch (error) { }
    }

    private async serviceWorkerRegistration() {
        const registration = await Promise.race([
            navigator.serviceWorker.getRegistration(),
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 1500))
        ]);
        if (registration) return registration;

        return Promise.race([
            navigator.serviceWorker.ready,
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 2500))
        ]);
    }

    private postServiceWorkerRefresh(worker: ServiceWorker) {
        return new Promise<void>((resolve) => {
            const timer = window.setTimeout(() => resolve(), 4000);
            const channel = new MessageChannel();
            channel.port1.onmessage = () => {
                window.clearTimeout(timer);
                resolve();
            };

            try {
                worker.postMessage({ type: this.serviceWorkerRefreshMessage }, [channel.port2]);
            } catch (error) {
                window.clearTimeout(timer);
                resolve();
            }
        });
    }

    private detectInstallGuide() {
        const userAgent = navigator.userAgent || '';
        const nav = navigator as Navigator & { standalone?: boolean };
        const isStandalone = (
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(display-mode: standalone)').matches
        ) || nav.standalone === true;

        if (isStandalone) {
            this.installGuide.set('none');
        } else if (/SamsungBrowser/i.test(userAgent)) {
            this.installGuide.set('samsung');
        } else if (/EdgA|EdgiOS|Edg\//i.test(userAgent)) {
            this.installGuide.set('edge');
        } else if (/FxiOS|Firefox/i.test(userAgent)) {
            this.installGuide.set('firefox');
        } else if (/CriOS|Chrome|Chromium/i.test(userAgent)) {
            this.installGuide.set('chrome');
        } else if (/Safari/i.test(userAgent)) {
            this.installGuide.set('safari');
        } else {
            this.installGuide.set('other');
        }
    }

    public displayIssuer(account: OtpAccount) {
        return account.issuer || 'OTP';
    }

    public displayLabel(account: OtpAccount) {
        return this.accountLabel(account) || '사용자 정보 없음';
    }

    private accountLabel(account: OtpAccount) {
        const issuer = this.displayIssuer(account).trim();
        const label = String(account.label || '').trim();
        if (!label) return '';

        if (issuer && label.toLowerCase() === issuer.toLowerCase()) {
            return '';
        }

        if (issuer) {
            const escaped = issuer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const withoutIssuer = label.replace(new RegExp(`^${escaped}\\s*[:/|-]?\\s*`, 'i'), '').trim();
            if (withoutIssuer && withoutIssuer.toLowerCase() !== issuer.toLowerCase()) return withoutIssuer;
        }

        return label;
    }

    public codeFor(account: OtpAccount) {
        return this.codes()[account.id] || ''.padStart(account.digits, '0');
    }

    public codeHead(account: OtpAccount) {
        const code = this.codeFor(account);
        const splitAt = Math.floor(account.digits / 2);
        return code.slice(0, splitAt);
    }

    public codeTail(account: OtpAccount) {
        const code = this.codeFor(account);
        const splitAt = Math.floor(account.digits / 2);
        return code.slice(splitAt);
    }

    public secondsLeft(account: OtpAccount) {
        const elapsed = Math.floor(this.now() / 1000) % account.period;
        const left = account.period - elapsed;
        return left === account.period ? account.period : left;
    }

    public progressPercent(account: OtpAccount) {
        return Math.max(0, Math.min(100, ((account.period - this.secondsLeft(account)) / account.period) * 100));
    }

    public periodLabel(account: OtpAccount) {
        return `${account.period}s`;
    }

    public algorithmLabel(account: OtpAccount) {
        if (account.hmacMode === 'keycloud') return KEYCLOUD_HMAC_SUITE;
        return account.algorithm.replace('SHA', 'SHA-');
    }

    public hmacModeLabel(value: OtpHmacMode) {
        return value === 'keycloud' ? 'KeyCloud V3' : '표준';
    }

    public accountTrackBy(index: number, account: OtpAccount) {
        return account.id;
    }

    public accountCardClass(account: OtpAccount) {
        if (!this.reorderMode()) return '';
        const dragging = this.draggingAccountId() === account.id;
        return dragging ? 'otp-card-wiggle otp-card-dragging' : 'otp-card-wiggle';
    }

    public onAccountPointerDown(account: OtpAccount, event: PointerEvent) {
        const target = event.target as Element | null;
        if (target?.closest('button, a, input, textarea, select')) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (this.sheet() !== 'none' || this.sheetClosing()) return;

        this.clearReorderInteraction(false);
        this.pressedAccountId = account.id;
        this.pressedPointerId = event.pointerId;
        this.reorderStartX = event.clientX;
        this.reorderStartY = event.clientY;

        document.addEventListener('pointermove', this.handleReorderPointerMove, { passive: false });
        document.addEventListener('pointerup', this.handleReorderPointerEnd);
        document.addEventListener('pointercancel', this.handleReorderPointerEnd);

        this.longPressTimer = window.setTimeout(async () => {
            if (!this.pressedAccountId) return;
            this.reorderMode.set(true);
            this.draggingAccountId.set(this.pressedAccountId);
            await this.service.render();
        }, 420);
    }

    private handleReorderPointerMove = (event: PointerEvent) => {
        if (this.pressedPointerId !== event.pointerId) return;

        if (!this.reorderMode()) {
            const distance = Math.hypot(event.clientX - this.reorderStartX, event.clientY - this.reorderStartY);
            if (distance > 10) this.clearReorderInteraction(false);
            return;
        }

        event.preventDefault();
        const target = document.elementFromPoint(event.clientX, event.clientY);
        const card = target?.closest('[data-account-id]');
        const overId = card?.getAttribute('data-account-id') || '';
        const draggingId = this.draggingAccountId();
        if (!overId || !draggingId || overId === draggingId) return;

        this.moveAccountBefore(draggingId, overId);
    };

    private handleReorderPointerEnd = async (event: PointerEvent) => {
        if (this.pressedPointerId !== event.pointerId) return;
        const shouldPersist = this.reorderMode();
        this.clearReorderInteraction(shouldPersist);
        await this.service.render();
    };

    private moveAccountBefore(draggingId: string, overId: string) {
        const current = [...this.accounts()];
        const fromIndex = current.findIndex((item) => item.id === draggingId);
        const toIndex = current.findIndex((item) => item.id === overId);
        if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;

        const [dragging] = current.splice(fromIndex, 1);
        current.splice(toIndex, 0, dragging);
        this.accounts.set(current);
        void this.service.render();
    }

    private clearReorderInteraction(persist: boolean) {
        if (this.longPressTimer) {
            window.clearTimeout(this.longPressTimer);
            this.longPressTimer = undefined;
        }

        document.removeEventListener('pointermove', this.handleReorderPointerMove);
        document.removeEventListener('pointerup', this.handleReorderPointerEnd);
        document.removeEventListener('pointercancel', this.handleReorderPointerEnd);

        if (persist) this.persistAccounts();
        this.reorderMode.set(false);
        this.draggingAccountId.set('');
        this.pressedAccountId = '';
        this.pressedPointerId = null;
    }

    public async openScanner() {
        this.cancelSheetClose();
        this.resetQrCode();
        this.formError.set('');
        this.cameraStatus.set('카메라 준비 중');
        this.sheet.set('scan');
        await this.service.render();
        window.setTimeout(() => this.startScanner(), 120);
    }

    public async openManual() {
        this.cancelSheetClose();
        this.stopScanner();
        this.form = this.defaultForm();
        this.editingId.set('');
        this.formError.set('');
        this.resetSecretCopied();
        this.resetQrCode();
        this.sheet.set('manual');
        await this.service.render();
    }

    public async openEdit(account: OtpAccount) {
        this.cancelSheetClose();
        this.stopScanner();
        this.form = {
            issuer: account.issuer,
            label: this.accountLabel(account),
            secret: account.secret,
            digits: account.digits,
            period: account.period,
            algorithm: account.algorithm,
            hmacMode: account.hmacMode,
            uri: ''
        };
        this.editingId.set(account.id);
        this.formError.set('');
        this.resetSecretCopied();
        this.resetQrCode();
        this.sheet.set('edit');
        await this.service.render();
    }

    public async closeSheet() {
        if (this.sheet() === 'none' || this.sheetClosing()) return;
        this.stopScanner();
        this.formError.set('');
        this.resetSecretCopied();
        this.resetQrCode();
        this.sheetClosing.set(true);
        await this.service.render();

        this.sheetCloseTimer = window.setTimeout(async () => {
            this.sheet.set('none');
            this.sheetClosing.set(false);
            this.sheetCloseTimer = undefined;
            await this.service.render();
        }, 220);
    }

    public async setDigits(value: 6 | 8) {
        this.form.digits = value;
        this.resetQrCode();
        await this.service.render();
    }

    public async setPeriod(value: number) {
        this.form.period = value;
        this.resetQrCode();
        await this.service.render();
    }

    public async setHmacMode(value: OtpHmacMode) {
        this.form.hmacMode = value;
        if (value === 'keycloud') this.form.algorithm = KEYCLOUD_HMAC_ALGORITHM;
        this.resetQrCode();
        await this.service.render();
    }

    public async setAlgorithm(value: OtpAlgorithm) {
        if (this.form.hmacMode === 'keycloud') {
            this.form.algorithm = KEYCLOUD_HMAC_ALGORITHM;
            this.resetQrCode();
            await this.service.render();
            return;
        }
        this.form.algorithm = value;
        this.resetQrCode();
        await this.service.render();
    }

    public async applyUri() {
        try {
            const parsed = this.parseOtpUri(this.form.uri);
            this.form = {
                ...this.form,
                issuer: parsed.issuer,
                label: parsed.label,
                secret: parsed.secret,
                digits: parsed.digits,
                period: parsed.period,
                algorithm: parsed.algorithm,
                hmacMode: parsed.hmacMode
            };
            this.formError.set('');
        } catch (error) {
            this.formError.set(this.errorMessage(error));
        }
        await this.service.render();
    }

    public async toggleQrCode() {
        if (this.sheet() !== 'edit') return;

        if (this.qrCodeOpen()) {
            this.resetQrCode();
            await this.service.render();
            return;
        }

        try {
            const account = this.normalizeForm();
            const uri = this.buildOtpUri(account);
            const qrCodeDataUrl = await QRCode.toDataURL(uri, {
                errorCorrectionLevel: 'M',
                margin: 2,
                width: 208,
                color: {
                    dark: '#18181bff',
                    light: '#ffffffff'
                }
            });
            this.qrCodeDataUrl.set(qrCodeDataUrl);
            this.qrCodeOpen.set(true);
            this.formError.set('');
        } catch (error) {
            this.resetQrCode();
            this.formError.set(this.errorMessage(error));
        }
        await this.service.render();
    }

    public async hideQrCode() {
        if (!this.qrCodeOpen() && !this.qrCodeDataUrl()) return;

        this.resetQrCode();
        await this.service.render();
    }

    public async copySecret() {
        const value = this.form.secret.trim();
        if (!value) return;

        try {
            await this.writeClipboard(value);
            this.secretCopied.set(true);
            if (this.secretCopyTimer) window.clearTimeout(this.secretCopyTimer);
            this.secretCopyTimer = window.setTimeout(async () => {
                this.secretCopied.set(false);
                await this.service.render();
            }, 1200);
            await this.service.render();
        } catch (error) {
            this.formError.set('Secret을 복사할 수 없습니다.');
            await this.service.render();
        }
    }

    public async saveForm() {
        try {
            const account = this.normalizeForm();
            const editingId = this.editingId();
            const current = this.accounts();

            if (editingId) {
                this.accounts.set(current.map((item) => item.id === editingId ? { ...account, id: editingId, createdAt: item.createdAt } : item));
            } else {
                this.accounts.set([{ ...account, id: this.createId(), createdAt: Date.now() }, ...current]);
            }

            this.persistAccounts();
            await this.refreshCodes();
            await this.closeSheet();
        } catch (error) {
            this.formError.set(this.errorMessage(error));
            await this.service.render();
        }
    }

    public async removeAccount(id: string) {
        const account = this.accounts().find((item) => item.id === id);
        if (!account) return;
        if (!window.confirm(`${this.displayLabel(account)} 항목을 삭제할까요?`)) return;

        this.accounts.set(this.accounts().filter((item) => item.id !== id));
        this.persistAccounts();
        await this.refreshCodes();
        await this.service.render();
    }

    public async startScanner() {
        if (this.cameraActive() || this.sheetClosing() || this.sheet() !== 'scan') return;

        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                throw new Error('이 브라우저에서 카메라를 사용할 수 없습니다.');
            }

            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: {
                    facingMode: { ideal: 'environment' },
                    width: { ideal: 1280 },
                    height: { ideal: 1280 }
                }
            });

            const video = this.scanVideo?.nativeElement;
            if (!video) throw new Error('카메라 화면을 찾을 수 없습니다.');

            video.srcObject = this.mediaStream;
            await video.play();
            this.cameraActive.set(true);
            this.cameraStatus.set('QR 스캔 중');
            await this.service.render();
            this.scanLoop();
        } catch (error) {
            this.cameraActive.set(false);
            this.cameraStatus.set(this.errorMessage(error));
            await this.service.render();
        }
    }

    public async stopScanner() {
        if (this.scanFrame) {
            window.cancelAnimationFrame(this.scanFrame);
            this.scanFrame = undefined;
        }

        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach((track) => track.stop());
            this.mediaStream = undefined;
        }

        this.cameraActive.set(false);
    }

    private scanLoop = async () => {
        const video = this.scanVideo?.nativeElement;
        if (!video || !this.mediaStream || this.sheet() !== 'scan' || this.sheetClosing()) return;

        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0) {
            const canvas = this.scanCanvas || document.createElement('canvas');
            this.scanCanvas = canvas;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d', { willReadFrequently: true });

            if (context) {
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const image = context.getImageData(0, 0, canvas.width, canvas.height);
                const result = jsQR(image.data, image.width, image.height, { inversionAttempts: 'attemptBoth' });
                if (result?.data) {
                    await this.handleScannedText(result.data);
                    return;
                }
            }
        }

        this.scanFrame = window.requestAnimationFrame(this.scanLoop);
    };

    private async handleScannedText(value: string) {
        try {
            const parsed = this.parseOtpUri(value);
            const account: OtpAccount = {
                ...parsed,
                id: this.createId(),
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
            this.accounts.set([account, ...this.accounts()]);
            this.persistAccounts();
            await this.refreshCodes();
            this.cameraStatus.set('등록 완료');
            await this.closeSheet();
        } catch (error) {
            this.cameraStatus.set(this.errorMessage(error));
            await this.service.render();
            this.scanFrame = window.requestAnimationFrame(this.scanLoop);
        }
    }

    private loadAccounts() {
        try {
            const raw = window.localStorage.getItem(this.storageKey);
            const items = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(items)) return;

            const accounts = items
                .map((item) => this.normalizeStoredAccount(item))
                .filter((item): item is OtpAccount => Boolean(item));
            this.accounts.set(accounts);
        } catch (error) {
            this.accounts.set([]);
        }
    }

    private persistAccounts() {
        window.localStorage.setItem(this.storageKey, JSON.stringify(this.accounts()));
    }

    private async refreshCodes(render: boolean = true) {
        const next: Record<string, string> = {};
        for (const account of this.accounts()) {
            next[account.id] = await this.generateTotp(account);
        }
        this.codes.set(next);
        if (render) await this.service.render();
    }

    private normalizeForm(): OtpAccount {
        const issuer = this.form.issuer.trim();
        const label = this.form.label.trim();
        const secret = this.normalizeSecret(this.form.secret);
        const digits = this.form.digits === 8 ? 8 : 6;
        const period = this.normalizePeriod(this.form.period);
        const hmacMode = this.normalizeHmacMode(this.form.hmacMode);
        const algorithm = hmacMode === 'keycloud'
            ? KEYCLOUD_HMAC_ALGORITHM
            : this.normalizeAlgorithm(this.form.algorithm);

        if (!issuer && !label) throw new Error('이름을 입력해주세요.');
        this.decodeBase32(secret);

        return {
            id: this.editingId() || this.createId(),
            issuer,
            label: label || issuer,
            secret,
            digits,
            period,
            algorithm,
            hmacMode,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
    }

    private normalizeStoredAccount(item: any): OtpAccount | null {
        try {
            const secret = this.normalizeSecret(item.secret || '');
            this.decodeBase32(secret);
            const hmacMode = this.normalizeHmacMode(item.hmacMode || item.hmac_mode || item.mode || item.hmac || item.algorithm);
            const algorithm = hmacMode === 'keycloud'
                ? KEYCLOUD_HMAC_ALGORITHM
                : this.normalizeAlgorithm(item.algorithm);
            return {
                id: String(item.id || this.createId()),
                issuer: String(item.issuer || '').trim(),
                label: String(item.label || item.issuer || 'OTP').trim(),
                secret,
                digits: Number(item.digits) === 8 ? 8 : 6,
                period: this.normalizePeriod(item.period),
                algorithm,
                hmacMode,
                createdAt: Number(item.createdAt || Date.now()),
                updatedAt: Number(item.updatedAt || Date.now())
            };
        } catch (error) {
            return null;
        }
    }

    private parseOtpUri(uri: string): Omit<OtpAccount, 'id' | 'createdAt' | 'updatedAt'> {
        const value = uri.trim();
        if (!value) throw new Error('OTP URI를 입력해주세요.');

        const url = new URL(value);
        const protocol = url.protocol.toLowerCase();
        const isStandardOtp = protocol === 'otpauth:';
        const isKeycloudOtp = protocol === KEYCLOUD_OTP_SCHEME;
        if (!isStandardOtp && !isKeycloudOtp) {
            throw new Error('TOTP QR만 지원합니다.');
        }
        if (url.hostname.toLowerCase() !== KEYCLOUD_OTP_HOST) {
            throw new Error('TOTP QR만 지원합니다.');
        }

        const rawLabel = decodeURIComponent(url.pathname.replace(/^\//, ''));
        const secret = this.normalizeSecret(url.searchParams.get('secret') || '');
        if (!secret) throw new Error('Secret 값이 없습니다.');
        this.decodeBase32(secret);

        let issuer = (url.searchParams.get('issuer') || '').trim();
        let label = rawLabel.trim();
        if (label.includes(':')) {
            const parts = label.split(':');
            if (!issuer) issuer = parts.shift()?.trim() || '';
            label = parts.join(':').trim();
        }

        const hmacMode = this.normalizeHmacMode(
            url.searchParams.get('mode') ||
            url.searchParams.get('hmac') ||
            (isKeycloudOtp ? 'keycloud' : 'standard')
        );
        const algorithm = hmacMode === 'keycloud'
            ? KEYCLOUD_HMAC_ALGORITHM
            : this.normalizeAlgorithm(url.searchParams.get('algorithm'));

        return {
            issuer,
            label: label || issuer || 'OTP',
            secret,
            digits: this.normalizeDigits(url.searchParams.get('digits')),
            period: this.normalizePeriod(url.searchParams.get('period')),
            algorithm,
            hmacMode
        };
    }

    private buildOtpUri(account: OtpAccount) {
        const issuer = account.issuer.trim();
        const label = (account.label || issuer || 'OTP').trim();
        const hasDistinctLabel = issuer && label.toLowerCase() !== issuer.toLowerCase();
        const encodedLabel = hasDistinctLabel
            ? `${encodeURIComponent(issuer)}:${encodeURIComponent(label)}`
            : encodeURIComponent(label);
        const params = new URLSearchParams();
        params.set('secret', account.secret);
        if (issuer) params.set('issuer', issuer);
        params.set('digits', String(account.digits));
        params.set('period', String(account.period));

        if (account.hmacMode === 'keycloud') {
            params.set('algorithm', KEYCLOUD_HMAC_ALGORITHM);
            params.set('hmac', KEYCLOUD_HMAC_SUITE);
            params.set('mode', 'keycloud');
            params.set('compat', 'dedicated');
            params.set('v', '1');
            return `keycloud-otp://totp/${encodedLabel}?${params.toString()}`;
        }

        params.set('algorithm', account.algorithm);
        return `otpauth://totp/${encodedLabel}?${params.toString()}`;
    }

    private async generateTotp(account: OtpAccount) {
        if (account.hmacMode === 'keycloud') return this.generateKeycloudTotp(account);

        const key = this.decodeBase32(account.secret);
        const counter = Math.floor(Date.now() / 1000 / account.period);
        const buffer = new ArrayBuffer(8);
        const view = new DataView(buffer);
        view.setUint32(0, Math.floor(counter / 0x100000000));
        view.setUint32(4, counter >>> 0);

        const cryptoKey = await window.crypto.subtle.importKey(
            'raw',
            key,
            { name: 'HMAC', hash: { name: this.cryptoHashName(account.algorithm) } },
            false,
            ['sign']
        );
        const signature = new Uint8Array(await window.crypto.subtle.sign('HMAC', cryptoKey, buffer));
        const offset = signature[signature.length - 1] & 0x0f;
        const binary = ((signature[offset] & 0x7f) << 24)
            | ((signature[offset + 1] & 0xff) << 16)
            | ((signature[offset + 2] & 0xff) << 8)
            | (signature[offset + 3] & 0xff);
        return String(binary % Math.pow(10, account.digits)).padStart(account.digits, '0');
    }

    private async generateKeycloudTotp(account: OtpAccount) {
        const counter = Math.floor(Date.now() / 1000 / account.period);
        return this.keycloudHotpCode(account.secret, counter, account);
    }

    private async keycloudHotpCode(secret: string, counter: number, account: OtpAccount) {
        const digits = account.digits === 8 ? 8 : 6;
        const key = this.decodeBase32(secret);
        if (!key.length) throw new Error('OTP secret이 비어 있습니다.');

        const counterBytes = this.counterBytes(counter);
        const context = this.keycloudSpecContext(account);
        const authKey = await this.keycloudDeriveKey(key, account);
        const message = this.keycloudPack('otp', context, counterBytes);
        const digest = await this.keycloudHmacDigest(authKey, message, KEYCLOUD_HMAC_ALGORITHM);
        return this.keycloudUnbiasedDecimalCode(digest, digits, authKey, message);
    }

    private keycloudSpecContext(account: OtpAccount) {
        return this.keycloudPack(
            'totp',
            account.digits === 8 ? 8 : 6,
            this.normalizePeriod(account.period),
            KEYCLOUD_HMAC_ALGORITHM
        );
    }

    private async keycloudDeriveKey(secretBytes: Uint8Array, account: OtpAccount) {
        const context = this.keycloudSpecContext(account);
        const salt = this.keycloudPack('salt', context);
        const extracted = await this.keycloudHmacDigest(salt, secretBytes, KEYCLOUD_HMAC_ALGORITHM);
        return this.keycloudHmacDigest(
            extracted,
            this.keycloudPack('auth-key', context),
            KEYCLOUD_HMAC_ALGORITHM
        );
    }

    private async keycloudUnbiasedDecimalCode(
        digest: Uint8Array,
        digits: 6 | 8,
        authKey?: Uint8Array,
        message?: Uint8Array
    ) {
        const modulus = 10n ** BigInt(digits);
        const chunkBytes = 8;
        const chunkSpace = 1n << BigInt(chunkBytes * 8);
        const limit = chunkSpace - (chunkSpace % modulus);
        let material = digest;

        for (let attempt = 0; attempt < 8; attempt += 1) {
            for (let offset = 0; offset <= material.length - chunkBytes; offset += chunkBytes) {
                const candidate = this.readUint64(material, offset);
                if (candidate < limit) {
                    return String(candidate % modulus).padStart(digits, '0');
                }
            }

            if (!authKey || !message) break;
            material = await this.keycloudHmacDigest(
                authKey,
                this.keycloudPack('otp-retry', attempt + 1, message),
                KEYCLOUD_HMAC_ALGORITHM
            );
        }

        throw new Error('KeyCloud OTP code 생성에 실패했습니다.');
    }

    private async keycloudHmacDigest(key: KeycloudPackPart, message: KeycloudPackPart, algorithm: OtpAlgorithm) {
        const keyBytes = this.bytesFrom(key);
        const messageBytes = this.bytesFrom(message);
        const cryptoKey = await window.crypto.subtle.importKey(
            'raw',
            this.arrayBufferFrom(keyBytes),
            { name: 'HMAC', hash: { name: this.cryptoHashName(algorithm) } },
            false,
            ['sign']
        );
        return new Uint8Array(await window.crypto.subtle.sign('HMAC', cryptoKey, this.arrayBufferFrom(messageBytes)));
    }

    private keycloudPack(...parts: KeycloudPackPart[]) {
        const chunks: Uint8Array[] = [this.asciiBytes(KEYCLOUD_HMAC_SUITE)];
        for (const part of parts) {
            const value = this.packPartBytes(part);
            const length = new Uint8Array(2);
            new DataView(length.buffer).setUint16(0, value.length, false);
            chunks.push(length, value);
        }
        return this.concatBytes(chunks);
    }

    private packPartBytes(part: KeycloudPackPart) {
        if (typeof part === 'number') return this.asciiBytes(String(part));
        if (typeof part === 'string') return new TextEncoder().encode(part || '');
        return this.bytesFrom(part);
    }

    private bytesFrom(value: KeycloudPackPart) {
        if (typeof value === 'number') return this.asciiBytes(String(value));
        if (typeof value === 'string') return new TextEncoder().encode(value);
        if (value instanceof Uint8Array) return value;
        return new Uint8Array(value);
    }

    private arrayBufferFrom(bytes: Uint8Array) {
        const buffer = new ArrayBuffer(bytes.byteLength);
        new Uint8Array(buffer).set(bytes);
        return buffer;
    }

    private asciiBytes(value: string) {
        const bytes = new Uint8Array(value.length);
        for (let index = 0; index < value.length; index += 1) {
            bytes[index] = value.charCodeAt(index) & 0xff;
        }
        return bytes;
    }

    private concatBytes(chunks: Uint8Array[]) {
        const size = chunks.reduce((total, chunk) => total + chunk.length, 0);
        const result = new Uint8Array(size);
        let offset = 0;
        for (const chunk of chunks) {
            result.set(chunk, offset);
            offset += chunk.length;
        }
        return result;
    }

    private counterBytes(counter: number) {
        const buffer = new ArrayBuffer(8);
        const view = new DataView(buffer);
        view.setUint32(0, Math.floor(counter / 0x100000000));
        view.setUint32(4, counter >>> 0);
        return new Uint8Array(buffer);
    }

    private readUint64(bytes: Uint8Array, offset: number) {
        let value = 0n;
        for (let index = 0; index < 8; index += 1) {
            value = (value << 8n) + BigInt(bytes[offset + index]);
        }
        return value;
    }

    private decodeBase32(value: string) {
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        const clean = this.normalizeSecret(value);
        if (!clean || /[^A-Z2-7]/.test(clean)) throw new Error('Secret 형식이 올바르지 않습니다.');

        let bits = '';
        const bytes: number[] = [];
        for (const char of clean) {
            const index = alphabet.indexOf(char);
            if (index < 0) throw new Error('Secret 형식이 올바르지 않습니다.');
            bits += index.toString(2).padStart(5, '0');
            while (bits.length >= 8) {
                bytes.push(parseInt(bits.slice(0, 8), 2));
                bits = bits.slice(8);
            }
        }
        return new Uint8Array(bytes);
    }

    private normalizeSecret(value: string) {
        return String(value || '').replace(/[\s=]/g, '').toUpperCase();
    }

    private normalizeDigits(value: any): 6 | 8 {
        return Number(value) === 8 ? 8 : 6;
    }

    private normalizePeriod(value: any) {
        const number = Math.floor(Number(value || 30));
        if (Number.isNaN(number)) return 30;
        return Math.max(30, Math.min(300, number));
    }

    private normalizeAlgorithm(value: any): OtpAlgorithm {
        const algorithm = String(value || 'SHA1').replace('-', '').toUpperCase();
        if (algorithm === 'SHA256') return 'SHA256';
        if (algorithm === 'SHA512') return 'SHA512';
        return 'SHA1';
    }

    private normalizeHmacMode(value: any): OtpHmacMode {
        const raw = String(value || '').trim();
        if (!raw) return 'standard';

        const mode = raw.replace(/_/g, '-').toLowerCase();
        if (
            mode === 'keycloud' ||
            mode === 'custom' ||
            mode === 'keycloud-hmac' ||
            mode === KEYCLOUD_HMAC_SUITE.toLowerCase()
        ) {
            return 'keycloud';
        }
        return 'standard';
    }

    private cryptoHashName(algorithm: OtpAlgorithm) {
        if (algorithm === 'SHA256') return 'SHA-256';
        if (algorithm === 'SHA512') return 'SHA-512';
        return 'SHA-1';
    }

    private defaultForm(): OtpForm {
        return {
            issuer: '',
            label: '',
            secret: '',
            digits: 6,
            period: 30,
            algorithm: 'SHA1',
            hmacMode: 'standard',
            uri: ''
        };
    }

    private async writeClipboard(value: string) {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(value);
            return;
        }

        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!copied) throw new Error('copy failed');
    }

    private resetSecretCopied() {
        if (this.secretCopyTimer) {
            window.clearTimeout(this.secretCopyTimer);
            this.secretCopyTimer = undefined;
        }
        this.secretCopied.set(false);
    }

    private resetQrCode() {
        this.qrCodeOpen.set(false);
        this.qrCodeDataUrl.set('');
    }

    private cancelSheetClose() {
        if (this.sheetCloseTimer) {
            window.clearTimeout(this.sheetCloseTimer);
            this.sheetCloseTimer = undefined;
        }
        this.sheetClosing.set(false);
    }

    private createId() {
        if (window.crypto?.randomUUID) return window.crypto.randomUUID();
        return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    private errorMessage(error: unknown) {
        if (error instanceof Error) return error.message;
        return String(error || '처리할 수 없습니다.');
    }
}
