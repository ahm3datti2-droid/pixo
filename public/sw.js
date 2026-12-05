// Pixo service worker — passthrough only, NO caching on purpose:
// the store must always serve the newest build, so nothing is stored.
// It exists so the app is installable (Chrome requires a worker with a
// fetch handler). If offline support is ever wanted, add a versioned
// cache here and bump the version on every frontend change.
self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});
