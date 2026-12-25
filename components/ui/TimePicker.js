"use client";

import { useId, useState } from "react";
import { Segmented } from "@/components/ui/Controls";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import { TURN_LIMITS, formatSeconds } from "@/lib/games/core/turnTime";

const CUSTOM = "custom";

/**
 * A time setting: quick choices, plus Custom, which opens a − / + stepper you can also type in.
 * Used for every timer in every game. The game's engine checks the value with `pickSeconds`,
 * so pass both the same `options` and `limits`.
 *
 * @param {{
 *   value: number,                  seconds; 0 = off, where `options` has it
 *   onChange: (seconds: number) => void,
 *   options: number[],
 *   limits?: { min: number, max: number, step: number },
 *   format?: (seconds: number) => string,
 *   offLabel?: string,              label for 0
 *   label?: string,
 *   labelledBy?: string,
 *   className?: string,
 *   choices?: React.ComponentType,  segmented control to use (Doodle Derby has its own)
 * }} props
 */
export function TimePicker({ value, onChange, options, limits = TURN_LIMITS, format = (s) => `${s}s`, offLabel = "Off", label, labelledBy, className = "", choices: Choices = Segmented }) {
  const { min, max, step } = limits;
  const clamp = (n) => Math.min(max, Math.max(min, n));
  const [custom, setCustom] = useState(!options.includes(value));
  // What's typed so far; null = show the value. Kept apart so "1" on the way to "120" isn't corrected mid-word.
  const [draft, setDraft] = useState(null);
  const hintId = useId();

  const choose = (next) => {
    setDraft(null);
    setCustom(next === CUSTOM);
    if (next !== CUSTOM) onChange(next);
    // Custom starts from the current time, or from the shortest choice when the timer was off.
    else if (!value) onChange(clamp(Math.min(...options.filter(Boolean))));
  };
  const nudge = (by) => {
    setDraft(null);
    onChange(clamp(value + by));
  };
  const type = (text) => {
    const digits = text.replace(/\D/g, "").slice(0, 4);
    setDraft(digits);
    if (digits) onChange(clamp(Number(digits)));
  };

  return (
    <div className={className}>
      <Choices
        label={label}
        labelledBy={labelledBy}
        value={custom ? CUSTOM : value}
        onChange={choose}
        options={[...options.map((s) => ({ value: s, label: s ? format(s) : offLabel })), { value: CUSTOM, label: "Custom" }]}
        className="time-choices"
      />
      {custom ? (
        <div className="anim-rise mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5" role="group" aria-label="Custom time">
          <button type="button" className="step-btn size-11" onClick={() => nudge(-step)} disabled={value <= min} aria-label={`${step} seconds less`}>
            <MinusIcon size={18} strokeWidth={3} />
          </button>
          <label className="field flex h-11 items-center gap-1.5 px-3">
            <span className="sr-only">Custom time in seconds</span>
            <input
              value={draft ?? value}
              inputMode="numeric"
              autoComplete="off"
              aria-describedby={hintId}
              onFocus={(e) => e.target.select()}
              onChange={(e) => type(e.target.value)}
              onBlur={() => setDraft(null)}
              onKeyDown={(e) => {
                // Enter (or Done on a phone keyboard) sets the time; it must not start the game.
                if (e.key !== "Enter") return;
                e.preventDefault();
                e.currentTarget.blur();
              }}
              className="w-14 bg-transparent text-right font-display text-lg font-semibold tabular-nums outline-none"
            />
            <span aria-hidden="true" className="text-sm font-medium text-muted">
              sec
            </span>
          </label>
          <button type="button" className="step-btn size-11" onClick={() => nudge(step)} disabled={value >= max} aria-label={`${step} seconds more`}>
            <PlusIcon size={18} strokeWidth={3} />
          </button>
          <p id={hintId} className="w-full text-center text-xs text-muted">
            {value >= 100 ? `That’s ${formatSeconds(value)}. ` : ""}
            From {formatSeconds(min)} to {formatSeconds(max)}
          </p>
        </div>
      ) : null}
    </div>
  );
}
