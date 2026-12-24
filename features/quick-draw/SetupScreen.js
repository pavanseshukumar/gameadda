"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { FAKES_OPTIONS, MAX_PLAYERS, TARGET_OPTIONS, defaultPlayerName, playerColor } from "@/lib/games/quick-draw/engine";

const RULES = [
  { title: "Gather round", body: "Lay the phone flat in the middle. Up to four players, each with a corner of the screen and a thumb hovering over it." },
  { title: "Only green counts", body: "After a random wait the screen turns green. First tap wins the point. Watch out for fakes: yellow, “TAP!” on red or blue, nearly-green teal, a split-second flicker, even a buzz with no green. Tap on a fake, too early, or so fast it can only be a guess (under 0.1s), and you’re out of that draw." },
  { title: "First to the target", body: "Points add up draw after draw. First to the target is the fastest hand in the house." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Four players max: one per corner." };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [target, setTarget] = useState(TARGET_OPTIONS.includes(initialSettings.target) ? initialSettings.target : 5);
  const [fakes, setFakes] = useState(
    FAKES_OPTIONS.includes(initialSettings.fakes) ? initialSettings.fakes : initialSettings.decoys === false ? "none" : "some",
  );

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
      onStart={(drafts) => onStart(drafts, { target, fakes })}
    >
      <section className="card flex flex-col gap-6 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="target-heading" className="font-display text-lg font-semibold tracking-tight">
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
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="fakes-heading" className="font-display text-lg font-semibold tracking-tight">
              Fake-outs
            </h2>
            <p className="text-sm text-muted">Fake flashes and buzzes before green. Keep it gentle for kids.</p>
          </div>
          <Segmented
            labelledBy="fakes-heading"
            value={fakes}
            onChange={setFakes}
            options={[
              { value: "none", label: "None" },
              { value: "some", label: "Some" },
              { value: "lots", label: "Lots" },
            ]}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <p className="px-1 text-sm text-muted">
          Seating: lay the phone flat. Two players face each other across it. With three or four, the screen splits like a pie: sit at the edge your slice points to (player 1 at the bottom, then clockwise).
        </p>
      </section>
    </TeamSetup>
  );
}
