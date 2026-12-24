"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Countdown } from "@/components/game/Countdown";

const WARN_SECONDS = 5;

/**
 * Self-running <Countdown> for the current turn. Re-key it (e.g. on the latest event) to
 * restart from full. While `paused`, the remaining time is held, not reset.
 *
 * @param {{ seconds: number, paused?: boolean, onExpire: () => void }} props
 */
export function TurnTimer({ seconds, paused = false, onExpire }) {
  const total = seconds * 1000;
  const [left, setLeft] = useState(total);
  const leftRef = useRef(total);
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    if (paused || leftRef.current <= 0) return;
    const startedAt = performance.now();
    const startLeft = leftRef.current;
    const id = setInterval(() => {
      const next = Math.max(0, startLeft - (performance.now() - startedAt));
      leftRef.current = next;
      setLeft(next);
      if (next === 0) {
        clearInterval(id);
        expire();
      }
    }, 100);
    return () => clearInterval(id);
  }, [paused]);

  return <Countdown remainingMs={left} totalMs={total} urgentAt={WARN_SECONDS} paused={paused} />;
}
