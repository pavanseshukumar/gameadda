"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { ACTIONS, selectSeekers } from "@/lib/games/treasure-map/engine";
import { clock } from "./Scores";
import { useNow } from "./useNow";

/**
 * How the phone chirps: the gap between chirps (ms) and how loud (0–1), each
 * picked at random per chirp. In the last FINAL_MS the chirps come twice as often.
 */
const CHIRPS = {
  easy: { gap: [2500, 4500], volume: [0.7, 1] },
  normal: { gap: [3500, 7000], volume: [0.25, 1] },
  hard: { gap: [5000, 10000], volume: [0.06, 0.9] },
};
const FINAL_MS = 20000;
const between = ([lo, hi]) => lo + Math.random() * (hi - lo);

/** The hunt: a dim screen (it's hidden, after all), chirps, and a big Found it! button. */
export function HuntScreen({ state, dispatch, sound }) {
  const now = useNow();
  const [picking, setPicking] = useState(false);
  // Set when a chirp couldn't play (e.g. after a reload: audio needs a tap first).
  const [muted, setMuted] = useState(false);
  const left = state.huntEndsAt - now;
  const seekers = selectSeekers(state);

  // Chirp, wait a random while, chirp again.
  useEffect(() => {
    const style = CHIRPS[state.settings.chirps] ?? CHIRPS.normal;
    let timer;
    const next = () => {
      const remaining = state.huntEndsAt - Date.now();
      if (remaining <= 0) return;
      if (sound.running()) {
        sound.chirp(between(style.volume));
        setMuted(false);
      } else setMuted(true);
      const gap = between(style.gap) * (remaining < FINAL_MS ? 0.5 : 1);
      timer = setTimeout(next, gap);
    };
    // First chirp soon after the horn.
    timer = setTimeout(next, 1500);
    return () => clearTimeout(timer);
  }, [state.huntEndsAt, state.settings.chirps, sound]);

  const timeUp = useEffectEvent(() => dispatch({ type: ACTIONS.TIME_UP, now: Date.now() }));
  useEffect(() => {
    const t = setTimeout(timeUp, Math.max(0, state.huntEndsAt - Date.now()) + 50);
    return () => clearTimeout(t);
  }, [state.huntEndsAt]);

  const found = (e) => {
    sound.fanfare();
    navigator.vibrate?.([100, 60, 100]);
    dispatch({ type: ACTIONS.FOUND, finderId: e.currentTarget.dataset.player, now: Date.now() });
  };

  return (
    <div className="map-night fixed inset-0 flex flex-col items-center px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-60">The hunt is on</p>
      <p className="map-clock mt-1 text-5xl tabular-nums" data-low={left < FINAL_MS}>
        {clock(left)}
      </p>

      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        {picking ? (
          <div className="w-full max-w-sm">
            <p className="font-display text-2xl font-bold">Who found it?</p>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {seekers.map((p) => (
                <li key={p.id}>
                  <button type="button" className="map-pick h-14 w-full rounded-2xl px-3 font-bold" style={{ "--player": p.color }} data-player={p.id} onClick={found}>
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="mt-4 text-sm font-semibold opacity-70 underline underline-offset-4" onClick={() => setPicking(false)}>
              Oops, not found yet
            </button>
          </div>
        ) : (
          <button type="button" autoFocus className="map-found grid size-56 place-items-center rounded-full font-display text-3xl font-extrabold" onClick={() => setPicking(true)}>
            Found it!
          </button>
        )}
      </div>

      {muted ? (
        <button
          type="button"
          className="map-ghost rounded-2xl px-4 py-3 text-sm font-semibold"
          onClick={() => {
            sound.unlock();
            sound.keepAwake(true);
            setMuted(false);
          }}
        >
          The chirps are off. Tap here to turn them back on.
        </button>
      ) : (
        <p className="text-sm opacity-50">Listen… loud doesn’t always mean close.</p>
      )}
    </div>
  );
}
