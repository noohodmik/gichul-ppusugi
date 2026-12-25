/* 기출 뿌수기 서비스 워커: 앱 화면과 문제 자료를 기기에 담아 두고 인터넷 없이도 열리게 한다. */
const VER = 'gb-1.0.0-a0533669d7';
const PRE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./icons/favicon.svg", "./certs/index.json", "./certs/elec/data.json?v=4c1bf713eb", "./certs/comp1/data.json?v=27371527e2", "./certs/elec-ind/data.json?v=c8a5a385b3", "./certs/elec-craft/data.json?v=2488376e15"];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(PRE))); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gb-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
const put = (req, res) => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(VER).then(x => x.put(req, c)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const fresh = req.mode === 'navigate' || url.pathname.endsWith('/certs/index.json');
  if (fresh){
    e.respondWith(fetch(req).then(res => put(req, res)).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => put(req, res))));
});
