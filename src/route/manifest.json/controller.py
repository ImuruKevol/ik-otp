import json

user_agent = wiz.request.headers("User-Agent", "") or ""
is_samsung_browser = "SamsungBrowser" in user_agent

manifest = {
    "name": "IK OTP",
    "short_name": "IK OTP",
    "description": "브라우저에만 저장되는 로컬 OTP 인증 앱",
    "lang": "ko-KR",
    "start_url": "/",
    "scope": "/",
    "display": "standalone",
    "background_color": "#f7f8f8",
    "theme_color": "#0f766e",
    "prefer_related_applications": False,
}

if is_samsung_browser:
    # Samsung Internet can mint WebAPKs through a legacy path on some devices.
    # Keep this manifest intentionally conservative to avoid optional fields that
    # are not required for installability.
    manifest["icons"] = [
        {
            "src": "/assets/brand/otp-icon-192.png",
            "sizes": "192x192",
            "type": "image/png",
            "purpose": "any"
        },
        {
            "src": "/assets/brand/otp-icon-512.png",
            "sizes": "512x512",
            "type": "image/png",
            "purpose": "any"
        }
    ]
else:
    manifest.update({
        "id": "/",
        "display_override": ["standalone", "minimal-ui"],
        "orientation": "portrait",
        "categories": ["utilities", "productivity"],
        "icons": [
            {
                "src": "/assets/brand/otp-icon-192.png",
                "sizes": "192x192",
                "type": "image/png",
                "purpose": "any"
            },
            {
                "src": "/assets/brand/otp-icon-512.png",
                "sizes": "512x512",
                "type": "image/png",
                "purpose": "any"
            },
            {
                "src": "/assets/brand/otp-maskable-192.png",
                "sizes": "192x192",
                "type": "image/png",
                "purpose": "maskable"
            },
            {
                "src": "/assets/brand/otp-maskable-512.png",
                "sizes": "512x512",
                "type": "image/png",
                "purpose": "maskable"
            },
            {
                "src": "/assets/brand/otp-icon.svg",
                "sizes": "any",
                "type": "image/svg+xml",
                "purpose": "any"
            }
        ],
        "shortcuts": [
            {
                "name": "OTP 열기",
                "short_name": "OTP",
                "description": "저장된 OTP 목록을 엽니다.",
                "url": "/",
                "icons": [
                    {
                        "src": "/assets/brand/otp-icon-192.png",
                        "sizes": "192x192",
                        "type": "image/png"
                    }
                ]
            }
        ]
    })

wiz.response.headers.set(**{
    "Cache-Control": "no-cache",
    "Vary": "User-Agent",
    "X-Content-Type-Options": "nosniff"
})
wiz.response.send(json.dumps(manifest, ensure_ascii=False), content_type="application/manifest+json; charset=utf-8")
