// EduTrack Service Worker
const CACHE_VERSION = "v1";
const STATIC_CACHE  = `edutrack-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `edutrack-dynamic-${CACHE_VERSION}`;

// Routes to cache immediately on install (app shell)
const PRECACHE_URLS = [
  "/",
  "/login",
  "/dashboard/student",
  "/dashboard/student/grades",
  "/dashboard/student/certificates",
  "/dashboard/student/transcript",
  "/manifest.json",
];

// Routes that should NEVER be served from cache (submissions, auth)
const NETWORK_ONLY = [
  "/api/",
  "/dashboard/student/assignments/submit",
  "/dashboard/student/assignments/test",
];

// ── Install ──────────────────────────────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch(() => {
        // Ignore failures during dev (pages may not exist yet)
      });
    })
  );
  self.skipWaiting();
});

// ── Activate ─────────────────────────────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== STATIC_CACHE && k !== DYNAMIC_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// ── Fetch ─────────────────────────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin requests
  if (request.method !== "GET") return;
  if (url.origin !== self.location.origin) return;

  // Network-only paths (submissions, API routes)
  const isNetworkOnly = NETWORK_ONLY.some((p) => url.pathname.startsWith(p));
  if (isNetworkOnly) {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(
          JSON.stringify({ error: "offline", message: "You are offline. Submissions require a connection." }),
          { status: 503, headers: { "Content-Type": "application/json" } }
        )
      )
    );
    return;
  }

  // Cache-first for static assets (_next/static)
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then((cached) => cached ?? fetch(request).then((res) => {
        const clone = res.clone();
        caches.open(STATIC_CACHE).then((c) => c.put(request, clone));
        return res;
      }))
    );
    return;
  }

  // Network-first for HTML pages with cache fallback (grades, certs, transcript)
  event.respondWith(
    fetch(request)
      .then((res) => {
        const clone = res.clone();
        caches.open(DYNAMIC_CACHE).then((c) => c.put(request, clone));
        return res;
      })
      .catch(() => caches.match(request).then((cached) => cached ?? caches.match("/")))
  );
});
