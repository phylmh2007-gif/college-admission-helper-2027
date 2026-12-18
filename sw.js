/* 2027 대학 입학 도우미 — 오프라인 캐시 서비스 워커
 * 앱 화면(HTML/CSS/JS/아이콘/폰트)만 캐시합니다. 외부 요청·분석 도구는 쓰지 않습니다.
 */
const VERSION = 'ca27-v1.0.7';
const CACHE = VERSION;

const ASSETS = [
  './',
  './index.html',
  './styles.css?v=1.0.7',
  './app.js?v=1.0.7',
  './data.js?v=1.0.7',
  './manifest.json',
  './privacy.html',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/PretendardVariable.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(ASSETS.map((url) =>
        // HTTP 캐시(최대 10분)에 남은 이전 파일을 쓰지 않도록 새 버전 설치는 네트워크에서 다시 받습니다.
        fetch(new Request(url, { cache: 'reload' })).then((res) => {
          if (!res || res.status !== 200) throw new Error('cache add failed: ' + url);
          return cache.put(url, res);
        })
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 외부 도메인은 건드리지 않습니다.

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
