// Made by tools_make_sw.py from sw.template.js. Do not edit sw.js by hand.
// The app opens from the phone's own copy, so weak signal in the gym does not matter.
// A new version is downloaded in the background. It starts when "Update" is tapped, or by itself
// the next time the app is opened after it was fully closed.
const VERSION = 'dca3fa3ab5';
const CODE_CACHE = `forge-code-${VERSION}`;
const MEDIA_CACHE = 'forge-media';
const CODE = [
  "./index.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/data/exercises.js",
  "./js/data/extra.js",
  "./js/data/fullbody.js",
  "./js/data/program.js",
  "./js/engine/coach.js",
  "./js/engine/fullbody.js",
  "./js/engine/session.js",
  "./js/engine/storage.js",
  "./js/engine/timer.js",
  "./js/engine/voice.js",
  "./js/ui/animations.js",
  "./js/ui/app.js",
  "./js/version.js"
];
// File -> fingerprint. Only files whose fingerprint changed are downloaded again.
const MEDIA = {
  "./assets/audio/arms_next.mp3": "d65fcab6",
  "./assets/audio/conditioning_done.mp3": "1946638b",
  "./assets/audio/countdown_321.mp3": "40d2aecf",
  "./assets/audio/ex/air_bike_intervals.mp3": "0f7ebbb8",
  "./assets/audio/ex/air_bike_z2.mp3": "090f5fee",
  "./assets/audio/ex/ankle_rock.mp3": "2e2ebb6d",
  "./assets/audio/ex/arm_circles.mp3": "dd8cfbc3",
  "./assets/audio/ex/back_ext_iso.mp3": "9f82af34",
  "./assets/audio/ex/back_ext_reps.mp3": "02ecab0d",
  "./assets/audio/ex/banded_pullup.mp3": "a68dc338",
  "./assets/audio/ex/battle_ropes.mp3": "6d690bd9",
  "./assets/audio/ex/bosu_ankle_balance.mp3": "e2fc21f0",
  "./assets/audio/ex/box_jump.mp3": "140afcc0",
  "./assets/audio/ex/box_step_up.mp3": "705601a1",
  "./assets/audio/ex/bulgarian_split_squat.mp3": "1e79891b",
  "./assets/audio/ex/burpee_stepback.mp3": "cc10898e",
  "./assets/audio/ex/c2_rower_intervals.mp3": "5d022ce0",
  "./assets/audio/ex/c2_rower_z2.mp3": "d69f2953",
  "./assets/audio/ex/cat_cow.mp3": "cd14d59b",
  "./assets/audio/ex/chest_stretch.mp3": "e50cc48e",
  "./assets/audio/ex/childs_pose.mp3": "bac654e4",
  "./assets/audio/ex/cossack_squat.mp3": "e4a1bb00",
  "./assets/audio/ex/dead_bug.mp3": "71448bd6",
  "./assets/audio/ex/deep_squat_hold.mp3": "8151fa4c",
  "./assets/audio/ex/double_kb_front_squat.mp3": "a1f5b06d",
  "./assets/audio/ex/double_kb_push_press.mp3": "2b8a7375",
  "./assets/audio/ex/down_dog.mp3": "f602883d",
  "./assets/audio/ex/glute_bridge.mp3": "6f8c8aa2",
  "./assets/audio/ex/goblet_squat.mp3": "22c5d072",
  "./assets/audio/ex/greatest_stretch.mp3": "4b7fd5d9",
  "./assets/audio/ex/half_kneeling_kb_press.mp3": "a1d4f79f",
  "./assets/audio/ex/hanging_knee_raise.mp3": "659ca49d",
  "./assets/audio/ex/hip_9090.mp3": "ba29aefd",
  "./assets/audio/ex/hollow_hold.mp3": "23ad1e32",
  "./assets/audio/ex/kb_curl.mp3": "9ddc6a97",
  "./assets/audio/ex/kb_floor_press.mp3": "790319d7",
  "./assets/audio/ex/kb_rdl.mp3": "f06ce1ef",
  "./assets/audio/ex/kb_row.mp3": "8fed0d2b",
  "./assets/audio/ex/kb_swing.mp3": "174d71da",
  "./assets/audio/ex/kb_thruster.mp3": "eb394a2b",
  "./assets/audio/ex/kb_triceps.mp3": "00935525",
  "./assets/audio/ex/mcgill_big3.mp3": "0a595edc",
  "./assets/audio/ex/mcgill_birddog.mp3": "20ae2f52",
  "./assets/audio/ex/mcgill_curlup.mp3": "6421affe",
  "./assets/audio/ex/mcgill_sideplank_left.mp3": "1cf7948f",
  "./assets/audio/ex/mcgill_sideplank_right.mp3": "878085d0",
  "./assets/audio/ex/neck_circles.mp3": "9dccb3f7",
  "./assets/audio/ex/pallof_press.mp3": "1e147b9a",
  "./assets/audio/ex/pushup_standard.mp3": "8ed99c75",
  "./assets/audio/ex/rig_hang.mp3": "d46ef1aa",
  "./assets/audio/ex/ring_dip.mp3": "0ea4e1b7",
  "./assets/audio/ex/ring_pushup.mp3": "c16d08b2",
  "./assets/audio/ex/ring_row.mp3": "baf5c638",
  "./assets/audio/ex/rope_climb.mp3": "01540a73",
  "./assets/audio/ex/sandbag_carry.mp3": "a2386b0a",
  "./assets/audio/ex/sandbag_clean.mp3": "0ffb17f7",
  "./assets/audio/ex/sandbag_squat.mp3": "32fa0e55",
  "./assets/audio/ex/scap_pullup.mp3": "207a15b4",
  "./assets/audio/ex/shoulder_band_prep.mp3": "ecd18b98",
  "./assets/audio/ex/spine_decompression.mp3": "13668b7d",
  "./assets/audio/ex/strict_pullup_cluster.mp3": "da3c8202",
  "./assets/audio/ex/suitcase_carry.mp3": "8f9821e5",
  "./assets/audio/ex/toes_to_bar.mp3": "fe1610da",
  "./assets/audio/ex/tspine_rotation.mp3": "1aa3c200",
  "./assets/audio/ex/wall_ball.mp3": "6b2b6be8",
  "./assets/audio/ex/wall_walk.mp3": "c3a20a35",
  "./assets/audio/ex/weighted_pullup.mp3": "c3dcd278",
  "./assets/audio/ex/wrist_rocks.mp3": "b7b578bd",
  "./assets/audio/get_ready.mp3": "a05c0d16",
  "./assets/audio/go.mp3": "1201eb05",
  "./assets/audio/halfway.mp3": "ea83c534",
  "./assets/audio/joints_next.mp3": "a77cba3e",
  "./assets/audio/last_part.mp3": "98fbf32f",
  "./assets/audio/next_round.mp3": "00b108ed",
  "./assets/audio/paused.mp3": "2d800c2b",
  "./assets/audio/rest.mp3": "b64d2189",
  "./assets/audio/strength_done.mp3": "aa290331",
  "./assets/audio/switch.mp3": "2c77409c",
  "./assets/audio/switch_sides.mp3": "6e5ec833",
  "./assets/audio/ten_seconds.mp3": "8c99b2bc",
  "./assets/audio/walk_bike.mp3": "ac1dc4b8",
  "./assets/audio/walk_mat.mp3": "196d60d7",
  "./assets/audio/walk_rig.mp3": "23b09b1d",
  "./assets/audio/walk_rower.mp3": "b490bffb",
  "./assets/audio/walk_weights.mp3": "1dce89e3",
  "./assets/audio/warmup_done.mp3": "f0d174fd",
  "./assets/audio/workout_done.mp3": "5111a406",
  "./assets/exercises/air_bike.webp": "5151af30",
  "./assets/exercises/ankle_rock.webp": "99fd886c",
  "./assets/exercises/arm_circles.webp": "8d570a52",
  "./assets/exercises/back_ext.webp": "83976fff",
  "./assets/exercises/banded_pullup.webp": "3a72e918",
  "./assets/exercises/battle_ropes.webp": "d57cf049",
  "./assets/exercises/bosu_ankle_balance.webp": "9dd04ee8",
  "./assets/exercises/box_jump.webp": "4e7511f0",
  "./assets/exercises/box_step_up.webp": "8939568e",
  "./assets/exercises/bulgarian_split_squat.webp": "0e2b607e",
  "./assets/exercises/burpee_stepback.webp": "c0974d7b",
  "./assets/exercises/c2_rower.webp": "6559fd38",
  "./assets/exercises/cat_cow.webp": "d4e9fa0f",
  "./assets/exercises/chest_stretch.webp": "5f2f1e6b",
  "./assets/exercises/childs_pose.webp": "621613c3",
  "./assets/exercises/cossack_squat.webp": "d454e39c",
  "./assets/exercises/dead_bug.webp": "2f29a1f6",
  "./assets/exercises/deep_squat_hold.webp": "9b36412e",
  "./assets/exercises/double_kb_front_squat.webp": "f269f040",
  "./assets/exercises/double_kb_push_press.webp": "622991c6",
  "./assets/exercises/down_dog.webp": "2f6f6363",
  "./assets/exercises/glute_bridge.webp": "9366ea53",
  "./assets/exercises/goblet_squat.webp": "70731950",
  "./assets/exercises/greatest_stretch.webp": "469306e4",
  "./assets/exercises/half_kneeling_kb_press.webp": "a8f8512a",
  "./assets/exercises/hanging_knee_raise.webp": "5bab1857",
  "./assets/exercises/hip_9090.webp": "2c2c59ae",
  "./assets/exercises/hollow_hold.webp": "44b8e9a0",
  "./assets/exercises/kb_curl.webp": "40b0cb52",
  "./assets/exercises/kb_floor_press.webp": "fcd6a76e",
  "./assets/exercises/kb_rdl.webp": "603fefef",
  "./assets/exercises/kb_row.webp": "d5510077",
  "./assets/exercises/kb_swing.webp": "178b5e8e",
  "./assets/exercises/kb_thruster.webp": "d1215b5e",
  "./assets/exercises/kb_triceps.webp": "0d8a823e",
  "./assets/exercises/mcgill_big3.webp": "74eb0662",
  "./assets/exercises/mcgill_birddog.webp": "012e0aef",
  "./assets/exercises/mcgill_curlup.webp": "8c8d1938",
  "./assets/exercises/mcgill_sideplank.webp": "418f826f",
  "./assets/exercises/neck_circles.webp": "f602f3fa",
  "./assets/exercises/pallof_press.webp": "98f917cc",
  "./assets/exercises/pushup_standard.webp": "f6b2cdb2",
  "./assets/exercises/rig_hang.webp": "5eaf3a9b",
  "./assets/exercises/ring_dip.webp": "8bd70cf0",
  "./assets/exercises/ring_pushup.webp": "37d30fe5",
  "./assets/exercises/ring_row.webp": "9acef2ce",
  "./assets/exercises/rope_climb.webp": "113dddae",
  "./assets/exercises/sandbag_carry.webp": "22aa80e0",
  "./assets/exercises/sandbag_clean.webp": "e32e41ef",
  "./assets/exercises/sandbag_squat.webp": "bbc9863b",
  "./assets/exercises/scap_pullup.webp": "1fb74649",
  "./assets/exercises/shoulder_band_prep.webp": "a927a063",
  "./assets/exercises/spine_decompression.webp": "d9116fe6",
  "./assets/exercises/strict_pullup.webp": "13f50d10",
  "./assets/exercises/suitcase_carry.webp": "0ce2fafc",
  "./assets/exercises/toes_to_bar.webp": "ca5b794c",
  "./assets/exercises/tspine_rotation.webp": "3ce6d433",
  "./assets/exercises/wall_ball.webp": "0bf47a5d",
  "./assets/exercises/wall_walk.webp": "be314abf",
  "./assets/exercises/weighted_pullup.webp": "97355f98",
  "./assets/exercises/wrist_rocks.webp": "acc9b318",
  "./assets/icons/apple-180.png": "b49ad901",
  "./assets/icons/icon-192.png": "0fceaa4f",
  "./assets/icons/icon-512.png": "9fc26c16"
};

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
