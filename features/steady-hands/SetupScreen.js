"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { DIFFICULTIES, LIVES_OPTIONS, MAX_PLAYERS, defaultPlayerName, playerColor } from "@/lib/games/steady-hands/engine";

const RULES = [
  { title: "Keep it level", body: "A marble rolls around the screen as the phone tilts. Hold the phone flat on your palm and keep the marble inside the circle." },
  { title: "Pass!", body: "At a secret moment the phone beeps “Pass!”. Hand it to the next player, marble still rolling. For the first couple of seconds it’s still the passer’s marble, so pass smoothly." },
  { title: "Don’t touch the edge", body: "Marble hits the edge and you lose a life. Every pass shrinks the circle and livens up the marble. Last player standing wins." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Eight players max." };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [lives, setLives] = useState(LIVES_OPTIONS.includes(initialSettings.lives) ? initialSettings.lives : 2);
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[initialSettings.difficulty] ? initialSettings.difficulty : "normal");

  return (
    <TeamSetup
      eyebrow="Tilt game · one phone"
      title={
        <>
          Steady <span className="text-accent">Hands</span>
        </>
      }
      intro="Pass the phone round the circle without letting the marble touch the edge. It gets harder with every pass."
      rules={RULES}
      initialTeams={initialTeams.slice(0, MAX_PLAYERS)}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      allowSolo={false}
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { lives, difficulty })}
    >
      <section className="card flex flex-col gap-6 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="lives-heading" className="font-display text-lg font-semibold tracking-tight">
              Lives
            </h2>
            <p className="text-sm text-muted">Lose one each time the marble hits the edge on your watch.</p>
          </div>
          <Segmented
            labelledBy="lives-heading"
            value={lives}
            onChange={setLives}
            options={LIVES_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="difficulty-heading" className="font-display text-lg font-semibold tracking-tight">
              Difficulty
            </h2>
            <p className="text-sm text-muted">How big the circle starts, how fast it shrinks, how lively the marble is.</p>
          </div>
          <Segmented
            labelledBy="difficulty-heading"
            value={difficulty}
            onChange={setDifficulty}
            options={Object.entries(DIFFICULTIES).map(([value, d]) => ({ value, label: d.label }))}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
        <p className="px-1 text-sm text-muted">Needs a phone (it uses the tilt sensor). Keep it upright in portrait, and sit in a circle so “next player” is obvious.</p>
      </section>
    </TeamSetup>
  );
}
