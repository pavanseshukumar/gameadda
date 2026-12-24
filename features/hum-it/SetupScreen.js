"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { useNight } from "@/lib/games/game-night/useNight";
import { Segmented } from "@/components/ui/Controls";
import { DEFAULT_SETTINGS, GUESS_POINTS, SONGS_PER_TEAM_OPTIONS, STEAL_POINTS, TURN_SECONDS_OPTIONS } from "@/lib/games/hum-it/engine";
import { HUM_SONGS } from "@/lib/games/hum-it/songs";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Only the hummer looks", body: "Pass the phone to one player from the team. They peek at the song and hide it again." },
  { title: "Hum, don’t sing", body: "Hum, la-la or whistle the tune. No words, no lyrics, no acting it out. The team shouts guesses." },
  {
    title: "Steal it",
    body: `Named in time: +${GUESS_POINTS}. Out of time, and every other team gets one shout to steal it for +${STEAL_POINTS}.`,
  },
];

export function SetupScreen({ initialTeams, initialSettings, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(initialSettings.turnSeconds);
  const [songsPerTeam, setSongsPerTeam] = useState(SONGS_PER_TEAM_OPTIONS.includes(initialSettings.songsPerTeam) ? initialSettings.songsPerTeam : DEFAULT_SETTINGS.songsPerTeam);
  const { turns } = useNight();

  return (
    <TeamSetup
      eyebrow={`Party game · ${HUM_SONGS.length} Telugu songs`}
      title={
        <>
          Hum <span className="text-accent-2">It</span>
        </>
      }
      intro="One person hums a Telugu film song, the team guesses. No words allowed, just the tune. Sounds easy until you try it."
      rules={RULES}
      initialTeams={initialTeams}
      soloNote="One group: take turns humming and see how many you get."
      onStart={(drafts) => onStart(drafts, { turnSeconds, songsPerTeam: turns ?? songsPerTeam })}
    >
      <section className="card flex flex-col gap-6 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Humming time
            </h2>
            <p className="text-sm text-muted">How long the team has to name it.</p>
          </div>
          <TimePicker
            labelledBy="timer-heading"
            value={turnSeconds}
            onChange={setTurnSeconds}
            options={TURN_SECONDS_OPTIONS}
            className="w-full sm:w-auto sm:min-w-80"
          />
        </div>
        {turns ? null : (
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <h2 id="songs-heading" className="font-display text-lg font-semibold tracking-tight">
                Songs per team
              </h2>
              <p className="text-sm text-muted">Teams take turns; take turns humming inside the team too.</p>
            </div>
            <Segmented
              labelledBy="songs-heading"
              value={songsPerTeam}
              onChange={setSongsPerTeam}
              options={SONGS_PER_TEAM_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
              className="w-full sm:w-auto sm:min-w-64"
            />
          </div>
        )}
      </section>
    </TeamSetup>
  );
}
