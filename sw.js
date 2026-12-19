/* ==================================================================
 * TailLog(테일로그) PWA Service Worker — 오프라인 캐시 전용
 *  · 홈 화면에 추가한 앱이 인터넷 없이도 바로 열리도록 앱 셸을 캐시한다.
 *  · index.html 을 수정해 다시 배포할 때는 아래 CACHE 이름의 버전을
 *    올리면(v1 → v2) 기기에 있는 옛 캐시가 자동으로 교체된다.
 *  · v3: 검색 결과 0개 즉시 추가 · 내가 탄 비행기(탑승 기록) · 비교 탭 단순화
 *  · v4: 탑승권 사진 온디바이스 OCR(Tesseract.js CDN 지연 로드) · 호출부호/편명 자동완성 · 외부 조회 바로가기
 *  · Tesseract CDN 등 다른 출처(cross-origin) 요청은 아래 fetch 핸들러의 same-origin 가드
 *    (url.origin !== self.location.origin)로 가로채지 않으므로 앱 셸 캐시를 깨뜨리지 않는다.
 * ================================================================== */

const CACHE = 'taillog-pwa-v4';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

/* 설치: 앱 셸 파일을 전부 캐시에 저장하고 새 SW를 바로 활성화한다. */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

/* 활성화: 이전 버전 캐시를 지우고 열려 있는 탭을 바로 제어한다. */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

/* 응답을 캐시에 복사해 둔다(같은 출처의 정상 응답만). */
function putInCache(request, response) {
  if (response && response.ok && response.type === 'basic') {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(request, copy));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  /* 1) 페이지 이동(홈 화면에서 앱 열기 등): 네트워크 우선,
        오프라인이면 캐시된 앱 셸(index.html)로 연다. */
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => putInCache(request, response))
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match('./index.html'))
        )
    );
    return;
  }

  /* 2) 그 외 정적 파일: stale-while-revalidate
        (캐시가 있으면 즉시 응답하고, 뒤에서 최신본을 받아 갱신한다.) */
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => putInCache(request, response))
        .catch(() => cached);
      return cached || network;
    })
  );
});
