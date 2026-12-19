"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ACTIONS, HANDOFF_MS, arenaFor, selectPlayer } from "@/lib/games/steady-hands/engine";

/** Marble size, as a share of the screen's short side. */
const MARBLE = 0.045;
/** Rolling friction: the share of speed kept after one second. */
const KEEP_PER_SECOND = 0.45;
/** No tilt reading by then: this device has no sensor. */
const SENSOR_TIMEOUT_MS = 1500;

/**
 * The marble run. Physics happens here, every animation frame, straight into
 * the DOM (no React render per frame): tilt → acceleration → velocity → position.
 * The engine only hears about passes that are due and the marble hitting the edge.
 */
export function LiveScreen({ state, dispatch, beeps, onNoSensor }) {
  const fieldRef = useRef(null);
  const marbleRef = useRef(null);
  const tilt = useRef({ x: 0, y: 0, seen: false });
  const holder = selectPlayer(state, state.holderId);
  const giver = selectPlayer(state, state.giverId);

  // Re-render when a hand-off window closes (tagged with the hand-off it ends).
  const [closedHandoff, setClosedHandoff] = useState(null);
  const handingOff = Boolean(state.giverId) && closedHandoff !== state.handoffUntil;
  useEffect(() => {
    if (!state.handoffUntil) return;
    const t = setTimeout(() => setClosedHandoff(state.handoffUntil), Math.max(0, state.handoffUntil - Date.now()));
    return () => clearTimeout(t);
  }, [state.handoffUntil]);

  // Tilt in: gravity's pull along the screen, -1…1 on each axis (portrait).
  useEffect(() => {
    const onTilt = (e) => {
      if (e.beta == null || e.gamma == null) return;
      const rad = Math.PI / 180;
      tilt.current = { x: Math.sin(e.gamma * rad), y: Math.sin(Math.max(-90, Math.min(90, e.beta)) * rad), seen: true };
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, []);

  // Latest state for the frame loop, without restarting it.
  const calledPass = useRef(null);
  const passDue = useEffectEvent((now) => {
    if (now >= state.passAt && calledPass.current !== state.passAt) {
      calledPass.current = state.passAt;
      beeps.pass();
      dispatch({ type: ACTIONS.PASS, now, random: Math.random() });
    }
  });
  const fell = useEffectEvent((now) => {
    beeps.fall();
    dispatch({ type: ACTIONS.FALL, now });
  });
  const arena = useEffectEvent(() => arenaFor(state.settings, state.passes));
  const noSensor = useEffectEvent(() => {
    onNoSensor();
    dispatch({ type: ACTIONS.CANCEL });
  });

  useEffect(() => {
    const started = performance.now();
    const pos = { x: 0, y: 0 };
    const vel = { x: 0, y: 0 };
    let radius = null;
    let last = started;
    let frame;
    let done = false;

    const step = (t) => {
      if (done) return;
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const short = Math.min(w, h);
      const { radius: share, gravity } = arena();
      // The circle eases down to its new size after each pass.
      const target = share * short;
      radius = radius == null ? target : radius + (target - radius) * Math.min(1, dt * 3);
      const r = MARBLE * short;

      if (!tilt.current.seen && t - started > SENSOR_TIMEOUT_MS) {
        done = true;
        noSensor();
        return;
      }

      const keep = KEEP_PER_SECOND ** dt;
      vel.x = (vel.x + tilt.current.x * gravity * dt) * keep;
      vel.y = (vel.y + tilt.current.y * gravity * dt) * keep;
      pos.x += vel.x * dt;
      pos.y += vel.y * dt;

      if (fieldRef.current) {
        fieldRef.current.style.width = `${radius * 2}px`;
        fieldRef.current.style.height = `${radius * 2}px`;
      }
      if (marbleRef.current) {
        marbleRef.current.style.width = `${r * 2}px`;
        marbleRef.current.style.height = `${r * 2}px`;
        marbleRef.current.style.transform = `translate(${pos.x - r}px, ${pos.y - r}px)`;
      }

      const now = Date.now();
      if (Math.hypot(pos.x, pos.y) + r >= radius) {
        done = true;
        fell(now);
        return;
      }
      passDue(now);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      done = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  // Hidden mid-run: stop, nobody to blame.
  const cancel = useEffectEvent(() => dispatch({ type: ACTIONS.CANCEL }));
  useEffect(() => {
    const onVisibility = () => document.visibilityState === "hidden" && cancel();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <div className="marble-table fixed inset-0 select-none overflow-hidden" data-handoff={handingOff}>
      <div className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(1rem,env(safe-area-inset-top))] text-center">
        {handingOff ? (
          <div key={state.handoffUntil} className="marble-banner is-pass mx-auto max-w-sm rounded-3xl px-4 py-3" style={{ "--player": holder.color }}>
            <p className="font-display text-[clamp(1.8rem,9vw,2.6rem)] font-extrabold leading-none">Pass!</p>
            <p className="mt-1 text-sm font-bold">
              to <span className="marble-name">{holder.name}</span> · still {giver.name}’s marble
            </p>
            <span className="marble-handoff mt-2 block h-1.5 rounded-full" style={{ animationDuration: `${HANDOFF_MS}ms` }} />
          </div>
        ) : (
          <div className="marble-banner mx-auto max-w-sm rounded-3xl px-4 py-3" style={{ "--player": holder.color }}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-70">Holding</p>
            <p className="font-display text-[clamp(1.6rem,8vw,2.2rem)] font-extrabold leading-tight">
              <span className="marble-name">{holder.name}</span>
            </p>
          </div>
        )}
      </div>

      <div className="absolute inset-0 grid place-items-center">
        <div ref={fieldRef} className="marble-field relative rounded-full" style={{ "--player": holder.color }}>
          <span className="marble-dot absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full" aria-hidden="true" />
          <span ref={marbleRef} className="marble absolute left-1/2 top-1/2 rounded-full" aria-hidden="true" />
        </div>
      </div>

      <p className="absolute inset-x-0 bottom-0 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-sm font-semibold text-white/60">
        {state.passes} {state.passes === 1 ? "pass" : "passes"} · keep it off the edge
      </p>
      <p className="sr-only" aria-live="assertive">
        {handingOff ? `Pass to ${holder.name}` : `${holder.name} is holding`}
      </p>
    </div>
  );
}
