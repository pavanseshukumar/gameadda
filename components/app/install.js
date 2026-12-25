/**
 * Can PlayGarage be installed from here, and how?
 *  - "prompt": the browser offered its own install window (Chrome, Edge, Samsung…)
 *  - "ios": iPhone or iPad, where it's done by hand from the Share menu
 *  - null: already installed, or the browser can't
 */

let offered = null;
let installed = false;
const listeners = new Set();
const changed = () => listeners.forEach((listener) => listener());

/** Started once, by AppSetup, so the browser's offer isn't missed on another page. */
export function watchInstall() {
  const onOffer = (event) => {
    event.preventDefault(); // no banner over a game; the hub has a button
    offered = event;
    changed();
  };
  const onInstalled = () => {
    offered = null;
    installed = true;
    changed();
  };
  window.addEventListener("beforeinstallprompt", onOffer);
  window.addEventListener("appinstalled", onInstalled);
  return () => {
    window.removeEventListener("beforeinstallprompt", onOffer);
    window.removeEventListener("appinstalled", onInstalled);
  };
}

export function subscribeInstall(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function installWay() {
  if (installed || window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) return null;
  if (offered) return "prompt";
  // iPads say they're Macs; only the touch screen gives them away.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios ? "ios" : null;
}

export async function promptInstall() {
  const event = offered;
  if (!event) return;
  offered = null; // the browser allows one use per offer
  await event.prompt();
  changed();
}
