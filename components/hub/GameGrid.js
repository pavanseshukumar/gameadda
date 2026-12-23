"use client";

import { useState } from "react";
import { GAME_MODES, GAME_TOPICS } from "@/lib/games/registry";

/**
 * The hub's game grid with two filters side by side: All / Movies / Others (what
 * the game is about) and, to its right, All / Solo (who can play). Cards are
 * rendered by the (server) page and passed in, so this only decides which show.
 *
 * The filters are deliberately quiet: rows of small chips sized to their text, with
 * only the chosen one raised, so they don't compete with the heading or the cards.
 * Each count is what that chip would show alongside the other filter's choice.
 *
 * @param {{ items: { slug: string, topic?: string, modes: string[], card: React.ReactNode }[] }} props
 */
export function GameGrid({ items }) {
  const [topic, setTopic] = useState("all");
  const [mode, setMode] = useState("all");

  const topicOf = (item) => item.topic ?? "others";
  const matchesTopic = (item, value) => value === "all" || topicOf(item) === value;
  const matchesMode = (item, value) => value === "all" || item.modes.includes(value);
  const shown = items.filter((item) => matchesTopic(item, topic) && matchesMode(item, mode));

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 sm:mt-6">
        <ChipGroup
          label="Show games about"
          options={GAME_TOPICS}
          value={topic}
          onChange={setTopic}
          count={(value) => items.filter((item) => matchesTopic(item, value) && matchesMode(item, mode)).length}
        />
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-line-strong" />
        <ChipGroup
          label="Show games for"
          options={GAME_MODES}
          value={mode}
          onChange={setMode}
          count={(value) => items.filter((item) => matchesTopic(item, topic) && matchesMode(item, value)).length}
        />
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-3.5 sm:mt-5 sm:gap-5 md:grid-cols-3" aria-live="polite">
        {shown.map((item) => (
          <li key={item.slug} className="anim-rise min-w-0">
            {item.card}
          </li>
        ))}
      </ul>
      {shown.length === 0 ? <p className="mt-6 text-center text-sm text-muted">No games match both filters.</p> : null}
    </>
  );
}

/** One row of radio chips. */
function ChipGroup({ label, options, value, onChange, count }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap items-center gap-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`hub-filter inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-[color,background-color,transform] duration-150 active:scale-95 ${
              selected ? "clay clay-sm bg-panel text-accent" : "text-muted hover:text-foreground"
            }`}
          >
            {option.label}
            <span className={`text-xs tabular-nums ${selected ? "text-accent/70" : "text-subtle"}`}>{count(option.value)}</span>
          </button>
        );
      })}
    </div>
  );
}
