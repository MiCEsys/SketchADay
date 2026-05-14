// SKETCH/DAG – Service Worker
const CACHE = 'sketchdag-v1';

self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Daglig notis via Periodic Background Sync
self.addEventListener('periodicsync', e => {
  if (e.tag === 'daily-sketch') {
    e.waitUntil(showNotification());
  }
});

async function showNotification() {
  try {
    const cache = await caches.open(CACHE);
    const res = await cache.match('today-prompt');
    const prompt = res ? await res.text() : null;

    const title = 'SKETCH/DAG';
    const body = prompt ? `Idag: ${prompt}` : 'Dags att sketcha! Öppna appen.';

    await self.registration.showNotification(title, {
      body,
      tag: 'daily-sketch',
      icon: 'https://micesys.github.io/SketchADay/icon.png',
      requireInteraction: false,
      silent: false
    });
  } catch(e) {
    console.error('SW notification error:', e);
  }
}

// Klick på notis öppnar appen
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if (client.url.includes('SketchADay') && 'focus' in client) return client.focus();
      }
      return clients.openWindow('https://micesys.github.io/SketchADay/');
    })
  );
});
