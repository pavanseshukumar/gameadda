"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ACTIONS, PEEK_MS, TURN, TWISTS, selectTurnPlayer } from "@/lib/games/stop-at-ten/engine";
import { seconds } from "./format";
import { useTicker } from "./useTicker";

/** One player's go: the hand-over card, then the running (mostly hidden) clock. */
export function TurnScreen({ state, dispatch }) {
  const ticker = useTicker();
  const player = selectTurnPlayer(state);
  const running = state.turn.status === TURN.RUNNING;

  const start = () => {
    ticker.unlock();
    dispatch({ type: ACTIONS.START_TURN, now: Date.now() });
  };

  return running ? (
    <RunningClock key={state.turn.startedAt} state={state} dispatch={dispatch} ticker={ticker} />
  ) : (
    <ReadyCard state={state} player={player} dispatch={dispatch} onStart={start} />
  );
}

function ReadyCard({ state, player, dispatch, onStart }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const { current, settings, round, stops, players } = state;
  const twist = TWISTS[current.twist];
  const solo = players.length === 1;
  const done = new Set(stops.map((s) => s.playerId));

  return (
    <GameShell teamColor={player.color} right={<EndGameButton onClick={() => setConfirmEnd(true)} />}>
      <section className="flex flex-1 flex-col items-center justify-center gap-6 py-4 text-center">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          Round {round} of {settings.rounds}
        </p>
        <h1 className="anim-rise font-display text-[clamp(2rem,9vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight">
          {solo ? (
            "Your go"
          ) : (
            <>
              {stops.length ? "Pass to " : ""}
              <span style={{ color: player.color }}>{player.name}</span>
              {stops.length ? "" : ", you’re first"}
            </>
          )}
        </h1>

        <div className="watch-face anim-rise w-full max-w-sm rounded-[2rem] px-6 py-6" style={{ animationDelay: "80ms" }}>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-70">Stop at</p>
          <p className="watch-digits mt-1 text-[clamp(3.5rem,18vw,5.5rem)] leading-none">{seconds(current.targetMs)}</p>
          <p className="mt-1 text-sm font-semibold opacity-70">seconds</p>
        </div>

        <div className="card anim-rise w-full max-w-sm rounded-[1.5rem] px-5 py-4 text-left" style={{ animationDelay: "140ms" }}>
          <p className="font-display text-lg font-bold">
            <span className="watch-twist mr-2 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider">Twist</span>
            {twist.label}
          </p>
          <p className="mt-1 text-sm text-muted">{twist.note}</p>
          {current.twist === "tick" ? <p className="mt-1 text-xs text-subtle">Turn your sound up for this one.</p> : null}
        </div>

        {!solo ? (
          <ul className="flex flex-wrap justify-center gap-1.5" aria-label="This round">
            {players.map((p) => (
              <li
                key={p.id}
                className="rounded-full px-2.5 py-1 text-xs font-bold"
                style={{ background: done.has(p.id) ? p.color : "var(--well)", color: done.has(p.id) ? "#fff" : "var(--fg-muted)" }}
              >
                {done.has(p.id) ? "✓ " : ""}
                {p.name}
              </li>
            ))}
          </ul>
        ) : null}
        {stops.length && !solo ? <p className="-mt-3 text-sm text-muted">Locked in. Times are revealed when everyone has gone.</p> : null}
      </section>

      <div className="dock">
        <button type="button" autoFocus className="btn btn-primary h-16 w-full text-lg" onClick={onStart}>
          Start the clock
        </button>
        <p className="mt-2 text-center text-xs text-subtle">Then tap anywhere to stop.</p>
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="The scores so far stand. This round won’t count."
        confirmLabel="End game"
        tone="danger"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}

/** The whole screen is the stop button. What it shows depends on the twist. */
function RunningClock({ state, dispatch, ticker }) {
  const digitsRef = useRef(null);
  const { current, turn } = state;
  const { twist, speed, seed } = current;
  const showsClock = twist === "peek" || twist === "liar";

  const stop = () => {
    ticker.stop();
    dispatch({ type: ACTIONS.STOP, now: Date.now() });
  };

  // The clock (for the first few seconds), drawn straight into the DOM each frame.
  useEffect(() => {
    if (!showsClock) return;
    let frame;
    const draw = () => {
      const elapsed = Date.now() - turn.startedAt;
      const el = digitsRef.current;
      if (el) {
        if (elapsed < PEEK_MS) {
          el.textContent = seconds(elapsed * speed);
          el.dataset.hidden = "false";
        } else {
          el.textContent = "?.??";
          el.dataset.hidden = "true";
        }
      }
      if (elapsed < PEEK_MS + 100) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [showsClock, speed, turn.startedAt]);

  useEffect(() => {
    if (twist !== "tick") return;
    ticker.start(seed);
    return () => ticker.stop();
  }, [twist, seed, ticker]);

  // Hidden mid-turn: that go doesn't count.
  const cancel = useEffectEvent(() => {
    ticker.stop();
    dispatch({ type: ACTIONS.CANCEL });
  });
  useEffect(() => {
    const onVisibility = () => document.visibilityState === "hidden" && cancel();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <button
      type="button"
      className="watch-run fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 px-6 text-center select-none"
      data-twist={twist}
      onPointerDown={(e) => {
        e.preventDefault();
        stop();
      }}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          stop();
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
      autoFocus
      aria-label="Stop the clock"
    >
      {twist === "dark" ? (
        <span className="text-xs font-semibold opacity-30">Tap anywhere to stop</span>
      ) : (
        <>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] opacity-70">Stop at {seconds(current.targetMs)}</span>
          <span ref={digitsRef} className="watch-digits text-[clamp(4.5rem,26vw,9rem)] leading-none" data-hidden={showsClock ? "false" : "true"}>
            {showsClock ? "0.00" : "?.??"}
          </span>
          <span className="font-display text-xl font-bold">{twist === "tick" ? "Ignore the ticking…" : "Tap anywhere to stop"}</span>
        </>
      )}
    </button>
  );
}
