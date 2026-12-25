// Made by tools_make_sw.py from sw.template.js. Do not edit sw.js by hand.
// The app opens from the phone's own copy, so weak signal in the gym does not matter.
// A new version is downloaded in the background. It starts when "Update" is tapped, or by itself
// the next time the app is opened after it was fully closed.
const VERSION = '__CODE_VERSION__';
const CODE_CACHE = `forge-code-${VERSION}`;
const MEDIA_CACHE = 'forge-media';
const CODE = __CODE__;
// File -> fingerprint. Only files whose fingerprint changed are downloaded again.
const MEDIA = __MEDIA__;

const abs = (p) => new URL(p, self.location).href;
const mediaKey = (p) => `${abs(p)}?h=${MEDIA[p]}`;

async function saveMedia() {
  const cache = await caches.open(MEDIA_CACHE);
  const have = new Set((await cache.keys()).map((r) => r.url));
  const todo = Object.keys(MEDIA).map(mediaKey).filter((u) => !have.has(u));
  // A few at a time; one failed file must not stop the rest.
  const worker = async () => {
    while (todo.length) {
      const url = todo.shift();
      try {
        const res = await fetch(url);
        if (res.status === 200) await cache.put(url, res);
      } catch { /* tried again at the next start */ }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  const want = new Set(Object.keys(MEDIA).map(mediaKey));
  const now = await cache.keys();
  const saved = now.filter((r) => want.has(r.url)).length;
  if (saved === want.size) {
    // Everything new is on the phone: drop what is no longer used.
    for (const r of now) if (!want.has(r.url)) await cache.delete(r);
    for (const key of await caches.keys()) if (key.startsWith('forge-media-')) await caches.delete(key);
  }
  return { saved, total: want.size };
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CODE_CACHE);
    // The version in the address makes sure no older copy of a file is saved under the new version.
    await Promise.all(CODE.map(async (p) => {
      const res = await fetch(`${abs(p)}?v=${VERSION}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`${p}: ${res.status}`);
      await cache.put(abs(p), res);
    }));
    // Older legacy releases have no Update button or use an older cache prefix, so replace them at once.
    const old = await caches.keys();
    if (old.some((k) => !k.startsWith('forge-code-') && !k.startsWith('forge-media'))) await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CODE_CACHE && !key.startsWith('forge-media')) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'update-now') event.waitUntil(self.skipWaiting());
  if (event.data === 'save-offline') event.waitUntil(saveMedia().then((r) => event.source?.postMessage({ type: 'offline', ...r })));
});

// Sound players ask for a byte range; answer it from the saved file.
async function answerRange(request, res) {
  const m = /bytes=(\d+)-(\d*)/.exec(request.headers.get('range') || '');
  if (!m) return res;
  const buf = await res.arrayBuffer();
  const start = Number(m[1]);
  const end = m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' }
  });
}

// A picture or sound from the phone. If it changed in this version and the new one is not saved yet, get the new one;
// the older copy is only for a weak or missing signal.
async function media(asset, url) {
  const cache = await caches.open(MEDIA_CACHE);
  const key = mediaKey(asset);
  const saved = await cache.match(key);
  if (saved) return saved;
  const older = await caches.match(url.origin + url.pathname, { ignoreSearch: true });
  if (!older) return undefined;
  const fresh = fetch(key).then(async (res) => {
    if (res.status !== 200) throw new Error(String(res.status));
    await cache.put(key, res.clone());
    return res;
  });
  return Promise.race([fresh, new Promise((_, stop) => { setTimeout(stop, 3000); })]).catch(() => older);
}

const mediaPaths = new Map(Object.keys(MEDIA).map((p) => [new URL(p, self.location).pathname, p]));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const asset = mediaPaths.get(url.pathname);
    let saved;
    if (asset) saved = await media(asset, url);
    else saved = await (await caches.open(CODE_CACHE)).match(request.mode === 'navigate' ? abs('./index.html') : request.url, { ignoreSearch: true });
    if (saved) return request.headers.has('range') ? answerRange(request, saved) : saved;
    return fetch(request);
  })());
});
