"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ACTIONS, DUEL, FAKES } from "@/lib/games/quick-draw/engine";

/**
 * The draw: the phone lies flat in the middle and each player gets a zone.
 * Players 1–2 sit on the near side (bottom row); players 3–4 across the table
 * (top row, drawn upside down). With two players each gets a whole half.
 * A strip across the middle holds the Start button. With three players the
 * zones stand side by side like a flag, everyone on the same side, and the
 * strip sits along the bottom.
 */
export function DuelScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const { duel, players } = state;
  const armed = duel.status === DUEL.ARMED;
  const signal = useSignal(duel);
  const [near, far] = players.length === 2 ? [[players[0]], [players[1]]] : [players.slice(0, 2), players.slice(2)];
  const compact = players.length > 2;
  const columns = players.length === 3;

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

  const zone = (player, flipped) => (
    <Zone
      key={player.id}
      player={player}
      target={state.settings.target}
      signal={signal}
      duel={duel}
      compact={compact}
      narrow={columns}
      flipped={flipped}
      onTap={tap}
    />
  );

  const strip = (
    <div className="draw-strip relative z-10 flex items-center justify-between gap-2 px-3 py-2">
      <button type="button" className="btn btn-ghost h-10 px-3 text-sm" onClick={() => setConfirmEnd(true)} disabled={armed}>
        End
      </button>
      {armed ? (
        <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-muted">Hands ready</span>
      ) : (
        <button type="button" autoFocus className="btn btn-primary h-12 min-w-40 px-6 text-base" onClick={arm}>
          {state.draws === 0 ? "Start" : "Next draw"}
        </button>
      )}
      <span className="w-16 text-right text-xs font-semibold text-subtle tabular-nums">First to {state.settings.target}</span>
    </div>
  );

  return (
    <div className="draw-arena fixed inset-0 flex flex-col select-none" data-signal={signal}>
      {columns ? (
        <>
          <div className="flex min-h-0 flex-1">{players.map((p) => zone(p, false))}</div>
          {strip}
        </>
      ) : (
        <>
          <div className="flex min-h-0 flex-1">{far.map((p) => zone(p, true))}</div>
          {strip}
          <div className="flex min-h-0 flex-1">{near.map((p) => zone(p, false))}</div>
        </>
      )}

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="Whoever has the most points right now wins."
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

/**
 * "ready" | "wait" | "go" | "point", or "fake-<kind>" while a fake-out shows
 * (see FAKES in the engine). Driven by the draw's timestamps.
 */
function useSignal(duel) {
  // `live` is tagged with the draw it belongs to, so a new draw starts on "wait".
  const [live, setLive] = useState({ key: null, value: "wait" });
  const { status, goAt, decoys } = duel;
  const key = status === DUEL.ARMED ? `${goAt}:${decoys.map((d) => d.at).join(",")}` : null;

  useEffect(() => {
    if (!key) return;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, Math.max(0, ms - Date.now())));
    for (const { at: when, kind } of decoys) {
      if (kind === "buzz") {
        // Feels exactly like green going off; the screen doesn't change.
        at(when, () => navigator.vibrate?.(40));
        continue;
      }
      at(when, () => setLive({ key, value: `fake-${kind}` }));
      at(when + FAKES[kind], () => setLive({ key, value: "wait" }));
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

function Zone({ player, target, signal, duel, compact, narrow, flipped, onTap }) {
  const fouled = duel.fouls.includes(player.id);
  const point = signal === "point" ? duel.point : null;
  const won = point?.winnerId === player.id;
  // A player who jumped early sits the rest of the draw out in red.
  const outcome = fouled && signal !== "ready" ? "foul" : point ? (won ? "won" : "lost") : null;

  let big;
  let small;
  if (outcome === "foul") {
    big = "Too early!";
    small = point ? player.name : "Out this draw";
  } else if (outcome === "won") {
    big = point.reactionMs == null ? "Point!" : `${point.reactionMs} ms`;
    small = point.reactionMs == null ? "Everyone else jumped" : `${player.name} wins the draw`;
  } else if (outcome === "lost") {
    big = "Too slow";
    small = player.name;
  } else if (signal === "ready") {
    big = player.name;
    small = "Thumb ready. Don’t touch yet.";
  } else if (signal === "fake-yellow") {
    big = "Not yet!";
    small = player.name;
  } else if (signal === "fake-red" || signal === "fake-blue" || signal === "fake-teal") {
    // The words lie: only a green screen counts.
    big = "TAP!";
    small = player.name;
  } else if (signal === "go") {
    big = "TAP!";
    small = player.name;
  } else {
    big = "Wait…";
    small = player.name;
  }

  return (
    <button
      type="button"
      className={`draw-half relative flex min-w-0 flex-1 flex-col items-center justify-center gap-2 px-2 text-center ${flipped ? "rotate-180" : ""}`}
      data-outcome={outcome ?? undefined}
      data-compact={compact}
      data-narrow={narrow}
      style={{ "--player": player.color }}
      onPointerDown={(e) => {
        e.preventDefault();
        onTap(player.id);
      }}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`${player.name}: tap`}
    >
      <span className="draw-big font-display font-extrabold leading-none tracking-tight [overflow-wrap:anywhere]">{big}</span>
      <span className="text-sm font-semibold opacity-80">{small}</span>
      <span className="absolute bottom-3 flex flex-wrap justify-center gap-1.5 px-2" aria-label={`${player.score} of ${target} points`}>
        {Array.from({ length: target }, (_, i) => (
          <span key={i} className="draw-pip size-2.5 rounded-full" data-on={i < player.score} />
        ))}
      </span>
      <span className="draw-tag absolute top-3 rounded-full px-2.5 py-0.5 text-xs font-bold" aria-hidden="true">
        {player.score}
      </span>
    </button>
  );
}
