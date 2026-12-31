/* Vendaliado no celular: funciona sem internet. Busca a versão nova quando há internet e guarda uma cópia. */
const CACHE = 'cop-cotacao-v54';
const FILES = ['./', './index.html', './abertura.js', './app.js', './aparencia.js', './shared/aparencia-cores.js', './shared/aparencia.css', './ler-pedido.js', './reabrir.js', './varios.js', './shared/corte-cabo.js', './estoque.js', './relatorios.js', './shared/estoque-relatorio.js', './shared/estoque-pdf.js', './kanban.js', './shared/kits.js', './shared/vai-junto.js', './shared/kits-ui.js', './kits-app.js', './dados.js', './styles/kits.css', './kits-app.css', './mobile.css', './app-theme.css', './styles/whatsapp.css', './shared/defaults.js', './manifest.webmanifest', './icons/icon.svg', './icons/simbolo.svg', './icons/nome.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const copy = r.clone(); if (r && r.ok) caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
