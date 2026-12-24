"use client";

import { useState } from "react";
import { Segmented, Stepper } from "@/components/ui/Controls";
import { MIN_TURNS, TURN_OPTIONS, maxTurns, turnsLabel } from "@/lib/games/game-night/turns";

const CUSTOM = "custom";

/**
 * How long one game of a night runs: 5, 10, or Custom, which opens a − / + stepper.
 * Give it `key={slug}` where the game can change under it.
 *
 * @param {{ slug: string, value: number, onChange: (turns: number) => void, title: string }} props `title`: the game's name
 */
export function TurnsPicker({ slug, value, onChange, title }) {
  const [custom, setCustom] = useState(!TURN_OPTIONS.includes(value));
  const label = turnsLabel(slug);
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <Segmented
        label={`${label} in ${title}`}
        value={custom ? CUSTOM : value}
        onChange={(next) => {
          setCustom(next === CUSTOM);
          if (next !== CUSTOM) onChange(next);
        }}
        options={[...TURN_OPTIONS.map((n) => ({ value: n, label: String(n) })), { value: CUSTOM, label: "Custom" }]}
      />
      {custom ? (
        <div className="anim-rise mt-2 flex justify-center">
          <Stepper value={value} min={MIN_TURNS} max={maxTurns(slug)} onChange={onChange} label={`Custom: ${label.toLowerCase()} in ${title}`} unit="" />
        </div>
      ) : null}
    </div>
  );
}
