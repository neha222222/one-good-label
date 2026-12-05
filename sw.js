const scope = self.registration.scope;
const cachePrefix = `one-good-label-shell-${scope}-`;
const cacheName = `${cachePrefix}v1`;
const shell = ["./", "./index.html", "./styles.css", "./app.mjs", "./progress.mjs"];
const shellUrls = new Set(shell.map((path) => new URL(path, scope).href));
const indexUrl = new URL("./index.html", scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(shell)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(
    names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)),
  )));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  url.search = "";
  if (!shellUrls.has(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request.mode === "navigate" ? indexUrl : url.href);
    return cached ?? fetch(request);
  })());
});
