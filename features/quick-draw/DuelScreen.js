"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ACTIONS, DUEL, FAKES } from "@/lib/games/quick-draw/engine";

/**
 * The draw: the phone lies flat in the middle of the table and each player
 * gets a zone. Two players face each other, a half each, with the Start strip
 * between them. Three or four players get slices of a pie around a round hub
 * that holds the Start button, each slice's words turned to face its player.
 */
export function DuelScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const { duel, players } = state;
  const armed = duel.status === DUEL.ARMED;
  const signal = useSignal(duel);
  const pie = players.length > 2;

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

  const common = { target: state.settings.target, signal, duel, onTap: tap };
  const startLabel = state.draws === 0 ? "Start" : "Next draw";
  const endButton = (
    <button type="button" className="btn btn-ghost h-10 px-3 text-sm" onClick={() => setConfirmEnd(true)} disabled={armed}>
      End
    </button>
  );

  return (
    <div className="draw-arena fixed inset-0 flex flex-col select-none" data-signal={signal}>
      {pie ? (
        <PieArena players={players} common={common} onEnd={armed ? null : () => setConfirmEnd(true)}>
          {armed ? (
            <span className="font-display text-xs font-bold uppercase leading-relaxed tracking-[0.2em] text-muted">
              Hands
              <br />
              ready
            </span>
          ) : (
            <button type="button" autoFocus className="draw-hub-go font-display" onClick={arm}>
              {startLabel}
            </button>
          )}
        </PieArena>
      ) : (
        <>
          <div className="flex min-h-0 flex-1">
            <Zone player={players[1]} flipped {...common} />
          </div>
          <div className="draw-strip relative z-10 flex items-center justify-between gap-2 px-3 py-2">
            {endButton}
            {armed ? (
              <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-muted">Hands ready</span>
            ) : (
              <button type="button" autoFocus className="btn btn-primary h-12 min-w-40 px-6 text-base" onClick={arm}>
                {startLabel}
              </button>
            )}
            <span className="w-16 text-right text-xs font-semibold text-subtle tabular-nums">First to {state.settings.target}</span>
          </div>
          <div className="flex min-h-0 flex-1">
            <Zone player={players[0]} {...common} />
          </div>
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

/* ---------- Pie layout (3–4 players) ---------- */

const subscribeResize = (cb) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};
const viewportSnapshot = () => `${window.innerWidth}x${window.innerHeight}`;
const serverViewport = () => "390x844";

function useViewport() {
  const [w, h] = useSyncExternalStore(subscribeResize, viewportSnapshot, serverViewport).split("x").map(Number);
  return { w, h };
}

/**
 * Slices of the screen, all meeting at its centre and all the same size.
 * Four: the two diagonals, so players sit at the four edges (seated clockwise
 * from the bottom). Three: a Y; the bottom slice runs up both sides to 5/6 of
 * the height, which makes all three exactly a third.
 */
function pieSlices(n, w, h) {
  const c = [w / 2, h / 2];
  const TL = [0, 0], TR = [w, 0], BR = [w, h], BL = [0, h];
  let polys;
  let rays;
  if (n === 4) {
    polys = [[c, BL, BR], [c, TL, BL], [c, TR, TL], [c, BR, TR]];
    rays = [TL, TR, BR, BL];
  } else {
    const L = [0, (5 * h) / 6], R = [w, (5 * h) / 6], T = [w / 2, 0];
    polys = [[c, L, BL, BR, R], [c, T, TL, L], [c, R, TR, T]];
    rays = [L, R, T];
  }
  const slices = polys.map((poly) => {
    const [x, y] = centroid(poly);
    const angle = (Math.atan2(y - c[1], x - c[0]) * 180) / Math.PI;
    return {
      clip: `polygon(${poly.map(([px, py]) => `${px}px ${py}px`).join(", ")})`,
      x,
      y,
      // Text "up" points at the centre; the bottom slice reads normally.
      rotate: angle - 90,
    };
  });
  return { c, rays, slices };
}

function centroid(poly) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i];
    const [x1, y1] = poly[(i + 1) % poly.length];
    const cross = x0 * y1 - x1 * y0;
    a += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }
  return [cx / (3 * a), cy / (3 * a)];
}

function PieArena({ players, common, onEnd, children }) {
  const { w, h } = useViewport();
  const { c, rays, slices } = pieSlices(players.length, w, h);
  // End sits out at the screen's edge, on the line between two slices, so it
  // takes a sliver from both rather than a chunk of one. Hidden during a draw.
  const [ex, ey] = rays[0];
  const t = 56 / Math.max(1, Math.abs(c[0] - ex));
  const end = [ex + (c[0] - ex) * t, ey + (c[1] - ey) * t];
  return (
    <div className="relative flex-1">
      {players.map((player, i) => (
        <Slice key={player.id} player={player} slice={slices[i]} {...common} />
      ))}
      <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        {rays.map(([x, y], i) => (
          <line key={i} x1={c[0]} y1={c[1]} x2={x} y2={y} className="draw-ray" />
        ))}
      </svg>
      {onEnd ? (
        <button
          type="button"
          className="draw-end absolute z-10 flex h-9 -translate-x-1/2 -translate-y-1/2 items-center rounded-full px-3.5 text-xs font-bold"
          style={{ left: end[0], top: end[1] }}
          onClick={onEnd}
        >
          End game
        </button>
      ) : null}
      <div className="draw-hub absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1.5 rounded-full text-center">
        {children}
      </div>
    </div>
  );
}

function Slice({ player, slice, target, signal, duel, onTap }) {
  const { outcome, big, small } = zoneText(player, signal, duel);
  return (
    <button
      type="button"
      className="draw-half draw-slice absolute inset-0"
      data-outcome={outcome ?? undefined}
      style={{ "--player": player.color, clipPath: slice.clip }}
      onPointerDown={(e) => {
        e.preventDefault();
        onTap(player.id);
      }}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`${player.name}: tap`}
    >
      <span
        className="absolute flex w-52 flex-col items-center gap-1.5 text-center"
        style={{ left: slice.x, top: slice.y, transform: `translate(-50%, -50%) rotate(${slice.rotate}deg)` }}
      >
        <ScoreTag player={player} />
        <span className="draw-big font-display font-extrabold leading-none tracking-tight">{big}</span>
        <span className="text-xs font-semibold opacity-80">{small}</span>
        <Pips player={player} target={target} />
      </span>
    </button>
  );
}

/* ---------- Shared bits ---------- */

function zoneText(player, signal, duel) {
  const fouled = duel.fouls.includes(player.id);
  const point = signal === "point" ? duel.point : null;
  const won = point?.winnerId === player.id;
  // A player who jumped early sits the rest of the draw out in red.
  const outcome = fouled && signal !== "ready" ? "foul" : point ? (won ? "won" : "lost") : null;

  if (outcome === "foul") return { outcome, big: "Too early!", small: point ? player.name : "Out this draw" };
  if (outcome === "won") {
    return point.reactionMs == null
      ? { outcome, big: "Point!", small: "Everyone else jumped" }
      : { outcome, big: `${point.reactionMs} ms`, small: `${player.name} wins the draw` };
  }
  if (outcome === "lost") return { outcome, big: "Too slow", small: player.name };
  if (signal === "ready") return { outcome, big: player.name, small: "Thumb ready. Don’t touch yet." };
  if (signal === "fake-yellow") return { outcome, big: "Not yet!", small: player.name };
  // On red, blue and teal the words lie: only a green screen counts.
  if (signal === "go" || signal === "fake-red" || signal === "fake-blue" || signal === "fake-teal") {
    return { outcome, big: "TAP!", small: player.name };
  }
  return { outcome, big: "Wait…", small: player.name };
}

function ScoreTag({ player }) {
  return (
    <span className="draw-tag rounded-full px-2.5 py-0.5 text-xs font-bold" aria-hidden="true">
      {player.score}
    </span>
  );
}

function Pips({ player, target }) {
  return (
    <span className="flex flex-wrap justify-center gap-1.5 px-2" aria-label={`${player.score} of ${target} points`}>
      {Array.from({ length: target }, (_, i) => (
        <span key={i} className="draw-pip size-2.5 rounded-full" data-on={i < player.score} />
      ))}
    </span>
  );
}

function Zone({ player, target, signal, duel, flipped, onTap }) {
  const { outcome, big, small } = zoneText(player, signal, duel);
  return (
    <button
      type="button"
      className={`draw-half relative flex min-w-0 flex-1 flex-col items-center justify-center gap-2 px-3 text-center ${flipped ? "rotate-180" : ""}`}
      data-outcome={outcome ?? undefined}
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
      <span className="absolute bottom-3">
        <Pips player={player} target={target} />
      </span>
      <span className="absolute top-3">
        <ScoreTag player={player} />
      </span>
    </button>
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
