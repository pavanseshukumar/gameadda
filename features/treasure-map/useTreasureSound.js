"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";

/**
 * Treasure Map's sounds, made with Web Audio (no files): a bird-like chirp
 * (at any volume, so it can sound near or far), a horn when the hunt starts,
 * a fanfare when it's found, and a "here I am" beep when time's up. Phones only
 * allow audio after a tap, so call `unlock()` from a button. `running()` says
 * whether sound can play right now (after a reload it needs a tap again).
 *
 * It also keeps the screen awake while the phone is hidden (Screen Wake Lock),
 * since a phone that dozes off stops chirping.
 */
export function useTreasureSound() {
  const ctxRef = useRef(null);
  const lockRef = useRef(null);
  const wantLock = useRef(false);

  const unlock = useCallback(() => {
    if (typeof window === "undefined") return;
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return;
    ctxRef.current ??= new Ctx();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume().catch(() => {});
  }, []);

  const running = useCallback(() => ctxRef.current?.state === "running", []);

  const sweep = useCallback((from, to, at, length, volume, type = "sine") => {
    const ctx = ctxRef.current;
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }, []);

  /** Two quick rising tweets; `volume` 0–1. */
  const chirp = useCallback(
    (volume) => {
      const v = 0.6 * volume;
      sweep(2200, 3600, 0, 0.09, v);
      sweep(2400, 3900, 0.13, 0.11, v);
    },
    [sweep],
  );

  const horn = useCallback(() => {
    sweep(330, 340, 0, 0.35, 0.5, "sawtooth");
    sweep(440, 450, 0.38, 0.6, 0.5, "sawtooth");
    navigator.vibrate?.([200, 100, 400]);
  }, [sweep]);

  const fanfare = useCallback(() => {
    [523, 659, 784, 1046].forEach((f, i) => sweep(f, f * 1.01, i * 0.12, i === 3 ? 0.5 : 0.14, 0.4, "triangle"));
  }, [sweep]);

  const beacon = useCallback(() => {
    sweep(880, 900, 0, 0.18, 0.6, "square");
    sweep(880, 900, 0.25, 0.18, 0.6, "square");
  }, [sweep]);

  const requestLock = useCallback(async () => {
    try {
      if (!navigator.wakeLock || document.visibilityState !== "visible") return;
      lockRef.current = await navigator.wakeLock.request("screen");
    } catch {
      // Not allowed or not supported: carry on without it.
    }
  }, []);

  /** Keep the screen on (`true`) or let it sleep again (`false`). */
  const keepAwake = useCallback(
    (on) => {
      wantLock.current = on;
      if (on) requestLock();
      else {
        lockRef.current?.release?.().catch(() => {});
        lockRef.current = null;
      }
    },
    [requestLock],
  );

  useEffect(() => {
    // The lock drops whenever the page is hidden; take it back on return.
    const onVisibility = () => {
      if (document.visibilityState === "visible" && wantLock.current) requestLock();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      lockRef.current?.release?.().catch(() => {});
      ctxRef.current?.close?.().catch(() => {});
    };
  }, [requestLock]);

  return useMemo(() => ({ unlock, running, chirp, horn, fanfare, beacon, keepAwake }), [unlock, running, chirp, horn, fanfare, beacon, keepAwake]);
}
