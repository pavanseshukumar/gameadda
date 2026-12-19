"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { HIDE_OPTIONS, HUNT_OPTIONS, MAX_PLAYERS, TURN_OPTIONS, defaultPlayerName, playerColor } from "@/lib/games/treasure-map/engine";

const RULES = [
  { title: "Hide the treasure", body: "The phone is the treasure. One player hides it somewhere in the room while everyone else closes their eyes." },
  { title: "Follow the chirps", body: "When the horn sounds, open your eyes and hunt. Every few seconds the phone chirps, sometimes loud, sometimes barely there, so don’t trust the volume." },
  { title: "Found it!", body: "Whoever finds it taps Found it! and picks their name. Find it fast for 3 points, 2, or 1. If the clock runs out, the hider gets 3. Everyone takes a turn hiding." },
];

const PLAYER_WORDS = { one: "player", many: "players", title: "Players", full: "Eight players max." };

const label = (sec) => (sec < 60 ? `${sec}s` : `${sec / 60} min`);

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [hideSec, setHideSec] = useState(HIDE_OPTIONS.includes(initialSettings.hideSec) ? initialSettings.hideSec : 30);
  const [huntSec, setHuntSec] = useState(HUNT_OPTIONS.includes(initialSettings.huntSec) ? initialSettings.huntSec : 120);
  const [chirps, setChirps] = useState(initialSettings.chirps ?? "normal");
  const [turns, setTurns] = useState(TURN_OPTIONS.includes(initialSettings.turns) ? initialSettings.turns : 1);

  const row = (id, title, note, control) => (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1">
      <div>
        <h2 id={id} className="font-display text-xl font-bold tracking-tight">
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
      intro="Hide the phone, then hunt for it by ear. It chirps every few seconds, but the volume lies, so loud doesn’t always mean close."
      rules={RULES}
      initialTeams={initialTeams.slice(0, MAX_PLAYERS)}
      words={PLAYER_WORDS}
      max={MAX_PLAYERS}
      nameFor={defaultPlayerName}
      colorFor={playerColor}
      allowSolo={false}
      startLabel="Start game"
      onStart={(drafts) => onStart(drafts, { hideSec, huntSec, chirps, turns })}
    >
      <section className="card flex flex-col gap-6 rounded-[1.75rem] p-4 sm:p-6">
        {row(
          "hide-heading",
          "Time to hide",
          "How long the hider gets.",
          <Segmented labelledBy="hide-heading" value={hideSec} onChange={setHideSec} options={HIDE_OPTIONS.map((n) => ({ value: n, label: label(n) }))} className="w-full sm:w-auto sm:min-w-64" />,
        )}
        {row(
          "hunt-heading",
          "Time to hunt",
          "How long the seekers get.",
          <Segmented labelledBy="hunt-heading" value={huntSec} onChange={setHuntSec} options={HUNT_OPTIONS.map((n) => ({ value: n, label: label(n) }))} className="w-full sm:w-auto sm:min-w-64" />,
        )}
        {row(
          "chirps-heading",
          "Chirps",
          "Easy: often and loud. Hard: rare, and the volume is all over the place.",
          <Segmented
            labelledBy="chirps-heading"
            value={chirps}
            onChange={setChirps}
            options={[
              { value: "easy", label: "Easy" },
              { value: "normal", label: "Normal" },
              { value: "hard", label: "Hard" },
            ]}
            className="w-full sm:w-auto sm:min-w-64"
          />,
        )}
        {row(
          "turns-heading",
          "Hides each",
          "How many times everyone gets to hide.",
          <Segmented labelledBy="turns-heading" value={turns} onChange={setTurns} options={TURN_OPTIONS.map((n) => ({ value: n, label: String(n) }))} className="w-full sm:w-auto sm:min-w-64" />,
        )}
        <p className="px-1 text-sm text-muted">Turn the phone’s volume all the way up and switch off silent mode. Keep the hiding spots safe: nowhere it could fall, get wet or get sat on.</p>
      </section>
    </TeamSetup>
  );
}
