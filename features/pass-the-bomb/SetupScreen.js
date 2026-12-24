"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { MultiSelect, Segmented, Toggle } from "@/components/ui/Controls";
import { LIVES_OPTIONS, MAX_PLAYERS, defaultPlayerName, playerColor } from "@/lib/games/pass-the-bomb/engine";
import { PACKS } from "@/lib/games/pass-the-bomb/challenges";

const RULES = [
  { title: "One phone, one bomb", body: "Sit in a circle. The phone is the bomb. The screen shows a challenge, like “Something in a kitchen”." },
  { title: "Answer and pass", body: "Say an answer out loud and hand the phone to your left. No repeats: the group shouts “Nope!” and nobody takes it until you get one right." },
  { title: "Don’t hold it at BOOM", body: "The fuse is secret and gets shorter each round. Whoever’s holding it loses a life. Last one standing wins." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Twelve players max. Make the circle bigger!" };

const FUSE_OPTIONS = [
  { value: "short", label: "Short" },
  { value: "normal", label: "Normal" },
  { value: "long", label: "Long" },
];

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [lives, setLives] = useState(initialSettings.lives);
  const [fuse, setFuse] = useState(initialSettings.fuse);
  const [packs, setPacks] = useState(initialSettings.packs);
  const [sound, setSound] = useState(initialSettings.sound);

  return (
    <TeamSetup
      eyebrow="Party game · one phone"
      title={
        <>
          Pass the <span className="text-accent-2">Bomb</span>
        </>
      }
      intro="A hot-potato word game for the whole room. Answer fast, pass faster, and don’t be holding the phone when it goes off."
      rules={RULES}
      initialTeams={initialTeams}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      allowSolo={false}
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { lives, fuse, packs, sound })}
    >
      <section className="card flex flex-col gap-6 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="lives-heading" className="font-display text-lg font-semibold tracking-tight">
              Lives
            </h2>
            <p className="text-sm text-muted">Lose one each time it blows up in your hands.</p>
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
            <h2 id="fuse-heading" className="font-display text-lg font-semibold tracking-tight">
              Fuse
            </h2>
            <p className="text-sm text-muted">Random and secret, and shorter every round.</p>
          </div>
          <Segmented labelledBy="fuse-heading" value={fuse} onChange={setFuse} options={FUSE_OPTIONS} className="w-full sm:w-auto sm:min-w-64" />
        </div>
        <div className="px-1">
          <h2 className="font-display text-lg font-semibold tracking-tight">Challenges</h2>
          <p className="mb-3 text-sm text-muted">Mix as many packs as you like.</p>
          <MultiSelect
            label="Challenge packs"
            values={packs}
            onChange={(next) => setPacks(next.length ? next : ["everyday"])}
            options={PACKS.map((p) => ({ value: p.key, label: p.label }))}
            className="grid-cols-2 sm:grid-cols-3"
          />
        </div>
        <Toggle checked={sound} onChange={setSound} label="Sound & buzz" description="Ticking that speeds up, a bang, and vibration on phones that support it." />
      </section>
    </TeamSetup>
  );
}
