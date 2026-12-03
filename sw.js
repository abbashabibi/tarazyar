/* Tarazyar service worker: offline app shell. Same-origin GET only. */
var CACHE = "tarazyar-v2-20261203";
var ASSETS = ["./", "./index.html", "./manifest.json", "./hark.css", "./hark-hero.css", "./hark-charts.css", "./hark.js", "./chart.js", "./datalabels.js", "./hark-charts.js", "./icon-32.png", "./icon-152.png", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(ASSETS.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("tarazyar-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate" || url.pathname.slice(-1) === "/" || /\/index\.html$/.test(url.pathname)) {
    /* network first so updates arrive; cached shell when offline (query/hash ignored) */
    e.respondWith(fetch(req).then(function (r) {
      if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put("./index.html", cp); }); }
      return r;
    }).catch(function () { return caches.match("./index.html").then(function (m) { return m || caches.match("./"); }); }));
    return;
  }
  if (url.search) return; /* e.g. ?t= date probes */
  e.respondWith(caches.match(req).then(function (m) {
    var net = fetch(req).then(function (r) { if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return r; });
    return m ? (net.catch(function () {}), m) : net;
  }));
});
