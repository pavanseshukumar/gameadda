"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { BEST_OF_OPTIONS, ROPES, defaultSideName, sideColor } from "@/lib/games/tug-of-war/engine";

const RULES = [
  { title: "Face off", body: "Lay the phone flat between two players, each with half the screen. Got a crowd? Make two teams and pile your thumbs on." },
  { title: "Tap to pull", body: "After “3, 2, 1, PULL!”, every tap drags the rope your way. Taps before PULL don’t count." },
  { title: "Over the line", body: "Drag the knot over your line to win the round. Best of 3, 5 or 7 takes the game." },
];

const SIDE_WORDS = { one: "side", many: "sides", title: "Sides", full: "Two sides: it’s a tug of war!" };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [bestOf, setBestOf] = useState(BEST_OF_OPTIONS.includes(initialSettings.bestOf) ? initialSettings.bestOf : 3);
  const [rope, setRope] = useState(ROPES[initialSettings.rope] ? initialSettings.rope : "normal");

  return (
    <TeamSetup
      eyebrow="Tapping battle · one phone"
      title={
        <>
          Tug of <span className="text-accent-2">War</span>
        </>
      }
      intro="Two sides, one rope, all the thumbs you’ve got. Tap like mad to drag the knot over your line."
      rules={RULES}
      initialTeams={initialTeams.slice(0, 2)}
      words={SIDE_WORDS}
      max={2}
      nameFor={defaultSideName}
      colorFor={sideColor}
      allowSolo={false}
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { bestOf, rope })}
    >
      <section className="card flex flex-col gap-6 rounded-[1.75rem] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="bestof-heading" className="font-display text-xl font-bold tracking-tight">
              Best of
            </h2>
            <p className="text-sm text-muted">Rounds in the match.</p>
          </div>
          <Segmented
            labelledBy="bestof-heading"
            value={bestOf}
            onChange={setBestOf}
            options={BEST_OF_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="rope-heading" className="font-display text-xl font-bold tracking-tight">
              Rope
            </h2>
            <p className="text-sm text-muted">Heavier rope, longer rounds. Go heavy for teams.</p>
          </div>
          <Segmented
            labelledBy="rope-heading"
            value={rope}
            onChange={setRope}
            options={[
              { value: "light", label: "Light" },
              { value: "normal", label: "Normal" },
              { value: "heavy", label: "Heavy" },
            ]}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <p className="px-1 text-sm text-muted">The first name sits at the bottom of the screen, the second at the top.</p>
      </section>
    </TeamSetup>
  );
}
