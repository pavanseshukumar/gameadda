"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented, Toggle } from "@/components/ui/Controls";
import { MAX_PLAYERS, TARGET_OPTIONS, defaultPlayerName, playerColor } from "@/lib/games/quick-draw/engine";

const RULES = [
  { title: "Gather round", body: "Lay the phone flat in the middle. Up to four players, each with a corner of the screen and a thumb hovering over it." },
  { title: "Wait for green", body: "After a random wait it turns green. First tap wins the point. Tap too early, on a yellow fake-out, or so fast it can only be a guess (under 0.1s), and you’re out of that draw." },
  { title: "First to the target", body: "Points add up draw after draw. First to the target is the fastest hand in the house." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Four players max: one per corner." };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [target, setTarget] = useState(TARGET_OPTIONS.includes(initialSettings.target) ? initialSettings.target : 5);
  const [decoys, setDecoys] = useState(initialSettings.decoys ?? true);

  return (
    <TeamSetup
      eyebrow="Reflex game · one phone"
      title={
        <>
          Quick <span className="text-accent-2">Draw</span>
        </>
      }
      intro="Up to four thumbs, one phone, one green light. Wait for it… wait for it… TAP! Fastest hand wins, jumpiest hand sits out."
      rules={RULES}
      initialTeams={initialTeams.slice(0, MAX_PLAYERS)}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      allowSolo={false}
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { target, decoys })}
    >
      <section className="card flex flex-col gap-6 rounded-[1.75rem] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="target-heading" className="font-display text-xl font-bold tracking-tight">
              First to
            </h2>
            <p className="text-sm text-muted">Points needed to win.</p>
          </div>
          <Segmented
            labelledBy="target-heading"
            value={target}
            onChange={setTarget}
            options={TARGET_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <Toggle checked={decoys} onChange={setDecoys} label="Fake-outs" description="The screen sometimes flashes yellow before green. Tap on yellow and you’re out of that draw." />
        <p className="px-1 text-sm text-muted">
          Seating: players 1 and 2 on the near side of the phone, players 3 and 4 across the table (their corners are upside down for them).
        </p>
      </section>
    </TeamSetup>
  );
}
