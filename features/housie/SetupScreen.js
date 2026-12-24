"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { MultiSelect, Toggle } from "@/components/ui/Controls";
import { MAX_PLAYERS, PACE_LIMITS, PACE_OPTIONS, defaultPlayerName, playerColor } from "@/lib/games/housie/engine";
import { PRIZES } from "@/lib/games/housie/calls";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Bring your tickets", body: "Play on your own Housie tickets: paper, a ticket book, or however your family plays." },
  { title: "We call the numbers", body: "This screen calls 1 to 90, out loud if you like, and keeps the board of everything called." },
  { title: "Shout it!", body: "Someone has a prize? Pause, check their ticket, and record who won it. The prize sheet keeps score." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Twelve players max. Pass the snacks!" };

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [pace, setPace] = useState(initialSettings.pace);
  const [voice, setVoice] = useState(initialSettings.voice);
  const [prizes, setPrizes] = useState(initialSettings.prizes);

  return (
    <TeamSetup
      eyebrow="Family classic · numbers 1–90"
      title={
        <>
          Hou<span className="text-accent-2">sie</span>
        </>
      }
      intro="Tambola for the whole family. Bring your tickets; this screen calls the numbers and keeps track of who won what."
      rules={RULES}
      initialTeams={initialTeams}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      soloNote="Just you and your ticket. We call, you dab."
      onStart={(drafts) => onStart(drafts, { pace, voice, prizes })}
    >
      <section className="card flex flex-col gap-6 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="pace-heading" className="font-display text-lg font-semibold tracking-tight">
              Calling
            </h2>
            <p className="text-sm text-muted">Automatic every few seconds, or tap for each number.</p>
          </div>
          <TimePicker
            labelledBy="pace-heading"
            value={pace}
            onChange={setPace}
            options={PACE_OPTIONS}
            limits={PACE_LIMITS}
            offLabel="Tap"
            className="w-full sm:w-auto sm:min-w-80"
          />
        </div>
        <Toggle checked={voice} onChange={setVoice} label="Read numbers out loud" description="Uses this device's voice, with the classic calls like “Two little ducks, twenty-two”." />
        <div className="px-1">
          <h2 className="font-display text-lg font-semibold tracking-tight">Prizes</h2>
          <p className="mb-3 text-sm text-muted">Calling stops once every prize is won.</p>
          <MultiSelect
            label="Prizes"
            values={prizes}
            onChange={(next) => setPrizes(next.length ? next : ["fullHouse"])}
            options={PRIZES.map((p) => ({ value: p.key, label: p.label }))}
            className="grid-cols-2 sm:grid-cols-3"
          />
        </div>
      </section>
    </TeamSetup>
  );
}
