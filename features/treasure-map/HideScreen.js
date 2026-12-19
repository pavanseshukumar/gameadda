"use client";

import { useEffect, useEffectEvent } from "react";
import { ACTIONS, selectPlayer } from "@/lib/games/treasure-map/engine";
import { clock } from "./Scores";
import { useNow } from "./useNow";

/** The hider's countdown. When it runs out the horn sounds and the hunt is on. */
export function HideScreen({ state, dispatch, sound }) {
  const now = useNow();
  const hider = selectPlayer(state, state.hiderId);
  const left = state.hideEndsAt - now;

  const startHunt = () => {
    sound.horn();
    dispatch({ type: ACTIONS.START_HUNT, now: Date.now() });
  };
  const onTimeUp = useEffectEvent(startHunt);
  useEffect(() => {
    const t = setTimeout(() => onTimeUp(), Math.max(0, state.hideEndsAt - Date.now()));
    return () => clearTimeout(t);
  }, [state.hideEndsAt]);

  return (
    <div className="map-night fixed inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-70">{hider.name} is hiding it</p>
      <p className="map-clock text-[clamp(4.5rem,24vw,8rem)] leading-none tabular-nums" aria-live="off">
        {clock(left)}
      </p>
      <p className="max-w-xs text-base font-semibold opacity-80">No peeking! The horn sounds when it’s time to hunt.</p>
      <button type="button" className="map-ghost mt-2 h-12 rounded-full px-5 text-sm font-semibold" onClick={startHunt}>
        Hidden. Start the hunt now
      </button>
    </div>
  );
}
