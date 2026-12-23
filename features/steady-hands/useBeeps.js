"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";

/**
 * Two sounds made with Web Audio (no files): a bright double beep for "Pass!"
 * and a low buzz when the marble hits the edge. Phones only allow audio after a
 * tap, so call `unlock()` from the Go button. Vibration goes with them where
 * the device supports it (not on iPhones, hence the sound).
 */
export function useBeeps() {
  const ctxRef = useRef(null);

  const unlock = useCallback(() => {
    if (typeof window === "undefined") return;
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return;
    ctxRef.current ??= new Ctx();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume().catch(() => {});
  }, []);

  const tone = useCallback((freq, at, length, type = "sine", volume = 0.25) => {
    const ctx = ctxRef.current;
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }, []);

  const pass = useCallback(() => {
    tone(1046, 0, 0.12);
    tone(1318, 0.14, 0.18);
    navigator.vibrate?.([60, 40, 60]);
  }, [tone]);

  const fall = useCallback(() => {
    tone(140, 0, 0.5, "sawtooth", 0.3);
    navigator.vibrate?.(350);
  }, [tone]);

  useEffect(() => () => ctxRef.current?.close?.().catch(() => {}), []);

  return useMemo(() => ({ unlock, pass, fall }), [unlock, pass, fall]);
}
