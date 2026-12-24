"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented, Toggle } from "@/components/ui/Controls";
import { MAX_PLAYERS, ROUND_OPTIONS, defaultPlayerName, playerColor } from "@/lib/games/stop-at-ten/engine";

const RULES = [
  { title: "Start the clock", body: "On your turn, tap Start, then tap again when you think exactly 10 seconds have passed. No phones, no counting on fingers where others can see." },
  { title: "Times stay secret", body: "Pass the phone on. Nobody sees a time until everyone has gone, then the whole round is revealed at once." },
  { title: "Closest wins", body: "Closest gets 3 points, then 2, then 1. Land within 0.05 seconds for a 2-point bullseye bonus. Twists hide the clock, turn off the lights, or tick off the beat." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Eight players max." };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [rounds, setRounds] = useState(ROUND_OPTIONS.includes(initialSettings.rounds) ? initialSettings.rounds : 5);
  const [targets, setTargets] = useState(initialSettings.targets === "mixed" ? "mixed" : "ten");
  const [twists, setTwists] = useState(initialSettings.twists !== false);

  return (
    <TeamSetup
      eyebrow="Timing game · one phone"
      title={
        <>
          Stop at <span className="text-accent">10</span>
        </>
      }
      intro="How long is ten seconds, really? Start a hidden clock, stop it when you think it’s time. Closest to the target wins the round."
      rules={RULES}
      initialTeams={initialTeams.slice(0, MAX_PLAYERS)}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      soloNote="Just you and the clock. See how close you can get."
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { rounds, targets, twists })}
    >
      <section className="card flex flex-col gap-6 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="rounds-heading" className="font-display text-lg font-semibold tracking-tight">
              Rounds
            </h2>
            <p className="text-sm text-muted">Everyone gets one go per round.</p>
          </div>
          <Segmented
            labelledBy="rounds-heading"
            value={rounds}
            onChange={setRounds}
            options={ROUND_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="targets-heading" className="font-display text-lg font-semibold tracking-tight">
              Target
            </h2>
            <p className="text-sm text-muted">Always 10 seconds, or a new target (5 to 15 s) each round.</p>
          </div>
          <Segmented
            labelledBy="targets-heading"
            value={targets}
            onChange={setTargets}
            options={[
              { value: "ten", label: "Always 10" },
              { value: "mixed", label: "Mixed" },
            ]}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <Toggle
          checked={twists}
          onChange={setTwists}
          label="Twists"
          description="After round 1: no clock, lights out, off-beat ticking or a lying clock. Off, the clock always shows for the first 3 seconds."
        />
      </section>
    </TeamSetup>
  );
}
