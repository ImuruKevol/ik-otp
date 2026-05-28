import os

fs = wiz.project.fs(os.path.join("config", "pwa"))
swjs = fs.read("sw.js", "")
wiz.response.headers.set(**{
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Service-Worker-Allowed": "/",
    "X-Content-Type-Options": "nosniff"
})
wiz.response.send(swjs, content_type="application/javascript; charset=utf-8")
