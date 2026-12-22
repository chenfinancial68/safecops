/**
 * 功能：PWA Service Worker，快取主頁面與設定檔，確保現場斷網時白蠟燭仍可單機開啟
 * 產生時間：2026-12-20 09:52
 */
const CACHE_NAME = 'candle-vigil-v17';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// 安裝時寫入本機快取
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// 啟用時清除舊版快取
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 網路優先，斷網時自動讀取快取（排除 Firebase API 請求）
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.location.origin)) {
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
