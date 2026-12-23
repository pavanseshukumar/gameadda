"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { LEVELS, MAX_PLAYERS, ROUND_OPTIONS, defaultPlayerName, playerColor } from "@/lib/games/code-breaker/engine";

const RULES = [
  { title: "A secret code", body: "The phone hides a row of coloured pegs. Guess the whole row: every peg has a colour and a symbol." },
  { title: "Read the clues", body: "Every peg you guess is marked: ✓ means right colour in the right spot, ↔ means that colour is in the code but somewhere else, and a faded peg isn’t in the code at all." },
  { title: "Crack it", body: "Together: crack it before the guesses run out. Race: take turns on the same board, and whoever cracks it wins the round. Everyone sees every clue." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Eight players max." };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [mode, setMode] = useState(initialSettings.mode === "race" ? "race" : "team");
  const [level, setLevel] = useState(LEVELS[initialSettings.level] ? initialSettings.level : "normal");
  const [rounds, setRounds] = useState(ROUND_OPTIONS.includes(initialSettings.rounds) ? initialSettings.rounds : 3);
  const l = LEVELS[level];

  return (
    <TeamSetup
      eyebrow="Puzzle game · one phone"
      title={
        <>
          Code <span className="text-accent-2">Breaker</span>
        </>
      }
      intro="The phone hides a colour code. Guess, read the clues, and crack it together, or race each other to be the one who does."
      rules={RULES}
      initialTeams={initialTeams.slice(0, MAX_PLAYERS)}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      soloNote="Just you and the code. Crack it before the guesses run out."
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { mode, level, rounds })}
    >
      {(solo) => (
        <section className="card flex flex-col gap-6 rounded-[1.75rem] p-4 sm:p-6">
          {!solo ? (
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div>
                <h2 id="mode-heading" className="font-display text-xl font-bold tracking-tight">
                  How to play
                </h2>
                <p className="text-sm text-muted">{mode === "race" ? "Take turns; whoever cracks it wins the round." : "Everyone works on it together."}</p>
              </div>
              <Segmented
                labelledBy="mode-heading"
                value={mode}
                onChange={setMode}
                options={[
                  { value: "team", label: "Together" },
                  { value: "race", label: "Race" },
                ]}
                className="w-full sm:w-auto sm:min-w-64"
              />
            </div>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <h2 id="level-heading" className="font-display text-xl font-bold tracking-tight">
                Difficulty
              </h2>
              <p className="text-sm text-muted">
                {l.length} pegs, {l.colors} colours{l.repeats ? ", repeats allowed" : ", no repeats"}, {l.limit} guesses.
              </p>
            </div>
            <Segmented
              labelledBy="level-heading"
              value={level}
              onChange={setLevel}
              options={Object.entries(LEVELS).map(([value, x]) => ({ value, label: x.label }))}
              className="w-full sm:w-auto sm:min-w-64"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <h2 id="rounds-heading" className="font-display text-xl font-bold tracking-tight">
                Codes
              </h2>
              <p className="text-sm text-muted">How many codes to crack.</p>
            </div>
            <Segmented
              labelledBy="rounds-heading"
              value={rounds}
              onChange={setRounds}
              options={ROUND_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
              className="w-full sm:w-auto sm:min-w-64"
            />
          </div>
        </section>
      )}
    </TeamSetup>
  );
}
