/**
 * Draws the picture shown when someone shares a link (WhatsApp, Messages, X…): one per
 * game, plus the hub and Game Night. Each is made from the live hub, so it has the game's
 * own drawing, colour and title face.
 *
 *   npm run dev          (in another terminal)
 *   npm run previews     (all of them)
 *   npm run previews -- hi-lo twin-hunt
 *
 * Run it after adding a game or changing a drawing, title or colour, and commit the files:
 * app/games/<slug>/opengraph-image.png, which Next turns into the page's og:image.
 * Needs Edge or Chrome installed. SITE=http://… for a server other than localhost:3000.
 */

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SITE = process.env.SITE ?? "http://localhost:3000";
const PORT = 9333;
const only = process.argv.slice(2);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const BROWSERS = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];
const browserPath = BROWSERS.find(existsSync);
if (!browserPath) throw new Error("Edge or Chrome is needed to draw the previews.");
if (!(await fetch(SITE).catch(() => null))?.ok) throw new Error(`Nothing is running at ${SITE}. Start it with "npm run dev".`);

const profile = mkdtempSync(join(tmpdir(), "gameadda-previews-"));
const browser = spawn(browserPath, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

try {
  const page = await openPage();
  await page.send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  // The light colours, also when this computer is in dark mode.
  await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
  await page.send("Page.navigate", { url: SITE });
  for (let i = 0; !(await page.run(`document.querySelectorAll(".hub-card").length > 0 && document.readyState === "complete"`)); i++) {
    if (i > 150) throw new Error("The hub didn't load.");
    await sleep(200);
  }

  const themes = Object.fromEntries((await import("../lib/games/registry.js")).GAMES.map((g) => [g.slug, g.theme]));
  const pictures = [
    { name: "hub", file: "app/opengraph-image.png", alt: "PlayGarage: party games for one screen" },
    { name: "game-night", file: "app/game-night/opengraph-image.png", alt: "Game Night on PlayGarage" },
    ...Object.entries(themes).map(([slug, theme]) => ({ name: slug, slug, theme, file: `app/games/${slug}/opengraph-image.png` })),
  ].filter((p) => !only.length || only.includes(p.name));

  for (const picture of pictures) {
    const title = await page.run(`(${draw})(${JSON.stringify(picture)})`);
    const { data } = await page.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(picture.file, Buffer.from(data, "base64"));
    writeFileSync(picture.file.replace(/\.png$/, ".alt.txt"), picture.alt ?? `${title}, a party game on PlayGarage`);
    console.log(picture.file);
  }
} finally {
  browser.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

/** Runs in the page: covers it with one picture, 1200 × 630. Kept to the middle, as some apps crop to a square. */
async function draw({ name, slug, theme }) {
  document.querySelector("#preview")?.remove();
  const art = (s) => document.querySelector(`.hub-card[href="/games/${s}"] svg`).cloneNode(true);
  document.documentElement.style.cssText = "overflow:hidden;scrollbar-gutter:auto"; // no scrollbar in the picture
  const box = document.createElement("div");
  box.id = "preview";
  box.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;text-align:center";

  const pictures = document.createElement("div");
  const heading = document.createElement("div");
  heading.style.cssText = "line-height:1.05;letter-spacing:-0.02em;white-space:nowrap;font-weight:600;font-synthesis:none";
  const place = (svg, width, tilt = 0) => {
    svg.removeAttribute("class");
    svg.style.cssText = `display:block;width:${width}px;height:auto;transform:rotate(${tilt}deg)`;
    return svg;
  };

  if (slug) {
    const card = document.querySelector(`.hub-card[href="/games/${slug}"]`);
    const hue = [...card.classList].find((c) => c.startsWith("hue-"));
    box.className = `theme-${theme} ${hue}`;
    box.style.background = "var(--hue)";
    box.style.color = "var(--hue-ink)";
    pictures.append(place(art(slug), 400));
    heading.className = "font-title";
    heading.textContent = card.querySelector("h3").textContent;
  } else {
    const night = name === "game-night";
    box.style.background = night ? "#17132e" : "#ffd21f";
    box.style.color = night ? "#ffffff" : "#17132e";
    pictures.style.cssText = "display:flex;gap:22px;align-items:center";
    for (const [i, s] of (night ? ["tune-in", "jumble-rumble", "dumb-charades"] : ["jumble-rumble", "hi-lo", "tune-in"]).entries()) {
      const tile = document.createElement("div");
      tile.className = [...document.querySelector(`.hub-card[href="/games/${s}"]`).classList].find((c) => c.startsWith("hue-"));
      tile.style.cssText = `background:var(--hue);border-radius:26px;padding:16px;transform:rotate(${[-5, 0, 5][i]}deg)`;
      tile.append(place(art(s), 158));
      pictures.append(tile);
    }
    heading.className = "font-display";
    heading.textContent = night ? "Game Night" : "One screen. Everyone plays.";
  }

  const brand = document.createElement("div");
  brand.className = "font-display";
  brand.style.cssText = "margin-top:20px;font-size:34px;font-weight:500";
  brand.textContent = name === "hub" ? "Party games on PlayGarage" : "Play on PlayGarage";

  heading.style.marginTop = slug ? "14px" : "44px";
  box.append(pictures, heading, brand);
  document.body.append(box);
  document.querySelectorAll("nextjs-portal").forEach((n) => n.remove()); // the dev badge

  // As big as fits, up to a limit.
  let size = 104;
  heading.style.fontSize = `${size}px`;
  await document.fonts.load(`600 ${size}px ${getComputedStyle(heading).fontFamily.split(",")[0]}`);
  await document.fonts.ready;
  while (heading.offsetWidth > (slug ? 900 : 1000)) heading.style.fontSize = `${--size}px`;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  return heading.textContent;
}

async function openPage() {
  let target;
  for (let i = 0; !target; i++) {
    if (i > 60) throw new Error("The browser didn't start.");
    await sleep(250);
    target = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" }).then((r) => r.json(), () => null);
  }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  const waiting = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    waiting.get(message.id)?.(message.result ?? {});
    waiting.delete(message.id);
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      waiting.set(++id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result?.value;
  };
  await send("Page.enable");
  return { send, run };
}
