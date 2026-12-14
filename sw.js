/* İnternetsiz çalışma için "service worker".
   İlk açılışta uygulamanın dosyalarını telefona kaydeder, sonra internet olmasa da
   bu kayıttan açar. index.html'i güncellediğinizde aşağıdaki SURUM'u bir artırın. */
const SURUM = 'satranc-v1';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // Eski sürümlerin kayıtlarını sil
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== SURUM).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // Önce kayıttan ver (internetsiz çalışır); kayıtta yoksa internetten dene
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => caches.match('./index.html'))));
});
