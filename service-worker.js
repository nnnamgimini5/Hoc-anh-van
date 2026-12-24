/* ==========================================================================
   ENGLISH 8 MASTER - Service Worker (Offline-First PWA)
   Lưu ý: Chỉ xóa cache cũ khi nâng phiên bản, tuyệt đối không xóa localStorage.
   ========================================================================== */

const CACHE_VERSION = 'eng8-master-v2.0.0';
// Bộ đọc PDF và ảnh (11 MB): chỉ lưu khi dùng lần đầu, giữ nguyên qua các lần cập nhật
const LIB_CACHE = 'eng8-lib-v1';
const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/questions.js',
  './js/vocab8.js',
  './js/grammar8.js',
  './js/storage.js',
  './js/bank.js',
  './js/statistics.js',
  './js/quiz.js',
  './js/importer.js',
  './js/install.js',
  './js/tools.js',
  './js/docs.js',
  './js/app.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-192.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/favicon.svg',
  './assets/icons/favicon.ico'
];

// Cài đặt Service Worker & cache toàn bộ App Shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      // cache: 'reload' để bản mới không lấy nhầm tệp cũ còn trong bộ nhớ trình duyệt
      .then((cache) => cache.addAll(APP_SHELL_ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Kích hoạt & dọn cache phiên bản cũ (không ảnh hưởng dữ liệu học tập localStorage)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('eng8-master-') && key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Chiến lược Cache-First cho tài nguyên nội bộ + Offline Fallback cho điều hướng
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Chỉ xử lý GET request cùng origin
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Điều hướng trang (Navigation requests): Network-first -> Cache -> Offline index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      // no-cache: luôn hỏi máy chủ xem có bản mới, không dùng trang cũ còn trong bộ nhớ
      fetch(request.url, { cache: 'no-cache' })
        .then((response) => {
          if (response && response.ok && /\/(index\.html)?$/.test(url.pathname)) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Tài nguyên tĩnh (CSS, JS, JSON, Icons): Cache-first, cập nhật ngầm nếu có mạng
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            const copy = networkResponse.clone();
            caches.open(url.pathname.includes('/lib/') ? LIB_CACHE : CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => {
          // Offline fallback nếu là trang HTML
          if (request.headers.get('accept') && request.headers.get('accept').includes('text/html')) {
            return caches.match('./index.html');
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
    })
  );
});

// Cho phép client yêu cầu kích hoạt ngay phiên bản Service Worker mới
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
