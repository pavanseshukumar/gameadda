"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Bomb sounds made on the fly with Web Audio (no files): a short tick, and a
 * noisy bang for the explosion. Phones only allow audio after a tap, so call
 * `unlock()` from the button that lights the fuse. Vibration goes with them
 * where the device supports it.
 */
export function useBombSound(enabled) {
  const ctxRef = useRef(null);

  const unlock = useCallback(() => {
    if (!enabled || typeof window === "undefined") return;
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return;
    ctxRef.current ??= new Ctx();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume().catch(() => {});
  }, [enabled]);

  useEffect(() => () => ctxRef.current?.close?.().catch(() => {}), []);

  /** One tick; `heat` 0–1 raises the pitch and buzzes the phone near the end. */
  const tick = useCallback(
    (heat = 0, buzz = false) => {
      const ctx = ctxRef.current;
      if (enabled && ctx && ctx.state === "running") {
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(880 + heat * 700, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.07);
      }
      if (enabled && buzz) navigator.vibrate?.(25);
    },
    [enabled],
  );

  const boom = useCallback(() => {
    const ctx = ctxRef.current;
    if (enabled && ctx && ctx.state === "running") {
      const t = ctx.currentTime;
      const length = Math.floor(ctx.sampleRate * 1.2);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1800, t);
      filter.frequency.exponentialRampToValueAtTime(120, t + 1.1);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.9, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(t);
      // A low thump under the noise.
      const osc = ctx.createOscillator();
      const thump = ctx.createGain();
      osc.frequency.setValueAtTime(120, t);
      osc.frequency.exponentialRampToValueAtTime(35, t + 0.5);
      thump.gain.setValueAtTime(0.8, t);
      thump.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(thump).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    }
    if (enabled) navigator.vibrate?.([250, 80, 450]);
  }, [enabled]);

  return { unlock, tick, boom };
}
