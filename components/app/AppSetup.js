"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { watchInstall } from "./install";
import { watchMode } from "./mode";

/** A phone left alone this long may go to sleep as usual. */
const IDLE_MS = 15 * 60_000;

/** App-wide behaviour with nothing to see: light or dark, offline copy, install offer, and a screen that stays on during a game. */
export function AppSetup() {
  const inGame = /^\/games\/./.test(usePathname() ?? "");

  useEffect(() => watchInstall(), []);

  // Before paint: in development React clears what the script in <head> set.
  useLayoutEffect(() => watchMode(), []);

  // For styling: `html[data-offline]` shows which games need internet.
  useEffect(() => {
    const update = () => document.documentElement.toggleAttribute("data-offline", !navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // Not in development, where saved files would hide your changes.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const save = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
        const { active } = await navigator.serviceWorker.ready;
        if (!navigator.connection?.saveData) active.postMessage("save");
      } catch {
        // Private windows can refuse. Everything still works online.
      }
    };
    // Once the page has settled, so saving never slows down opening it.
    const timer = setTimeout(save, 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!inGame || !("wakeLock" in navigator)) return;
    let lock = null;
    let idle = null;
    let stopped = false;
    const release = () => {
      lock?.release().catch(() => {});
      lock = null;
    };
    const keepOn = async () => {
      clearTimeout(idle);
      idle = setTimeout(release, IDLE_MS);
      // The browser drops the lock itself whenever the page is hidden.
      if ((lock && !lock.released) || document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (stopped || (lock && !lock.released)) next.release().catch(() => {});
        else lock = next;
      } catch {
        // Low battery, or not allowed: the screen dims as usual.
      }
    };
    keepOn();
    document.addEventListener("visibilitychange", keepOn);
    document.addEventListener("pointerdown", keepOn);
    document.addEventListener("keydown", keepOn);
    return () => {
      stopped = true;
      clearTimeout(idle);
      release();
      document.removeEventListener("visibilitychange", keepOn);
      document.removeEventListener("pointerdown", keepOn);
      document.removeEventListener("keydown", keepOn);
    };
  }, [inGame]);

  return null;
}
