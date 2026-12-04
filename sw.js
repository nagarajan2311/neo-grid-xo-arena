const CACHE_NAME = 'neogrid-cache-v50';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=58',
  './app.js?v=65',
  './audio.js?v=30',
  './bot-ai.js?v=30',
  './firebase-pvp.js?v=55',
  './manifest.json',
  './images/p vs bot.png',
  './images/pvp button.png',
  './images/xo arena background.png'
];

// Install Event
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[Service Worker] Caching app shell assets');
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event (Cache First with Network Fallback)
self.addEventListener('fetch', event => {
  // Avoid intercepting/caching foreign API calls, CDNs, or mp3 media files (which use Range requests)
  if (event.request.url.includes('firebaseio.com') || 
      event.request.url.includes('googleapis.com') ||
      event.request.url.includes('.mp3')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request);
    })
  );
});
