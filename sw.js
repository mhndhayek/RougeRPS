const CACHE_NAME = 'rogue-rps-v6';
const ASSETS = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/js/main.js',
  '/js/game.js',
  '/js/renderer.js',
  '/js/sprites.js',
  '/js/biomes.js',
  '/js/weapons.js',
  '/js/drops.js',
  '/js/player.js',
  '/js/enemy.js',
  '/js/combat.js',
  '/js/abilities.js',
  '/js/cards.js',
  '/js/audio.js',
  '/js/music.js',
  '/js/settings.js',
  '/js/constants.js',
  '/js/detail-popup.js',
  '/manifest.json',
  '/icons/icon.svg',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
