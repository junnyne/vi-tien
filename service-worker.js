const CACHE_NAME = "viTet-v67";
const ASSETS = [
  "./",
  "./index.html",
  "./lock.js",
  "./tab1.html",
  "./tab2.html",
  "./tab3.html",
  "./tab4.html",
  "./tab5.html",
  "./work.html",
  "./house.html",
  "./style.css",
  "./shared.js",
  "./manifest.json",
  "./icon-193.png",
  "./icon-513.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  clients.claim();
});

// Ưu tiên mạng: online luôn lấy bản mới nhất & cập nhật cache; offline dùng lại cache.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Chỉ xử lý GET theo http/https; bỏ qua chrome-extension, data:, blob:, ...
  if (e.request.method !== "GET" || (url.protocol !== "http:" && url.protocol !== "https:")) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        // Chỉ cache phản hồi hợp lệ, cùng nguồn.
        if (res && res.ok && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html")))
  );
});
