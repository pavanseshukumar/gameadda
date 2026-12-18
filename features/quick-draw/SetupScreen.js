"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented, Toggle } from "@/components/ui/Controls";
import { BEST_OF_OPTIONS, MAX_PLAYERS, defaultPlayerName, playerColor } from "@/lib/games/quick-draw/engine";

const RULES = [
  { title: "Face off", body: "Lay the phone flat between two players. Each gets a half of the screen, a thumb hovering over it." },
  { title: "Wait for green", body: "After a random wait it turns green. First tap wins the point. Tap too early, or on a yellow fake-out, and the point goes to the other player." },
  { title: "Knockout", body: "Win the match and you’re through to the next round. Last one standing is the fastest hand in the house." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Eight players max." };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [bestOf, setBestOf] = useState(initialSettings.bestOf);
  const [decoys, setDecoys] = useState(initialSettings.decoys);

  return (
    <TeamSetup
      eyebrow="Reflex game · one phone"
      title={
        <>
          Quick <span className="text-accent-2">Draw</span>
        </>
      }
      intro="Two thumbs, one phone, one green light. Wait for it… wait for it… TAP! Fastest hand wins, jumpiest hand loses."
      rules={RULES}
      initialTeams={initialTeams}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      allowSolo={false}
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { bestOf, decoys })}
    >
      <section className="card flex flex-col gap-6 rounded-[1.75rem] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="bestof-heading" className="font-display text-xl font-bold tracking-tight">
              Match length
            </h2>
            <p className="text-sm text-muted">Best of how many taps.</p>
          </div>
          <Segmented
            labelledBy="bestof-heading"
            value={bestOf}
            onChange={setBestOf}
            options={BEST_OF_OPTIONS.map((n) => ({ value: n, label: n === 1 ? "1 tap" : `Best of ${n}` }))}
            className="w-full sm:w-auto sm:min-w-72"
          />
        </div>
        <Toggle checked={decoys} onChange={setDecoys} label="Fake-outs" description="The screen sometimes flashes yellow before green. Tap on yellow and you lose the point." />
      </section>
    </TeamSetup>
  );
}
