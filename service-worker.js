/* =========================================================
   EEEGPT – NON-BLOCKING CACHE-FIRST SERVICE WORKER
========================================================= */
const CACHE_NAME = 'EEEGPT-cache-v38';

const FILES_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './electrical-tools.js',
  './motor-guide.js',
  './motor-rewinding.js',
  './motor-ui.js',
  './global-pdf-branding.js',
  './verification-suite.js',
  './monitoring.js',
  './standards-db.js',
  './sim-lab.js',
  './plc-lab.js',
  './ai-chat.js',
  './manifest.json',
  './assets/icon.webp',
  './assets/android-icon.webp',
  './assets/profile.webp',
  './assets/eeegptcover.webp'
];

/* ================= INSTALL (BACKGROUND PRECACHE ONLY) ================= */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.all(
        FILES_TO_CACHE.map(url =>
          fetch(new Request(url, { cache: 'reload' })).then(response => {
            if (!response || !response.ok) {
              throw new Error('Precache failed for: ' + url);
            }
            return cache.put(url, response);
          })
        )
      )
    )
  );
});

/* ================= USER-APPROVED ACTIVATION MESSAGE ================= */
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

/* ================= ACTIVATE (SAFE OLD-CACHE CLEANUP) ================= */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

/* ================= FETCH (VERSION-ISOLATED CACHE-FIRST SHELL) ================= */
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(cache =>
        cache.match('./index.html', { ignoreSearch: true }).then(cached => {
          if (cached) return cached;
          return fetch(request).then(response => {
            if (response && response.ok) {
              cache.put('./index.html', response.clone());
            }
            return response;
          });
        })
      ).catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(request, { ignoreSearch: true }).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          if (response && response.status === 200) {
            cache.put(request, response.clone());
          }
          return response;
        });
      })
    )
  );
});

/* ================= BACKGROUND PUSH NOTIFICATION ================= */
self.addEventListener('push', event => {
  let data = {
    title: 'EEEGPT Audit Reminder',
    body: 'একটি বা একাধিক Audit Report-এর মেয়াদ শেষ বা প্রায় শেষ!',
    url: './#audit-reminder'
  };

  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: './assets/icon.webp',
      badge: './assets/android-icon.webp',
      vibrate: [200, 100, 200],
      tag: 'eeegpt-audit-alert',
      renotify: true,
      data: { url: data.url || './#audit-reminder' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './#audit-reminder';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          return client.navigate(targetUrl);
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});