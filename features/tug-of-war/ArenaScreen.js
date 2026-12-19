"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { XIcon } from "@/components/ui/icons";
import { ACTIONS, PHASES, ropeLength, winsNeeded } from "@/lib/games/tug-of-war/engine";

/** How far the knot travels from the middle to a line, as a share of half the screen. */
const REACH = 0.62;

/**
 * The tug. The bottom half belongs to side 1, the top half (upside down) to
 * side 2. Taps are counted here, and the knot and rope are moved straight in the
 * DOM; the engine hears only who won.
 */
export function ArenaScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const knotRef = useRef(null);
  const ropeRef = useRef(null);
  const tally = useRef({ a: 0, b: 0, done: false });
  const [a, b] = state.sides;
  const pulling = state.phase === PHASES.PULL;
  const rope = ropeLength(state.settings);

  // The countdown, then PULL! (tagged with the pull it belongs to).
  const [go, setGo] = useState(null);
  const live = pulling && go === state.goAt;
  const [count, setCount] = useState({ goAt: null, n: 3 });
  const shownCount = count.goAt === state.goAt ? count.n : 3;
  useEffect(() => {
    if (!pulling) return;
    const timers = [1, 2].map((i) => setTimeout(() => setCount({ goAt: state.goAt, n: 3 - i }), i * 1000 - (Date.now() - (state.goAt - 3000))));
    timers.push(setTimeout(() => setGo(state.goAt), Math.max(0, state.goAt - Date.now())));
    return () => timers.forEach(clearTimeout);
  }, [pulling, state.goAt]);

  // A fresh rope for every pull.
  const reset = useEffectEvent(() => {
    tally.current = { a: 0, b: 0, done: false };
    draw(0);
  });
  useEffect(() => reset(), [state.goAt]);

  function draw(net) {
    const half = window.innerHeight / 2;
    const y = (net / rope) * half * REACH;
    if (knotRef.current) knotRef.current.style.transform = `translate(-50%, calc(-50% + ${y}px))`;
    if (ropeRef.current) ropeRef.current.style.backgroundPositionY = `${y}px`;
  }

  const won = (sideId) => {
    navigator.vibrate?.([120, 60, 220]);
    const t = tally.current;
    dispatch({ type: ACTIONS.WIN, sideId, now: Date.now(), taps: [t.a, t.b] });
  };

  const pull = (side) => {
    const t = tally.current;
    if (!live || t.done) return;
    t[side] += 1;
    const net = t.a - t.b;
    draw(net);
    if (Math.abs(net) >= rope) {
      t.done = true;
      won(net > 0 ? a.id : b.id);
    }
  };

  // Hidden mid-pull: call it off.
  const cancel = useEffectEvent(() => {
    if (state.phase === PHASES.PULL) dispatch({ type: ACTIONS.CANCEL });
  });
  useEffect(() => {
    const onVisibility = () => document.visibilityState === "hidden" && cancel();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const pullA = () => pull("a");
  const pullB = () => pull("b");
  const begin = () => dispatch({ type: ACTIONS.BEGIN, now: Date.now() });
  const winner = state.phase === PHASES.POINT ? state.last?.winnerId : null;

  return (
    <div className="tug-arena fixed inset-0 flex flex-col select-none" data-live={live}>
      <Half side={b} flipped onPull={pullB} winner={winner} />
      <Half side={a} onPull={pullA} winner={winner} />

      {/* The rope down the middle, the two lines, and the knot. */}
      <div ref={ropeRef} className="tug-rope pointer-events-none absolute inset-y-0 left-1/2 w-5 -translate-x-1/2" aria-hidden="true" />
      <div className="tug-line pointer-events-none absolute inset-x-0" style={{ top: `${50 - 50 * REACH}%`, "--side": b.color }} aria-hidden="true" />
      <div className="tug-line pointer-events-none absolute inset-x-0" style={{ top: `${50 + 50 * REACH}%`, "--side": a.color }} aria-hidden="true" />
      <div ref={knotRef} className="tug-knot pointer-events-none absolute left-1/2 top-1/2 size-9 rounded-full" aria-hidden="true" />

      {/* The words sit above the rope so it never cuts through them. */}
      <div className="pointer-events-none absolute inset-0 flex flex-col" aria-hidden="true">
        <Label side={b} flipped live={live} pulling={pulling} count={shownCount} winner={winner} need={winsNeeded(state.settings)} />
        <Label side={a} live={live} pulling={pulling} count={shownCount} winner={winner} need={winsNeeded(state.settings)} />
      </div>

      {!pulling ? (
        <div className="tug-hub absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-[1.75rem] px-5 py-4 text-center">
          <p className="font-display text-sm font-bold tabular-nums">
            <span style={{ color: a.color }}>{a.wins}</span> – <span style={{ color: b.color }}>{b.wins}</span>
            <span className="ml-2 text-xs font-semibold text-subtle">first to {winsNeeded(state.settings)}</span>
          </p>
          <button type="button" autoFocus className="btn btn-primary h-12 min-w-40 px-6 text-base" onClick={begin}>
            {state.round === 0 ? "Start" : "Next round"}
          </button>
          <button type="button" className="tug-end absolute -right-2 -top-2 grid size-9 place-items-center rounded-full" onClick={() => setConfirmEnd(true)} aria-label="End game">
            <XIcon size={16} strokeWidth={3} />
          </button>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="Whoever has won more rounds wins."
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

function Half({ side, flipped = false, onPull, winner }) {
  return (
    <button
      type="button"
      className={`tug-half relative min-h-0 flex-1 ${flipped ? "rotate-180" : ""}`}
      style={{ "--side": side.color }}
      data-outcome={winner ? (winner === side.id ? "won" : "lost") : undefined}
      onPointerDown={(e) => {
        e.preventDefault();
        onPull();
      }}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`${side.name}: pull`}
    />
  );
}

function Label({ side, flipped = false, live, pulling, count, winner, need }) {
  let big;
  let small = side.name;
  if (winner) {
    big = winner === side.id ? "Round won!" : "Pulled over";
  } else if (live) {
    big = "TAP!";
  } else if (pulling) {
    big = String(count);
    small = "Get ready…";
  } else {
    big = side.name;
    small = "Thumbs ready";
  }
  const won = winner === side.id;
  const lost = winner && !won;
  return (
    <div
      className={`relative flex min-h-0 flex-1 flex-col items-center justify-center gap-1 px-4 text-center ${flipped ? "rotate-180" : ""}`}
      style={{ color: won ? "#fff" : lost ? "#73604a" : `color-mix(in oklab, ${side.color} 70%, #231a10)` }}
    >
      <span className="absolute bottom-[12%] flex gap-1.5">
        {Array.from({ length: need }, (_, i) => (
          <span key={i} className="tug-pip size-3 rounded-full" data-on={i < side.wins} />
        ))}
      </span>
      <span className="tug-big font-display font-extrabold leading-none">{big}</span>
      <span className="text-sm font-semibold opacity-80">{small}</span>
    </div>
  );
}
