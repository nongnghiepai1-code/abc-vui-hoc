/* ABC vui học — service worker: mở nhanh + chạy offline. Đổi VER khi muốn xoá cache cũ. */
const VER = 'abc-v4';
const SHELL = ['./','index.html','manifest.json','icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('config.json')) return;
  const heavy = /\/(audio|vendor|art|icons)\//.test(u.pathname);
  if (heavy){            /* nặng, ít đổi: lấy từ cache trước */
    e.respondWith(caches.match(r).then(h => h || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VER).then(x=>x.put(r,c)); } return res; })));
  } else {               /* trang, js, css, json: lấy bản mới, mất mạng thì dùng cache */
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VER).then(x=>x.put(r,c)); } return res; }).catch(() => caches.match(r).then(h => h || caches.match('index.html'))));
  }
});
