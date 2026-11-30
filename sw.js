// HARUVESPER 衣櫥：讓網站可以「安裝到主畫面」用的小程式
// 只存網站外殼（頁面、logo、圖示），作品和願望資料每次都從 Google 讀最新的
// 💡 之後改了 index.html，把下面的版本號 +1，大家手機上就會換成新版
const VERSION = "haruvesper-v1";
const SHELL = ["./", "./index.html", "./haruvesper.png", "./icon-192.png", "./icon-512.png", "./manifest.json"];
 
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
 
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
 
self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // 只處理自己網站的檔案；Google 的資料、圖片、字型都直接連網路
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // 網路優先：有網路就拿最新版，沒網路才用存起來的
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match("./index.html")))
  );
});
 
