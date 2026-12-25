/*
 * PlayGarage's service worker: keeps a copy of the whole app on the device, so the games
 * open without internet.
 *
 *  - Saving happens in the background when a page asks for it ("save", see
 *    components/app/AppSetup.js): every page, the scripts, styles and fonts it uses, and
 *    the movie list. After a new release the home page's HTML changes, and the lot is
 *    saved again; files that didn't change aren't downloaded twice.
 *  - Pages come from the network first, so an online player always gets the latest
 *    release. The saved copy is for no internet, or internet too slow to be useful.
 *  - Posters, scene stills and song clips are never saved. Games that need them say so.
 */

const PAGES = "gameadda-pages-v1";
const FILES = "gameadda-files-v1";
const OFFLINE = "/offline";
const DATA = ["/api/hot-and-cold/movies"];
/** Pages no other page's HTML links to. */
const EXTRA_PAGES = [OFFLINE, "/about", "/contact", "/copyright", "/game-night", "/how-to-play", "/privacy", "/games/doodle-derby/how-to-play", "/games/doodle-derby/play", "/games/doodle-derby/settings", "/games/doodle-derby/setup"];
/** The home page as it was when everything was last saved in full. */
const SAVED = "/__saved";
const SLOW_MS = 4000;

self.addEventListener("install", (event) => {
  event.waitUntil(savePage(OFFLINE).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("gameadda-") && k !== PAGES && k !== FILES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "save") event.waitUntil(saveAll().catch(() => {})); // no internet: the next visit tries again
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(page(request, url.pathname));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(file(request));
  else if (DATA.includes(url.pathname)) event.respondWith(data(request, url.pathname));
});

/* ------------------------------------------------------------------ */
/* Answering                                                            */
/* ------------------------------------------------------------------ */

async function page(request, path) {
  const saved = await caches.match(path, { cacheName: PAGES });
  const network = fetch(request);
  try {
    if (!saved) return await network;
    return await Promise.race([network, new Promise((_, reject) => setTimeout(() => reject(new Error("slow")), SLOW_MS))]);
  } catch {
    network.catch(() => {});
    return saved ?? (await caches.match(OFFLINE, { cacheName: PAGES })) ?? Response.error();
  }
}

/** Build files have a hash in their name, so a saved one is never out of date. */
async function file(request) {
  return (await caches.match(request.url, { cacheName: FILES })) ?? fetch(request);
}

async function data(request, path) {
  try {
    const fresh = await fetch(request);
    if (fresh.ok) return fresh;
  } catch {
    // no internet: use the saved copy
  }
  return (await caches.match(path, { cacheName: FILES })) ?? Response.error();
}

/* ------------------------------------------------------------------ */
/* Saving                                                               */
/* ------------------------------------------------------------------ */

let saving = null;
const saveAll = () => (saving ??= saveEverything().finally(() => (saving = null)));

async function saveEverything() {
  const files = await caches.open(FILES);
  const home = await (await get("/")).text();
  if ((await (await files.match(SAVED))?.text()) === home) return;

  const links = [...home.matchAll(/href="(\/games\/[^"?#]+)"/g)].map((m) => m[1]);
  const guides = links.map((path) => path.replace("/games/", "/how-to-play/"));
  const used = new Set([SAVED, ...DATA]);
  const paths = [...new Set([...links, ...guides, ...EXTRA_PAGES, "/"])];
  await inTurn(paths, async (path) => (await savePage(path)).forEach((f) => used.add(f)));
  await inTurn(DATA, async (path) => files.put(path, await get(path)));

  // Everything is in: drop what only the previous release used.
  const pages = await caches.open(PAGES);
  for (const request of await pages.keys()) {
    if (!paths.includes(new URL(request.url).pathname)) await pages.delete(request);
  }
  for (const request of await files.keys()) {
    if (!used.has(new URL(request.url).pathname)) await files.delete(request);
  }
  await files.put(SAVED, new Response(home));
}

/** Save a page after the files it needs, so a saved page always works. Returns those files. */
async function savePage(path) {
  const response = await get(path);
  const html = await response.clone().text();
  const needs = new Set([...html.matchAll(/\/_next\/static\/[^"'\\\s)?]+/g)].map((m) => m[0]));
  for (const css of [...needs].filter((f) => f.endsWith(".css"))) {
    for (const font of fontsIn(await (await saveFile(css)).text(), css)) needs.add(font);
  }
  await inTurn([...needs], saveFile);
  await (await caches.open(PAGES)).put(path, response);
  return needs;
}

async function saveFile(path) {
  const files = await caches.open(FILES);
  const saved = await files.match(path);
  if (saved) return saved;
  const response = await get(path);
  await files.put(path, response.clone());
  return response;
}

/** The Latin fonts of a stylesheet. The others are for alphabets the app doesn't use. */
function fontsIn(css, cssPath) {
  const base = new URL(cssPath, self.location.origin);
  return [...css.matchAll(/@font-face\s*\{[^}]*\}/g)]
    .map((m) => m[0])
    .filter((face) => /unicode-range:\s*U\+(\?\?|0{1,4}-0{0,2}FF)/i.test(face))
    .map((face) => face.match(/url\(["']?([^"')]+)/)?.[1])
    .filter(Boolean)
    .map((url) => new URL(url, base).pathname);
}

async function get(path) {
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok || response.redirected) throw new Error(`${path}: ${response.status}`);
  return response;
}

/** Run `job` on every item, a few at a time: the game being played comes first. */
async function inTurn(items, job) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (queue.length) await job(queue.shift());
    }),
  );
}
