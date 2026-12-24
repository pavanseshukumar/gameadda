"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented, Toggle } from "@/components/ui/Controls";
import { HUNT_LIMITS, HUNT_OPTIONS, INTERVAL_LIMITS, INTERVAL_OPTIONS, MAX_PLAYERS, TURN_OPTIONS, defaultPlayerName, normalizeSettings, playerColor } from "@/lib/games/treasure-map/engine";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Hide the treasure", body: "The phone is the treasure. One player hides it somewhere in the room while everyone else closes their eyes, then taps Start and walks away." },
  { title: "Follow the chirps", body: "A horn starts the hunt, and the phone chirps on a steady beat (every 10 seconds, or whatever you pick). With tricky volume on, some chirps are loud and some barely there." },
  { title: "Found it!", body: "Whoever finds it taps Found it! and picks their name. Find it fast for 3 points, 2, or 1. If the clock runs out, the hider gets 3. Everyone takes a turn hiding." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Eight players max." };

const label = (sec) => (sec < 60 ? `${sec}s` : `${sec / 60} min`);

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const initial = normalizeSettings(initialSettings);
  const [huntSec, setHuntSec] = useState(initial.huntSec);
  const [intervalSec, setIntervalSec] = useState(initial.intervalSec);
  const [trickyVolume, setTrickyVolume] = useState(initial.trickyVolume);
  const [turns, setTurns] = useState(initial.turns);

  const row = (id, title, note, control) => (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1">
      <div>
        <h2 id={id} className="font-display text-lg font-semibold tracking-tight">
          {title}
        </h2>
        <p className="text-sm text-muted">{note}</p>
      </div>
      {control}
    </div>
  );

  return (
    <TeamSetup
      eyebrow="Hide and seek · one phone"
      title={
        <>
          Treasure <span className="text-accent-2">Map</span>
        </>
      }
      intro="Hide the phone, tap Start, and let everyone hunt for it by ear. It chirps on a beat you choose until someone finds it."
      rules={RULES}
      initialTeams={initialTeams.slice(0, MAX_PLAYERS)}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      allowSolo={false}
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { huntSec, intervalSec, trickyVolume, turns })}
    >
      <section className="card flex flex-col gap-6 rounded-2xl p-4 sm:p-6">
        {row(
          "interval-heading",
          "Chirp every",
          "How often the phone makes its sound.",
          <TimePicker
            labelledBy="interval-heading"
            value={intervalSec}
            onChange={setIntervalSec}
            options={INTERVAL_OPTIONS}
            limits={INTERVAL_LIMITS}
            className="w-full sm:w-auto sm:min-w-80"
          />,
        )}
        {row(
          "hunt-heading",
          "Time to hunt",
          "How long the seekers get, from the moment the hider taps Start.",
          <TimePicker labelledBy="hunt-heading" value={huntSec} onChange={setHuntSec} options={HUNT_OPTIONS} limits={HUNT_LIMITS} format={(s) => `${s / 60} min`} className="w-full sm:w-auto sm:min-w-80" />,
        )}
        {row(
          "turns-heading",
          "Hides each",
          "How many times everyone gets to hide.",
          <Segmented labelledBy="turns-heading" value={turns} onChange={setTurns} options={TURN_OPTIONS.map((n) => ({ value: n, label: String(n) }))} className="w-full sm:w-auto sm:min-w-64" />,
        )}
        <Toggle
          checked={trickyVolume}
          onChange={setTrickyVolume}
          label="Tricky volume"
          description="Each chirp is louder or quieter at random, so loud doesn’t always mean close. Off: every chirp at full volume."
        />
        <p className="px-1 text-sm text-muted">Turn the phone’s volume all the way up and switch off silent mode. Keep the hiding spots safe: nowhere it could fall, get wet or get sat on.</p>
      </section>
    </TeamSetup>
  );
}
