"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ACTIONS, DECOY_MS, DUEL, selectMatch, selectPlayer, winsNeeded } from "@/lib/games/quick-draw/engine";

/**
 * The duel: the phone lies flat between two players. The top half belongs to the
 * player across the table and is drawn upside down; the bottom half to the one
 * nearest. A strip across the middle holds the score and the Start button.
 */
export function DuelScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const match = selectMatch(state);
  const top = selectPlayer(state, match.a);
  const bottom = selectPlayer(state, match.b);
  const { duel } = state;
  const armed = duel.status === DUEL.ARMED;
  const signal = useSignal(duel);
  const need = winsNeeded(state.settings);

  const arm = () => dispatch({ type: ACTIONS.ARM, now: Date.now(), random: Math.random() });
  const tap = (playerId) => {
    if (armed) dispatch({ type: ACTIONS.TAP, playerId, now: Date.now() });
  };

  // Hidden mid-wait: call the draw off rather than let it fire unseen.
  const cancelIfArmed = useEffectEvent(() => {
    if (armed) dispatch({ type: ACTIONS.CANCEL });
  });
  useEffect(() => {
    const onVisibility = () => document.visibilityState === "hidden" && cancelIfArmed();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const firstDraw = duel.status === DUEL.READY && match.winsA + match.winsB === 0;

  return (
    <div className="draw-arena fixed inset-0 flex flex-col select-none" data-signal={signal}>
      <Half player={top} wins={match.winsA} need={need} signal={signal} duel={duel} onTap={() => tap(top.id)} flipped />

      <div className="draw-strip relative z-10 flex items-center justify-between gap-2 px-3 py-2">
        <button type="button" className="btn btn-ghost h-10 px-3 text-sm" onClick={() => setConfirmEnd(true)} disabled={armed}>
          End
        </button>
        {armed ? (
          <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-muted">
            {state.round > 1 ? `Round ${state.round}` : "Hands ready"}
          </span>
        ) : (
          <button type="button" autoFocus className="btn btn-primary h-12 min-w-40 px-6 text-base" onClick={arm}>
            {firstDraw ? "Start" : "Next draw"}
          </button>
        )}
        <span className="w-14 text-right text-xs font-semibold text-subtle tabular-nums">
          {state.settings.bestOf === 1 ? "1 tap" : `Bo${state.settings.bestOf}`}
        </span>
      </div>

      <Half player={bottom} wins={match.winsB} need={need} signal={signal} duel={duel} onTap={() => tap(bottom.id)} />

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="The knockout stops here and nobody is crowned."
        confirmLabel="End game"
        tone="danger"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </div>
  );
}

/** "ready" | "wait" | "decoy" | "go" | "point", driven by the duel's timestamps. */
function useSignal(duel) {
  // `live` is tagged with the draw it belongs to, so a new draw starts on "wait".
  const [live, setLive] = useState({ key: null, value: "wait" });
  const { status, goAt, decoys } = duel;
  const key = status === DUEL.ARMED ? `${goAt}:${decoys.join(",")}` : null;

  useEffect(() => {
    if (!key) return;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, Math.max(0, ms - Date.now())));
    for (const d of decoys) {
      at(d, () => setLive({ key, value: "decoy" }));
      at(d + DECOY_MS, () => setLive({ key, value: "wait" }));
    }
    at(goAt, () => {
      setLive({ key, value: "go" });
      navigator.vibrate?.(40);
    });
    return () => timers.forEach(clearTimeout);
  }, [key, goAt, decoys]);

  if (status === DUEL.READY) return "ready";
  if (status === DUEL.POINT) return "point";
  return live.key === key ? live.value : "wait";
}

function Half({ player, wins, need, signal, duel, onTap, flipped = false }) {
  const point = signal === "point" ? duel.point : null;
  const won = point?.winnerId === player.id;
  const fouled = point?.foulId === player.id;
  const outcome = point ? (won ? "won" : fouled ? "foul" : "lost") : null;

  let big;
  let small;
  if (signal === "ready") {
    big = player.name;
    small = "Thumb ready. Don’t touch yet.";
  } else if (signal === "wait") {
    big = "Wait…";
    small = player.name;
  } else if (signal === "decoy") {
    big = "Not yet!";
    small = player.name;
  } else if (signal === "go") {
    big = "TAP!";
    small = player.name;
  } else if (outcome === "won") {
    big = point.reactionMs == null ? "Point!" : `${point.reactionMs} ms`;
    small = point.reactionMs == null ? "They jumped the gun" : `${player.name} wins the draw`;
  } else if (outcome === "foul") {
    big = "Too early!";
    small = "Point to the other side";
  } else {
    big = "Too slow";
    small = player.name;
  }

  return (
    <button
      type="button"
      className={`draw-half relative flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center ${flipped ? "rotate-180" : ""}`}
      data-outcome={outcome ?? undefined}
      style={{ "--player": player.color }}
      onPointerDown={(e) => {
        e.preventDefault();
        onTap();
      }}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`${player.name}: tap`}
    >
      <span className="draw-big font-display font-extrabold leading-none tracking-tight">{big}</span>
      <span className="text-sm font-semibold opacity-80">{small}</span>
      <span className="absolute bottom-3 flex gap-1.5" aria-label={`${wins} of ${need} wins`}>
        {Array.from({ length: need }, (_, i) => (
          <span key={i} className="draw-pip size-3 rounded-full" data-on={i < wins} />
        ))}
      </span>
    </button>
  );
}
