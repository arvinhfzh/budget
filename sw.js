/* Student Budget — service worker
   - Offline: caches the app shell and serves it cache-first, refreshing in the background.
   - Notifications: opens/focuses the app when a notification is tapped.
   - Daily reminder (Android/Chrome only): Periodic Background Sync wakes this worker at a
     time the browser chooses; if it's after the reminder time and nothing was logged today,
     it shows a reminder. iOS does not support this API.
*/
const VERSION = 'v1.0.1';
const SHELL = 'sb-shell-' + VERSION;
const STATE_CACHE = 'sb-state';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './badge-96.png',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // add one by one so a single missing file can't break installation
    await Promise.all(ASSETS.map(a => cache.add(new Request(a, { cache: 'reload' })).catch(() => {})));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('sb-shell-') && k !== SHELL).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isNav = req.mode === 'navigate';
  const cacheKey = isNav ? './index.html' : req;

  // network copy, stored for next time (stale-while-revalidate)
  const network = fetch(req).then(async res => {
    if (res && res.ok && res.type === 'basic') {
      const cache = await caches.open(SHELL);
      await cache.put(cacheKey, res.clone());
    }
    return res;
  }).catch(() => null);
  event.waitUntil(network.then(() => undefined));

  event.respondWith((async () => {
    const cache = await caches.open(SHELL);
    const cached = isNav
      ? (await cache.match('./index.html')) || (await cache.match('./'))
      : await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    const res = await network;
    if (res) return res;
    return new Response(isNav ? '<h1>Offline</h1><p>Open the app once while online so it can be stored on this device.</p>' : '', {
      status: 503, headers: { 'Content-Type': isNav ? 'text/html; charset=utf-8' : 'text/plain' },
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = new URL(data.url || './', self.registration.scope).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of all) {
      if (client.url.startsWith(self.registration.scope)) {
        await client.focus();
        if (/action=add/.test(target)) client.postMessage({ type: 'open-add' });
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});

const pad = n => String(n).padStart(2, '0');
const localDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

async function dailyReminderCheck() {
  const cache = await caches.open(STATE_CACHE);
  const stateUrl = new URL('__state.json', self.registration.scope).href;
  const swUrl = new URL('__sw.json', self.registration.scope).href;
  const res = await cache.match(stateUrl);
  if (!res) return;
  const s = await res.json();
  if (!s.reminder) return;
  const now = new Date();
  const today = localDate(now);
  const [h, m] = String(s.time || '20:00').split(':').map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  if (s.loggedDate === today || s.notifiedDate === today) return;
  const own = await cache.match(swUrl);
  const mine = own ? await own.json() : {};
  if (mine.lastNotified === today) return;
  await self.registration.showNotification("Log today's expenses", {
    body: "You haven't logged anything today. It takes 10 seconds.",
    tag: 'daily-reminder',
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    data: { url: './?action=add' },
  });
  await cache.put(swUrl, new Response(JSON.stringify({ lastNotified: today }), { headers: { 'Content-Type': 'application/json' } }));
}

self.addEventListener('periodicsync', event => {
  if (event.tag === 'daily-reminder') event.waitUntil(dailyReminderCheck());
});
