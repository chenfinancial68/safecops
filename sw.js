/**
 * 功能：1224 守護 110 PWA 離線快取 Service Worker（升版至 v19，強制清除 v18 舊快取以載入修正 199 則上限的新版 index.html；HTML 採網路優先策略，略過 Firebase 與外部 API 請求）
 * 產生時間：2026-12-24 21:57
 */
const CACHE_NAME = 'candle-vigil-v19';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 外部資料來源（Firebase、Google 試算表、CDN）直接走網路，不寫入快取
  if (url.origin !== location.origin) return;

  // 頁面導覽與 index.html 採網路優先，確保更新立即生效
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // 其餘同源靜態檔採快取優先
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
