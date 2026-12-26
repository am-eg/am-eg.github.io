/* AM service worker
   - الصفحات: الشبكة الأول (علشان أي تحديث يوصل على طول)، ولو مفيش نت يرجع من الكاش
   - الملفات الكبيرة (PDF): من الشبكة بس، مش بتتخزن
   - أي حاجة تانية على نفس الموقع: الكاش الأول ويتحدث في الخلفية
   غيّر رقم النسخة مع كل نشر علشان الكاش القديم يتمسح. */
const VERSION = '2026-12-26.69';
const CACHE = 'am-' + VERSION;

/* العنوان القديم lnu-tools.github.io اتقفل. أي فتحة عليه من أيقونة متسطبة
   على التليفون تروح على العنوان الجديد am-eg.github.io. */
const OLD_HOSTS = ['lnu-tools.github.io', 'am-eg.github.io'];
const NEW_ORIGIN = 'https://satr-eg.github.io';

const PRECACHE = [
  '/',
  '/index.html',
  '/exam-night.html',
  '/quiz-air-catering.html',
  '/materials.html',
  '/exams.html',
  '/air-catering-exams.html',
  '/manifest.json',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/lang.js',
  '/theme.css',
  '/theme.js',
  '/rescue-sheets.html',
  '/random-test.html',
  '/videos.html',
  '/rescue-01.html',
  '/rescue-02.html',
  '/rescue-03.html',
  '/rescue-04.html',
  '/rescue-05.html',
  '/rescue-06.html',
  '/rescue-07.html',
  '/rescue-08.html',
  '/rescue-09.html',
  '/rescue-10.html'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(url =>
      cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function delay(ms) {
  let t;
  const p = new Promise((_, reject) => { t = setTimeout(() => reject(new Error('timeout')), ms); });
  p.catch(() => {});
  return p;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (OLD_HOSTS.indexOf(self.location.hostname) !== -1) {    // العناوين القديمة: تحويل للجديد
    if (req.mode === 'navigate') {
      event.respondWith(Response.redirect(NEW_ORIGIN + url.pathname + url.search, 302));
    }
    return;
  }
  if (url.origin !== self.location.origin) return;          // GoatCounter والخطوط وغيرها: زي ما هي
  if (/\.pdf$/i.test(url.pathname)) return;                  // ملفات المواد: من الشبكة بس

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const net = fetch(req, { cache: 'no-cache' }).then(res => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      });
      net.catch(() => {});
      try {
        return await Promise.race([net, delay(4000)]);
      } catch (e) {
        const hit = await cache.match(req, { ignoreSearch: true });
        if (hit) return hit;
        try { return await net; } catch (e2) {
          const home = await cache.match('/index.html');
          if (home) return home;
          return new Response(
            '<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
            '<meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<title>مفيش نت</title><body style="font-family:system-ui;background:#07080a;color:#eef2f8;' +
            'display:grid;place-items:center;min-height:100vh;margin:0;text-align:center">' +
            '<div><h1 style="font-size:19px">الصفحة دي مش متخزنة</h1>' +
            '<p style="color:#98a2b3;font-size:14px">افتح الموقع وأنت متصل بالنت مرة، وبعدها هتفتح من غير نت.</p></div></body></html>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        }
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    const net = fetch(req).then(res => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (hit) return hit;
    const res = await net;
    return res || Response.error();
  })());
});
