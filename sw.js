const CACHE_NAME = 'logistik-v6-cache';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// Installation: alle Dateien cachen
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('Cache wird befüllt...');
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Aktivierung: alten Cache aufräumen
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keyList =>
      Promise.all(keyList.map(key => {
        if(key !== CACHE_NAME) {
          console.log('Alter Cache wird gelöscht:', key);
          return caches.delete(key);
        }
      }))
    )
  );
  self.clients.claim();
});

// Fetch: erst Cache, dann Netzwerk (Offline-First)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      if(response) {
        return response; // aus Cache
      }
      return fetch(event.request).then(networkResponse => {
        // Antwort auch in Cache legen für später
        if(networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Offline und nicht im Cache: index.html zurückgeben
        return caches.match('./index.html');
      });
    })
  );
});
