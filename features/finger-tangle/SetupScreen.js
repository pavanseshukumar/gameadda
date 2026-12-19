"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { FINGER_OPTIONS, MAX_PLAYERS, defaultPlayerName, playerColor } from "@/lib/games/finger-tangle/engine";

const RULES = [
  { title: "Finger on your dot", body: "Lay the phone flat between you. A dot in your colour appears: put a finger on it before its ring runs out, and keep it there." },
  { title: "Build the tangle", body: "Dots keep coming, one player at a time, until everyone has their fingers down. Then the phone starts asking you to move a finger to a new dot, faster each time." },
  { title: "Don’t let go", body: "Lift a finger you weren’t asked to move, or miss your dot, and you’re out. Last player still touching wins." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Five players max: it’s a small screen!" };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [fingers, setFingers] = useState(FINGER_OPTIONS.includes(initialSettings.fingers) ? initialSettings.fingers : 2);

  return (
    <TeamSetup
      eyebrow="Finger game · one phone"
      title={
        <>
          Finger <span className="text-accent-2">Tangle</span>
        </>
      }
      intro="Everyone’s fingers on one screen, and nobody’s allowed to let go. Keep up with your dots as the tangle gets tighter."
      rules={RULES}
      initialTeams={initialTeams.slice(0, MAX_PLAYERS)}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      allowSolo={false}
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { fingers })}
    >
      <section className="card flex flex-col gap-6 rounded-[1.75rem] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="fingers-heading" className="font-display text-xl font-bold tracking-tight">
              Fingers each
            </h2>
            <p className="text-sm text-muted">How many fingers everyone puts down before the moving starts.</p>
          </div>
          <Segmented
            labelledBy="fingers-heading"
            value={fingers}
            onChange={setFingers}
            options={FINGER_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <p className="px-1 text-sm text-muted">
          Phones can only feel so many fingers at once: iPhones track about 5, most Android phones 10. With lots of players, pick 1 finger each. A tablet gives you more room.
        </p>
      </section>
    </TeamSetup>
  );
}
