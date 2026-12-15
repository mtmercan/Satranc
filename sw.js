/* İnternetsiz çalışma için "service worker".
   İlk açılışta uygulamanın dosyalarını telefona kaydeder, sonra internet olmasa da
   bu kayıttan açar. index.html'i güncellediğinizde aşağıdaki SURUM'u bir artırın. */
const SURUM = 'satranc-v2';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  // cache:'reload' → tarayıcının eski kopyasını değil, sunucudaki en yeni dosyayı al
  e.waitUntil(caches.open(SURUM)
    .then((c) => c.addAll(DOSYALAR.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // Eski sürümlerin kayıtlarını sil
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== SURUM).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  // Sadece uygulamanın kendi dosyaları; "İki cihaz" modunun ntfy.sh bağlantısına dokunma
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  // Önce kayıttan ver (internetsiz çalışır); kayıtta yoksa internetten dene
  e.respondWith(caches.match(e.request, { ignoreSearch: true })
    .then((hit) => hit || fetch(e.request).catch(() => caches.match('./index.html'))));
});
