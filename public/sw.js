// Network only, with a friendly offline message. Nothing private is cached.
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response('<h1>You are offline</h1>', { headers: { 'Content-Type': 'text/html' } })));
});
