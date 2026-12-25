// 오프라인 캐시. 네트워크를 먼저 쓰고 실패하면 캐시를 쓴다 (고친 정답이 옛 캐시에 가려지지 않게)
"use strict";

var PREFIX = "gntaxi-";
var CACHE = PREFIX + "v1";

// public/의 파일이 바뀌면 이 목록도 고친다 (scripts/check.js가 확인한다)
var FILES = [
  "./",
  "css/style.css",
  "data/geo.js",
  "data/questions/geo.js",
  "data/questions/law.js",
  "data/questions/safety.js",
  "data/questions/service.js",
  "data/theory/geo.js",
  "data/theory/law.js",
  "data/theory/safety.js",
  "data/theory/service.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "index.html",
  "js/app.js",
  "js/config.js",
  "js/core/progress.js",
  "js/core/quiz.js",
  "js/store.js",
  "js/ui/dom.js",
  "js/ui/exam.js",
  "js/ui/geo.js",
  "js/ui/home.js",
  "js/ui/nav.js",
  "js/ui/quiz.js",
  "js/ui/solve.js",
  "js/ui/theory.js",
  "manifest.webmanifest"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(FILES.map(function (file) { return new Request(file, { cache: "reload" }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys
        .filter(function (key) { return key.indexOf(PREFIX) === 0 && key !== CACHE; })
        .map(function (key) { return caches.delete(key); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request).then(function (response) {
      if (response.ok) {
        var copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.put(request, copy); }));
      }
      return response;
    }).catch(function () {
      return caches.match(request, { ignoreSearch: true }).then(function (cached) {
        return cached || Response.error();
      });
    })
  );
});
