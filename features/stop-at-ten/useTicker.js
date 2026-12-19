"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { createRandom } from "@/lib/games/core/shuffle";

/**
 * Sound for the off-beat twist, made with Web Audio (no files). Phones only
 * allow audio after a tap, so call `unlock()` from the Start button. `start(seed)`
 * plays ticks that are close to a second apart but not quite, and wander a bit;
 * the seed makes the pattern the same for everyone in the round.
 */
export function useTicker() {
  const ctxRef = useRef(null);
  const timerRef = useRef(null);

  const unlock = useCallback(() => {
    if (typeof window === "undefined") return;
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return;
    ctxRef.current ??= new Ctx();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume().catch(() => {});
  }, []);

  const click = useCallback((pitch) => {
    const ctx = ctxRef.current;
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  }, []);

  const stop = useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const start = useCallback(
    (seed) => {
      stop();
      const rand = createRandom(seed);
      // Either a bit quick or a bit slow, and it drifts.
      let beat = rand() < 0.5 ? 780 + rand() * 90 : 1130 + rand() * 120;
      let n = 0;
      const next = () => {
        click(n % 4 === 0 ? 1400 : 1000);
        n += 1;
        beat *= 0.97 + rand() * 0.06;
        timerRef.current = setTimeout(next, beat * (0.92 + rand() * 0.16));
      };
      timerRef.current = setTimeout(next, beat);
    },
    [click, stop],
  );

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
      ctxRef.current?.close?.().catch(() => {});
    },
    [],
  );

  return useMemo(() => ({ unlock, start, stop }), [unlock, start, stop]);
}
