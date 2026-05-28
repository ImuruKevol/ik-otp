const CACHE_NAME = 'ik-otp-v6';
const REFRESH_CACHE_MESSAGE = 'IK_OTP_REFRESH_APP_SHELL';
const REFRESH_RESULT_MESSAGE = 'IK_OTP_REFRESH_APP_SHELL_RESULT';

const APP_SHELL = [
  '/manifest.json',
  '/assets/brand/otp-icon.svg',
  '/assets/brand/otp-icon-192.png',
  '/assets/brand/otp-icon-512.png',
  '/assets/brand/otp-maskable-192.png',
  '/assets/brand/otp-maskable-512.png',
  '/assets/brand/apple-touch-icon.png',
  '/assets/brand/favicon-32.png',
  '/assets/brand/favicon-16.png',
  '/assets/brand/icon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(refreshAppShell());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      cleanupCaches(),
      self.clients.claim()
    ])
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type !== REFRESH_CACHE_MESSAGE) return;

  event.waitUntil(
    refreshAppShell()
      .then(() => postRefreshResult(event, true))
      .catch(() => postRefreshResult(event, false))
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(handleRequest(event));
});

async function handleRequest(event) {
  const request = event.request;
  const url = new URL(request.url);
  if (url.pathname === '/sw.js') {
    return fetch(request);
  }

  if (request.mode === 'navigate') {
    return offlineFirstNavigation(event);
  }

  return cacheFirst(event);
}

async function offlineFirstNavigation(event) {
  const cached = await cachedNavigationResponse(false);
  event.waitUntil(refreshAppShell());
  if (cached) return cached;

  try {
    const response = await fetch(event.request);
    event.waitUntil(cacheNavigationResponse(response.clone()));
    return response;
  } catch (error) {
    return Response.error();
  }
}

async function cacheFirst(event) {
  const cached = await caches.match(event.request);
  if (cached) {
    event.waitUntil(fetchAndCache(event.request).catch(() => undefined));
    return cached;
  }

  try {
    return await fetchAndCache(event.request);
  } catch (error) {
    return Response.error();
  }
}

async function fetchAndCache(request) {
  const response = await fetch(request);
  if (!shouldCache(request) || !isCacheableResponse(response)) return response;

  const cache = await caches.open(CACHE_NAME);
  await cacheResponseAndReferences(cache, request, response.clone());
  return response;
}

async function refreshAppShell() {
  const cache = await caches.open(CACHE_NAME);
  const seen = new Set();

  try {
    const response = await fetch(new Request('/', {
      credentials: 'same-origin',
      cache: 'reload'
    }));
    await cacheNavigationResponse(response);
  } catch (error) { }

  await Promise.all(
    APP_SHELL.map((url) => cacheUrl(cache, new URL(url, self.location.origin).href, seen))
  );
}

async function cacheNavigationResponse(response) {
  if (!isCacheableResponse(response)) return;

  const cache = await caches.open(CACHE_NAME);
  await cache.put('/', response.clone());

  try {
    const html = await response.clone().text();
    await cacheHtmlReferences(cache, html, response.url || self.location.origin + '/', new Set());
  } catch (error) { }
}

async function cacheResponseAndReferences(cache, request, response) {
  await cache.put(request, response.clone());

  const url = new URL(request.url);
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/css') && !url.pathname.endsWith('.css')) return;

  try {
    const css = await response.clone().text();
    await cacheCssReferences(cache, css, url.href, new Set([url.href]));
  } catch (error) { }
}

async function cacheHtmlReferences(cache, html, baseUrl, seen) {
  const pattern = /\b(?:src|href)=["']([^"']+)["']/gi;
  const urls = [];
  let match;

  while ((match = pattern.exec(html)) !== null) {
    const url = normalizeAssetUrl(match[1], baseUrl);
    if (url) urls.push(url);
  }

  await Promise.all(urls.map((url) => cacheUrl(cache, url, seen)));
}

async function cacheCssReferences(cache, css, baseUrl, seen) {
  const pattern = /url\((['"]?)([^'")]+)\1\)/gi;
  const urls = [];
  let match;

  while ((match = pattern.exec(css)) !== null) {
    const url = normalizeAssetUrl(match[2], baseUrl);
    if (url) urls.push(url);
  }

  await Promise.all(urls.map((url) => cacheUrl(cache, url, seen)));
}

async function cacheUrl(cache, url, seen) {
  if (seen.has(url)) return;
  seen.add(url);

  const parsed = new URL(url);
  if (parsed.pathname === '/sw.js') return;

  try {
    const request = new Request(url, {
      credentials: 'same-origin',
      cache: 'reload'
    });
    const response = await fetch(request);
    if (!isCacheableResponse(response)) return;

    await cache.put(request, response.clone());

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/css') || parsed.pathname.endsWith('.css')) {
      const css = await response.clone().text();
      await cacheCssReferences(cache, css, url, seen);
    }
  } catch (error) { }
}

function cachedNavigationResponse(required = true) {
  return caches.match('/')
    .then((cached) => {
      if (cached || !required) return cached;
      return Response.error();
    });
}

function postRefreshResult(event, ok) {
  const message = {
    type: REFRESH_RESULT_MESSAGE,
    ok
  };

  try {
    if (event.ports && event.ports[0]) {
      event.ports[0].postMessage(message);
      return;
    }
    event.source?.postMessage(message);
  } catch (error) { }
}

function normalizeAssetUrl(value, baseUrl) {
  if (!value || value.startsWith('#')) return null;
  if (/^(data|blob|mailto|tel):/i.test(value)) return null;

  try {
    const url = new URL(value, baseUrl);
    if (url.origin !== self.location.origin) return null;
    url.hash = '';
    return url.href;
  } catch (error) {
    return null;
  }
}

function shouldCache(request) {
  const url = new URL(request.url);
  return url.origin === self.location.origin && url.pathname !== '/sw.js';
}

function isCacheableResponse(response) {
  return response && response.ok && (response.type === 'basic' || response.type === 'default');
}

async function cleanupCaches() {
  const keys = await caches.keys();
  await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
}
