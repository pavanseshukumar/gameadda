"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { XIcon } from "@/components/ui/icons";
import { ACTIONS, TASKS, selectPlayer } from "@/lib/games/finger-tangle/engine";

/** Dot size (px) and how generous a touch counts as "on" it. */
const DOT = 76;
const HIT = DOT * 0.75;

/**
 * The tangle. Every finger that lands on the asked-for dot is remembered by its
 * pointer id; when that pointer lifts, the engine hears which dot let go.
 */
export function PlayScreen({ state, dispatch }) {
  const arenaRef = useRef(null);
  const fingers = useRef(new Map()); // pointerId → dotId
  const [confirmEnd, setConfirmEnd] = useState(false);
  const { task, dots } = state;
  const asker = task ? selectPlayer(state, task.playerId) : null;

  // The asked-for dot shows after a short breather (tagged with its id).
  const [shown, setShown] = useState(null);
  const visible = task && shown === task.dotId;
  useEffect(() => {
    if (!task) return;
    const t = setTimeout(() => setShown(task.dotId), Math.max(0, task.showAt - Date.now()));
    return () => clearTimeout(t);
  }, [task]);

  // Too slow: out.
  const timeout = useEffectEvent(() => dispatch({ type: ACTIONS.TIMEOUT, now: Date.now(), random: Math.random() }));
  useEffect(() => {
    if (!task) return;
    const t = setTimeout(() => timeout(), Math.max(0, task.deadline - Date.now()) + 30);
    return () => clearTimeout(t);
  }, [task]);

  // A buzz for each new ask and each player out.
  const seq = state.lastEvent?.seq;
  const kind = state.lastEvent?.type;
  useEffect(() => {
    if (kind === "out") navigator.vibrate?.(300);
  }, [seq, kind]);
  useEffect(() => {
    if (visible) navigator.vibrate?.(30);
  }, [visible]);

  const onDown = (e) => {
    e.preventDefault();
    if (!task || !visible) return;
    const dot = dots.find((d) => d.id === task.dotId);
    const box = arenaRef.current.getBoundingClientRect();
    const dx = e.clientX - (box.left + dot.x * box.width);
    const dy = e.clientY - (box.top + dot.y * box.height);
    if (Math.hypot(dx, dy) > HIT) return;
    fingers.current.set(e.pointerId, dot.id);
    dispatch({ type: ACTIONS.HOLD, dotId: dot.id, now: Date.now(), random: Math.random() });
  };

  const onUp = (e) => {
    const dotId = fingers.current.get(e.pointerId);
    if (dotId == null) return;
    fingers.current.delete(e.pointerId);
    dispatch({ type: ACTIONS.LIFT, dotId, now: Date.now(), random: Math.random() });
  };

  const out = state.lastOut ? selectPlayer(state, state.lastOut.playerId) : null;
  const windowMs = task ? task.deadline - task.showAt : 0;

  return (
    <div
      ref={arenaRef}
      className="tangle-arena fixed inset-0 select-none overflow-hidden"
      onPointerDown={onDown}
      onPointerUp={onUp}
      // A cancelled touch (the system took it over) isn't a lift: don't knock anyone out for it.
      onPointerCancel={(e) => fingers.current.delete(e.pointerId)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {dots.map((d) => {
        const p = selectPlayer(state, d.playerId);
        const asked = task && d.id === task.dotId;
        if (asked && !visible) return null;
        const leaving = task?.type === TASKS.MOVE && d.id === task.fromDotId;
        return (
          <span
            key={d.id}
            className="tangle-dot absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            data-state={d.held ? (leaving ? "leaving" : "held") : "asked"}
            style={{ left: `${d.x * 100}%`, top: `${d.y * 100}%`, width: DOT, height: DOT, "--player": p.color }}
            aria-hidden="true"
          >
            {asked ? (
              <svg className="absolute inset-[-10px]" viewBox="0 0 100 100" aria-hidden="true">
                <circle
                  key={d.id}
                  cx="50"
                  cy="50"
                  r="46"
                  className="tangle-ring"
                  pathLength="100"
                  style={{ animationDuration: `${windowMs}ms` }}
                />
              </svg>
            ) : null}
          </span>
        );
      })}

      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        {asker ? (
          <p key={task.dotId} className="tangle-banner anim-rise rounded-full px-4 py-2 text-center text-sm font-bold" style={{ "--player": asker.color }}>
            <span className="tangle-name">{asker.name}</span>
            {task.type === TASKS.MOVE ? ": move a finger to the new dot!" : ": finger on your dot!"}
          </p>
        ) : null}
      </div>

      {out ? (
        <p key={state.lastEvent?.seq} className="tangle-out pointer-events-none absolute inset-x-0 bottom-0 mx-auto mb-[max(1rem,env(safe-area-inset-bottom))] w-fit rounded-full px-4 py-2 text-sm font-bold">
          {out.name} is out{state.lastOut.reason === "slow" ? " (too slow)" : " (let go)"}!
        </p>
      ) : null}

      <button
        type="button"
        className="tangle-end absolute bottom-0 right-0 m-3 mb-[max(0.75rem,env(safe-area-inset-bottom))] grid size-10 place-items-center rounded-full"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => setConfirmEnd(true)}
        aria-label="End game"
      >
        <XIcon size={16} strokeWidth={3} />
      </button>
      <p className="sr-only" aria-live="assertive">
        {asker ? `${asker.name}, ${task.type === TASKS.MOVE ? "move a finger to the new dot" : "put a finger on your dot"}` : ""}
      </p>

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="If only one player is left holding, they win. Otherwise nobody does."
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
